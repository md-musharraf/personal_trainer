"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { api } from "@/lib/api";

interface DashboardHomeProps {
  onboardingData: {
    bmi: number;
    bmr: number;
    tdee: number;
    maintenanceCalories: number;
    calories: number;
    protein: number;
    carbs: number;
    fats: number;
    waterTarget: number;
    weight: number;
    targetWeight: number;
    fitnessGoal: string;
    onboardingCompleted: boolean;
  };
  setActiveTab: (tab: string) => void;
}

export default function DashboardHome({ onboardingData, setActiveTab }: DashboardHomeProps) {
  const [dailyLog, setDailyLog] = useState<any>(null);
  const [workoutCompleted, setWorkoutCompleted] = useState(false);
  const [waterIntake, setWaterIntake] = useState(0);
  const [currentDateStr, setCurrentDateStr] = useState("");
  const [userName, setUserName] = useState("Athlete");

  const {
    bmi,
    bmr,
    tdee,
    maintenanceCalories,
    calories,
    protein,
    carbs,
    fats,
    waterTarget,
    weight,
    targetWeight,
    fitnessGoal,
    onboardingCompleted,
  } = onboardingData;

  useEffect(() => {
    // Format date nicely
    const options: Intl.DateTimeFormatOptions = { weekday: "long", month: "short", day: "numeric" };
    setCurrentDateStr(new Date().toLocaleDateString("en-US", options));

    // Try to get username from email or localStorage
    const storedEmail = localStorage.getItem("userEmail") || "";
    if (storedEmail) {
      const parts = storedEmail.split("@")[0];
      setUserName(parts.charAt(0).toUpperCase() + parts.slice(1));
    }
  }, []);

  useEffect(() => {
    if (onboardingCompleted) {
      api.getDailyNutritionLog().then((log) => {
        setDailyLog(log);
      }).catch((err) => console.error("Failed to fetch daily log", err));

      api.getWaterIntake().then((res) => {
        setWaterIntake(res.amountMl);
      }).catch((err) => console.error("Failed to fetch water intake", err));

      api.getHabits().then((habits) => {
        const workoutHabit = habits.find((h: any) => h.name === "Workout Done");
        if (workoutHabit && workoutHabit.completed) {
          setWorkoutCompleted(true);
        }
      }).catch((err) => console.error("Failed to fetch habits", err));
    }
  }, [onboardingCompleted]);

  const handleWorkoutComplete = async () => {
    try {
      await api.completeWorkout();
      setWorkoutCompleted(true);
    } catch (err) {
      console.error("Failed to complete workout", err);
    }
  };

  const handleAddWater = async () => {
    try {
      const res = await api.logWater(250);
      setWaterIntake(res.amountMl);

      // Refresh nutrition log
      api.getDailyNutritionLog().then((log) => {
        setDailyLog(log);
      }).catch((err) => console.error(err));
    } catch (err) {
      console.error("Failed to log water", err);
    }
  };

  const displayGoal = fitnessGoal
    ? fitnessGoal
        .split("_")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    : "General Fitness";

  // Calculate percentage of macros logged
  const caloriesLogged = Math.round(dailyLog?.calories || 0);
  const proteinLogged = Math.round(dailyLog?.protein || 0);
  const carbsLogged = Math.round(dailyLog?.carbs || 0);
  const fatsLogged = Math.round(dailyLog?.fats || 0);

  // Dynamic conic-gradient for macro pie
  const totalMacrosLogged = proteinLogged + carbsLogged + fatsLogged || 1;
  const pPct = Math.round((proteinLogged / totalMacrosLogged) * 100);
  const cPct = Math.round((carbsLogged / totalMacrosLogged) * 100);
  
  // Default values when nothing is logged yet to make the gradient look nice
  const displayConicGradient =
    caloriesLogged > 0
      ? `conic-gradient(#22C55E 0% ${pPct}%, #3B82F6 ${pPct}% ${pPct + cPct}%, #F59E0B ${pPct + cPct}% 100%)`
      : `conic-gradient(#22C55E 0% 33%, #3B82F6 33% 66%, #F59E0B 66% 100%)`;

  return (
    <div className="space-y-stack-lg w-full max-w-5xl mx-auto animate-fade-in pb-8">
      {/* Header Section */}
      <header className="flex flex-col gap-1.5 pt-2">
        <h1 className="font-title-md text-title-md text-white font-outfit">
          Good morning, {userName} 👋
        </h1>
        <p className="font-body-md text-body-md text-slate-400">
          {currentDateStr}
        </p>
      </header>

      {/* Horizontal Scrollable / Desktop Grid Metric Pills */}
      <section className="w-full overflow-x-auto no-scrollbar pb-1">
        <div className="flex gap-gutter w-max md:w-full md:grid md:grid-cols-4 md:gap-4">
          {/* Streak Pill */}
          <div className="glass-panel rounded-[16px] px-4 py-3 flex items-center gap-2.5 min-w-[120px]">
            <span className="text-lg">🔥</span>
            <div className="flex flex-col">
              <span className="font-label-xs text-label-xs text-slate-400">Streak</span>
              <span className="font-section-sm text-section-sm text-white font-mono">21 Days</span>
            </div>
          </div>
          {/* Water Pill */}
          <div className="glass-panel rounded-[16px] px-4 py-3 flex items-center gap-2.5 min-w-[130px] relative">
            <span className="text-lg cursor-pointer hover:scale-110 transition-transform" onClick={handleAddWater}>💧</span>
            <div className="flex flex-col">
              <span className="font-label-xs text-label-xs text-slate-400">Water</span>
              <span className="font-section-sm text-section-sm text-white font-mono">
                {(waterIntake / 1000).toFixed(1)} / {(waterTarget / 1000).toFixed(0)}L
              </span>
            </div>
            <button 
              onClick={handleAddWater}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[10px] text-primary hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
            >
              +
            </button>
          </div>
          {/* Steps Pill */}
          <div className="glass-panel rounded-[16px] px-4 py-3 flex items-center gap-2.5 min-w-[120px]">
            <span className="text-lg">👟</span>
            <div className="flex flex-col">
              <span className="font-label-xs text-label-xs text-slate-400">Steps</span>
              <span className="font-section-sm text-section-sm text-white font-mono">8,420</span>
            </div>
          </div>
          {/* Calories Pill */}
          <div className="glass-panel rounded-[16px] px-4 py-3 flex items-center gap-2.5 min-w-[120px]">
            <span className="text-lg">🔥</span>
            <div className="flex flex-col">
              <span className="font-label-xs text-label-xs text-slate-400">Calories</span>
              <span className="font-section-sm text-section-sm text-white font-mono">{caloriesLogged}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Split Grid: Today's Plan & Achievement Card */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter items-stretch">
        <section className="glass-panel rounded-[20px] p-5 flex flex-col justify-between gap-stack-md relative overflow-hidden md:col-span-2">
          {/* Subtle background decorative element */}
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl z-0"></div>
          <div className="relative z-10 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div className="flex flex-col gap-1">
                <span className="font-label-xs text-label-xs text-primary tracking-wider uppercase font-mono">Today's Plan</span>
                <h2 className="font-title-md text-title-md text-white font-outfit">
                  {displayGoal === "Fat Loss" ? "HIIT Core Conditioning" : "Hypertrophy Upper Body"}
                </h2>
              </div>
              <div className="h-10 w-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white">
                <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>fitness_center</span>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <span className="h-8 px-3 rounded-full border border-secondary/20 text-secondary bg-secondary/5 font-label-xs text-label-xs flex items-center justify-center">Chest</span>
              <span className="h-8 px-3 rounded-full border border-secondary/20 text-secondary bg-secondary/5 font-label-xs text-label-xs flex items-center justify-center">Triceps</span>
              <span className="h-8 px-3 rounded-full border border-secondary/20 text-secondary bg-secondary/5 font-label-xs text-label-xs flex items-center justify-center">Core</span>
            </div>
            <div className="flex items-center gap-4 text-slate-400 font-body-md text-body-md">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base">schedule</span>
                <span>45 Min</span>
              </div>
              <div className="w-1.5 h-1.5 bg-white/10 rounded-full"></div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-base">list</span>
                <span>8 Exercises</span>
              </div>
            </div>
            <button
              onClick={handleWorkoutComplete}
              disabled={workoutCompleted}
              className={`w-full h-[56px] font-section-sm text-section-sm rounded-[14px] spring-active flex items-center justify-center gap-2 mt-2 transition-all cursor-pointer ${
                workoutCompleted
                  ? "bg-primary/10 border border-primary/20 text-primary"
                  : "bg-primary-container text-black font-extrabold hover:bg-primary shadow-[0_4px_14px_rgba(34,197,94,0.3)]"
              }`}
            >
              {workoutCompleted ? (
                <>
                  Workout Done
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                </>
              ) : (
                <>
                  Start Workout
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Achievement Notification Card */}
        <section className="glass-panel rounded-[20px] p-5 flex flex-col justify-center gap-4 relative overflow-hidden border-l-4 border-l-[#F59E0B] md:col-span-1 h-full">
          <div className="absolute -right-4 top-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none">
            <span className="material-symbols-outlined text-[100px]" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
          </div>
          <div className="h-12 w-12 rounded-full bg-[#F59E0B]/20 flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[#F59E0B] text-2xl" style={{ fontVariationSettings: "'FILL' 1" }}>emoji_events</span>
          </div>
          <div className="flex flex-col z-10">
            <h4 className="font-section-sm text-section-sm text-white font-outfit">New Milestone!</h4>
            <p className="font-body-md text-xs text-slate-400 mt-1.5 leading-relaxed">
              You've hit 100km total distance tracked this month. Keep it up!
            </p>
          </div>
        </section>
      </div>

      {/* Bento Grid: Macros, Biometrics & AI Coach */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Daily Macros Card */}
        <div className="bg-[#111827] border border-white/5 rounded-[20px] p-5 flex flex-col justify-between gap-4">
          <div className="flex justify-between items-center">
            <h3 className="font-section-sm text-section-sm text-white font-outfit">Daily Macros</h3>
            <span className="material-symbols-outlined text-slate-400 text-xl">insights</span>
          </div>
          
          <div className="flex items-center justify-center py-2 relative h-32 w-full">
            {/* Circular Progress Donut */}
            <div 
              className="relative w-28 h-28 rounded-full flex items-center justify-center" 
              style={{ background: displayConicGradient }}
            >
              {/* Inner mask */}
              <div className="absolute inset-0 m-[6px] rounded-full bg-[#111827] flex flex-col items-center justify-center z-10">
                <span className="font-section-sm text-section-sm text-white leading-tight font-mono">{caloriesLogged}</span>
                <span className="font-label-xs text-label-xs text-slate-400 leading-tight">/ {calories} kcal</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between px-2 mt-2">
            <div className="flex flex-col items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-full bg-[#22C55E]"></div>
              <span className="font-label-xs text-[10px] text-slate-400">Protein</span>
              <span className="font-body-md text-xs font-black text-white font-mono">{proteinLogged}g / {protein}g</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]"></div>
              <span className="font-label-xs text-[10px] text-slate-400">Carbs</span>
              <span className="font-body-md text-xs font-black text-white font-mono">{carbsLogged}g / {carbs}g</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]"></div>
              <span className="font-label-xs text-[10px] text-slate-400">Fat</span>
              <span className="font-body-md text-xs font-black text-white font-mono">{fatsLogged}g / {fats}g</span>
            </div>
          </div>
        </div>

        {/* Aura Biometrics Card */}
        <div className="bg-[#111827] border border-white/5 rounded-[20px] p-5 flex flex-col justify-between gap-4 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-[#a855f7]/10 rounded-full blur-2xl pointer-events-none" />
          
          <div className="flex justify-between items-center">
            <h3 className="font-section-sm text-section-sm text-white font-outfit flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[#a855f7] text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>biotech</span>
              Aura Biometrics
            </h3>
            <span className="text-[8px] bg-[#a855f7]/10 text-[#a855f7] border border-[#a855f7]/25 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold font-mono">Calibrated</span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 mt-1">
            <div className="bg-white/5 border border-white/5 rounded-xl p-2.5">
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Body Mass Index</span>
              <span className="text-xs font-black text-white block mt-0.5 font-mono">{bmi ? bmi.toFixed(1) : "23.4"}</span>
              <span className="text-[8px] text-emerald-450 font-bold tracking-wide uppercase mt-0.5 block">
                {bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal Range" : "Overweight"}
              </span>
            </div>
            
            <div className="bg-white/5 border border-white/5 rounded-xl p-2.5">
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Basal Metabolism</span>
              <span className="text-sm font-black text-white block mt-0.5 font-mono">{~~(bmr) || "1,750"}</span>
              <span className="text-[8px] text-[#f97316] font-bold tracking-wide uppercase mt-0.5 block">kcal/day</span>
            </div>

            <div className="bg-white/5 border border-white/5 rounded-xl p-2.5">
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Active TDEE</span>
              <span className="text-sm font-black text-white block mt-0.5 font-mono">{~~(tdee) || "2,400"}</span>
              <span className="text-[8px] text-[#3B82F6] font-bold tracking-wide uppercase mt-0.5 block">kcal/day</span>
            </div>

            <div className="bg-white/5 border border-white/5 rounded-xl p-2.5">
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider block font-mono">Weight Targets</span>
              <span className="text-sm font-black text-white block mt-0.5 font-mono">
                {weight || "75"} ➔ {targetWeight || "72"}kg
              </span>
              <span className="text-[8px] text-slate-400 font-bold tracking-wide uppercase mt-0.5 block">
                Goal: {displayGoal}
              </span>
            </div>
          </div>

          <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden mt-1 relative">
            <div 
              className="bg-gradient-to-r from-[#a855f7] to-[#ec4899] h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.min(Math.max(weight - targetWeight > 0 ? (1 - (weight - targetWeight) / 10) * 100 : 80, 20), 100)}%` }}
            />
          </div>
        </div>

        {/* AI Coach Insight Card */}
        <div className="bg-[#111827] border border-white/5 rounded-[20px] p-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full overflow-hidden bg-white/5 border border-white/10 flex items-center justify-center text-primary">
              <span className="material-symbols-outlined text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>smart_toy</span>
            </div>
            <div className="flex flex-col">
              <span className="font-section-sm text-section-sm text-white font-outfit">AI Coach Insight</span>
              <span className="font-label-xs text-label-xs text-primary font-bold">Neural Engine Calibration</span>
            </div>
          </div>
          <div className="glass-panel rounded-xl rounded-tl-none p-3.5 relative">
            <p className="font-body-md text-body-md text-on-surface leading-relaxed italic">
              "Your recovery score is optimal today. To align with your {displayGoal} goal, ensure you complete today's session and drink at least {(waterTarget / 1000).toFixed(0)} liters of water."
            </p>
          </div>
          <button 
            onClick={() => setActiveTab("chat")}
            className="h-[44px] w-full border border-secondary-container/20 text-secondary bg-secondary/5 font-section-sm text-section-sm rounded-[12px] spring-active mt-2 flex items-center justify-center gap-2 hover:bg-secondary/15 transition-colors cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">chat_bubble</span>
            Ask Coach AI
          </button>
        </div>
      </section>
    </div>
  );
}
