"use client";

import { motion } from "framer-motion";
import { Home, Dumbbell, ClipboardList, MessageSquare, User, Sparkles, BookOpen } from "lucide-react";

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onboardingCompleted: boolean;
  isSidebar?: boolean;
}

export default function BottomNav({ activeTab, setActiveTab, onboardingCompleted, isSidebar = false }: BottomNavProps) {
  const tabs = [
    { id: "home", label: "Home", icon: <Home className="w-5 h-5" /> },
    { id: "workout", label: "Workout", icon: <Dumbbell className="w-5 h-5" /> },
    { id: "diet", label: "Diet", icon: <ClipboardList className="w-5 h-5" /> },
    { id: "academy", label: "Academy", icon: <BookOpen className="w-5 h-5" /> },
    { id: "chat", label: "AI Coach", icon: <MessageSquare className="w-5 h-5" /> },
    { id: "profile", label: "Profile", icon: <User className="w-5 h-5" /> },
    { id: "premium", label: "Premium", icon: <Sparkles className="w-5 h-5" /> },
  ];

  if (isSidebar) {
    return (
      <div className="w-full glass border border-white/5 rounded-3xl p-4 flex flex-col gap-2 z-50 sticky top-24 relative overflow-hidden">
        {/* Decorative subtle ambient lights */}
        <div className="absolute -top-12 -left-12 w-24 h-24 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>
        
        <div className="px-3 py-2 mb-3 border-b border-white/5 pb-4 hidden md:block">
          <span className="text-[10px] text-primary font-black uppercase tracking-widest block font-mono">Navigation</span>
          <span className="text-xs text-slate-400 font-medium font-outfit mt-0.5">FITCORE Client App</span>
        </div>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-3.5 px-4 py-3.5 rounded-xl w-full relative transition-all duration-200 cursor-pointer text-left ${
                isActive 
                  ? "text-primary font-black bg-white/[0.04] border border-white/5" 
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/[0.02]"
              }`}
            >
              {/* Spring background for sidebar items */}
              {isActive && (
                <motion.span
                  layoutId="active-sidebar-tab-highlight"
                  className="absolute inset-0 bg-primary/5 rounded-xl border border-primary/10 -z-10"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              {tab.icon}
              <span className="text-xs font-extrabold tracking-wide font-outfit">{tab.label}</span>
              
              {/* Action dot reminder for onboarding */}
              {tab.id === "home" && !onboardingCompleted && (
                <span className="absolute right-4 w-2 h-2 bg-blue-500 rounded-full border border-slate-950 animate-pulse" />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  // Mobile Bottom Nav
  const mobileTabs = tabs.filter(tab => tab.id !== "academy" && tab.id !== "premium");

  return (
    <div className="w-[calc(100%-2rem)] mx-auto mb-4 glass border border-white/5 rounded-2xl py-3 px-4 flex justify-around items-center h-16 z-50 relative">
      {mobileTabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center justify-center flex-1 relative transition-all duration-200 cursor-pointer ${
              isActive ? "text-primary font-bold" : "text-slate-400 hover:text-slate-200"
            }`}
          >
            {/* Spring bubble behind active nav icon */}
            {isActive && (
              <motion.span
                layoutId="active-tab-highlight"
                className="absolute w-12 h-9 bg-primary/10 border border-primary/10 rounded-xl -z-10"
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}
            
            <div className="flex flex-col items-center">
              {tab.icon}
              <span className="text-[9px] mt-1 font-semibold leading-none">{tab.label}</span>
            </div>
            
            {/* Action dot reminder */}
            {tab.id === "home" && !onboardingCompleted && (
              <span className="absolute top-0 right-1/2 translate-x-3.5 w-2.5 h-2.5 bg-blue-500 rounded-full border-2 border-slate-950 animate-pulse" />
            )}
          </button>
        );
      })}
    </div>
  );
}
