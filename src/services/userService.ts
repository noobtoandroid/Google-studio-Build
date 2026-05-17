import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs, orderBy, deleteDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { Conversation, Message } from "../types";

export const UserService = {
  async saveConversation(conversation: Conversation) {
    const docRef = doc(db, "conversations", conversation.id);
    await setDoc(docRef, conversation, { merge: true });
  },

  async getConversations(workspaceId: string) {
    const q = query(
      collection(db, "conversations"), 
      where("workspaceId", "==", workspaceId),
      orderBy("updatedAt", "desc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as Conversation);
  },

  async deleteConversation(id: string) {
    await deleteDoc(doc(db, "conversations", id));
    // Also delete associated messages (ideally via batch or cloud function)
  },

  async saveMessage(message: Message) {
    const docRef = doc(db, "messages", message.id);
    await setDoc(docRef, message, { merge: true });
  },

  async getMessages(conversationId: string) {
    const q = query(
      collection(db, "messages"), 
      where("conversationId", "==", conversationId),
      orderBy("createdAt", "asc")
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as Message);
  },
  async getUserPreferences(userId: string) {
    const docRef = doc(db, "user_preferences", userId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  },

  async setUserPreferences(userId: string, preferences: any) {
    const docRef = doc(db, "user_preferences", userId);
    await setDoc(docRef, {
      userId,
      ...preferences,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  },

  async trackUsagePattern(userId: string, pattern: { type: string; data: any }) {
    const docRef = doc(db, "user_preferences", userId);
    const docSnap = await getDoc(docRef);
    const currentData = docSnap.exists() ? docSnap.data() : { usagePatterns: {} };
    
    const usagePatterns = currentData.usagePatterns || {};
    const type = pattern.type;
    
    if (!usagePatterns[type]) {
      usagePatterns[type] = [];
    }
    
    usagePatterns[type].push({
      ...pattern.data,
      timestamp: new Date().toISOString()
    });

    // Keep only last 20 patterns to avoid doc size limits
    if (usagePatterns[type].length > 20) {
      usagePatterns[type] = usagePatterns[type].slice(-20);
    }

    await setDoc(docRef, { usagePatterns }, { merge: true });
  }
};
