"use client";

import React, { useEffect, useState } from "react";
import { Plus, MessageSquare, Loader2, FileText, Search, PanelRight } from "lucide-react";

export type ChatData = {
  id: string;
  title: string;
  document_id: string;
  createdAt: string;
};

interface SidebarProps {
  activeChatId: string | null;
  onNewChat: () => void;
  onSelectChat: (chatId: string, documentId: string, title: string) => void;
  isOpen: boolean;
  chatsUpdated?: any[]; // Prop to trigger re-fetch
  onToggleSidebar: () => void;
}

export default function Sidebar({ activeChatId, onNewChat, onSelectChat, isOpen, chatsUpdated, onToggleSidebar }: SidebarProps) {
  const [chats, setChats] = useState<ChatData[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchChats = async () => {
      setIsLoading(true);
      try {
        const response = await fetch("/api/chatData"); 
        if (!response.ok) {
          let errorData;
          try {
            errorData = await response.json();
          } catch (jsonError) {
            errorData = await response.text();
          }
          setError(`Failed to load chats: ${typeof errorData === 'string' ? errorData : errorData.message || errorData.detail || 'Unknown error'}`);
        } else {
          const json = await response.json();
          if (json.success) setChats(json.data);
          else setError(json.message || "Failed to load chats");
        }
      } catch (err) {
        setError("Network error occurred");
      } finally {
        setIsLoading(false);
      }
    };
    fetchChats();
  }, [chatsUpdated]);

  return (
    <div 
      // Smooth width transition based on isOpen state
      className={`${
        isOpen ? "w-72 border-r border-gray-800" : "w-0 border-r-0"
      } bg-gray-950 text-gray-100 flex flex-col h-full shrink-0 transition-all duration-300 overflow-hidden`}
    >
      {/* Inner wrapper ensures text doesn't squish during transition */}
      <div className="w-72 flex flex-col h-full">
        
        {/* Header Buttons */}
        <div className="p-3 flex items-center gap-2">
          <button 
            onClick={onNewChat}
            className="flex-1 flex items-center gap-2 h-10 text-sm text-gray-200 bg-transparent hover:bg-gray-800 px-3 rounded-lg border border-gray-700 transition-colors font-medium"
          >
            <Plus size={18} />
            New chat
          </button>
          
          <button className="flex items-center justify-center w-10 h-10 text-gray-200 bg-transparent hover:bg-gray-800 rounded-lg border border-gray-700 transition-colors shrink-0">
            <Search size={18} />
          </button>
          
          {/* Toggle Button */}
          <button 
            onClick={onToggleSidebar}
            className="flex items-center justify-center w-10 h-10 text-gray-200 bg-transparent hover:bg-gray-800 rounded-lg border border-gray-700 transition-colors shrink-0"
            title="Close sidebar"
          >
            <PanelRight size={18} />
          </button>
        </div>

        {/* Chat List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 px-2">
            Recent Chats
          </div>
          {isLoading && (
            <div className="flex items-center justify-center py-6 text-gray-500">
              <Loader2 size={24} className="animate-spin" />
            </div>
          )}
          {error && !isLoading && (
            <div className="px-3 py-2 text-sm text-red-400 bg-red-950/30 rounded-lg">{error}</div>
          )}
          {!isLoading && !error && chats.length === 0 && (
            <div className="text-center text-gray-500 text-sm mt-6">No recent chats found.</div>
          )}
          {!isLoading && chats.map((chat) => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat.id, chat.document_id, chat.title)}
              className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-left transition-colors ${
                activeChatId === chat.id 
                  ? "bg-gray-800 text-white" 
                  : "text-gray-400 hover:bg-gray-800 hover:text-gray-200"
              }`}
            >
              <MessageSquare size={18} className="flex-shrink-0" />
              <span className="truncate text-sm flex-1">{chat.title}</span>
              <FileText size={14} className="text-blue-400 flex-shrink-0 opacity-75" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}