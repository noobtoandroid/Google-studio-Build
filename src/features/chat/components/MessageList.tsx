import React from 'react';
import { Message } from '@/types';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  User, 
  Sparkles, 
  Copy, 
  RefreshCw, 
  Square, 
  Pencil, 
  ChevronDown, 
  ChevronRight,
  Brain,
  Check,
  Trash2,
  Share2,
  Download,
  FileCode,
  File as FileIcon,
  Globe,
  Mic
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { v4 as uuidv4 } from 'uuid';

interface MessageListProps {
  messages: Message[];
  isTyping: boolean;
  onStop: () => void;
  onRegenerate: () => void;
  onEdit: (id: string, content: string) => void;
}

interface MessageItemProps {
  message: Message;
  isLast: boolean;
  isTyping: boolean;
  editingId: string | null;
  editValue: string;
  expandedThoughts: Record<string, boolean>;
  onEdit: (id: string, content: string) => void;
  onCancelEdit: () => void;
  onSetEditing: (id: string, content: string) => void;
  onSetEditValue: (value: string) => void;
  onToggleThought: (id: string) => void;
  onRegenerate: () => void;
}

const MessageItem = React.memo(({ 
  message, 
  isLast, 
  isTyping, 
  editingId, 
  editValue, 
  expandedThoughts,
  onEdit,
  onCancelEdit,
  onSetEditing,
  onSetEditValue,
  onToggleThought,
  onRegenerate
}: MessageItemProps) => {
  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col gap-3 group relative"
    >
      <div className={cn(
        "flex items-center gap-2 mb-1 px-1",
        message.role === 'user' ? "flex-row-reverse" : "flex-row"
      )}>
        <div className={cn(
          "p-1.5 rounded-lg border",
          message.role === 'user' ? "bg-[#F5F5F5] border-[#EEE]" : "bg-[#111] border-[#111]"
        )}>
          {message.role === 'user' ? (
            <User size={12} className="text-[#555]" />
          ) : (
            <Sparkles size={12} className="text-white" />
          )}
        </div>
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#999]">
          {message.role === 'user' ? "User" : "Grounded AI"}
        </span>
        {message.tokens && (
          <span className="text-[9px] font-mono text-[#CCC] ml-auto">
            {message.tokens} tokens
          </span>
        )}
      </div>

      <div className={cn(
        "flex gap-4",
        message.role === 'user' ? "flex-row-reverse" : "flex-row"
      )}>
        <div className={cn(
          "flex flex-col relative min-w-0 flex-1",
          message.role === 'user' ? "items-end" : "items-start"
        )}>
          {message.role === 'user' && message.attachments && message.attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2 justify-end">
              {message.attachments.map((file, idx) => (
                <div key={idx} className="relative group/img overflow-hidden rounded-xl border border-[#EEE] bg-[#F9F9F9] max-w-[200px]">
                  {file.type.startsWith('image/') ? (
                    <img 
                      src={file.data} 
                      className="w-full h-auto object-cover max-h-[150px]" 
                      alt={file.name} 
                    />
                  ) : (
                    <div className="p-3 flex items-center gap-2">
                      <FileIcon size={16} className="text-[#888]" />
                      <span className="text-[11px] font-medium truncate max-w-[120px]">{file.name}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          {message.role === 'user' && editingId === message.id ? (
            <div className="w-full space-y-2">
               <textarea
                className="w-full bg-[#F9F9F9] border border-[#EEE] rounded-xl p-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#111] min-h-[100px]"
                value={editValue}
                onChange={(e) => onSetEditValue(e.target.value)}
              />
              <div className="flex justify-end gap-2">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  className="text-xs" 
                  onClick={onCancelEdit}
                >
                  Cancel
                </Button>
                <Button 
                  size="sm" 
                  className="bg-[#111] text-white text-xs"
                  onClick={() => onEdit(message.id, editValue)}
                >
                  Save & Submit
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className={cn(
                "rounded-[20px] sm:rounded-[24px] px-4 sm:px-6 py-3.5 sm:py-5 text-[14px] sm:text-[15px] leading-[1.7] transition-all duration-300 shadow-sm",
                message.role === 'user' 
                  ? "bg-gradient-to-br from-[#111] to-[#222] text-white shadow-md shadow-black/5" 
                  : "bg-white text-[#1a1a1a] border border-[#EBEBEB] hover:border-[#DDD] hover:shadow-md transition-shadow"
              )}>
                {message.role === 'assistant' && message.thought && (
                  <div className="mb-4 border-l-2 border-[#EEE] pl-4 py-1">
                    <button 
                      onClick={() => onToggleThought(message.id)}
                      className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#999] hover:text-[#555] transition-colors"
                    >
                      <Brain size={12} />
                      {expandedThoughts[message.id] ? "Hide Thinking Process" : "View Thinking Process"}
                      {expandedThoughts[message.id] ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                    </button>
                    {expandedThoughts[message.id] && (
                      <motion.div 
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        className="mt-2 text-xs text-[#777] italic leading-relaxed overflow-hidden"
                      >
                        {message.thought}
                      </motion.div>
                    )}
                  </div>
                )}

                <div className={cn(
                  "markdown-body prose prose-sm max-w-none prose-neutral",
                  message.isError && "text-red-500 opacity-80"
                )}>
                  <ReactMarkdown
                    components={{
                      code({ node, inline, className, children, ...props }: any) {
                        const match = /language-(\w+)/.exec(className || '');
                        return !inline && match ? (
                          <div className="my-6 rounded-xl overflow-hidden border border-[#222] shadow-xl">
                            <div className="bg-[#111] px-4 py-2 flex items-center justify-between border-b border-[#222]">
                               <span className="text-[10px] text-[#888] font-mono tracking-widest uppercase">{match[1]}</span>
                               <button 
                                onClick={() => handleCopy(String(children))}
                                className="text-[#888] hover:text-white transition-colors"
                               >
                                <Copy size={12} />
                               </button>
                            </div>
                            <SyntaxHighlighter
                              style={vscDarkPlus}
                              language={match[1]}
                              PreTag="div"
                              customStyle={{ margin: 0, padding: '1.5rem', fontSize: '13px' }}
                              {...props}
                            >
                              {String(children).replace(/\n$/, '')}
                            </SyntaxHighlighter>
                          </div>
                        ) : (
                          <code className="bg-[#F0F0F0] px-1.5 py-0.5 rounded text-[#CD2C2C] font-mono text-[0.9em]" {...props}>
                            {children}
                          </code>
                        );
                      }
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>
              </div>

              <div className={cn(
                "flex items-center gap-2 sm:gap-3 mt-3 transition-opacity duration-300",
                message.role === 'user' ? "justify-end sm:opacity-0 group-hover:opacity-100" : "justify-start sm:opacity-0 group-hover:opacity-100"
              )}>
                {message.role === 'user' ? (
                  <>
                     <button 
                      onClick={() => onSetEditing(message.id, message.content)}
                      className="p-2 sm:p-1.5 rounded-lg sm:rounded-md bg-[#F5F5F5] sm:bg-transparent hover:bg-[#F5F5F5] text-[#777] hover:text-[#111] transition-colors"
                      title="Edit message"
                    >
                      <Pencil size={14} className="sm:w-3 sm:h-3" />
                    </button>
                    <button 
                      onClick={() => {
                        useWorkspaceStore.getState().deleteMessage(message.id);
                        toast("Message deleted", {
                          action: {
                            label: "Undo",
                            onClick: () => useWorkspaceStore.getState().undoDelete()
                          }
                        });
                      }}
                      className="p-2 sm:p-1.5 rounded-lg sm:rounded-md bg-red-50 sm:bg-transparent hover:bg-red-100 text-[#777] hover:text-red-500 transition-colors"
                      title="Delete message"
                    >
                      <Trash2 size={14} className="sm:w-3 sm:h-3" />
                    </button>
                  </>
                ) : (
                  <>
                    <button 
                      onClick={() => handleCopy(message.content)}
                      className="flex items-center gap-2 px-3 py-1.5 sm:p-0 rounded-lg sm:rounded-none bg-[#F5F5F5] sm:bg-transparent text-[10px] font-bold uppercase tracking-wider text-[#777] hover:text-[#111] transition-colors"
                    >
                      <Copy size={13} className="sm:w-3 sm:h-3" /> <span className="sm:inline">Copy</span>
                    </button>
                    <button 
                      onClick={() => {
                        const blob = new Blob([message.content], { type: 'text/plain' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `grounded-ai-response-${message.id.slice(0, 8)}.txt`;
                        a.click();
                        URL.revokeObjectURL(url);
                        toast.success("Exported as .txt");
                      }}
                      className="flex items-center gap-2 px-3 py-1.5 sm:p-0 rounded-lg sm:rounded-none bg-[#F5F5F5] sm:bg-transparent text-[10px] font-bold uppercase tracking-wider text-[#777] hover:text-[#111] transition-colors"
                    >
                      <Download size={13} className="sm:w-3 sm:h-3" /> <span className="sm:inline">Export</span>
                    </button>
                    <button 
                      onClick={() => {
                        const md = `### Assistant\n\n${message.content}${message.thought ? `\n\n> Thought: ${message.thought}` : ''}`;
                        navigator.clipboard.writeText(md);
                        toast.success("Copied as Markdown");
                      }}
                      className="hidden sm:flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-[#777] hover:text-[#111] transition-colors"
                    >
                      <FileCode size={13} className="sm:w-3 sm:h-3" /> Share MD
                    </button>
                    <button 
                      onClick={() => {
                        useWorkspaceStore.getState().deleteMessage(message.id);
                        toast("Message deleted", {
                          action: {
                            label: "Undo",
                            onClick: () => useWorkspaceStore.getState().undoDelete()
                          }
                        });
                      }}
                      className="flex items-center gap-2 px-3 py-1.5 sm:p-0 rounded-lg sm:rounded-none bg-red-50 sm:bg-transparent text-[10px] font-bold uppercase tracking-wider text-[#777] hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={13} className="sm:w-3 sm:h-3" /> <span className="sm:inline">Delete</span>
                    </button>
                    {isLast && !isTyping && (
                      <button 
                        onClick={onRegenerate}
                        className="flex items-center gap-2 px-3 py-1.5 sm:p-0 rounded-lg sm:rounded-none bg-[#F5F5F5] sm:bg-transparent text-[10px] font-bold uppercase tracking-wider text-[#777] hover:text-[#111] transition-colors"
                      >
                        <RefreshCw size={13} className="sm:w-3 sm:h-3" /> <span className="sm:inline">Retry</span>
                      </button>
                    )}
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </motion.div>
  );
});

export const MessageList: React.FC<MessageListProps> = ({ 
  messages, 
  isTyping, 
  onStop, 
  onRegenerate,
  onEdit
}) => {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editValue, setEditValue] = React.useState('');
  const [expandedThoughts, setExpandedThoughts] = React.useState<Record<string, boolean>>({});

  const handleEdit = React.useCallback((id: string, content: string) => {
    onEdit(id, content);
    setEditingId(null);
  }, [onEdit]);

  const handleCancelEdit = React.useCallback(() => {
    setEditingId(null);
  }, []);

  const handleSetEditing = React.useCallback((id: string, content: string) => {
    setEditingId(id);
    setEditValue(content);
  }, []);

  const handleSetEditValue = React.useCallback((value: string) => {
    setEditValue(value);
  }, []);

  const toggleThought = React.useCallback((id: string) => {
    setExpandedThoughts(prev => ({ ...prev, [id]: !prev[id] }));
  }, []);

  React.useEffect(() => {
    if (scrollRef.current) {
      const scrollContainer = scrollRef.current.firstElementChild as HTMLElement;
      if (scrollContainer) {
        // Use instant scroll if very close to bottom, otherwise smooth
        const isNearBottom = scrollContainer.scrollHeight - scrollContainer.scrollTop - scrollContainer.clientHeight < 100;
        
        requestAnimationFrame(() => {
          scrollContainer.scrollTo({
            top: scrollContainer.scrollHeight,
            behavior: isNearBottom ? 'instant' : 'smooth'
          });
        });
      }
    }
  }, [messages, isTyping]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 bg-[#FAFAFA] overflow-y-auto">
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl w-full text-center space-y-10"
        >
          <div className="w-24 h-24 bg-[#111] rounded-[2.5rem] flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-black/10 border border-white/10 ring-8 ring-white/50">
            <Sparkles className="text-white" size={40} />
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl font-extrabold tracking-tight text-[#111] sm:text-7xl">Grounded AI</h1>
            <p className="text-[#666] leading-relaxed text-base sm:text-lg max-w-md mx-auto">
              Ready to assist in English, Hindi, Gujarati, or Hinglish.
              Plan your day, draft a message, or simply chat.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
             {["Plan my day", "Write an email", "Explain something in Hindi", "Tell a story in Gujarati", "Help me with Hinglish code comments"].map(prompt => (
               <button 
                key={prompt}
                onClick={() => useWorkspaceStore.getState().addMessage({
                  id: uuidv4(),
                  conversationId: 'default',
                  role: 'user',
                  content: prompt,
                  createdAt: new Date().toISOString()
                })}
                className="px-5 py-2.5 rounded-2xl bg-white border border-[#EEE] text-xs font-bold text-[#555] hover:border-[#111] hover:text-[#111] hover:shadow-lg transition-all active:scale-95"
               >
                 {prompt}
               </button>
             ))}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 relative overflow-hidden bg-white" ref={scrollRef}>
      <div className="h-full overflow-y-auto px-4 sm:px-6 scroll-smooth" style={{ scrollbarWidth: 'thin' }}>
        <div className="max-w-4xl mx-auto py-8 sm:py-16 space-y-10 sm:space-y-16">
        <AnimatePresence initial={false}>
          {messages.map((message, i) => (
            <MessageItem 
              key={message.id}
              message={message}
              isLast={i === messages.length - 1}
              isTyping={isTyping}
              editingId={editingId}
              editValue={editValue}
              expandedThoughts={expandedThoughts}
              onEdit={handleEdit}
              onCancelEdit={handleCancelEdit}
              onSetEditing={handleSetEditing}
              onSetEditValue={handleSetEditValue}
              onToggleThought={toggleThought}
              onRegenerate={onRegenerate}
            />
          ))}
        </AnimatePresence>

        {isTyping && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col gap-3"
          >
             <div className="flex items-center gap-2 mb-1 px-1">
                <div className="p-1.5 rounded-lg bg-[#111] border border-[#111]">
                  <Sparkles size={12} className="text-white" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#999]">
                  Grounded AI is thinking...
                </span>
              </div>
             <div className="flex items-start gap-4">
               <div className="bg-white border border-[#EEE] px-6 py-5 rounded-[24px] rounded-tl-none shadow-sm flex items-center gap-6">
                  <div className="flex gap-2">
                    <span className="w-2 h-2 bg-[#111] rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-2 h-2 bg-[#111] rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-2 h-2 bg-[#111] rounded-full animate-bounce"></span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={onStop} 
                    className="h-8 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider text-[#FF4444] hover:bg-red-50 hover:text-red-600 transition-all border border-transparent hover:border-red-100 shadow-sm"
                  >
                    <Square size={10} className="mr-2 fill-current" /> Stop Generation
                  </Button>
               </div>
             </div>
          </motion.div>
        )}
        </div>
      </div>
    </div>
  );
};
