import { create } from 'zustand';
import { Workspace, Conversation, Message, Artifact } from '../types';
import { UserService } from '../services/userService';

export interface ModelConfig {
  provider: 'gemini' | 'ollama' | 'openai';
  modelId: string;
  apiKey?: string;
  baseUrl?: string;
}

interface WorkspaceState {
  workspaces: Workspace[];
  activeWorkspaceId: string | null;
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Message[];
  deletedMessages: Message[];
  isLoading: boolean;
  
  // Model Settings
  activeModel: ModelConfig;
  localModel: ModelConfig;
  isDraftingMode: boolean; 

  // Artifacts & Files
  activeArtifact: Artifact | null;
  sidebarCollapsed: boolean;
  rightPanelVisible: boolean;

  // Global Settings & Learning Patterns
  user: any | null;
  apiKeys: Record<string, string>;
  isRecording: boolean;
  userPreferences: {
    language?: string;
    technicalDepth?: 'creative' | 'balanced' | 'precise';
    learningPatterns?: Record<string, any>;
  };

  setWorkspaces: (workspaces: Workspace[]) => void;
  setActiveWorkspace: (id: string | null) => void;
  setConversations: (conversations: Conversation[]) => void;
  addConversation: (conversation: Conversation) => void;
  updateConversation: (id: string, updates: Partial<Conversation>) => void;
  setActiveConversation: (id: string | null) => void;
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  updateLastMessage: (content: string) => void;
  updateMessage: (id: string, updates: Partial<Message>) => void;
  deleteMessage: (id: string) => void;
  removeLastMessage: () => void;
  clearMessages: () => void;
  deleteConversation: (id: string) => void;
  setActiveModel: (config: ModelConfig) => void;
  setLocalModel: (config: ModelConfig) => void;
  setDraftingMode: (enabled: boolean) => void;
  setActiveArtifact: (artifact: Artifact | null) => void;
  toggleSidebar: () => void;
  toggleRightPanel: () => void;
  setApiKey: (provider: string, key: string) => void;
  setRecording: (recording: boolean) => void;
  updateUserPreferences: (prefs: any) => void;
  setUser: (user: any | null) => void;
  syncPreferences: () => Promise<void>;
  undoDelete: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>((set, get) => ({
  workspaces: [],
  activeWorkspaceId: null,
  conversations: [],
  activeConversationId: null,
  messages: [],
  deletedMessages: [],
  isLoading: false,

  activeModel: { provider: 'gemini', modelId: 'gemini-3-flash-preview' },
  localModel: { provider: 'ollama', modelId: 'llama3', baseUrl: 'http://localhost:11434' },
  isDraftingMode: false,

  activeArtifact: null,
  sidebarCollapsed: false,
  rightPanelVisible: true,

  apiKeys: {},
  isRecording: false,
  userPreferences: {},
  user: null,

  setWorkspaces: (workspaces) => set({ workspaces }),
  setActiveWorkspace: (activeWorkspaceId) => set({ activeWorkspaceId }),
  setConversations: (conversations) => set({ conversations }),
  addConversation: (conversation) => set((state) => ({ 
    conversations: [conversation, ...state.conversations] 
  })),
  updateConversation: (id, updates) => set((state) => ({
    conversations: state.conversations.map(c => c.id === id ? { ...c, ...updates } : c)
  })),
  setActiveConversation: (activeConversationId) => set({ activeConversationId }),
  setMessages: (messages) => set({ messages }),
  addMessage: (message) => set((state) => ({ messages: [...state.messages, message] })),
  updateLastMessage: (content) => set((state) => {
    const newMessages = [...state.messages];
    if (newMessages.length > 0) {
      newMessages[newMessages.length - 1] = {
        ...newMessages[newMessages.length - 1],
        content: newMessages[newMessages.length - 1].content + content
      };
    }
    return { messages: newMessages };
  }),
  updateMessage: (id, updates) => set((state) => ({
    messages: state.messages.map(m => m.id === id ? { ...m, ...updates } : m)
  })),
  deleteMessage: (id) => set((state) => {
    const messageToDelete = state.messages.find(m => m.id === id);
    return {
      messages: state.messages.filter(m => m.id !== id),
      deletedMessages: messageToDelete ? [...state.deletedMessages, messageToDelete] : state.deletedMessages
    };
  }),
  undoDelete: () => set((state) => {
    if (state.deletedMessages.length === 0) return state;
    const lastDeleted = state.deletedMessages[state.deletedMessages.length - 1];
    return {
      messages: [...state.messages, lastDeleted].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
      deletedMessages: state.deletedMessages.slice(0, -1)
    };
  }),
  removeLastMessage: () => set((state) => ({
    messages: state.messages.slice(0, -1)
  })),
  clearMessages: () => set({ messages: [] }),
  deleteConversation: (id) => set((state) => ({
    conversations: state.conversations.filter(c => c.id !== id),
    activeConversationId: state.activeConversationId === id ? null : state.activeConversationId,
    messages: state.activeConversationId === id ? [] : state.messages
  })),
  setActiveModel: (activeModel) => set({ activeModel }),
  setLocalModel: (localModel) => set({ localModel }),
  setDraftingMode: (isDraftingMode) => set({ isDraftingMode }),
  setActiveArtifact: (activeArtifact) => set({ activeArtifact }),
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),
  toggleRightPanel: () => set((state) => ({ rightPanelVisible: !state.rightPanelVisible })),
  setApiKey: (provider, key) => set((state) => ({ apiKeys: { ...state.apiKeys, [provider]: key } })),
  setRecording: (isRecording) => set({ isRecording }),
  updateUserPreferences: (prefs) => set((state) => ({ userPreferences: { ...state.userPreferences, ...prefs } })),
  setUser: (user) => set({ user }),
  syncPreferences: async () => {
    const { user, userPreferences, apiKeys } = get();
    if (user) {
      await UserService.setUserPreferences(user.uid, {
        ...userPreferences,
        apiKeys
      });
    }
  },
}));
