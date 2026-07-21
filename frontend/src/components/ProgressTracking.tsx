"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";

interface WeightLog {
  date: string;
  weight: number;
}

export default function ProgressTracking() {
  const [loading, setLoading] = useState(true);
  const [weightLogs, setWeightLogs] = useState<WeightLog[]>([
    { date: "Week 1", weight: 80.4 },
    { date: "Week 2", weight: 79.8 },
    { date: "Week 3", weight: 79.1 },
    { date: "Now", weight: 78.4 },
  ]);
  const [targetWeight, setTargetWeight] = useState(72);
  const [newWeight, setNewWeight] = useState("");
  const [showCheckInForm, setShowCheckInForm] = useState(false);
  const [checkInAnswers, setCheckInAnswers] = useState({ sleep: 3, energy: 3, soreness: "medium" });
  const [checkInComplete, setCheckInComplete] = useState(false);
  const [isCheckingIn, setIsCheckingIn] = useState(false);

  // Before/After comparison state
  const [sliderPosition, setSliderPosition] = useState(50);
  const sliderContainerRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);

  // Photo Analysis State
  const [currentPhotoBase64, setCurrentPhotoBase64] = useState<string | null>(null);
  const [currentPhotoMime, setCurrentPhotoMime] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchLogs = async () => {
    try {
      const data = await api.getProgressLogs();
      if (data && data.length > 0) {
        const formatted = data.map((log: any) => {
          const d = new Date(log.date);
          return {
            date: d.toLocaleDateString([], { month: "short", day: "numeric" }),
            weight: log.weight,
          };
        });
        setWeightLogs(formatted);
      }
    } catch (err) {
      console.error("Failed to load progress logs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const loadTarget = async () => {
      try {
        const res = await api.getOnboarding();
        if (res?.onboarding?.targetWeight) {
          setTargetWeight(res.onboarding.targetWeight);
        }
      } catch (err) {
        console.error("Failed to load onboarding info", err);
      }
    };
    loadTarget();
    fetchLogs();
  }, []);

  const handleAddWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWeight) return;

    try {
      await api.logProgress({ weight: parseFloat(newWeight) });
      setNewWeight("");
      fetchLogs();
    } catch (err) {
      console.error("Failed to log progress", err);
    }
  };

  const handleCheckInSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCheckingIn(true);
    try {
      await api.submitWeeklyCheckin({
        energy: checkInAnswers.energy,
        sleep: checkInAnswers.sleep,
        soreness: checkInAnswers.soreness,
        ...(newWeight ? { weight: parseFloat(newWeight) } : {})
      });
      if (newWeight) {
        setNewWeight("");
        fetchLogs();
      }
      setCheckInComplete(true);
      setTimeout(() => {
        setShowCheckInForm(false);
        setCheckInComplete(false);
        window.location.reload();
      }, 2000);
    } catch (err) {
      console.error("Failed to submit check-in", err);
    } finally {
      setIsCheckingIn(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      const split = result.split(",");
      const mime = split[0].match(/:(.*?);/)?.[1] || "image/jpeg";
      const base64 = split[1];
      setCurrentPhotoMime(mime);
      setCurrentPhotoBase64(base64);
      setAnalysisResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyzePhoto = async () => {
    if (!currentPhotoBase64 || !currentPhotoMime) return;
    setIsAnalyzing(true);
    try {
      const result = await api.analyzeProgressPhoto({
        imageBase64: currentPhotoBase64,
        imageMimeType: currentPhotoMime,
      });
      setAnalysisResult(result);
    } catch (err) {
      console.error("Failed to analyze photo", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Slider Drag Handlers
  const handleSliderMove = (clientX: number) => {
    if (!sliderContainerRef.current) return;
    const rect = sliderContainerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min((x / rect.width) * 100, 100));
    setSliderPosition(percentage);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length > 0) {
      handleSliderMove(e.touches[0].clientX);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDraggingRef.current || e.buttons === 1) {
      handleSliderMove(e.clientX);
    }
  };

  // Graph Calculations
  const weights = weightLogs.map((l) => l.weight);
  const minW = Math.min(...weights) - 1;
  const maxW = Math.max(...weights) + 1;
  const range = maxW - minW || 1;

  // Calculate weight difference
  const weightDiff = weightLogs.length >= 2 
    ? (weightLogs[weightLogs.length - 1].weight - weightLogs[0].weight).toFixed(1)
    : "0.0";

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400 w-full glass rounded-2xl min-h-[300px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider font-outfit">Syncing Progress Metrics...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-black text-white font-outfit">Progress Analytics</h2>
        <p className="text-xs text-slate-400 font-medium">Track your physical transformation & health stats</p>
      </div>

      {/* AI Coach Insight */}
      <div className="glass-card p-4 bg-gradient-to-br from-primary/10 to-transparent relative overflow-hidden flex items-start gap-3 border border-white/5 rounded-2xl">
        <div className="absolute -right-8 -top-8 w-24 h-24 bg-primary/25 blur-2xl rounded-full pointer-events-none"></div>
        <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
        <div className="relative z-10">
          <h3 className="text-xs font-black text-white font-outfit">AI Coach Insight</h3>
          <p className="text-xs text-slate-300 leading-relaxed font-outfit mt-0.5">
            You're <span className="text-primary font-bold">23% stronger</span> than last month. Consistency in your active routines is driving major lean mass adjustments.
          </p>
        </div>
      </div>

      {/* Weight Trend Card */}
      <section className="glass-card p-5 space-y-4 rounded-3xl border border-white/5">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Weight Trend</h2>
            <div className="text-2xl font-black text-white mt-1 flex items-baseline gap-1 font-outfit">
              {weightLogs[weightLogs.length - 1]?.weight || 78.4} <span className="text-xs text-slate-400 font-bold">kg</span>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div className={`px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1 border ${
              parseFloat(weightDiff) <= 0 
                ? "bg-primary/10 border-primary/20 text-primary" 
                : "bg-amber-500/10 border-amber-500/20 text-amber-500"
            }`}>
              <span className="material-symbols-outlined text-[10px]">
                {parseFloat(weightDiff) <= 0 ? "trending_down" : "trending_up"}
              </span>
              {weightDiff} kg
            </div>
            
            <form onSubmit={handleAddWeight} className="flex gap-2">
              <input
                type="number"
                step="0.1"
                placeholder="Weight"
                value={newWeight}
                onChange={(e) => setNewWeight(e.target.value)}
                className="w-14 bg-[#111827] border border-white/10 rounded-lg py-1 text-center text-xs text-white font-bold focus:outline-none focus:border-primary"
                required
              />
              <button
                type="submit"
                className="bg-primary text-black hover:bg-primary-container px-2.5 py-1 rounded-lg text-[10px] font-black transition-all cursor-pointer"
              >
                Log
              </button>
            </form>
          </div>
        </div>

        {/* Premium SVG Graph Line with Glowing Gradient */}
        <div className="h-32 flex items-end relative pt-4">
          <svg className="w-full h-full overflow-visible">
            <defs>
              <linearGradient id="chart-glow-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4be277" stopOpacity="0.25" />
                <stop offset="100%" stopColor="#4be277" stopOpacity="0.0" />
              </linearGradient>
              <filter id="glow-filter" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Glowing path area fill */}
            {weightLogs.length > 1 && (
              <motion.path
                d={`${weightLogs
                  .map((log, idx) => {
                    const xPct = (idx / (weightLogs.length - 1 || 1)) * 100;
                    const yPct = 100 - ((log.weight - minW) / range) * 100;
                    return `${idx === 0 ? "M" : "L"} ${xPct}% ${yPct}%`;
                  })
                  .join(" ")} L 100% 100% L 0% 100% Z`}
                fill="url(#chart-glow-gradient)"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 1.5, delay: 0.2 }}
              />
            )}

            {/* Main animated trend line */}
            <motion.path
              d={weightLogs
                .map((log, idx) => {
                  const xPct = (idx / (weightLogs.length - 1 || 1)) * 100;
                  const yPct = 100 - ((log.weight - minW) / range) * 100;
                  return `${idx === 0 ? "M" : "L"} ${xPct}% ${yPct}%`;
                })
                .join(" ")}
              fill="none"
              stroke="#4be277"
              strokeWidth="2.5"
              filter="url(#glow-filter)"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
            />

            {/* Animated Points */}
            {weightLogs.map((log, idx) => {
              const xPct = `${(idx / (weightLogs.length - 1 || 1)) * 100}%`;
              const yPct = `${100 - ((log.weight - minW) / range) * 100}%`;
              return (
                <motion.g 
                  key={idx}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3, delay: 0.6 + idx * 0.15 }}
                >
                  <circle cx={xPct} cy={yPct} r="4.5" fill="#4be277" className="shadow-lg" />
                  <circle cx={xPct} cy={yPct} r="8" fill="transparent" className="hover:fill-primary/20 transition-all cursor-pointer" />
                  <text
                    x={xPct}
                    y={yPct}
                    dy="-10"
                    textAnchor="middle"
                    className="text-[9px] font-black fill-white font-mono font-outfit"
                  >
                    {log.weight}
                  </text>
                </motion.g>
              );
            })}
          </svg>
        </div>

        {/* X Axis labels */}
        <div className="flex justify-between text-[8px] font-bold text-slate-400 font-mono">
          {weightLogs.map((l, idx) => (
            <span key={idx}>{l.date}</span>
          ))}
        </div>
      </section>

      {/* Body Measurements Scroll */}
      <section className="space-y-3">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Measurements</h2>
        <div className="flex overflow-x-auto space-x-3 pb-2 no-scrollbar snap-x -mx-4 px-4">
          {/* Chest */}
          <div className="glass-card min-w-[140px] p-4 flex-shrink-0 snap-center border border-white/5 rounded-2xl">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-slate-400">Chest</span>
              <span className="material-symbols-outlined text-sm text-primary">straighten</span>
            </div>
            <div className="text-base font-extrabold text-white font-mono">42.5"</div>
            <div className="h-6 mt-2 w-full">
              <svg className="w-full h-full" viewBox="0 0 100 20">
                <path d="M0,15 Q25,5 50,15 T100,10" fill="none" stroke="#adc6ff" strokeLinecap="round" strokeWidth="2"></path>
              </svg>
            </div>
          </div>
          {/* Waist */}
          <div className="glass-card min-w-[140px] p-4 flex-shrink-0 snap-center border border-white/5 rounded-2xl">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-slate-400">Waist</span>
              <span className="material-symbols-outlined text-sm text-primary">straighten</span>
            </div>
            <div className="text-base font-extrabold text-white font-mono">31.0"</div>
            <div className="h-6 mt-2 w-full">
              <svg className="w-full h-full" viewBox="0 0 100 20">
                <path d="M0,5 Q25,10 50,5 T100,15" fill="none" stroke="#4be277" strokeLinecap="round" strokeWidth="2"></path>
              </svg>
            </div>
          </div>
          {/* Arms */}
          <div className="glass-card min-w-[140px] p-4 flex-shrink-0 snap-center border border-white/5 rounded-2xl">
            <div className="flex justify-between items-start mb-2">
              <span className="text-[10px] font-bold text-slate-400">Arms</span>
              <span className="material-symbols-outlined text-sm text-primary">straighten</span>
            </div>
            <div className="text-base font-extrabold text-white font-mono">15.5"</div>
            <div className="h-6 mt-2 w-full">
              <svg className="w-full h-full" viewBox="0 0 100 20">
                <path d="M0,18 Q25,15 50,8 T100,5" fill="none" stroke="#adc6ff" strokeLinecap="round" strokeWidth="2"></path>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Before / After Split Slider View */}
      <section className="glass rounded-3xl p-5 space-y-4">
        <h3 className="font-extrabold text-white text-sm">Visual Transformation</h3>
        
        <div 
          ref={sliderContainerRef}
          onMouseMove={handleMouseMove}
          onTouchMove={handleTouchMove}
          className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-white/10 bg-[#111827] shadow-lg select-none cursor-ew-resize"
        >
          {/* After Photo (Base Layer) */}
          {currentPhotoBase64 ? (
            <img 
              className="absolute inset-0 w-full h-full object-cover" 
              alt="Current Physique" 
              src={`data:${currentPhotoMime};base64,${currentPhotoBase64}`}
              draggable="false"
            />
          ) : (
            <img 
              className="absolute inset-0 w-full h-full object-cover" 
              alt="Default Current" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBzkGmBy6aV9YElGcX915BEpJhwF7VVx0iL8hlWEzlMmAWF5JZGnvy5wa-u50QTcCHVaqguuLVxsDdFMyrmIfqY08QSYR-M_fYNgXg_uKjePuo3V2stFYGkQJNulodLIMcoJPDgb1u58yg741lfw4ZNX0Mx59b5DCZJOtr7Z48PxdmBJG74bLeq6Z1FP4KAwEMTwR0hDawy8ZN49YiPxY1xK-0eGToVboA2-ghoGqnauqoOupoqGdCtEDWwXTLBTGoeBPanz9hU2afU" 
              draggable="false"
            />
          )}
          <div className="absolute bottom-3 right-3 bg-[#051424]/85 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 z-10">
            <span className="text-[9px] font-black text-primary uppercase tracking-widest">Current</span>
          </div>

          {/* Before Photo (Overlay with clip-path) */}
          <div 
            className="absolute inset-0 w-full h-full overflow-hidden" 
            style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
          >
            <img 
              className="absolute inset-0 w-full h-full object-cover max-w-none" 
              alt="Before Physique" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCkAcccsTZu056xjywC1e5MXzx6dyWR-X9P6ZfGvKNphbOR-81ErqeBJQltaEigylpREXoVlX2_jsdDF5F8U0od7rhz11G7QnwIjWeWPIeUMXBvw58T6YVNtKIhwCL9yKk0qnodGPUo4M3uQfX1X_otGMAiC8qTStPMWxZK1NiTvyldQnCmHqEskrXnGLl3mMl7jUz7YWasOXEKhzBdyNvwQkKoboVcjDkL68jHNpnKY4DIY-QHz9pqf05DdcxUatI_9bLY-kFsf9HH" 
              style={{ width: "100%", height: "100%" }}
              draggable="false"
            />
            <div className="absolute bottom-3 left-3 bg-[#051424]/85 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/10 z-10">
              <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Initial</span>
            </div>
          </div>

          {/* Drag Slider Handler */}
          <div 
            className="absolute top-0 bottom-0 w-1 bg-primary flex items-center justify-center z-20 pointer-events-none" 
            style={{ left: `${sliderPosition}%`, transform: "translateX(-50%)" }}
          >
            <div className="w-8 h-8 rounded-full bg-slate-900 border border-primary text-primary flex items-center justify-center shadow-lg">
              <span className="material-symbols-outlined text-[16px]">sync_alt</span>
            </div>
          </div>
        </div>

        {/* Upload Button */}
        <div className="flex gap-2">
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 py-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">add_a_photo</span> Upload Current Photo
          </button>
          
          <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />

          {currentPhotoBase64 && (
            <button
              onClick={handleAnalyzePhoto}
              disabled={isAnalyzing}
              className="flex-1 bg-primary text-black hover:bg-primary-container disabled:bg-white/5 disabled:text-slate-500 py-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-primary/15"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-3.5 h-3.5 rounded-full border-2 border-black/35 border-t-black animate-spin" />
                  Analyzing Composition...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-sm">shield_with_heart</span> Analyze Body Fat
                </>
              )}
            </button>
          )}
        </div>

        {analysisResult && (
          <div className="bg-primary/5 border border-primary/20 rounded-2xl p-4.5 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-white text-xs flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-sm">local_fire_department</span> AI Body composition
              </h4>
              <span className="bg-primary/10 border border-primary/25 text-primary px-2.5 py-0.5 rounded text-[10px] font-black font-mono">
                ~{analysisResult.estimatedBodyFatPct}% Body Fat
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {analysisResult.analysis}
            </p>
          </div>
        )}
      </section>

      {/* Strength Output Cards */}
      <section className="glass-card p-5 space-y-4 rounded-3xl border border-white/5">
        <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Strength Output</h2>
        <div className="space-y-3.5">
          <div>
            <div className="flex justify-between text-[10px] font-bold mb-1">
              <span className="text-slate-400">Legs</span>
              <span className="text-primary font-mono">+12%</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full w-[80%]"></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10px] font-bold mb-1">
              <span className="text-slate-400">Chest</span>
              <span className="text-primary font-mono">+8%</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full w-[65%]"></div>
            </div>
          </div>
          <div>
            <div className="flex justify-between text-[10px] font-bold mb-1">
              <span className="text-slate-400">Back</span>
              <span className="text-primary font-mono">+15%</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full w-[90%]"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Weekly Check-in Banner */}
      <div className="glass-premium p-5 rounded-3xl flex items-center justify-between gap-4 border border-primary/20 bg-primary/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
            <span className="material-symbols-outlined">assignment_turned_in</span>
          </div>
          <div>
            <h4 className="font-extrabold text-white text-sm">Weekly Check-in</h4>
            <p className="text-[10px] text-slate-450 mt-0.5">Recalibrate calorie levels & biofeedback logs</p>
          </div>
        </div>

        <button
          onClick={() => setShowCheckInForm(true)}
          className="bg-primary text-black hover:bg-primary-container px-4.5 py-2.5 rounded-xl text-xs font-black transition-all hover:scale-[1.01] active:scale-[0.99] cursor-pointer"
        >
          Check-in
        </button>
      </div>

      {/* Check-in Modal Overlay */}
      <AnimatePresence>
        {showCheckInForm && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[70] flex items-center justify-center p-6">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-950/90 backdrop-blur-md p-6 rounded-3xl max-w-sm w-full shadow-2xl border border-white/10 relative overflow-hidden"
            >
              {checkInComplete ? (
                <div className="py-12 text-center space-y-4">
                  <div className="w-14 h-14 bg-primary/10 border border-primary/20 rounded-full flex items-center justify-center text-primary mx-auto">
                    <span className="material-symbols-outlined text-3xl">task_alt</span>
                  </div>
                  <h3 className="text-lg font-black text-white font-outfit">Recalibrated successfully</h3>
                  <p className="text-xs text-slate-400 font-medium font-outfit">AI models are optimizing macro targets...</p>
                </div>
              ) : (
                <form onSubmit={handleCheckInSubmit} className="space-y-4">
                  <h3 className="text-base font-black text-white font-outfit mb-2">Weekly Coaching Calibration</h3>
                  
                  {/* Energy Level Slider */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Daily Energy (1-5)</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setCheckInAnswers((prev) => ({ ...prev, energy: n }))}
                          className={`flex-1 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                            checkInAnswers.energy === n
                              ? "bg-primary border-primary text-black shadow-lg shadow-primary/10"
                              : "bg-white/5 border border-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sleep Slider */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Sleep Quality (1-5)</label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <button
                          key={n}
                          type="button"
                          onClick={() => setCheckInAnswers((prev) => ({ ...prev, sleep: n }))}
                          className={`flex-1 py-2 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                            checkInAnswers.sleep === n
                              ? "bg-primary border-primary text-black shadow-lg shadow-primary/10"
                              : "bg-white/5 border border-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Soreness Selector */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Muscle Soreness</label>
                    <div className="flex gap-2">
                      {["low", "medium", "high"].map((level) => (
                        <button
                          key={level}
                          type="button"
                          onClick={() => setCheckInAnswers((prev) => ({ ...prev, soreness: level }))}
                          className={`flex-1 py-2 rounded-lg border text-xs font-bold uppercase transition-colors cursor-pointer ${
                            checkInAnswers.soreness === level
                              ? "bg-primary border-primary text-black shadow-lg shadow-primary/10"
                              : "bg-white/5 border border-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          {level}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Action buttons */}
                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={isCheckingIn}
                      className="flex-1 bg-primary hover:bg-primary-container text-black text-xs py-2.5 rounded-xl font-black transition-all cursor-pointer flex justify-center items-center gap-2"
                    >
                      {isCheckingIn ? (
                        <>
                          <div className="w-3.5 h-3.5 rounded-full border-2 border-black/35 border-t-black animate-spin" />
                          Calibrating AI...
                        </>
                      ) : (
                        "Calibrate Check-in"
                      )}
                    </button>
                    <button
                      type="button"
                      disabled={isCheckingIn}
                      onClick={() => setShowCheckInForm(false)}
                      className="bg-white/5 hover:bg-white/10 text-slate-300 text-xs py-2.5 rounded-xl font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
