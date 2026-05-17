import { Message } from '../types';

export class ExportService {
  static toMarkdown(messages: Message[]): string {
    return messages.map(m => {
      const header = m.role === 'user' ? '### User' : '### Assistant';
      const thought = m.thought ? `\n\n> Thought: ${m.thought}\n` : '';
      return `${header}\n\n${m.content}${thought}\n\n---`;
    }).join('\n\n');
  }

  static toPlainText(messages: Message[]): string {
    return messages.map(m => {
      const header = m.role === 'user' ? 'USER:' : 'ASSISTANT:';
      return `${header}\n${m.content}\n\n`;
    }).join('\n');
  }

  static toJSON(messages: Message[]): string {
    return JSON.stringify(messages, null, 2);
  }

  static download(content: string, filename: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
