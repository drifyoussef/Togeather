import { useCallback, useEffect, useMemo, useState } from "react";

export interface ChatMessage {
  _id: string;
  content: string;
  createdAt: string;
  sender: { _id: string; firstname?: string } | null;
  receiver: { _id: string; firstname?: string } | null;
}

// Messages de l'utilisateur connecté (pour les aperçus de conversations)
export const useMyMessages = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loaded, setLoaded] = useState(false);
  const me = localStorage.getItem("currentUserId");

  const refresh = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token || !me) {
      setLoaded(true);
      return;
    }
    try {
      const response = await fetch(`${process.env.REACT_APP_API_URL}/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data: ChatMessage[] = await response.json();
      setMessages(
        data.filter((m) => m.sender?._id === me || m.receiver?._id === me)
      );
    } catch (error) {
      console.error("Error fetching messages:", error);
    } finally {
      setLoaded(true);
    }
  }, [me]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Dernier message échangé avec chaque personne
  const lastByUser = useMemo(() => {
    const map: Record<string, ChatMessage> = {};
    for (const m of messages) {
      const other = m.sender?._id === me ? m.receiver?._id : m.sender?._id;
      if (!other) continue;
      if (!map[other] || new Date(m.createdAt) > new Date(map[other].createdAt)) {
        map[other] = m;
      }
    }
    return map;
  }, [messages, me]);

  return { messages, lastByUser, loaded, refresh, me };
};
