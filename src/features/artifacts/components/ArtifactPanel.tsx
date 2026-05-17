import React from 'react';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { Artifact } from '@/types';
import { 
  X, 
  Maximize2, 
  Minimize2, 
  Download, 
  Copy, 
  Check, 
  Code, 
  FileText,
  Share2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

export const ArtifactPanel: React.FC = () => {
  const { activeArtifact, setActiveArtifact } = useWorkspaceStore();
  const [isMaximized, setIsMaximized] = React.useState(false);
  const [isCopied, setIsCopied] = React.useState(false);

  if (!activeArtifact) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeArtifact.content);
    setIsCopied(true);
    toast.success("Artifact content copied");
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([activeArtifact.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeArtifact.title.toLowerCase().replace(/\s+/g, '_')}.${activeArtifact.language || 'txt'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("File download started");
  };

  return (
    <div className={cn(
      "flex flex-col bg-white border-l border-[#E5E5E5] transition-all duration-500 ease-in-out z-40",
      isMaximized ? "fixed inset-0 z-50 w-full h-full" : "fixed inset-0 md:relative md:inset-auto w-full md:w-[500px] h-full"
    )}>
      <div className="h-14 px-4 border-b border-[#E5E5E5] flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#111] flex items-center justify-center">
            {activeArtifact.type === 'code' ? <Code className="text-white" size={16} /> : <FileText className="text-white" size={16} />}
          </div>
          <div className="flex flex-col">
             <h3 className="text-xs font-bold text-[#111] uppercase tracking-tight truncate max-w-[200px]">
              {activeArtifact.title}
             </h3>
             <span className="text-[10px] text-[#888] font-mono tracking-tighter uppercase">
               {activeArtifact.language || activeArtifact.type} • v{activeArtifact.version}
             </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-[#888]" onClick={handleCopy}>
            {isCopied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-[#888]" onClick={handleDownload}>
            <Download size={16} />
          </Button>
          <Separator orientation="vertical" className="h-4 mx-1" />
          <Button variant="ghost" size="icon" className="h-8 w-8 text-[#888]" onClick={() => setIsMaximized(!isMaximized)}>
            {isMaximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8 text-[#888] hover:bg-[#FFF0F0] hover:text-[#FF4444]" onClick={() => setActiveArtifact(null)}>
            <X size={16} />
          </Button>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-[#1E1E1E]">
        <SyntaxHighlighter
          style={vscDarkPlus}
          language={activeArtifact.language || 'text'}
          width="100%"
          customStyle={{ 
            margin: 0, 
            padding: '2rem', 
            borderRadius: 0, 
            fontSize: '14px',
            lineHeight: '1.6',
            minHeight: '100%',
            background: 'transparent'
          }}
        >
          {activeArtifact.content}
        </SyntaxHighlighter>
      </div>
      
      {activeArtifact.type === 'component' && (
        <div className="h-10 bg-[#F9F9F9] border-t border-[#E5E5E5] px-4 flex items-center justify-between">
           <span className="text-[10px] font-bold text-[#999] uppercase tracking-widest">Preview Mode Available</span>
           <Button variant="link" className="text-[10px] uppercase font-bold tracking-widest text-[#111]">Switch to GUI</Button>
        </div>
      )}
    </div>
  );
};

const Separator = ({ className, orientation = 'horizontal' }: { className?: string, orientation?: 'horizontal' | 'vertical' }) => (
  <div className={cn(
    "bg-[#EEE]",
    orientation === 'horizontal' ? "h-[1px] w-full" : "w-[1px] h-full",
    className
  )} />
);
