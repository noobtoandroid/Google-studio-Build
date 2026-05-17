import React from 'react';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { Message, FileAttachment, Artifact } from '@/types';
import { v4 as uuidv4 } from 'uuid';
import { UserService } from '@/services/userService';
import { toast } from 'sonner';

export const ChatInterface: React.FC = () => {
  const { 
    messages, 
    addMessage, 
    updateLastMessage,
    updateMessage,
    removeLastMessage,
    activeConversationId, 
    activeModel, 
    localModel, 
    isDraftingMode,
    setActiveArtifact,
    apiKeys,
    user,
    userPreferences
  } = useWorkspaceStore();
  const [isTyping, setIsTyping] = React.useState(false);
  const abortControllerRef = React.useRef<AbortController | null>(null);

  const extractArtifacts = (content: string): Artifact[] => {
    const codeBlockRegex = /```(\w+)?\n([\s\S]*?)```/g;
    const artifacts: Artifact[] = [];
    let match;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      const language = match[1] || 'text';
      const code = match[2];
      
      artifacts.push({
        id: uuidv4(),
        type: 'code',
        title: `Snippet ${artifacts.length + 1}`,
        content: code.trim(),
        language,
        version: 1
      });
    }

    return artifacts;
  };

  const handleStopGeneration = React.useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsTyping(false);
    }
  }, []);

  const handleSendMessage = React.useCallback(async (content: string, attachments: FileAttachment[] = [], isRetry = false) => {
    if (!content.trim() && attachments.length === 0) return;

    if (!isRetry) {
      const userMessage: Message = {
        id: uuidv4(),
        conversationId: activeConversationId || 'default',
        role: 'user',
        content,
        attachments,
        createdAt: new Date().toISOString(),
      };
      addMessage(userMessage);
      if (user) UserService.saveMessage(userMessage);
    }
    
    setIsTyping(true);
    const configToUse = isDraftingMode ? localModel : activeModel;

    if (user) {
      UserService.trackUsagePattern(user.uid, {
        type: 'model_use',
        data: { modelId: configToUse.modelId, provider: configToUse.provider }
      });
    }

    const assistantMessage: Message = {
      id: uuidv4(),
      conversationId: activeConversationId || 'default',
      role: 'assistant',
      content: '',
      createdAt: new Date().toISOString(),
    };
    addMessage(assistantMessage);

    const abortController = new AbortController();
    abortControllerRef.current = abortController;
    let accumulatedContent = '';
    let buffer = '';

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortController.signal,
        body: JSON.stringify({ 
          message: isDraftingMode 
            ? `I want to improve this prompt via Q&A. Ask me clarifying questions or suggest improvements for: "${content}"` 
            : content,
          attachments,
          history: useWorkspaceStore.getState().messages.slice(-10).map(m => ({
            role: m.role,
            parts: [{ text: m.content }]
          })),
          modelConfig: configToUse,
          apiKeys,
          userPreferences
        }),
      });

      if (!response.ok) throw new Error('Chat failed');

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) throw new Error('No reader');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        
        // Keep the last partial line in the buffer
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmedLine = line.trim();
          if (trimmedLine.startsWith('data: ')) {
            const data = trimmedLine.slice(6);
            if (data === '[DONE]') continue;
            try {
              const parsed = JSON.parse(data);
              if (parsed.text) {
                accumulatedContent += parsed.text;
                
                // Parse thought and content efficiently
                const thoughtMatch = accumulatedContent.match(/<thought>([\s\S]*?)<\/thought>/);
                const thought = thoughtMatch ? thoughtMatch[1] : '';
                const displayContent = accumulatedContent.replace(/<thought>[\s\S]*?<\/thought>/, '').trim();
                
                updateMessage(assistantMessage.id, { 
                  content: displayContent || (thought ? '' : accumulatedContent), 
                  thought 
                });
              }
            } catch (e) {}
          }
        }
      }

      const foundArtifacts = extractArtifacts(accumulatedContent);
      if (foundArtifacts.length > 0) {
        setActiveArtifact(foundArtifacts[0]);
      }

      // Update conversation title if it's the first message
      const currentMessages = useWorkspaceStore.getState().messages;
      if (currentMessages.length <= 2 && user && activeConversationId) {
        const title = content.slice(0, 30) + (content.length > 30 ? '...' : '');
        useWorkspaceStore.getState().updateConversation(activeConversationId, { title });
        UserService.saveConversation({
          ...useWorkspaceStore.getState().conversations.find(c => c.id === activeConversationId)!,
          title
        });
      }

      if (user) {
        UserService.saveMessage({
          ...assistantMessage,
          content: accumulatedContent.replace(/<thought>[\s\S]*?<\/thought>/, '').trim(),
          thought: (accumulatedContent.match(/<thought>([\s\S]*?)<\/thought>/) || [])[1] || ''
        });
      }
    } catch (error: any) {
      if (error.name === 'AbortError') {
        updateMessage(assistantMessage.id, { 
          content: accumulatedContent + ' [Generation stopped by user]' 
        });
      } else {
        console.error('Chat error:', error);
        updateMessage(assistantMessage.id, { 
          content: accumulatedContent + '\n\n*Error: AI provider is unavailable or communication interrupted.*',
          isError: true
        });
        toast.error("Generation failed. Please check your API keys or connection.");
      }
    } finally {
      setIsTyping(false);
      abortControllerRef.current = null;
    }
  }, [activeConversationId, activeModel, localModel, isDraftingMode, apiKeys, user, userPreferences, addMessage, updateMessage]);

  const handleRegenerate = React.useCallback(() => {
    const currentMessages = useWorkspaceStore.getState().messages;
    if (currentMessages.length < 2) return;
    const lastUserMessage = [...currentMessages].reverse().find(m => m.role === 'user');
    if (lastUserMessage) {
      removeLastMessage(); // Remove last assistant message
      handleSendMessage(lastUserMessage.content, [], true);
    }
  }, [removeLastMessage, handleSendMessage]);

  const handleEditMessage = React.useCallback((id: string, newContent: string) => {
    const currentMessages = useWorkspaceStore.getState().messages;
    // Find message index
    const messageIndex = currentMessages.findIndex(m => m.id === id);
    if (messageIndex === -1) return;

    // Truncate messages after this one
    const truncatedMessages = currentMessages.slice(0, messageIndex);
    useWorkspaceStore.getState().setMessages(truncatedMessages);

    // Send new message
    handleSendMessage(newContent);
  }, [handleSendMessage]);

  return (
    <div className="flex flex-col h-full bg-white relative">
      <MessageList 
        messages={messages} 
        isTyping={isTyping} 
        onStop={handleStopGeneration}
        onRegenerate={handleRegenerate}
        onEdit={handleEditMessage}
      />
      <div className="p-3 sm:p-4 max-w-4xl w-full mx-auto pb-6 sm:pb-8">
        <MessageInput onSend={handleSendMessage} onStop={handleStopGeneration} disabled={isTyping} />
        <div className="hidden sm:block text-[10px] text-center text-[#999] mt-3 uppercase tracking-tighter">
          Grounded AI Workspace • Enterprise Edition
        </div>
      </div>
    </div>
  );
};
