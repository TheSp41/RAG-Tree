"use client";

import React from "react";
import { SignInButton, UserButton} from "@clerk/nextjs"; // Updated imports
import { GraduationCap, PanelLeft } from "lucide-react"; 

interface TopBarProps {
  chatTitle: string;
  learningMode: boolean;
  onToggleLearningMode: () => void;
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}

export default function TopBar({ 
  chatTitle, 
  learningMode, 
  onToggleLearningMode,
  isSidebarOpen,
  onToggleSidebar
}: TopBarProps) {
  return (
    <header className="h-16 border-b border-gray-800 bg-gray-900 flex items-center justify-between px-6 shrink-0 transition-all duration-300">
      
      <div className="flex items-center gap-3 overflow-hidden">
        {/* Only show the open button if the sidebar is closed */}
        {!isSidebarOpen && (
          <button 
            onClick={onToggleSidebar}
            className="flex items-center justify-center w-10 h-10 text-gray-400 hover:text-gray-200 hover:bg-gray-800 rounded-lg transition-colors shrink-0"
            title="Open sidebar"
          >
            <PanelLeft size={20} />
          </button>
        )}
        
        <h2 className="font-semibold text-gray-100 truncate pr-4">
          {chatTitle}
        </h2>
      </div>

      
      <div className="flex items-center gap-3 shrink-0">
        <span className={`text-sm font-medium transition-colors ${learningMode ? "text-purple-400" : "text-gray-400"}`}>
          Learning Mode
        </span>
        <button 
          onClick={onToggleLearningMode}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
            learningMode ? "bg-purple-600" : "bg-gray-700"
          }`}
        >
          <span 
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              learningMode ? "translate-x-6" : "translate-x-1"
            }`} 
          />
        </button>
        <GraduationCap size={20} className={learningMode ? "text-purple-400" : "text-gray-500"} />
      <UserButton />
      </div>
      
    </header>
  );
}