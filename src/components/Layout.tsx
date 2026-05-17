import React from 'react';
import { Sidebar } from '@/features/workspace/components/Sidebar';
import { WorkspaceHeader } from '@/features/workspace/components/WorkspaceHeader';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { FileText, Cpu, Info } from 'lucide-react';
import { useWorkspaceStore } from '@/stores/useWorkspaceStore';
import { Button } from '@/components/ui/button';
import { ArtifactPanel } from '@/features/artifacts/components/ArtifactPanel';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { rightPanelVisible, activeArtifact, setActiveArtifact } = useWorkspaceStore();

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full bg-[#FAFAFA] overflow-hidden font-sans relative">
        <div className="hidden md:flex h-full">
          <Sidebar aria-label="Main Sidebar" />
        </div>
        <main className="flex-1 flex flex-col min-w-0 h-full relative overflow-hidden">
          <WorkspaceHeader />
          <div className="flex-1 flex overflow-hidden">
            <div className="flex-1 flex flex-col overflow-hidden border-r border-[#E5E5E5]">
              {children}
            </div>
            
            {rightPanelVisible && <ArtifactPanel />}
          </div>
        </main>
        <Toaster position="bottom-right" />
      </div>
    </TooltipProvider>
  );
};
