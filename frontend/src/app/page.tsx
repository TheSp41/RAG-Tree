"use client";

import React, { useState, useEffect } from "react";
import { BrainCircuit } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import ChatArea, { Message } from "@/components/ChatArea";
import MessageInput from "@/components/MessageInput";
import { RedirectToSignIn,useAuth } from "@clerk/nextjs";
export default function ChatLayout() {
  
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeDocumentId, setActiveDocumentId] = useState<string | null>(null);
  const [activeChatTitle, setActiveChatTitle] = useState<string>("Untitled");
  
  const [learningMode, setLearningMode] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [isFetchingQuestions, setIsFetchingQuestions] = useState<boolean>(false);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [isSending, setIsSending] = useState<boolean>(false);
  const [chats, setChats] = useState<any[]>([]); // To refresh sidebar
  const { isLoaded, userId } = useAuth();

  if (!isLoaded) {
    return (
  <div className="flex min-h-screen w-full items-center justify-center bg-slate-950">
    <div className="flex flex-col items-center gap-4 p-8 rounded-2xl bg-slate-900/50 border border-blue-500/20 backdrop-blur-md shadow-lg shadow-blue-950/40">
      {/* Animated blue spinner */}
      <div className="relative h-10 w-10">
        <div className="absolute inset-0 rounded-full border-4 border-blue-500/20"></div>
        <div className="absolute inset-0 rounded-full border-4 border-blue-500 border-t-transparent animate-spin"></div>
      </div>
      
      {/* Styled text */}
      <p className="text-sm font-medium tracking-wide text-blue-200/80 animate-pulse">
        Loading...
      </p>
    </div>
  </div>
);
  }
  if (!userId) {
    return <RedirectToSignIn />;
  }
  const handleNewChat = () => {
    setActiveChatId(null);
    setActiveDocumentId(null);
    setActiveChatTitle("New Untitled");
    setMessages([]);
    setQuizQuestions([]);
  };

  const handleSelectChat = async (chatId: string, documentId: string, title: string) => {
    setActiveChatId(chatId);
    setActiveDocumentId(documentId);
    setActiveChatTitle(title);
    setMessages([]); // Clear existing messages
    setQuizQuestions([]);

    // Fetch message history for the selected chat
    try {
      const response = await fetch(`/api/chats/${chatId}/messages`);
      if (!response.ok) {
        const errorText = await response.text();
        let errorData: any;
        try {
          errorData = JSON.parse(errorText);
        } catch (jsonError) {
          errorData = errorText;
        }
        console.error("Failed to fetch messages:", errorData);
        setMessages((prev) => [...prev, { id: Date.now().toString(), role: "assistant", content: `Failed to load chat history: ${typeof errorData === 'string' ? errorData : errorData.detail || 'Unknown error'}` }]);
      } else {
        const data = await response.json();
        if (data.success) {
          setMessages(data.messages);
        } else {
          console.error("Failed to fetch messages:", data.error);
          setMessages((prev) => [...prev, { id: Date.now().toString(), role: "assistant", content: `Failed to load chat history: ${data.error || 'Unknown error'}` }]);
        }
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const handleFileUpload = async (file: File) => {
    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("/api/uploadPdf", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        let errorData: any;
        try {
          errorData = JSON.parse(errorText);
        } catch (jsonError) {
          errorData = errorText;
        }
        console.error("File upload failed:", errorData);
        // Optionally, display a user-friendly error message to the user
        setMessages((prev) => [...prev, { id: Date.now().toString(), role: "assistant", content: `File upload failed: ${typeof errorData === 'string' ? errorData : errorData.detail || 'Unknown error'}` }]);
        return; // Stop further processing
      }

      const data = await response.json(); // This line will only be reached if response.ok is true

      setActiveDocumentId(data.documentId);
      setActiveChatId(data.chatId);
      setActiveChatTitle(data.title);
      setMessages([]);
      setQuizQuestions([]);
      // Refresh sidebar
      const res = await fetch("/api/chatData");
      const chatData = await res.json();
      if (chatData.success) setChats(chatData.data);
    } catch (error) {
      console.error("Error during file upload:", error);
      setMessages((prev) => [...prev, { id: Date.now().toString(), role: "assistant", content: `An unexpected error occurred during file upload` }]);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!activeChatId || !text.trim()) return;
    setIsSending(true);

    const newUserMsg: Message = { id: Date.now().toString(), role: "user", content: text };
    setMessages((prev) => [...prev, newUserMsg]);

    const aiResponseMsg: Message = { id: (Date.now() + 1).toString(), role: "assistant", content: "" };
    setMessages((prev) => [...prev, aiResponseMsg]);

    try {
      const response = await fetch('/api/promptText', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, chatId: activeChatId, documentId: activeDocumentId, learningMode }),
      });

      if (!response.body) return;
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value);
        setMessages(prev => prev.map(msg => 
          msg.id === aiResponseMsg.id ? { ...msg, content: msg.content + chunk } : msg
        ));
      }
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => prev.map(msg => 
        msg.id === aiResponseMsg.id ? { ...msg, content: "Sorry, something went wrong." } : msg
      ));
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleLearningMode = async () => {
    const newLearningMode = !learningMode;
    setLearningMode(newLearningMode);

    if (newLearningMode && activeDocumentId && quizQuestions.length === 0) {
      setIsFetchingQuestions(true);
      try {
        const response = await fetch('/api/quiz', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ documentId: activeDocumentId }),
        });
        const data = await response.json();
        if (response.ok && data.success) {
          setQuizQuestions(data.questions);
        } else {
          console.error("Failed to fetch quiz questions:", data.message || 'Unknown error');
          setMessages((prev) => [...prev, { id: Date.now().toString(), role: "assistant", content: `Failed to load quiz questions: ${data.message || 'Unknown error'}` }]);
        }
      } catch (error) {
        console.error("Error fetching quiz questions:", error);
        setMessages((prev) => [...prev, { id: Date.now().toString(), role: "assistant", content: `An unexpected error occurred while fetching quiz questions.` }]);
      } finally {
        setIsFetchingQuestions(false);
      }
    } else if (!newLearningMode) {
      // Optionally clear questions when turning off learning mode
      // setQuizQuestions([]);
    }
  };

  const handleQuestionClick = (question: string) => {
    handleSendMessage(question);
  };

  const handleToggleSidebar = () => setIsSidebarOpen((prev) => !prev);

  const hasDocument = Boolean(activeDocumentId);

  return (
    <div className="flex h-screen w-full bg-gray-900 text-gray-100 font-sans selection:bg-blue-500 selection:text-white overflow-hidden">
      <Sidebar 
        activeChatId={activeChatId} 
        onNewChat={handleNewChat} 
        onSelectChat={handleSelectChat} 
        isOpen={isSidebarOpen}
        chatsUpdated={chats}
        onToggleSidebar={handleToggleSidebar}
      />

      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        <TopBar 
          chatTitle={activeChatTitle} 
          learningMode={learningMode} 
          onToggleLearningMode={handleToggleLearningMode} 
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={handleToggleSidebar}
        />
        
        {learningMode && hasDocument ? (
          <div className="flex-1 overflow-y-auto p-6">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-center gap-3 mb-6">
                <BrainCircuit className="text-purple-400" size={28} />
                <h2 className="text-2xl font-semibold text-gray-100">Quiz Time!</h2>
              </div>
              <p className="text-gray-400 mb-8">Select a question to see the answer.</p>
              {isFetchingQuestions ? (
                <div className="text-center text-gray-400">Generating questions...</div>
              ) : (
                <div className="space-y-3">
                  {quizQuestions.map((q, index) => (
                    <button
                      key={index}
                      onClick={() => handleQuestionClick(q.question)}
                      className="w-full text-left p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors text-gray-200"
                    >
                      {q.question}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <ChatArea hasDocument={hasDocument} learningMode={learningMode} messages={messages} />
        )}
        <MessageInput 
          hasDocument={hasDocument} 
          learningMode={learningMode}
          onFileUpload={handleFileUpload}
          isUploading={isUploading}
          isSending={isSending}
          onSendMessage={handleSendMessage}
        />
      </div>
    </div>
  );
}