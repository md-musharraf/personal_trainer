"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";

interface Client {
  id: string;
  name: string;
  age: number;
  weight: number;
  goal: string;
  activePlan: string;
  dietPlan: string;
  compliance: number; // percentage
  avatarUrl: string;
  comments: string[];
  lastActive: string;
}

const INITIAL_CLIENTS: Client[] = [
  {
    id: "c1",
    name: "Marcus Johnson",
    age: 28,
    weight: 84,
    goal: "Hypertrophy",
    activePlan: "Push/Pull/Legs 3x",
    dietPlan: "Lean Bulk (3000 kcal)",
    compliance: 75,
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBGpD8B7WBqhqWRDj0dhCDeifovxmyaCoN1DbZL15IcECiEViJMLRwZHlskURRBVhjnUi0n6c0VKQe9xM-PzOXZZFhvDAK93_4DcjGnpebZOcKH0IOEqz17w4ggCC3Fv_ujLcftjhdpVCKRAUrnIx_hsQ0hT6Cftrr7J3MUAd2ah7nUPXO5jC1NSyTJ8iur1snyEALV3SULmOPgTSajAn7JtOKhBKANXNBUGOkIssU11f5pT80xMuNoFzy-VT-yoYH358dVIU5GNfP3",
    comments: ["Increasing squat load next session.", "Compliance on protein has been perfect this week."],
    lastActive: "Active now"
  },
  {
    id: "c2",
    name: "Sarah Jenkins",
    age: 32,
    weight: 68,
    goal: "Marathon Prep",
    activePlan: "HIIT + Upper Body split",
    dietPlan: "Deficit Diet (1800 kcal)",
    compliance: 40,
    avatarUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBTsfeS4Ez3r8tae8T78s7_ui5HCE0pfL0VRq8hFspPRlBJz0Xay6RRdHeHN9QyGtzZvqLQ251SL7eyII_laNzlWXZs6EXWbXOJ0jHOZvy0dABUdfjNRihBRg5FIqIVE4_Eb0fLxOyCeLtY1UnayyCxCBm3PwM5dR3jaMwBim2F-5k79QafTQOvfpwIkbYQP5wkoHe2f7OpA5hlzanb_M3ybPTUwYu-JPQ7FzGrdTVt-d8zg-wdQd46LHds8B6gz_caz6q5hQ7lOHYU",
    comments: ["Reported slight knee soreness; swapped squats for leg press.", "Ensure she stays hydrated."],
    lastActive: "2h ago"
  }
];

export default function TrainerPanel() {
  const [clients, setClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [selectedClientId, setSelectedClientId] = useState<string>("c1");
  const [newComment, setNewComment] = useState("");
  const [isGeneratingAdvice, setIsGeneratingAdvice] = useState(false);

  const selectedClient = clients.find(c => c.id === selectedClientId) || clients[0];

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedClientId) return;

    setClients(prev => prev.map(c => {
      if (c.id === selectedClientId) {
        return {
          ...c,
          comments: [...c.comments, newComment]
        };
      }
      return c;
    }));

    setNewComment("");
  };

  const triggerAIAdvice = () => {
    setIsGeneratingAdvice(true);
    setTimeout(() => {
      const adviceList = [
        "AI Suggestion: Increase cardio by 10 minutes to offset weekend cheat meal macros.",
        "AI Suggestion: Progression metric hit. Recommend increasing bench press working weight by 2.5kg next week.",
        "AI Suggestion: High water retention reported. Reduce sodium targets in the diet plan by 300mg."
      ];
      const randomAdvice = adviceList[Math.floor(Math.random() * adviceList.length)];

      setClients(prev => prev.map(c => {
        if (c.id === selectedClientId) {
          return {
            ...c,
            comments: [...c.comments, randomAdvice]
          };
        }
        return c;
      }));
      setIsGeneratingAdvice(false);
    }, 1500);
  };

  return (
    <div className="w-full space-y-6">
      {/* Date & Title */}
      <div className="space-y-1">
        <h2 className="text-2xl font-black text-white font-outfit">Trainer Dashboard</h2>
        <p className="text-xs text-slate-400 font-medium font-outfit">Manage clients, assign custom routines, and review compliance</p>
      </div>

      {/* KPI Bento Grid */}
      <section className="grid grid-cols-3 gap-3">
        <div className="glass-card rounded-2xl p-4 flex flex-col justify-between h-28 relative overflow-hidden group border border-white/5 bg-[#111827]">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none"></div>
          <div className="flex justify-between items-center">
            <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>group</span>
            <span className="text-[8px] text-primary bg-primary/10 px-2 py-0.5 rounded-full font-black font-mono">+2 this week</span>
          </div>
          <div>
            <div className="text-2xl font-black text-white font-mono leading-none">28</div>
            <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Active Clients</div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 flex flex-col justify-between h-28 relative overflow-hidden group border border-white/5 bg-[#111827]">
          <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-transparent pointer-events-none"></div>
          <div className="flex justify-between items-center">
            <span className="material-symbols-outlined text-secondary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>event_available</span>
            <span className="text-[8px] text-slate-400 bg-white/5 px-2 py-0.5 rounded-full font-bold font-mono">3 left</span>
          </div>
          <div>
            <div className="text-2xl font-black text-white font-mono leading-none">5</div>
            <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Sessions Today</div>
          </div>
        </div>

        <div className="glass-card rounded-2xl p-4 flex flex-col justify-between h-28 relative overflow-hidden group border border-white/5 bg-[#111827]">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent pointer-events-none"></div>
          <div className="flex justify-between items-center">
            <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance_wallet</span>
            <span className="material-symbols-outlined text-slate-500 text-xs">trending_up</span>
          </div>
          <div>
            <div className="text-2xl font-black text-primary font-mono leading-none">$3,240</div>
            <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-1">Revenue MTD</div>
          </div>
        </div>
      </section>

      {/* Main split dashboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Client Roster */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex justify-between items-center px-1">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Client Roster</h3>
            <span className="text-[10px] text-primary font-bold">2 active now</span>
          </div>

          <div className="glass rounded-2xl border border-white/5 divide-y divide-white/5">
            {clients.map((c) => {
              const isSelected = c.id === selectedClientId;
              const strokeOffset = 100 - c.compliance;
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedClientId(c.id)}
                  className={`p-4 flex items-center gap-4 hover:bg-white/[0.02] transition-colors cursor-pointer ${
                    isSelected ? "bg-white/[0.03]" : ""
                  }`}
                >
                  <div className="relative w-11 h-11 rounded-full overflow-hidden shrink-0 border border-white/10">
                    <img alt="Client Avatar" className="w-full h-full object-cover" src={c.avatarUrl} />
                    {c.lastActive === "Active now" && (
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-primary rounded-full border-2 border-[#111827]"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <h4 className={`text-xs font-extrabold truncate ${isSelected ? "text-primary" : "text-white"}`}>
                        {c.name}
                      </h4>
                      <span className="text-[9px] text-slate-500 font-semibold">{c.lastActive}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-[8px] font-black uppercase">
                        {c.goal}
                      </span>
                      <span className="text-[9px] text-slate-450 font-semibold truncate">{c.activePlan}</span>
                    </div>
                  </div>
                  {/* Progress Compliance Ring */}
                  <div className="shrink-0 w-9 h-9 relative flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      <circle cx="18" cy="18" fill="none" r="16" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                      <circle
                        cx="18"
                        cy="18"
                        fill="none"
                        r="16"
                        stroke="#4be277"
                        strokeDasharray="100 100"
                        strokeDashoffset={strokeOffset}
                        strokeLinecap="round"
                        strokeWidth="3.5"
                        className="transition-all duration-500"
                      />
                    </svg>
                    <span className="absolute text-[9px] font-black text-white font-mono">{c.compliance}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Side: Selected Profile and Schedule */}
        <section className="space-y-6">
          {/* Active Client Details card */}
          <div className="glass p-5 rounded-3xl space-y-4 border border-white/5">
            <div className="flex justify-between items-start">
              <div>
                <h4 className="text-sm font-black text-white font-outfit">{selectedClient.name}</h4>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">
                  {selectedClient.age} Yrs • {selectedClient.weight} kg
                </p>
              </div>
              <button
                onClick={triggerAIAdvice}
                disabled={isGeneratingAdvice}
                className="bg-primary hover:bg-primary-container text-black font-black text-[9px] uppercase tracking-wider px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shadow-md shadow-primary/15"
              >
                <span className="material-symbols-outlined text-xs">auto_awesome</span>
                {isGeneratingAdvice ? "Wait..." : "AI Advice"}
              </button>
            </div>

            {/* Directives */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-[#111827] border border-white/5 p-3 rounded-xl">
                <span className="text-[8px] text-slate-500 font-black uppercase tracking-wider block mb-1">Workout</span>
                <p className="text-[10px] font-extrabold text-slate-200 truncate">{selectedClient.activePlan}</p>
              </div>
              <div className="bg-[#111827] border border-white/5 p-3 rounded-xl">
                <span className="text-[8px] text-slate-500 font-black uppercase tracking-wider block mb-1">Diet Split</span>
                <p className="text-[10px] font-extrabold text-slate-200 truncate">{selectedClient.dietPlan}</p>
              </div>
            </div>

            {/* Comment Thread log */}
            <div className="space-y-2.5">
              <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Coaching thread</h5>
              <div className="bg-[#111827] border border-white/5 rounded-xl p-3 h-32 overflow-y-auto space-y-2 no-scrollbar">
                {selectedClient.comments.map((comment, index) => (
                  <div
                    key={index}
                    className={`p-2.5 rounded-lg text-[10px] leading-normal font-medium ${
                      comment.startsWith("AI Suggestion")
                        ? "bg-primary/5 border border-primary/10 text-primary"
                        : "bg-white/5 border border-white/5 text-slate-300"
                    }`}
                  >
                    {comment}
                  </div>
                ))}
              </div>

              {/* Add Comment */}
              <form onSubmit={handleAddComment} className="flex gap-2">
                <input
                  type="text"
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  placeholder="Send direct message/notes..."
                  className="flex-grow bg-[#111827] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-primary"
                />
                <button
                  type="submit"
                  className="bg-white/5 hover:bg-white/10 text-white w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer border border-white/10"
                >
                  <span className="material-symbols-outlined text-sm">send</span>
                </button>
              </form>
            </div>
          </div>

          {/* Today's Schedule timeline */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Today's Schedule</h3>
            
            <div className="relative pl-5 space-y-4 before:absolute before:inset-y-0 before:left-[7px] before:w-0.5 before:bg-white/15">
              {/* Session 1 */}
              <div className="relative">
                <div className="absolute -left-[18px] w-3 h-3 rounded-full bg-white/10 border-2 border-[#0B1220] z-10 top-1"></div>
                <div className="bg-white/5 border border-white/5 rounded-xl p-3 opacity-60">
                  <div className="text-[8px] font-bold text-slate-500 font-mono">08:00 AM - 09:00 AM</div>
                  <div className="text-xs font-extrabold text-slate-200 mt-1">Virtual Form Check</div>
                  <div className="text-[9px] text-slate-400 font-medium mt-0.5">w/ Marcus Johnson</div>
                </div>
              </div>

              {/* Session 2 (Active/Next) */}
              <div className="relative">
                <div className="absolute -left-[18px] w-3 h-3 rounded-full bg-primary z-10 top-1 shadow-[0_0_8px_rgba(75,226,119,0.6)]"></div>
                <div className="bg-[#111827] border border-primary/20 rounded-xl p-4">
                  <div className="flex justify-between items-center">
                    <div className="text-[8px] font-black text-primary font-mono">11:30 AM - 12:30 PM</div>
                    <span className="bg-primary/10 text-primary text-[8px] font-black uppercase tracking-wider px-2 py-0.5 rounded">In 15m</span>
                  </div>
                  <div className="text-xs font-extrabold text-white mt-1">1-on-1 Nutrition Consult</div>
                  <button type="button" className="mt-3.5 w-full h-9 bg-primary text-black rounded-lg text-[10px] font-black uppercase tracking-wider hover:bg-primary-container transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-1 shadow-md shadow-primary/15">
                    <span className="material-symbols-outlined text-sm">videocam</span> Start Consultation
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
