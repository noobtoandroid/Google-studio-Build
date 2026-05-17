import React from 'react';
import { 
  Share2, 
  MoreHorizontal, 
  User, 
  Sparkles, 
  Search, 
  Command, 
  Download, 
  FileJson, 
  FileText as FileTextIcon, 
  FileCode, 
  Trash2,
  Menu
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ModelSelector } from '@/features/chat/components/ModelSelector';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { auth, signInWithGoogle } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { 
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Sidebar } from '@/features/workspace/components/Sidebar';
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from '@/lib/utils';
import { ExportService } from '@/services/exportService';
import { toast } from 'sonner';

export const WorkspaceHeader: React.FC = () => {
  const { activeWorkspaceId, workspaces, user, messages } = useWorkspaceStore();
  const activeWorkspace = workspaces.find(w => w.id === activeWorkspaceId);

  const handleExport = (format: 'md' | 'json' | 'txt') => {
    if (messages.length === 0) {
      toast.error("No messages to export");
      return;
    }

    let content = '';
    let filename = `chat_export_${new Date().toISOString().slice(0, 10)}`;
    let mimeType = 'text/plain';

    switch (format) {
      case 'md':
        content = ExportService.toMarkdown(messages);
        filename += '.md';
        mimeType = 'text/markdown';
        break;
      case 'json':
        content = ExportService.toJSON(messages);
        filename += '.json';
        mimeType = 'application/json';
        break;
      case 'txt':
        content = ExportService.toPlainText(messages);
        filename += '.txt';
        break;
    }

    ExportService.download(content, filename, mimeType);
    toast.success(`Exported as ${format.toUpperCase()}`);
  };

  const handleShare = () => {
    const md = ExportService.toMarkdown(messages);
    navigator.clipboard.writeText(md);
    toast.success("Conversation copied as Markdown for sharing");
  };

  return (
    <header className="h-14 sm:h-16 bg-white border-b border-[#E5E5E5] flex items-center justify-between px-3 sm:px-6 z-10 shrink-0 shadow-sm">
      <div className="flex items-center gap-2 sm:gap-8 flex-1 min-w-0">
        <Sheet>
          <SheetTrigger render={
            <Button variant="ghost" size="icon" className="h-9 w-9 md:hidden text-[#555] hover:bg-[#F5F5F5] rounded-xl shrink-0">
              <Menu size={20} />
            </Button>
          } />
          <SheetContent side="left" className="p-0 w-72">
            <Sidebar />
          </SheetContent>
        </Sheet>

        <div className="flex items-center gap-3 shrink-0 min-w-0 overflow-hidden">
          <h2 className="font-bold text-[#111] text-[14px] sm:text-[15px] tracking-tight truncate max-w-[120px] sm:max-w-[200px]">
            {activeWorkspace?.name || "Select Workspace"}
          </h2>
          <Badge variant="outline" className="bg-[#111] text-white border-[#111] font-bold text-[9px] px-1.5 py-0 h-4 rounded uppercase tracking-tighter">
             PRO
          </Badge>
        </div>

        <div className="hidden lg:flex items-center flex-1 max-w-md relative group">
          <Search size={14} className="absolute left-3 text-[#BBB] group-focus-within:text-[#111] transition-colors" />
          <input 
            type="text" 
            placeholder="Search workspace..."
            className="w-full bg-[#F5F5F5] border-transparent border focus:bg-white focus:border-[#EEE] rounded-xl h-9 pl-9 pr-12 text-sm focus:outline-none transition-all shadow-inner"
          />
          <div className="absolute right-3 flex items-center gap-1 opacity-40">
             <Command size={10} />
             <span className="text-[10px] font-bold">F</span>
          </div>
        </div>
      </div>

        <div className="flex items-center gap-1.5 sm:gap-4">
          <div className="hidden sm:block">
            <ModelSelector />
          </div>
        
        <div className="mx-2 h-6 w-[1px] bg-[#EEE]" />

        <div className="flex items-center gap-1">
          <DropdownMenu>
            <DropdownMenuTrigger className="h-9 w-9 inline-flex items-center justify-center text-[#555] hover:bg-[#F5F5F5] rounded-xl focus:outline-none cursor-pointer transition-colors">
              <Download size={18} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48 rounded-xl shadow-xl border-[#EEE]">
               <div className="px-3 py-2 border-b border-[#F5F5F5]">
                  <p className="text-[10px] uppercase font-bold text-[#999] tracking-widest">Export Chat</p>
               </div>
               <DropdownMenuItem className="py-2.5 px-3 text-xs gap-3 cursor-pointer" onClick={() => handleExport('md')}>
                 <FileCode size={14} className="text-blue-500" /> Markdown (.md)
               </DropdownMenuItem>
               <DropdownMenuItem className="py-2.5 px-3 text-xs gap-3 cursor-pointer" onClick={() => handleExport('txt')}>
                 <FileTextIcon size={14} className="text-gray-500" /> Plain Text (.txt)
               </DropdownMenuItem>
               <DropdownMenuItem className="py-2.5 px-3 text-xs gap-3 cursor-pointer" onClick={() => handleExport('json')}>
                 <FileJson size={14} className="text-orange-500" /> Raw JSON (.json)
               </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9 text-[#555] hover:bg-[#F5F5F5] rounded-xl"
            onClick={handleShare}
            title="Share conversation"
          >
            <Share2 size={18} />
          </Button>

          <Button 
            variant="ghost" 
            size="icon" 
            className="h-9 w-9 text-[#555] hover:bg-red-50 hover:text-red-500 rounded-xl"
            onClick={() => {
              if (window.confirm("Clear all messages in this conversation?")) {
                useWorkspaceStore.getState().clearMessages();
                toast.success("Conversation cleared");
              }
            }}
            title="Clear chat"
          >
            <Trash2 size={18} />
          </Button>
          
          <DropdownMenu>
            <DropdownMenuTrigger className="h-9 w-9 inline-flex items-center justify-center text-[#555] hover:bg-[#F5F5F5] rounded-xl focus:outline-none cursor-pointer">
              <MoreHorizontal size={18} />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl border-[#EEE]">
              <DropdownMenuItem className="py-2 px-3 text-xs">Rename Workspace</DropdownMenuItem>
              <DropdownMenuItem className="py-2 px-3 text-xs">Analytics</DropdownMenuItem>
              <DropdownMenuItem className="py-2 px-3 text-xs">Plugins & Extensions</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="py-2 px-3 text-xs">Workspace Settings</DropdownMenuItem>
              <DropdownMenuItem className="py-2 px-3 text-xs text-red-500">Delete Workspace</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        <div className="mx-2 h-6 w-[1px] bg-[#EEE]" />

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger className="focus:outline-none focus-visible:ring-0">
              <div className="flex items-center gap-3 pl-1 pr-3 py-1 bg-[#F5F5F5] rounded-full hover:bg-[#EEE] transition-colors cursor-pointer border border-transparent hover:border-[#DDD]">
                <Avatar className="h-7 w-7 border border-[#EEE]">
                  <AvatarImage src={user.photoURL || ''} />
                  <AvatarFallback className="bg-[#111] text-white text-[9px] font-bold">
                    {user.displayName?.split(' ').map((n: string) => n[0]).join('').toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-[11px] font-bold text-[#555] hidden sm:block">Account</span>
              </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 rounded-xl shadow-xl border-[#EEE]">
              <div className="px-3 py-2">
                 <p className="text-[10px] uppercase font-bold text-[#999] tracking-widest mb-1">Authenticated as</p>
                 <p className="text-xs font-bold text-[#111] truncate">{user.email}</p>
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="py-2 px-3 text-xs" onClick={() => signOut(auth)}>Log out</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button 
            variant="default" 
            size="sm" 
            className="h-9 px-6 bg-[#111] hover:bg-[#333] text-white rounded-xl text-xs font-bold uppercase tracking-wider shadow-lg shadow-black/5"
            onClick={signInWithGoogle}
          >
            Login
          </Button>
        )}
      </div>
    </header>
  );
};
