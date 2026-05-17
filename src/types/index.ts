export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  isPinned: boolean;
}

export interface Conversation {
  id: string;
  workspaceId: string;
  title: string;
  ownerId: string;
  model: string;
  createdAt: string;
  updatedAt: string;
  params?: Record<string, any>;
}

export interface Artifact {
  id: string;
  type: 'code' | 'markdown' | 'data' | 'component';
  title: string;
  content: string;
  language?: string;
  version: number;
}

export interface FileAttachment {
  name: string;
  type: string;
  size: number;
  data: string; // base64
}

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  thought?: string;
  createdAt: string;
  artifacts?: Artifact[];
  attachments?: FileAttachment[];
  tokens?: number;
  isError?: boolean;
}

export interface ExportOption {
  id: string;
  label: string;
  format: 'md' | 'json' | 'txt' | 'pdf';
  icon: string;
}
