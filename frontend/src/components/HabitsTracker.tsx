"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { api } from "@/lib/api";

interface Habit {
  id: string;
  name: string;
  category: "sleep" | "water" | "steps" | "workout" | "protein" | "diet";
  completed: boolean;
  streak: number;
}

export default function HabitsTracker() {
  const [loading, setLoading] = useState(true);
  const [habits, setHabits] = useState<Habit[]>([]);
  
  // Add Habit Inline Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newHabitName, setNewHabitName] = useState("");
  const [newHabitCategory, setNewHabitCategory] = useState<Habit["category"]>("water");

  const fetchHabits = async () => {
    try {
      const data = await api.getHabits();
      setHabits(data as Habit[]);
    } catch (err) {
      console.error("Failed to load habits", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHabits();
  }, []);

  const toggleHabit = async (habit: Habit) => {
    // Optimistic UI update
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id === habit.id) {
          const nextCompleted = !h.completed;
          return {
            ...h,
            completed: nextCompleted,
            streak: nextCompleted ? h.streak + 1 : Math.max(0, h.streak - 1),
          };
        }
        return h;
      })
    );

    try {
      await api.toggleHabit(habit.name, !habit.completed);
      const data = await api.getHabits();
      setHabits(data as Habit[]);

      const completedAllNow = data.every((h: any) => h.completed);
      if (completedAllNow) {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#22c55e", "#3b82f6", "#a855f7"],
        });
      }
    } catch (err) {
      console.error("Failed to toggle habit", err);
      fetchHabits();
    }
  };

  const handleAddHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHabitName.trim()) return;

    try {
      // Simulate adding a habit. The backend toggle endpoint creates it if it doesn't exist
      await api.toggleHabit(newHabitName.trim(), false);
      setNewHabitName("");
      setShowAddForm(false);
      fetchHabits();
    } catch (err) {
      console.error("Failed to add habit", err);
    }
  };

  const getIconName = (category: string) => {
    switch (category) {
      case "sleep":
        return "bedtime";
      case "water":
        return "water_drop";
      case "steps":
        return "footprints";
      case "workout":
        return "fitness_center";
      case "protein":
        return "local_fire_department";
      case "diet":
      default:
        return "restaurant_menu";
    }
  };

  const getIconColor = (category: string) => {
    switch (category) {
      case "sleep":
        return "text-purple-400 bg-purple-500/10 border-purple-500/20";
      case "water":
        return "text-[#3B82F6] bg-[#3B82F6]/10 border-[#3B82F6]/20";
      case "steps":
        return "text-amber-400 bg-amber-500/10 border-amber-500/20";
      case "workout":
        return "text-primary bg-primary/10 border-primary/20";
      case "protein":
        return "text-red-400 bg-red-500/10 border-red-500/20";
      case "diet":
      default:
        return "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
    }
  };

  const completedCount = habits.filter((h) => h.completed).length;
  const progressPercent = habits.length ? Math.round((completedCount / habits.length) * 100) : 0;
  
  // Weekly ring math
  const ringStrokeOffset = 282.7 - (progressPercent / 100) * 282.7;

  // Max streak helper
  const maxStreak = habits.length ? Math.max(...habits.map((h) => h.streak), 0) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400 w-full glass rounded-2xl min-h-[200px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider font-outfit">Loading Habits...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white font-outfit flex items-center gap-2">
          Your Habits
          <span className="material-symbols-outlined text-amber-500 text-2xl animate-pulse" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
        </h1>
        <div className="flex flex-col items-end">
          <span className="text-sm font-extrabold text-primary font-mono">{maxStreak} Day</span>
          <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Active Streak</span>
        </div>
      </div>

      {/* Weekly Summary Ring Card */}
      <section className="glass-card rounded-3xl p-5 relative overflow-hidden flex items-center gap-5 border border-white/5">
        <div className="absolute -right-10 -top-10 w-36 h-36 bg-[#3B82F6]/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative w-20 h-20 flex-shrink-0 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" fill="none" r="45" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="6"></circle>
            <motion.circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="url(#habitRingGrad)"
              strokeWidth="8"
              strokeDasharray="282.7"
              initial={{ strokeDashoffset: 282.7 }}
              animate={{ strokeDashoffset: ringStrokeOffset }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="habitRingGrad" x1="0%" x2="100%" y1="0%" y2="100%">
                <stop offset="0%" stopColor="#22c55e" />
                <stop offset="100%" stopColor="#3b82f6" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-sm font-black text-white font-mono">{progressPercent}%</span>
          </div>
        </div>
        <div className="flex flex-col">
          <h2 className="text-xs font-black text-white uppercase tracking-wider">Daily Habits Completion</h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            {progressPercent === 100 
              ? "All done! Excellent consistency today. Let's keep it up!" 
              : `Complete ${habits.length - completedCount} more habits today to maintain your streaks.`}
          </p>
        </div>
      </section>

      {/* Habits Checklist Grid */}
      <div className="flex flex-col gap-3">
        {habits.map((habit) => (
          <article 
            key={habit.id} 
            onClick={() => toggleHabit(habit)}
            className="glass-card rounded-[20px] p-4.5 flex flex-col gap-3.5 relative overflow-hidden border border-white/5 hover:border-white/10 transition-all cursor-pointer"
          >
            <div className="flex items-center justify-between z-10">
              <div className="flex items-center gap-3.5">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center border ${getIconColor(habit.category)}`}>
                  <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>
                    {getIconName(habit.category)}
                  </span>
                </div>
                <div className="flex flex-col">
                  <h3 className={`text-xs font-extrabold transition-colors ${habit.completed ? "text-slate-500 line-through" : "text-white"}`}>
                    {habit.name}
                  </h3>
                  <span className="text-[9px] text-primary flex items-center gap-1.5 font-bold uppercase tracking-wider mt-1">
                    <span className="material-symbols-outlined text-[12px]" style={{ fontVariationSettings: "'FILL' 1" }}>local_fire_department</span>
                    {habit.streak} day streak
                  </span>
                </div>
              </div>
              <button 
                type="button" 
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                  habit.completed
                    ? "bg-primary text-black"
                    : "border border-white/10 text-slate-400 hover:border-white/20"
                }`}
              >
                <span className="material-symbols-outlined text-sm font-black">
                  {habit.completed ? "check" : "done"}
                </span>
              </button>
            </div>
          </article>
        ))}

        {/* Add Habit Inline Form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.form
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              onSubmit={handleAddHabit}
              className="bg-white/5 border border-white/5 rounded-2xl p-4.5 space-y-3 overflow-hidden"
            >
              <div className="space-y-1">
                <input
                  type="text"
                  placeholder="Habit Name (e.g. Read 10 Pages)"
                  value={newHabitName}
                  onChange={(e) => setNewHabitName(e.target.value)}
                  className="w-full bg-[#111827] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-primary"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={newHabitCategory}
                  onChange={(e) => setNewHabitCategory(e.target.value as Habit["category"])}
                  className="bg-[#111827] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-primary [&>option]:bg-slate-950 [&>option]:text-white"
                >
                  <option value="water">💧 Hydration</option>
                  <option value="sleep">🌙 Sleep</option>
                  <option value="steps">👣 Steps</option>
                  <option value="workout">💪 Workout</option>
                  <option value="protein">🔥 Protein</option>
                  <option value="diet">🥗 Diet</option>
                </select>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-primary text-black hover:bg-primary-container text-xs rounded-xl font-black transition-colors cursor-pointer"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddForm(false)}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-slate-350 hover:text-white text-xs rounded-xl font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Add Habit Button */}
        {!showAddForm && (
          <button 
            type="button"
            onClick={() => setShowAddForm(true)}
            className="w-full h-20 rounded-[20px] border-2 border-dashed border-white/10 hover:border-primary/50 text-slate-450 hover:text-primary flex flex-col items-center justify-center gap-1.5 transition-all group cursor-pointer"
          >
            <span className="material-symbols-outlined text-base group-hover:text-primary transition-colors">add_circle</span>
            <span className="text-xs font-bold uppercase tracking-wider group-hover:text-primary transition-colors">Add New Habit</span>
          </button>
        )}
      </div>

      {/* Achievements Badges */}
      <div className="glass p-5 rounded-3xl space-y-4">
        <h3 className="font-extrabold text-white text-sm flex items-center gap-1.5">
          <span className="material-symbols-outlined text-amber-500" style={{ fontVariationSettings: "'FILL' 1" }}>emoji_events</span> Calibrated Achievement Badges
        </h3>
        
        <div className="grid grid-cols-3 gap-3">
          {[
            { name: "7 Day Streak", desc: "Smash habits 7 days straight", active: habits.some(h => h.streak >= 7), icon: "local_fire_department", color: "text-amber-500 bg-amber-500/10 border-amber-500/20" },
            { name: "30 Day Streak", desc: "Unstoppable for a whole month", active: habits.some(h => h.streak >= 30), icon: "military_tech", color: "text-blue-500 bg-blue-500/10 border-blue-500/20" },
            { name: "100 Day Streak", desc: "Elite consistency achieved", active: habits.some(h => h.streak >= 100), icon: "emoji_events", color: "text-purple-500 bg-purple-500/10 border-purple-500/20" },
          ].map((badge, idx) => (
            <div
              key={idx}
              className={`p-3 border rounded-xl text-center space-y-2 flex flex-col items-center justify-center ${
                badge.active ? "bg-primary/5 border border-primary/20" : "bg-white/3 border-white/5 grayscale opacity-40"
              }`}
            >
              <div className={`w-9 h-9 rounded-full flex items-center justify-center border ${badge.color}`}>
                <span className="material-symbols-outlined text-base" style={{ fontVariationSettings: "'FILL' 1" }}>{badge.icon}</span>
              </div>
              <div>
                <h4 className="text-[9px] font-black text-white font-outfit leading-tight">{badge.name}</h4>
                <p className="text-[8px] text-slate-400 mt-0.5 leading-tight">{badge.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
