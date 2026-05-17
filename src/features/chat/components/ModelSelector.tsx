import React from 'react';
import { Cpu, Zap, BrainCircuit, Activity, Sparkles, Settings } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { cn } from '@/lib/utils';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

export const ModelSelector: React.FC = () => {
  const { activeModel, setActiveModel, isDraftingMode, setDraftingMode } = useWorkspaceStore();

  const models = [
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', provider: 'gemini', icon: <Zap size={14} className="text-blue-500" /> },
    { id: 'gemini-3-flash-preview', name: 'Gemini 3 Preview', provider: 'gemini', icon: <Cpu size={14} className="text-purple-500" /> },
    { id: 'gpt-4o', name: 'GPT-4o', provider: 'openai', icon: <Activity size={14} className="text-green-500" /> },
    { id: 'auto', name: 'Auto-Routing (Best Model)', provider: 'gemini', icon: <Sparkles size={14} className="text-yellow-500" /> },
  ];

  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger className={cn(
          buttonVariants({ variant: "outline", size: "sm" }), 
          "h-8 gap-2 bg-white border-[#E5E5E5] text-xs font-medium cursor-pointer"
        )}>
          {activeModel.modelId === 'auto' ? <Sparkles size={14} className="text-yellow-500" /> : models.find(m => m.id === activeModel.modelId)?.icon}
          {activeModel.modelId === 'auto' ? "Auto-Select" : models.find(m => m.id === activeModel.modelId)?.name}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuLabel className="text-[10px] uppercase text-[#888]">Professional Models</DropdownMenuLabel>
          {models.map((m) => (
            <DropdownMenuItem 
              key={m.id} 
              onClick={() => setActiveModel({ provider: m.provider as any, modelId: m.id })}
              className="gap-2 text-xs"
            >
              {m.icon}
              {m.name}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-[10px] uppercase text-[#888]">Configuration</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => alert('API Key settings coming soon in the main settings panel.')} className="gap-2 text-xs">
             <Settings size={14} />
             Setup API Keys
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-[10px] uppercase text-[#888]">Local / Offline</DropdownMenuLabel>
          <DropdownMenuItem onClick={() => setActiveModel({ provider: 'ollama', modelId: 'llama3', baseUrl: 'http://localhost:11434' })} className="gap-2 text-xs">
             <BrainCircuit size={14} className="text-orange-500" />
             Ollama (Local Llama 3)
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => setDraftingMode(!isDraftingMode)}
        className={cn(
          "h-8 px-3 text-[10px] uppercase tracking-wider font-bold transition-all",
          isDraftingMode 
            ? "bg-[#111] text-white hover:bg-[#333]" 
            : "bg-[#F0F0F0] text-[#888] hover:bg-[#E5E5E5]"
        )}
      >
        Drafting Mode {isDraftingMode ? "ON" : "OFF"}
      </Button>
    </div>
  );
};
