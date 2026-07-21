"use client";

import { motion } from "framer-motion";
import { Home, ClipboardList, MessageSquare, Dumbbell, Calendar, Zap, Sparkles, Users, TrendingUp } from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onboardingCompleted: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, onboardingCompleted }: SidebarProps) {
  const menuItems = [
    { id: "home", label: "Dashboard", icon: <Home className="w-4 h-4" /> },
    { id: "onboarding", label: "Onboarding Wizard", icon: <ClipboardList className="w-4 h-4" /> },
    { id: "chat", label: "AI Coach Chat", icon: <MessageSquare className="w-4 h-4" /> },
    { id: "workout", label: "Workout Planner", icon: <Dumbbell className="w-4 h-4" /> },
    { id: "habits", label: "Habit Tracker", icon: <Calendar className="w-4 h-4" /> },
    { id: "trainer", label: "Trainer Portal", icon: <Users className="w-4 h-4" /> },
    { id: "gym-owner", label: "Gym Owner Portal", icon: <TrendingUp className="w-4 h-4" /> },
    { id: "gsap-showcase", label: "GSAP Motion Showcase", icon: <Zap className="w-4 h-4" /> },
  ];

  return (
    <div className="w-full md:w-64 glass border-r border-white/5 p-6 flex flex-col h-full md:h-screen sticky top-0">
      {/* Brand Header */}
      <div className="flex items-center gap-3 mb-10">
        <div className="w-8.5 h-8.5 rounded-xl bg-gradient-to-tr from-emerald-400 to-indigo-500 flex items-center justify-center shadow-lg shadow-emerald-500/10">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <div>
          <h1 className="font-black text-white text-md tracking-tight font-outfit">AURAFIT.AI</h1>
          <span className="text-[9px] text-slate-500 font-semibold uppercase tracking-wider">Neural Coach Platform</span>
        </div>
      </div>

      {/* Nav Link List */}
      <nav className="flex-1 space-y-1.5">
        {menuItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all relative cursor-pointer ${
                isActive
                  ? "text-white font-black"
                  : "text-slate-400 hover:text-slate-200 hover:bg-white/5"
              }`}
            >
              {/* Animated active pill */}
              {isActive && (
                <motion.div
                  layoutId="active-nav-pill"
                  className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-500 rounded-xl -z-10 shadow-lg shadow-emerald-500/15"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              
              <div className="relative z-10 flex items-center gap-3.5 w-full">
                {item.icon}
                <span className="flex-1 text-left">{item.label}</span>
                
                {/* Visual badge for required actions */}
                {item.id === "onboarding" && !onboardingCompleted && (
                  <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                )}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Footer info */}
      <div className="pt-6 border-t border-white/5 mt-auto">
        <div className="flex items-center gap-3 p-2 bg-white/5 rounded-xl border border-white/5">
          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-slate-300">
            A
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-350">Self-Hosted Core</p>
            <span className="text-[9px] text-emerald-400 font-semibold font-mono">PostgreSQL Connected</span>
          </div>
        </div>
      </div>
    </div>
  );
}
