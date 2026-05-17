import React from 'react';
import { Layout } from './components/Layout';
import { ChatInterface } from './features/chat/components/ChatInterface';
import { useWorkspaceStore } from './stores/useWorkspaceStore';
import { auth } from './lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';
import { UserService } from './services/userService';
import { v4 as uuidv4 } from 'uuid';

export default function App() {
  const { workspaces, setWorkspaces, setActiveWorkspace, setConversations, setUser, updateUserPreferences, setApiKey, user } = useWorkspaceStore();

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (authUser) => {
      setUser(authUser);
      if (authUser) {
        const prefs = await UserService.getUserPreferences(authUser.uid);
        if (prefs) {
          updateUserPreferences(prefs);
          if (prefs.apiKeys) {
            Object.entries(prefs.apiKeys).forEach(([provider, key]) => {
              setApiKey(provider, key as string);
            });
          }
        }
      }
    });

    return () => unsubscribe();
  }, [setUser, updateUserPreferences, setApiKey]);

  React.useEffect(() => {
    if (workspaces.length > 0) return;

    // Initial Mock Data if nothing exists
    const workspaceId = uuidv4();
    const mockWorkspaces = [
      {
        id: workspaceId,
        name: 'Research: Future of AI',
        ownerId: 'default',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        isPinned: true
      }
    ];

    setWorkspaces(mockWorkspaces);
    setActiveWorkspace(workspaceId);
  }, [workspaces.length, setWorkspaces, setActiveWorkspace]);

  return (
    <Layout>
      <ChatInterface />
    </Layout>
  );
}
