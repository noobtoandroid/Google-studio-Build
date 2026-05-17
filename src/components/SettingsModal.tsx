import React from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { Key, Globe, Brain, Shield, Puzzle, ExternalLink, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface SettingsModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onOpenChange }) => {
  const { apiKeys, setApiKey, syncPreferences, userPreferences, updateUserPreferences } = useWorkspaceStore();
  const [localKeys, setLocalKeys] = React.useState(apiKeys);

  React.useEffect(() => {
    setLocalKeys(apiKeys);
  }, [apiKeys, isOpen]);

  const handleSave = async () => {
    Object.entries(localKeys).forEach(([provider, key]) => {
      setApiKey(provider, key);
    });
    await syncPreferences();
    toast.success("Settings saved successfully");
    onOpenChange(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px] gap-0 p-0 overflow-hidden rounded-[24px] border-none shadow-2xl">
        <DialogHeader className="p-8 pb-4">
          <DialogTitle className="text-2xl font-bold tracking-tight text-[#111]">Platform Settings</DialogTitle>
          <DialogDescription className="text-sm text-[#888]">
            Configure your global AI experience, plugins, and intelligence patterns.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="keys" className="w-full">
          <div className="px-8 border-b border-[#EEE]">
            <TabsList className="bg-transparent h-12 w-full justify-start gap-8 p-0">
              {['keys', 'local', 'plugins', 'learning'].map((tab) => (
                <TabsTrigger 
                  key={tab}
                  value={tab} 
                  className="data-[state=active]:bg-transparent data-[state=active]:border-b-2 data-[state=active]:border-[#111] rounded-none px-0 h-full text-[11px] font-bold uppercase tracking-widest transition-all data-[state=active]:text-[#111] text-[#999] hover:text-[#555]"
                >
                  <div className="flex items-center gap-2">
                    {tab === 'keys' && <Key size={14} />}
                    {tab === 'local' && <Globe size={14} />}
                    {tab === 'plugins' && <Puzzle size={14} />}
                    {tab === 'learning' && <Brain size={14} />}
                    <span className="mb-[1px]">{tab === 'keys' ? 'API Keys' : tab === 'local' ? 'Local LLM' : tab.charAt(0).toUpperCase() + tab.slice(1)}</span>
                  </div>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          <div className="px-8 py-6 h-[450px] overflow-y-auto">
            <TabsContent value="keys" className="m-0 space-y-6">
              <div className="space-y-5">
                {[
                  { id: 'gemini', label: 'Google Gemini API Key', placeholder: 'Enter Gemini API key...', key: 'gemini' },
                  { id: 'openai', label: 'OpenAI API Key', placeholder: 'sk-...', key: 'openai' },
                  { id: 'anthropic', label: 'Anthropic API Key', placeholder: 'sk-ant-...', key: 'anthropic' }
                ].map((input) => (
                  <div key={input.id} className="grid gap-2">
                    <Label htmlFor={input.id} className="text-[11px] font-bold text-[#555] uppercase tracking-wider">{input.label}</Label>
                    <div className="relative">
                      <Input 
                        id={input.id} 
                        type="password" 
                        placeholder={input.placeholder}
                        value={localKeys[input.key as keyof typeof localKeys] || ''}
                        onChange={(e) => setLocalKeys({...localKeys, [input.key]: e.target.value})}
                        className="bg-[#F9F9F9] border-[#EEE] h-11 rounded-xl focus:ring-2 focus:ring-[#00000005] transition-all"
                      />
                      {input.id === 'gemini' && (
                        <div className="absolute right-3 top-3">
                          <Shield size={14} className="text-[#CCC]" />
                        </div>
                      )}
                    </div>
                    {input.id === 'gemini' && <p className="text-[10px] text-[#999]">Using system default key unless overridden.</p>}
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="local" className="m-0 space-y-5">
              <div className="grid gap-5">
                <div className="grid gap-2">
                  <Label htmlFor="ollama-url" className="text-[11px] font-bold text-[#555] uppercase tracking-wider">Ollama Server URL</Label>
                  <Input 
                    id="ollama-url" 
                    placeholder="http://localhost:11434" 
                    className="bg-[#F9F9F9] border-[#EEE] h-11 rounded-xl"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="ollama-model" className="text-[11px] font-bold text-[#555] uppercase tracking-wider">Default Local Model</Label>
                  <Input 
                    id="ollama-model" 
                    placeholder="llama3" 
                    className="bg-[#F9F9F9] border-[#EEE] h-11 rounded-xl"
                  />
                </div>
                <div className="p-5 bg-[#F9F9F9] rounded-2xl border border-[#EEE] border-dashed">
                  <h4 className="text-[11px] font-bold uppercase tracking-widest mb-3 flex items-center gap-2">
                    <Globe size={14} /> Setup Instructions
                  </h4>
                  <ul className="text-[11px] text-[#666] leading-[1.8] list-disc pl-4">
                    <li>Install Ollama from <a href="https://ollama.com" className="text-[#111] font-bold underline">ollama.com</a></li>
                    <li>Fire up your terminal and run <code className="bg-[#EEE] px-1 rounded">ollama run llama3.1</code></li>
                    <li>The system will automatically detect the local endpoint.</li>
                  </ul>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="plugins" className="m-0 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                {[
                  { id: 'web-search', name: 'Web Search', desc: 'Real-time grounding via Google Search', active: true, icon: Globe },
                  { id: 'python-exec', name: 'Python Sandbox', desc: 'Secure code execution and data-viz', active: true, icon: Zap },
                  { id: 'git-sync', name: 'GitHub Sync', desc: 'Auto-sync assets to repositories', active: false, icon: ExternalLink },
                  { id: 'custom-skill', name: 'Custom Skills', desc: 'High-level behavioral reasoning chains', active: false, icon: Puzzle }
                ].map((plugin) => (
                  <div key={plugin.id} className="p-5 rounded-2xl border border-[#EEE] bg-white group hover:border-[#111] transition-all cursor-pointer">
                    <div className="flex items-center justify-between mb-3">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 duration-300",
                        plugin.active ? "bg-[#111] text-white" : "bg-[#F5F5F5] text-[#999]"
                      )}>
                        <plugin.icon size={20} />
                      </div>
                      <div className={cn(
                        "text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest",
                        plugin.active ? "bg-green-100 text-green-700" : "bg-[#EEE] text-[#999]"
                      )}>
                        {plugin.active ? "Ready" : "Beta"}
                      </div>
                    </div>
                    <h4 className="text-xs font-bold text-[#111] mb-1.5">{plugin.name}</h4>
                    <p className="text-[10px] text-[#888] leading-relaxed line-clamp-2">{plugin.desc}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
            
            <TabsContent value="learning" className="m-0 space-y-6">
               <div className="space-y-6">
                 <div className="grid gap-2">
                   <Label className="text-[11px] font-bold text-[#555] uppercase tracking-wider">Technical Persona Depth</Label>
                   <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'creative', label: 'Creative', desc: 'Inspired & Fluid' },
                        { id: 'balanced', label: 'Balanced', desc: 'Standard Logic' },
                        { id: 'precise', label: 'Ultra-Precise', desc: 'Deterministic' }
                      ].map((depth) => (
                        <button
                          key={depth.id}
                          onClick={() => updateUserPreferences({ technicalDepth: depth.id })}
                          className={cn(
                            "p-4 rounded-2xl border text-left transition-all",
                            userPreferences.technicalDepth === depth.id 
                              ? "border-[#111] bg-[#111] text-white" 
                              : "border-[#EEE] bg-white text-[#555] hover:border-[#CCC]"
                          )}
                        >
                          <p className="text-[10px] font-bold uppercase tracking-widest mb-1">{depth.label}</p>
                          <p className={cn("text-[9px]", userPreferences.technicalDepth === depth.id ? "text-white/60" : "text-[#999]")}>{depth.desc}</p>
                        </button>
                      ))}
                   </div>
                 </div>

                 <div className="p-6 bg-[#F9F9F9] rounded-[32px] border border-dashed border-[#DDD] text-center">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg shadow-black/5 mx-auto mb-4 animate-pulse">
                       <Brain size={32} className="text-[#111]" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-sm font-bold text-[#111]">Intelligence Synthesis</h3>
                      <p className="text-[10px] text-[#888] max-w-[280px] mx-auto leading-relaxed">
                        Workspace adapts based on your project vocabulary.
                      </p>
                    </div>
                    <div className="flex gap-2 justify-center mt-6">
                      <Button variant="outline" className="text-[9px] font-bold uppercase tracking-widest rounded-xl h-8 border-[#DDD]">Export Logic Map</Button>
                      <Button variant="outline" className="text-[9px] font-bold uppercase tracking-widest rounded-xl h-8 border-red-100 text-red-500 hover:bg-red-50">Reset Patterns</Button>
                    </div>
                 </div>
               </div>
            </TabsContent>
          </div>
        </Tabs>

        <DialogFooter className="p-8 bg-[#F9F9F9] border-t border-[#EEE] flex items-center justify-between">
          <div className="flex items-center gap-2 text-[#999]">
             <Shield size={12} />
             <span className="text-[10px] font-medium">All data is encrypted end-to-end</span>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" onClick={() => onOpenChange(false)} className="text-xs font-bold rounded-xl h-10 px-6">Cancel</Button>
            <Button onClick={handleSave} className="bg-[#111] hover:bg-[#000] text-white text-xs font-bold rounded-xl h-10 px-8 shadow-lg shadow-black/10 transition-all active:scale-95">Save Preferences</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
