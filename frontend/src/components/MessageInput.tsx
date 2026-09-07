"use client";

import React, { useState, useRef } from "react";
import { ArrowUp, Plus, Loader2 } from "lucide-react"

interface MessageInputProps {
  hasDocument: boolean;
  learningMode: boolean;
  onFileUpload: (file: File) => void;
  onSendMessage: (text: string) => void;
  isUploading: boolean;
  isSending: boolean;
}

export default function MessageInput({ 
  hasDocument, 
  learningMode, 
  onFileUpload, 
  onSendMessage,
  isUploading,
  isSending
}: MessageInputProps) {
  const [inputText, setInputText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileUpload(file);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText);
    setInputText("");
  };

  return (
    <footer className="p-6 bg-gray-900 shrink-0">
      <div className="max-w-4xl mx-auto flex items-center gap-3 bg-[#373839] rounded-full pl-5 pr-2 py-2 shadow-sm focus-within:ring-1 focus-within:ring-gray-600">
        <input 
          type="file" 
          accept=".pdf" 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleFileChange}
        />
        <button 
          onClick={() => fileInputRef.current?.click()}
          disabled={hasDocument || isUploading}
          className={`flex items-center justify-center transition-colors shrink-0 ${
            hasDocument || isUploading
              ? "text-gray-600 cursor-not-allowed" 
              : "text-gray-400 hover:text-gray-200 cursor-pointer"
          }`}
          title={hasDocument ? "Document already uploaded" : (isUploading ? "Uploading..." : "Upload PDF")}
        >
          {isUploading ? <Loader2 size={24} className="animate-spin" /> : <Plus size={24} />}
        </button>

        <textarea
          disabled={!hasDocument || isSending}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder={
            !hasDocument ? "Upload a document to begin" :
            (learningMode ? "Answer the question..." : "Ask anything")
          }
          className="flex-1 max-h-32 min-h-6 bg-transparent border-none resize-none focus:outline-none px-2 py-2 text-gray-100 placeholder-gray-400 text-base leading-relaxed"
          rows={1}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSend();
            }
          }}
        />

        <button 
          onClick={handleSend}
          disabled={!inputText.trim() || isSending || !hasDocument}
          className="w-10 h-10 flex items-center justify-center bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0"
        >
          {isSending ? <Loader2 size={20} className="animate-spin" /> : <ArrowUp size={20} strokeWidth={2.5} />}
        </button>
      </div>
    </footer>
  );
}