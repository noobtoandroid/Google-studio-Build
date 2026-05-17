import React from 'react';
import { 
  Plus, 
  MessageSquare, 
  Search, 
  Settings, 
  Pin, 
  ChevronLeft, 
  ChevronRight,
  FolderOpen,
  Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { SettingsModal } from '@/components/SettingsModal';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';

import { v4 as uuidv4 } from 'uuid';
import { UserService } from '@/services/userService';

export const Sidebar: React.FC = () => {
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = React.useState(false);
  const { 
    workspaces, 
    activeWorkspaceId, 
    setActiveWorkspace, 
    conversations, 
    setConversations,
    activeConversationId,
    setActiveConversation,
    addConversation,
    setMessages,
    user
  } = useWorkspaceStore();

  React.useEffect(() => {
    const loadData = async () => {
      if (activeWorkspaceId && user) {
        const convs = await UserService.getConversations(activeWorkspaceId);
        setConversations(convs);
      }
    };
    loadData();
  }, [activeWorkspaceId, user, setConversations]);

  React.useEffect(() => {
    const loadMessages = async () => {
      if (activeConversationId && user) {
        const msgs = await UserService.getMessages(activeConversationId);
        setMessages(msgs);
      }
    };
    loadMessages();
  }, [activeConversationId, user, setMessages]);

  const handleNewConversation = async () => {
    if (!activeWorkspaceId) return;

    const newConv = {
      id: uuidv4(),
      workspaceId: activeWorkspaceId,
      title: 'New Conversation',
      ownerId: user?.uid || 'default',
      model: 'gemini-3-flash-preview',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addConversation(newConv);
    setActiveConversation(newConv.id);
    setMessages([]);

    if (user) {
      await UserService.saveConversation(newConv);
    }
  };

  return (
    <motion.div 
      initial={false}
      animate={{ width: isCollapsed ? 64 : 260 }}
      className={cn(
        "bg-white border-r border-[#E5E5E5] flex flex-col h-full relative z-20",
        isCollapsed && "items-center"
      )}
    >
      <div className={cn("p-4 flex items-center justify-between", isCollapsed ? "flex-col gap-4" : "flex-row")}>
        {!isCollapsed && <h1 className="font-bold text-lg tracking-tight text-[#111]">Grounded AI</h1>}
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 hover:bg-[#F0F0F0]"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </Button>
      </div>

      <div className="px-3 pb-2">
        <Button className="w-full justify-start gap-2 bg-[#111] hover:bg-[#333] text-white rounded-lg h-9">
          <Plus size={16} />
          {!isCollapsed && <span>New Workspace</span>}
        </Button>
      </div>

      <ScrollArea className="flex-1 px-2">
        <div className="space-y-4 py-2">
          <div>
            {!isCollapsed && (
              <div className="px-2 pb-2 text-[10px] font-semibold text-[#888] uppercase tracking-wider">
                Workspaces
              </div>
            )}
            <div className="space-y-1">
              {workspaces.map((ws) => (
                <Button
                  key={ws.id}
                  variant={activeWorkspaceId === ws.id ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-2 h-9 px-2",
                    activeWorkspaceId === ws.id ? "bg-[#F0F0F0] text-[#111]" : "text-[#555]"
                  )}
                  onClick={() => setActiveWorkspace(ws.id)}
                >
                  <FolderOpen size={18} className={activeWorkspaceId === ws.id ? "text-[#111]" : "text-[#888]"} />
                  {!isCollapsed && <span className="truncate">{ws.name}</span>}
                  {!isCollapsed && ws.isPinned && <Star size={12} className="ml-auto text-[#FFB800] fill-[#FFB800]" />}
                </Button>
              ))}
            </div>
          </div>

          <Separator className="bg-[#EEE] mx-1" />

          <div>
             {!isCollapsed && (
              <div className="px-2 pb-2 flex items-center justify-between group">
                <span className="text-[10px] font-semibold text-[#888] uppercase tracking-wider">Conversations</span>
                <button 
                  onClick={handleNewConversation}
                  className="p-1 rounded hover:bg-[#F0F0F0] text-[#999] hover:text-[#111] transition-colors"
                >
                  <Plus size={10} />
                </button>
              </div>
            )}
            <div className="space-y-1">
               {conversations.map((conv) => (
                <Button
                  key={conv.id}
                  variant={activeConversationId === conv.id ? "secondary" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-2 h-9 px-2 text-[#555] hover:bg-[#F5F5F5]",
                    activeConversationId === conv.id && "bg-[#F5F5F5] text-[#111]"
                  )}
                  onClick={() => setActiveConversation(conv.id)}
                >
                  <MessageSquare size={18} className={activeConversationId === conv.id ? "text-[#111]" : "text-[#888]"} />
                  {!isCollapsed && <span className="truncate">{conv.title}</span>}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>

      <div className="p-3 border-t border-[#EEE]">
        <div className="space-y-1">
          <Button variant="ghost" className="w-full justify-start gap-2 h-9 px-2 text-[#555]">
            <Search size={18} />
            {!isCollapsed && <span>Search</span>}
          </Button>
          <Button 
            variant="ghost" 
            className="w-full justify-start gap-2 h-9 px-2 text-[#555]"
            onClick={() => setIsSettingsOpen(true)}
          >
            <Settings size={18} />
            {!isCollapsed && <span>Settings</span>}
          </Button>
        </div>
      </div>
      
      <SettingsModal isOpen={isSettingsOpen} onOpenChange={setIsSettingsOpen} />
    </motion.div>
  );
};
