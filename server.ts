import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Gemini Setup
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // API Routes
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, history, modelConfig, attachments = [], apiKeys = {}, userPreferences = {} } = req.body;
      let { provider, modelId, apiKey, baseUrl } = modelConfig;

      if (!message && attachments.length === 0) {
        return res.status(400).json({ error: "Message or attachment is required" });
      }

      // Use user-provided API keys if available
      if (apiKeys[provider]) {
        apiKey = apiKeys[provider];
      }

      // Auto-routing logic
      if (modelId === 'auto') {
        const lowerMessage = message.toLowerCase();
        if (lowerMessage.includes('code') || lowerMessage.includes('debug') || attachments.length > 0) {
          modelId = 'gemini-3-flash-preview';
        } else {
          modelId = 'gemini-2.0-flash';
        }
      }

      // Setting up streaming
      res.setHeader("Content-Type", "text/event-stream");
      res.setHeader("Cache-Control", "no-cache");
      res.setHeader("Connection", "keep-alive");

      if (provider === 'gemini') {
        const genAI = apiKey ? new GoogleGenAI({ apiKey }) : ai;
        
        const patternsSummary = userPreferences.usagePatterns 
          ? Object.entries(userPreferences.usagePatterns)
              .map(([type, items]: [string, any]) => `${type}: ${items.length} sessions`)
              .join(', ')
          : 'No data yet';

        const systemInstruction = `You are a Grounded AI Workspace assistant. 
            Multilingual Support: You are fluent in English, Hindi, Gujarati, and Hinglish (mixed Hindi/English). Respond in the language requested or maintain the mixture used by the user.
            Thinking Process: Before providing your final answer, you MUST enclose your internal reasoning/thinking process within <thought> tags.
            Groundedness: You reason over provided files and conversation history. 
            Technical Depth: ${userPreferences.technicalDepth === 'precise' ? 'Provide highly rigorous, deterministic, and exhaustive technical explanations.' : userPreferences.technicalDepth === 'creative' ? 'Provide imaginative, fluid, and narrative-driven technical solutions.' : 'Provide balanced, clean, and scannable technical assistance.'}
            Behavioral Patterns: You adapt to the user's technical level and preferences. 
            Learned Patterns: ${patternsSummary}.
            Workflows: Extract structured data into artifacts when asked. Use Markdown for clarity.`;

        const promptParts: any[] = [];
        
        // Add attachments if any
        for (const file of attachments) {
          promptParts.push({
            inlineData: {
              data: file.data.split(',')[1] || file.data,
              mimeType: file.type
            }
          });
        }
        
        // Add the user message
        promptParts.push({ text: message });

        const result = await genAI.models.generateContentStream({
          model: modelId,
          contents: { parts: promptParts },
          config: { systemInstruction }
        });

        for await (const chunk of result) {
          const chunkText = chunk.text;
          if (chunkText) {
            res.write(`data: ${JSON.stringify({ text: chunkText })}\n\n`);
          }
        }
      } else if (provider === 'ollama') {
        const ollamaUrl = baseUrl || 'http://localhost:11434';
        const response = await fetch(`${ollamaUrl}/api/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: modelId,
            prompt: message,
            stream: true,
          }),
        });

        if (!response.body) throw new Error('Ollama response has no body');
        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n').filter(Boolean);
          for (const line of lines) {
            const parsed = JSON.parse(line);
            if (parsed.response) {
              res.write(`data: ${JSON.stringify({ text: parsed.response })}\n\n`);
            }
          }
        }
      } else if (provider === 'openai') {
        if (!apiKey) throw new Error('OpenAI API Key is required for this model.');
        
        const response = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          },
          body: JSON.stringify({
            model: modelId,
            messages: [
              { role: 'system', content: 'You are a helpful assistant.' },
              ...history.map((m: any) => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.parts[0].text })),
              { role: 'user', content: message }
            ],
            stream: true,
          }),
        });

        if (!response.body) throw new Error('OpenAI response has no body');
        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value);
          const lines = chunk.split('\n').filter(line => line.trim().startsWith('data: '));
          for (const line of lines) {
            const data = line.replace('data: ', '');
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data);
              const text = parsed.choices[0]?.delta?.content;
              if (text) {
                res.write(`data: ${JSON.stringify({ text })}\n\n`);
              }
            } catch (e) {}
          }
        }
      }

      res.write("data: [DONE]\n\n");
      res.end();
    } catch (error: any) {
      console.error("Chat Error:", error);
      res.write(`data: ${JSON.stringify({ error: error.message || "Internal Server Error" })}\n\n`);
      res.end();
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
