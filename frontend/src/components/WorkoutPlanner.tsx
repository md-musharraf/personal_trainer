"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, RotateCw, Dumbbell, Clock, ChevronDown, CheckCircle } from "lucide-react";

interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  rest: number; // seconds
  notes?: string;
  completed?: boolean;
}

interface WorkoutDay {
  day: string;
  title: string;
  exercises: Exercise[];
}

const DEFAULT_WORKOUT: WorkoutDay[] = [
  {
    day: "Monday",
    title: "Push Day (Chest, Shoulders, Triceps)",
    exercises: [
      { id: "1", name: "Incline Dumbbell Press", sets: 4, reps: "8-12", rest: 90, notes: "Focus on controlled eccentrics" },
      { id: "2", name: "Overhead Barbell Press", sets: 3, reps: "6-8", rest: 120, notes: "Keep core engaged throughout lift" },
      { id: "3", name: "Cable Chest Flyes", sets: 3, reps: "12-15", rest: 60, notes: "Squeeze chests at the peak contract" },
      { id: "4", name: "Tricep Overhead Extensions", sets: 3, reps: "10-12", rest: 60 },
    ]
  },
  {
    day: "Wednesday",
    title: "Pull Day (Back & Biceps)",
    exercises: [
      { id: "5", name: "Lat Pulldowns", sets: 4, reps: "10-12", rest: 90 },
      { id: "6", name: "Barbell Rows", sets: 3, reps: "8-10", rest: 90, notes: "Keep back neutral, pull with elbows" },
      { id: "7", name: "Face Pulls", sets: 3, reps: "15", rest: 60, notes: "Hold contraction for 1 second" },
      { id: "8", name: "Incline Bicep Curls", sets: 3, reps: "12", rest: 60 },
    ]
  },
  {
    day: "Friday",
    title: "Leg Day & Core",
    exercises: [
      { id: "9", name: "Barbell Back Squats", sets: 4, reps: "6-8", rest: 150, notes: "Drive knees out, hit parallel depth" },
      { id: "10", name: "Romanian Deadlifts", sets: 3, reps: "10", rest: 90, notes: "Hinge at hips, feel hamstring stretch" },
      { id: "11", name: "Leg Extensions", sets: 3, reps: "12-15", rest: 60 },
      { id: "12", name: "Hanging Leg Raises", sets: 3, reps: "AMRAP", rest: 45 },
    ]
  }
];

export default function WorkoutPlanner() {
  const [workoutDays, setWorkoutDays] = useState<WorkoutDay[]>(DEFAULT_WORKOUT);
  const [activeDayIndex, setActiveDayIndex] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);

  // New Exercise Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newExercise, setNewExercise] = useState({
    name: "",
    sets: 3,
    reps: "10",
    rest: 60,
    notes: ""
  });

  const handleGenerateAI = () => {
    setIsGenerating(true);
    setTimeout(() => {
      // Simulate creating a modified plan based on AI
      const updated = workoutDays.map((day) => ({
        ...day,
        exercises: day.exercises.map((ex) => ({
          ...ex,
          sets: ex.sets + (Math.random() > 0.5 ? 1 : 0),
          completed: false
        }))
      }));
      setWorkoutDays(updated);
      setIsGenerating(false);
    }, 1500);
  };

  const toggleExerciseComplete = (id: string) => {
    setWorkoutDays(prev => prev.map(day => ({
      ...day,
      exercises: day.exercises.map(ex => ex.id === id ? { ...ex, completed: !ex.completed } : ex)
    })));
  };

  const handleAddExercise = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExercise.name) return;

    const created: Exercise = {
      id: Math.random().toString(),
      ...newExercise
    };

    setWorkoutDays(prev => prev.map((day, idx) => {
      if (idx === activeDayIndex) {
        return {
          ...day,
          exercises: [...day.exercises, created]
        };
      }
      return day;
    }));

    setNewExercise({ name: "", sets: 3, reps: "10", rest: 60, notes: "" });
    setShowAddForm(false);
  };

  return (
    <div className="w-full max-w-2xl mx-auto glass p-6 rounded-2xl border-zinc-800 shadow-2xl relative">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800 mb-6">
        <div>
          <h2 className="text-xl font-bold text-white font-outfit">Active Workout Plan</h2>
          <p className="text-xs text-zinc-400">Customized 3-Day Hypertrophy Routine</p>
        </div>
        <button
          onClick={handleGenerateAI}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2 bg-gradient-to-r from-lime-400 to-lime-500 text-black px-4 py-2 rounded-xl text-sm font-semibold hover:shadow-lg hover:shadow-lime-400/20 active:scale-95 transition-all"
        >
          <RotateCw className={`w-4 h-4 ${isGenerating ? "animate-spin" : ""}`} />
          {isGenerating ? "Generating..." : "Optimize with AI"}
        </button>
      </div>

      {/* Days Tabs */}
      <div className="flex gap-2 mb-6">
        {workoutDays.map((d, idx) => (
          <button
            key={d.day}
            onClick={() => {
              setActiveDayIndex(idx);
              setExpandedExercise(null);
            }}
            className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
              activeDayIndex === idx
                ? "bg-zinc-800 border-lime-400/50 text-lime-400"
                : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700"
            }`}
          >
            {d.day}
          </button>
        ))}
      </div>

      {/* Main workout display */}
      <div className="space-y-4">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider">
            {workoutDays[activeDayIndex].title}
          </h3>
          <button
            onClick={() => setShowAddForm(prev => !prev)}
            className="flex items-center gap-1 text-xs text-purple-400 hover:text-purple-300 font-semibold"
          >
            <Plus className="w-3.5 h-3.5" /> Add Exercise
          </button>
        </div>

        {/* Add Exercise Modal/Form */}
        <AnimatePresence>
          {showAddForm && (
            <motion.form
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              onSubmit={handleAddExercise}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 space-y-4 overflow-hidden"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <input
                    type="text"
                    placeholder="Exercise Name"
                    value={newExercise.name}
                    onChange={e => setNewExercise(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full bg-zinc-950 border border-zinc-850 text-white rounded-lg px-3 py-2 text-xs focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <input
                    type="number"
                    placeholder="Sets"
                    value={newExercise.sets}
                    onChange={e => setNewExercise(prev => ({ ...prev, sets: parseInt(e.target.value) || 3 }))}
                    className="w-full bg-zinc-950 border border-zinc-850 text-white rounded-lg px-3 py-2 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="text"
                    placeholder="Reps (e.g. 8-12)"
                    value={newExercise.reps}
                    onChange={e => setNewExercise(prev => ({ ...prev, reps: e.target.value }))}
                    className="w-full bg-zinc-950 border border-zinc-850 text-white rounded-lg px-3 py-2 text-xs focus:outline-none"
                  />
                </div>
                <div>
                  <input
                    type="number"
                    placeholder="Rest (seconds)"
                    value={newExercise.rest}
                    onChange={e => setNewExercise(prev => ({ ...prev, rest: parseInt(e.target.value) || 60 }))}
                    className="w-full bg-zinc-950 border border-zinc-850 text-white rounded-lg px-3 py-2 text-xs focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <input
                    type="text"
                    placeholder="Notes (optional)"
                    value={newExercise.notes}
                    onChange={e => setNewExercise(prev => ({ ...prev, notes: e.target.value }))}
                    className="w-full bg-zinc-950 border border-zinc-850 text-white rounded-lg px-3 py-2 text-xs focus:outline-none"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="bg-purple-600 hover:bg-purple-500 text-white text-xs px-3 py-1.5 rounded-lg font-semibold transition-colors"
                >
                  Save Exercise
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="bg-zinc-800 text-zinc-300 text-xs px-3 py-1.5 rounded-lg hover:bg-zinc-750 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Exercises List */}
        <div className="space-y-2">
          {workoutDays[activeDayIndex].exercises.map((ex) => (
            <div
              key={ex.id}
              className={`border border-zinc-850/50 rounded-xl overflow-hidden transition-colors ${
                ex.completed ? "bg-zinc-900/40 border-lime-500/10" : "bg-zinc-900"
              }`}
            >
              {/* Header row */}
              <div className="p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => toggleExerciseComplete(ex.id)}
                    className={`flex-shrink-0 transition-colors ${
                      ex.completed ? "text-lime-400" : "text-zinc-600 hover:text-zinc-400"
                    }`}
                  >
                    <CheckCircle className="w-5 h-5 fill-current" />
                  </button>
                  <div>
                    <h4 className={`text-sm font-semibold ${ex.completed ? "text-zinc-500 line-through" : "text-zinc-200"}`}>
                      {ex.name}
                    </h4>
                    <span className="text-[10px] text-zinc-400 flex items-center gap-2 mt-0.5">
                      <Dumbbell className="w-3 h-3 text-lime-400" /> {ex.sets} Sets x {ex.reps} Reps
                      <Clock className="w-3 h-3 text-purple-400" /> {ex.rest}s Rest
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setExpandedExercise(expandedExercise === ex.id ? null : ex.id)}
                  className={`text-zinc-400 hover:text-zinc-200 transition-transform ${
                    expandedExercise === ex.id ? "rotate-180" : ""
                  }`}
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              {/* Collapsible Details */}
              <AnimatePresence initial={false}>
                {expandedExercise === ex.id && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="overflow-hidden bg-zinc-950/40 border-t border-zinc-850"
                  >
                    <div className="p-4 text-xs text-zinc-400 space-y-2">
                      <div>
                        <span className="font-semibold text-zinc-300">Coaching Advice:</span>
                        <p className="mt-1 leading-relaxed">{ex.notes || "No notes specified. Focus on form and consistency."}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
