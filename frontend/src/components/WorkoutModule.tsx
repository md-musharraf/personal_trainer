"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { api } from "@/lib/api";

interface Exercise {
  id: string;
  name: string;
  muscle: string;
  restSeconds: number;
  sets: { id: string; weight: number; reps: number; completed: boolean }[];
  videoUrl: string;
}

// Custom Premium Neon Animated SVG display for exercises
function ExerciseAnimation({ name }: { name: string }) {
  const cleanName = name.toLowerCase();
  
  let type = "push";
  if (cleanName.includes("squat") || cleanName.includes("lunge") || cleanName.includes("leg") || cleanName.includes("deadlift") || cleanName.includes("calf")) {
    type = "leg";
  } else if (cleanName.includes("row") || cleanName.includes("pull") || cleanName.includes("curl") || cleanName.includes("chin") || cleanName.includes("lat")) {
    type = "pull";
  }
  
  return (
    <div className="w-full h-48 bg-zinc-950 rounded-2xl flex items-center justify-center border border-zinc-800/80 relative overflow-hidden shadow-inner">
      {/* Grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:16px_16px] opacity-20" />
      
      {/* Glow Effects */}
      <div className="absolute -top-10 -left-10 w-28 h-28 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-28 h-28 bg-secondary/10 rounded-full blur-2xl pointer-events-none" />

      {type === "push" && (
        <svg className="w-36 h-36 text-primary relative z-10" viewBox="0 0 100 100" fill="none">
          {/* Bench */}
          <line x1="20" y1="70" x2="80" y2="70" stroke="#4b5563" strokeWidth="4" strokeLinecap="round" />
          <line x1="30" y1="70" x2="30" y2="90" stroke="#4b5563" strokeWidth="3" />
          <line x1="70" y1="70" x2="70" y2="90" stroke="#4b5563" strokeWidth="3" />
          
          {/* Body */}
          <circle cx="35" cy="60" r="5" fill="#4be277" className="opacity-80" />
          <line x1="40" y1="64" x2="75" y2="64" stroke="#4be277" strokeWidth="4" strokeLinecap="round" />
          
          {/* Barbell moving up and down */}
          <g className="animate-[benchpress_2.5s_infinite_ease-in-out]">
            <line x1="55" y1="32" x2="55" y2="58" stroke="#adc6ff" strokeWidth="2" strokeDasharray="2" className="opacity-30" />
            <line x1="35" y1="32" x2="75" y2="32" stroke="#adc6ff" strokeWidth="4" strokeLinecap="round" />
            <circle cx="35" cy="32" r="7" fill="#adc6ff" />
            <circle cx="75" cy="32" r="7" fill="#adc6ff" />
          </g>
          
          <style>{`
            @keyframes benchpress {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(24px); }
            }
          `}</style>
        </svg>
      )}

      {type === "pull" && (
        <svg className="w-36 h-36 text-primary relative z-10" viewBox="0 0 100 100" fill="none">
          {/* Pulley Frame */}
          <line x1="50" y1="15" x2="50" y2="85" stroke="#4b5563" strokeWidth="3" />
          <line x1="30" y1="15" x2="70" y2="15" stroke="#4b5563" strokeWidth="3" />
          
          {/* Pulley Wheel */}
          <circle cx="50" cy="20" r="6" stroke="#4b5563" strokeWidth="2" />
          
          {/* Cables and bar */}
          <g className="animate-[pulldown_2.5s_infinite_ease-in-out]">
            <line x1="50" y1="26" x2="50" y2="52" stroke="#adc6ff" strokeWidth="2" />
            <line x1="30" y1="52" x2="70" y2="52" stroke="#adc6ff" strokeWidth="4" strokeLinecap="round" />
            <circle cx="30" cy="52" r="3" fill="#adc6ff" />
            <circle cx="70" cy="52" r="3" fill="#adc6ff" />
          </g>

          {/* Seat & User body */}
          <circle cx="50" cy="65" r="6" fill="#4be277" />
          <line x1="50" y1="71" x2="50" y2="85" stroke="#4be277" strokeWidth="4" strokeLinecap="round" />

          <style>{`
            @keyframes pulldown {
              0%, 100% { transform: translateY(0px); }
              50% { transform: translateY(20px); }
            }
          `}</style>
        </svg>
      )}

      {type === "leg" && (
        <svg className="w-36 h-36 text-primary relative z-10" viewBox="0 0 100 100" fill="none">
          {/* Floor */}
          <line x1="15" y1="85" x2="85" y2="85" stroke="#4b5563" strokeWidth="3" />
          
          {/* Squatting Figure */}
          <g className="animate-[squat_2.5s_infinite_ease-in-out] origin-bottom">
            {/* Head */}
            <circle cx="50" cy="28" r="6" fill="#4be277" />
            {/* Torso */}
            <line x1="50" y1="34" x2="50" y2="53" stroke="#4be277" strokeWidth="4" strokeLinecap="round" />
            {/* Thighs & Calves */}
            <line x1="50" y1="53" x2="62" y2="67" stroke="#4be277" strokeWidth="4" strokeLinecap="round" />
            <line x1="62" y1="67" x2="55" y2="85" stroke="#4be277" strokeWidth="4" strokeLinecap="round" />
            
            {/* Barbell */}
            <line x1="30" y1="36" x2="70" y2="36" stroke="#adc6ff" strokeWidth="4" strokeLinecap="round" />
            <circle cx="30" cy="36" r="8" fill="#adc6ff" />
            <circle cx="70" cy="36" r="8" fill="#adc6ff" />
          </g>

          <style>{`
            @keyframes squat {
              0%, 100% { transform: translateY(0px) scaleY(1); }
              50% { transform: translateY(16px) scaleY(0.75); }
            }
          `}</style>
        </svg>
      )}
      
      <div className="absolute bottom-2.5 left-3 bg-[#0B1220]/80 backdrop-blur-md px-2 py-0.5 rounded-lg border border-white/10">
        <span className="text-[8px] font-bold text-primary uppercase tracking-widest font-mono">Active Simulator</span>
      </div>
    </div>
  );
}

export default function WorkoutModule() {
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activePlan, setActivePlan] = useState<any>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [showCompletionPopup, setShowCompletionPopup] = useState(false);
  
  // Active workout session variables
  const [inActiveSession, setInActiveSession] = useState(false);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [restTimeLeft, setRestTimeLeft] = useState<number | null>(null);

  const activeExercise = exercises[currentExerciseIndex] || null;

  // AI Form Checker States
  const [checkingForm, setCheckingForm] = useState(false);
  const [formFeedback, setFormFeedback] = useState("");
  const [formPostureType, setFormPostureType] = useState<"pass" | "warn" | "fail" | null>(null);

  const handleFormCheckFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCheckingForm(true);
    setFormFeedback("AI is analyzing your posture joints...");
    setFormPostureType(null);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(",")[1];
      const mimeType = file.type;

      try {
        const result = await api.checkExerciseForm(base64Data, mimeType, activeExercise?.name || "Exercise");
        if (result && result.postureStatus) {
          setFormFeedback(result.feedback);
          setFormPostureType(result.postureStatus.toLowerCase() as "pass" | "warn" | "fail");
        } else {
          setFormFeedback("Could not complete posture inspection. Try another angle.");
        }
      } catch (err) {
        console.error("Form checker failed", err);
        setFormFeedback("Post-inspection connection error. Please verify form details.");
      } finally {
        setCheckingForm(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const loadDayExercises = (plan: any, dayIdx: number) => {
    if (!plan || !plan.days || !plan.days[dayIdx]) return;
    const day = plan.days[dayIdx];
    const mapped = day.exercises.map((ex: any) => {
      const repsVal = ex.reps ? parseInt(ex.reps.split("-")[0]) || 10 : 10;
      return {
        id: ex.id,
        name: ex.name,
        muscle: ex.notes || "Strength",
        restSeconds: ex.restSeconds || 60,
        videoUrl: "https://www.youtube.com/embed/gRVjAtPip0Y",
        sets: Array.from({ length: ex.sets || 3 }).map((_, sIdx) => ({
          id: `${ex.id}_set_${sIdx}`,
          weight: 60,
          reps: repsVal,
          completed: false,
        })),
      };
    });
    setExercises(mapped);
    setCurrentExerciseIndex(0);
  };

  const fetchWorkoutPlan = async () => {
    setLoading(true);
    try {
      const plan = await api.getActiveWorkoutPlan();
      setActivePlan(plan);
      if (plan && plan.days && plan.days.length > 0) {
        let initialDayIdx = 0;
        if (typeof window !== "undefined") {
          const saved = localStorage.getItem("currentWorkoutDayIndex");
          if (saved !== null) {
            const parsed = parseInt(saved);
            if (parsed >= 0 && parsed < plan.days.length) {
              initialDayIdx = parsed;
            }
          }
        }
        setSelectedDayIndex(initialDayIdx);
        loadDayExercises(plan, initialDayIdx);
      }
    } catch (err) {
      console.error("Failed to load workout plan", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkoutPlan();
  }, []);

  // Rest Timer countdown hook
  useEffect(() => {
    if (restTimeLeft === null) return;
    if (restTimeLeft <= 0) {
      setRestTimeLeft(null);
      return;
    }
    const timer = setTimeout(() => {
      setRestTimeLeft(restTimeLeft - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [restTimeLeft]);

  const handleSelectDay = (idx: number) => {
    setSelectedDayIndex(idx);
    loadDayExercises(activePlan, idx);
  };

  const handleGeneratePlan = async () => {
    setGenerating(true);
    try {
      const plan = await api.generateWorkoutPlan();
      setActivePlan(plan);
      setSelectedDayIndex(0);
      if (typeof window !== "undefined") {
        localStorage.setItem("currentWorkoutDayIndex", "0");
      }
      if (plan && plan.days && plan.days.length > 0) {
        loadDayExercises(plan, 0);
      }
    } catch (err) {
      console.error("Failed to generate workout plan", err);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleSet = (setId: string) => {
    if (!activeExercise) return;
    
    let setWasChecked = false;
    setExercises((prev) =>
      prev.map((ex, index) => {
        if (index === currentExerciseIndex) {
          return {
            ...ex,
            sets: ex.sets.map((s) => {
              if (s.id === setId) {
                setWasChecked = !s.completed;
                return { ...s, completed: !s.completed };
              }
              return s;
            }),
          };
        }
        return ex;
      })
    );

    // If marked complete, start the rest timer countdown
    if (setWasChecked) {
      setRestTimeLeft(activeExercise.restSeconds || 60);
    }
  };

  const handleValChange = (setId: string, field: "weight" | "reps", val: number) => {
    setExercises((prev) =>
      prev.map((ex, index) => {
        if (index === currentExerciseIndex) {
          return {
            ...ex,
            sets: ex.sets.map((s) => (s.id === setId ? { ...s, [field]: val } : s)),
          };
        }
        return ex;
      })
    );
  };

  const handleNextExercise = () => {
    setRestTimeLeft(null);
    if (currentExerciseIndex < exercises.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
    }
  };

  const handleFinishWorkout = async () => {
    setInActiveSession(false);
    setRestTimeLeft(null);
    try {
      await api.completeWorkout();
    } catch (err) {
      console.error("Failed to log workout completion", err);
    }
    
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ["#22c55e", "#3b82f6", "#a855f7"],
    });
    setShowCompletionPopup(true);
  };

  const allSetsCompleted = activeExercise?.sets.every((s) => s.completed) || false;
  const totalCompletedSets = exercises.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).length, 0);
  const totalWorkoutSets = exercises.reduce((acc, ex) => acc + ex.sets.length, 0);
  const workoutProgressPercent = totalWorkoutSets ? Math.round((totalCompletedSets / totalWorkoutSets) * 100) : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400 w-full glass rounded-2xl min-h-[300px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider font-outfit">Calibrating Workout Plan...</p>
        </div>
      </div>
    );
  }

  if (!activePlan) {
    return (
      <div className="w-full glass p-8 rounded-2xl space-y-6 text-center min-h-[300px] flex flex-col justify-center">
        <div className="w-16 h-16 bg-primary/10 border border-primary/30 rounded-full flex items-center justify-center text-primary mx-auto">
          <span className="material-symbols-outlined text-3xl">fitness_center</span>
        </div>
        <div className="space-y-2 max-w-sm mx-auto">
          <h3 className="text-lg font-black text-white font-outfit">No Active Workout Plan</h3>
          <p className="text-xs text-slate-400">
            Let our AI Personal Trainer synthesize a custom multi-day strength routine calibrated to your biometric profile.
          </p>
        </div>
        <button
          onClick={handleGeneratePlan}
          disabled={generating}
          className="w-full max-w-xs mx-auto bg-primary text-[#002109] hover:bg-primary-container disabled:bg-primary/50 py-3.5 rounded-xl font-extrabold transition-all shadow-lg shadow-primary/20 text-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          {generating ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
              Synthesizing splits...
            </>
          ) : (
            "Synthesize My AI Workout Split"
          )}
        </button>
      </div>
    );
  }

  // --- active session view ---
  if (inActiveSession && activeExercise) {
    return (
      <div className="w-full max-w-5xl mx-auto space-y-6">
        {/* Session Header */}
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              setInActiveSession(false);
              setRestTimeLeft(null);
            }}
            className="flex items-center gap-1.5 text-xs text-slate-400 font-bold hover:text-slate-200 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span> Exit Session
          </button>
          <span className="text-[10px] font-bold bg-[#111827] text-white px-2.5 py-1 rounded-full border border-white/10 font-mono">
            Active: {activePlan.days[selectedDayIndex]?.dayName || "Routine"}
          </span>
        </div>

        {/* 2-Column responsive grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Left Column: Focused Exercise Animation */}
          <div className="glass rounded-3xl p-5 space-y-5">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">
                  Exercise {currentExerciseIndex + 1} of {exercises.length}
                </span>
                <h3 className="text-lg font-black text-white font-outfit mt-0.5">
                  {activeExercise.name}
                </h3>
                <p className="text-[10px] text-primary font-bold mt-0.5">
                  Target: {activeExercise.muscle}
                </p>
              </div>
              <span className="material-symbols-outlined text-primary text-2xl">fitness_center</span>
            </div>

            {/* Premium Animated Display */}
            <ExerciseAnimation name={activeExercise.name} />

            {/* AI Posture & Form Checker */}
            <div className="border-t border-white/5 pt-4 mt-4 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                  AI Gym Form Guard
                </span>
                <span className="text-[8px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">Live Sensor</span>
              </div>
              <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
                Upload a picture of your form (e.g. side-view squat or deadlift setup) to check back angle, knee depth, and spine alignment.
              </p>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-1.5 bg-[#111827] border border-white/10 hover:border-white/20 hover:bg-white/5 text-slate-200 px-3 py-2 rounded-xl text-[10px] font-bold transition-all active:scale-[0.98] cursor-pointer shrink-0">
                  <span className="material-symbols-outlined text-xs">add_a_photo</span>
                  <span>Upload Pose Frame</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFormCheckFile}
                    className="hidden"
                    disabled={checkingForm}
                  />
                </label>
                {checkingForm && (
                  <div className="flex items-center gap-2">
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                    <span className="text-[9px] text-slate-400 font-medium font-mono">Analyzing joints...</span>
                  </div>
                )}
              </div>

              {formFeedback && (
                <div className={`p-3 rounded-xl border text-xs leading-relaxed transition-all ${
                  formPostureType === "pass" 
                    ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-400" 
                    : formPostureType === "warn" 
                    ? "bg-amber-500/5 border-amber-500/10 text-amber-500" 
                    : formPostureType === "fail"
                    ? "bg-red-500/5 border-red-500/10 text-red-400"
                    : "bg-white/5 border-white/10 text-slate-350"
                }`}>
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="material-symbols-outlined text-xs">
                      {formPostureType === "pass" ? "check_circle" : formPostureType === "warn" ? "warning" : "error"}
                    </span>
                    <span className="font-extrabold uppercase text-[9px] tracking-wider">
                      {formPostureType === "pass" ? "Perfect Alignment" : formPostureType === "warn" ? "Needs Correction" : "Improper Alignment"}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-200 mt-1">{formFeedback}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Progress, Logger, Actions */}
          <div className="space-y-6">
            {/* Big Progress Bar */}
            <div className="glass p-4 rounded-2xl space-y-2">
              <div className="flex justify-between text-[10px] font-bold text-slate-400">
                <span>Overall Session Volume</span>
                <span className="text-primary">{workoutProgressPercent}% Done</span>
              </div>
              <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary transition-all duration-300"
                  style={{ width: `${workoutProgressPercent}%` }}
                />
              </div>
            </div>

            {/* Rest Timer overlay */}
            {restTimeLeft !== null && (
              <div className="bg-secondary-container/10 border border-secondary/20 p-3.5 rounded-2xl flex items-center justify-between gap-4 animate-pulse">
                <div className="flex items-center gap-2 text-secondary text-xs font-bold">
                  <span className="material-symbols-outlined text-base animate-spin">timer</span>
                  <span>Rest Timer: {restTimeLeft}s remaining</span>
                </div>
                <button
                  onClick={() => setRestTimeLeft(null)}
                  className="bg-secondary hover:bg-secondary-fixed text-black font-extrabold text-[10px] px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Skip Rest
                </button>
              </div>
            )}

            {/* Set Logger List */}
            <div className="glass rounded-3xl p-5 space-y-4">
              <h4 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                Log Your Sets
              </h4>
              
              <div className="space-y-2.5">
                {activeExercise.sets.map((set, sIdx) => (
                  <div
                    key={set.id}
                    className={`grid grid-cols-4 items-center gap-3 p-2.5 rounded-xl border transition-all ${
                      set.completed
                        ? "bg-primary/5 border-primary/30"
                        : "bg-[#111827] border-white/10 text-white"
                    }`}
                  >
                    <span className="text-xs font-bold text-slate-400 text-center">Set {sIdx + 1}</span>
                    <div className="flex flex-col items-center">
                      <span className="text-[8px] font-bold text-slate-400 uppercase font-mono">Weight</span>
                      <input
                        type="number"
                        value={set.weight}
                        onChange={(e) => handleValChange(set.id, "weight", parseInt(e.target.value) || 0)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg py-0.5 text-center text-xs text-white font-bold focus:outline-none focus:border-primary mt-0.5 font-mono"
                      />
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="text-[8px] font-bold text-slate-400 uppercase font-mono">Reps</span>
                      <input
                        type="number"
                        value={set.reps}
                        onChange={(e) => handleValChange(set.id, "reps", parseInt(e.target.value) || 0)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg py-0.5 text-center text-xs text-white font-bold focus:outline-none focus:border-primary mt-0.5 font-mono"
                      />
                    </div>
                    <div className="flex justify-center mt-3">
                      <button
                        type="button"
                        onClick={() => handleToggleSet(set.id)}
                        className={`w-6 h-6 rounded-full border flex items-center justify-center transition-all cursor-pointer ${
                          set.completed
                            ? "bg-primary border-primary text-black"
                            : "border-white/10 hover:border-white/20 bg-white/5 text-slate-400"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Session Action Buttons */}
            <div className="space-y-2">
              {currentExerciseIndex < exercises.length - 1 ? (
                <button
                  onClick={handleNextExercise}
                  disabled={!allSetsCompleted}
                  className="w-full h-[56px] flex items-center justify-center gap-2 bg-[#111827] hover:bg-slate-800 border border-white/10 disabled:opacity-50 disabled:text-slate-500 text-white rounded-[14px] font-bold transition-all shadow-md cursor-pointer"
                >
                  Next Exercise ({currentExerciseIndex + 2}/{exercises.length}) <span className="material-symbols-outlined">arrow_forward</span>
                </button>
              ) : (
                <button
                  onClick={handleFinishWorkout}
                  disabled={!allSetsCompleted}
                  className="w-full h-[56px] flex items-center justify-center gap-2 bg-primary text-black hover:bg-primary-container disabled:opacity-50 disabled:cursor-not-allowed rounded-[14px] font-black transition-all hover:scale-[1.01] cursor-pointer shadow-lg shadow-primary/20"
                >
                  <span className="material-symbols-outlined">celebration</span> Finish Workout Session 🎉
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- summary / overview view ---
  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-black text-white font-outfit">{activePlan.title}</h2>
          <p className="text-xs text-slate-400">{activePlan.description || "Calibrated AI Workout split"}</p>
        </div>
        <button
          onClick={handleGeneratePlan}
          disabled={generating}
          className="bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer font-mono"
        >
          {generating ? "Regenerating..." : "Regenerate Plan"}
        </button>
      </div>      {exercises.length === 0 ? (
        <div className="text-center py-12 text-slate-400 text-xs font-mono">No exercises for this day.</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
          {/* Left Column: Active Routine Card & Exercise checklist */}
          <div className="space-y-6">
            {/* Active Day Section */}
            <div className="glass-premium p-6 rounded-3xl relative overflow-hidden flex flex-col justify-between min-h-[160px]">
              <div className="absolute top-0 right-0 w-36 h-36 bg-primary/10 rounded-full blur-2xl pointer-events-none" />
              <div className="absolute -bottom-10 -left-10 w-28 h-28 bg-secondary/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[8px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full uppercase tracking-widest font-mono">Active Routine</span>
                  {selectedDayIndex > 0 && (
                    <button
                      onClick={() => {
                        if (confirm("Reset split progress to Day 1?")) {
                          setSelectedDayIndex(0);
                          localStorage.setItem("currentWorkoutDayIndex", "0");
                          loadDayExercises(activePlan, 0);
                        }
                      }}
                      className="text-[8px] font-bold text-red-400 hover:text-red-300 ml-auto cursor-pointer font-mono"
                    >
                      Reset Progress
                    </button>
                  )}
                </div>
                <h3 className="text-xl font-black font-outfit mt-1.5">
                  {activePlan.days[selectedDayIndex]?.dayName || "Today's Routine"}
                </h3>
                <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
                  Complete today's exercises with guided animations. Finishing today unlocks the next routine!
                </p>
              </div>

              <button
                onClick={() => setInActiveSession(true)}
                className="mt-4 w-full h-[56px] flex items-center justify-center gap-2 bg-primary text-black rounded-[14px] font-extrabold transition-all shadow-md shadow-primary/20 text-xs cursor-pointer"
              >
                <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>play_arrow</span> Start Workout Session
              </button>
            </div>

            {/* Exercises list for the active day */}
            <div className="glass p-5 rounded-2xl space-y-4">
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                Today's Exercise Checklist ({exercises.length})
              </h3>
              
              <div className="divide-y divide-white/5">
                {exercises.map((ex, idx) => (
                  <div key={ex.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-400 text-xs font-bold border border-white/10 font-mono">
                        {idx + 1}
                      </div>
                      <div>
                        <h4 className="text-xs font-extrabold text-white">{ex.name}</h4>
                        <p className="text-[9px] text-slate-400">{ex.muscle}</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-white/5 text-slate-400 px-2 py-0.5 rounded-full font-semibold border border-white/10 font-mono">
                      {ex.sets.length} sets
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Other days in the split */}
          <div className="space-y-6">
            {activePlan.days.length > 1 && (
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 font-mono">Your Workout Split Pipeline</h3>
                <div className="grid gap-3">
                  {activePlan.days.map((day: any, idx: number) => {
                    const isCurrent = idx === selectedDayIndex;
                    const isCompleted = idx < selectedDayIndex;
                    const isLocked = idx > selectedDayIndex;
                    
                    let statusText = "Active";
                    if (isCompleted) statusText = "Completed";
                    if (isLocked) statusText = "Locked";

                    return (
                      <div
                        key={day.id}
                        className={`p-4 rounded-xl border flex items-center justify-between transition-all ${
                          isCurrent
                            ? "bg-primary/5 border-primary/30 text-white"
                            : isCompleted
                            ? "bg-zinc-900/30 border-zinc-850/50 text-slate-500 opacity-60"
                            : "bg-zinc-950/20 border-white/5 text-slate-600 opacity-50"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs font-mono ${
                            isCurrent
                              ? "bg-primary text-black font-extrabold"
                              : isCompleted
                              ? "bg-slate-800 text-slate-400 border border-slate-700/30"
                              : "bg-zinc-900 text-slate-600 border border-zinc-800"
                          }`}>
                            {idx + 1}
                          </div>
                          <div>
                            <h4 className="text-xs font-bold font-outfit text-white">{day.dayName}</h4>
                            <p className="text-[9px] text-slate-400 font-medium">
                              {day.exercises?.length || 0} exercises
                            </p>
                          </div>
                        </div>
                        
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border font-mono ${
                          isCurrent
                            ? "bg-primary/10 border-primary/20 text-primary"
                            : isCompleted
                            ? "bg-slate-800/40 border-slate-700/35 text-slate-400"
                            : "bg-zinc-900/40 border-white/5 text-slate-500"
                        }`}>
                          {statusText}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Completion Modal Popup */}
      <AnimatePresence>
        {showCompletionPopup && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-950/90 backdrop-blur-md p-8 rounded-3xl max-w-sm w-full text-center space-y-6 shadow-2xl border border-white/10"
            >
              <div className="w-16 h-16 bg-primary/20 border border-primary/30 rounded-full flex items-center justify-center text-primary mx-auto">
                <span className="material-symbols-outlined text-3xl animate-bounce" style={{ fontVariationSettings: "'FILL' 1" }}>emoji_events</span>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-black text-white font-outfit">Workout Complete!</h3>
                <p className="text-xs text-slate-400">
                  Awesome effort! Your logged volume has been saved and analyzed. Keep pushing to grow your streak!
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowCompletionPopup(false);
                  if (activePlan && activePlan.days) {
                    const nextIdx = (selectedDayIndex + 1) % activePlan.days.length;
                    setSelectedDayIndex(nextIdx);
                    localStorage.setItem("currentWorkoutDayIndex", nextIdx.toString());
                    loadDayExercises(activePlan, nextIdx);
                  }
                }}
                className="w-full bg-primary text-black font-extrabold py-3.5 rounded-xl text-xs cursor-pointer transition-colors shadow-lg shadow-primary/10"
              >
                Unlock Next Workout ➔
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
