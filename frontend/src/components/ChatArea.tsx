"use client";

import React, { useEffect, useRef } from "react";
import { FileText, MessageSquare, Bot, User } from "lucide-react";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
}

interface ChatAreaProps {
  hasDocument: boolean;
  learningMode: boolean;
  messages: Message[];
}

export default function ChatArea({ hasDocument, learningMode, messages }: ChatAreaProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <main className="flex-1 overflow-y-auto p-6 bg-gray-900">
      {messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-gray-500 space-y-4">
          {hasDocument ? (
            <>
              <FileText size={48} className="text-blue-500 opacity-50" />
              <p className="text-gray-400">
                Document loaded. {learningMode ? "Ready to test your knowledge!" : "Ask questions about the text."}
              </p>
            </>
          ) : (
            <>
              <MessageSquare size={48} className="opacity-20" />
              <p className="text-gray-400">Upload a PDF to begin.</p>
            </>
          )}
        </div>
      ) : (
        <div className="max-w-4xl mx-auto space-y-6 pb-6">
          {messages.map((msg) => {
            const isUser = msg.role === "user";
            
            return (
              <div 
                key={msg.id} 
                className={`flex gap-4 ${isUser ? "flex-row-reverse" : "flex-row"}`}
              >
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                  isUser ? "bg-blue-600 text-white" : "bg-purple-600 text-white"
                }`}>
                  {isUser ? <User size={16} /> : <Bot size={16} />}
                </div>

                <div className={`max-w-[80%] rounded-2xl px-5 py-3 ${
                  isUser 
                    ? "bg-blue-600 text-white rounded-tr-sm" 
                    : "bg-gray-800 text-gray-100 rounded-tl-sm border border-gray-700"
                }`}>
                  <p className="whitespace-pre-wrap leading-relaxed text-sm">
                    {msg.content}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>
      )}
    </main>
  );
}