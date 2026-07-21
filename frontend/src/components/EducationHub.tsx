"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Award,
  Info,
  Flame,
  Apple,
  Scale,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Dumbbell,
  Brain,
  ChevronDown,
  ChevronUp,
  Smile,
  Zap,
} from "lucide-react";

// --- Types & Data ---

interface ExerciseInfo {
  name: string;
  muscle: string;
  cues: string[];
  mistakes: string[];
}

const MUSCLE_GUIDE: Record<string, ExerciseInfo[]> = {
  Chest: [
    {
      name: "Dumbbell Bench Press",
      muscle: "Chest (Pectorals)",
      cues: [
        "Retract your shoulder blades and press them into the bench.",
        "Keep your feet flat on the floor to drive force up.",
        "Lower dumbbells to chest level at a 45-degree elbow angle.",
        "Press up, squeezing chest muscles at the top of the lift.",
      ],
      mistakes: [
        "Flaring elbows out to 90 degrees (puts excessive stress on shoulders).",
        "Bouncing the weights or lifting hips off the bench.",
      ],
    },
    {
      name: "Incline Chest Flyes",
      muscle: "Upper Chest (Clavicular Head)",
      cues: [
        "Set incline bench between 30 and 45 degrees.",
        "Maintain a slight bend in your elbows throughout the movement.",
        "Open arms wide, feeling a deep stretch across upper chest.",
        "Hug an imaginary tree to bring weights back to the start.",
      ],
      mistakes: [
        "Turning the fly into a press by bending elbows too much.",
        "Clashing dumbbells together at the top (removes muscle tension).",
      ],
    },
  ],
  Back: [
    {
      name: "Overhand Lat Pulldown",
      muscle: "Lats (Latissimus Dorsi)",
      cues: [
        "Grip the bar slightly wider than shoulder-width.",
        "Depress your shoulders and pull with your elbows, not hands.",
        "Pull bar down to upper chest while leaning back slightly.",
        "Control the weight back up slowly to a full stretch.",
      ],
      mistakes: [
        "Using momentum to swing the torso backwards.",
        "Pulling the bar behind the neck (risks cervical spine safety).",
      ],
    },
    {
      name: "Bent-Over Barbell Row",
      muscle: "Mid-back (Rhomboids & Traps)",
      cues: [
        "Hinge at hips to 45 degrees, keeping a neutral spine.",
        "Pull bar toward lower chest/belly button.",
        "Squeeze shoulder blades together tightly at top.",
        "Control bar down, letting shoulder blades expand fully.",
      ],
      mistakes: [
        "Rounding the lower back (greatly increases injury risk).",
        "Pulling vertically by standing too upright.",
      ],
    },
  ],
  Legs: [
    {
      name: "Barbell Back Squat",
      muscle: "Quads & Glutes",
      cues: [
        "Rest barbell on upper traps; feet shoulder-width apart.",
        "Initiate row by hinging hips back, then bending knees.",
        "Push knees outward so they stay in line with toes.",
        "Drive through heels and push hips forward to stand.",
      ],
      mistakes: [
        "Letting knees collapse inward (valgus collapse).",
        "Heels lifting off the ground at bottom of squat.",
      ],
    },
    {
      name: "Romanian Deadlift (RDL)",
      muscle: "Hamstrings & Glutes",
      cues: [
        "Soft bend in knees; hinge at hips pushing them backwards.",
        "Keep bar close to legs (paint your shins).",
        "Lower until you feel a deep hamstring stretch, maintaining flat back.",
        "Squeeze glutes to stand back up.",
      ],
      mistakes: [
        "Bending knees too much (turns it into a squat).",
        "Rounding the upper/lower spine to reach lower.",
      ],
    },
  ],
  Core: [
    {
      name: "Hanging Leg Raise",
      muscle: "Lower Abdominals",
      cues: [
        "Hang from bar, engaging shoulders (no passive dead-hang).",
        "Raise legs by tilting pelvis upward to engage lower abs.",
        "Control descent, avoiding body swing.",
        "Exhale as you raise, squeeze core at peak contraction.",
      ],
      mistakes: [
        "Swinging legs like a pendulum using hip flexor momentum.",
        "Shrugging shoulders up to ears.",
      ],
    },
    {
      name: "Ab Wheel Rollout",
      muscle: "Core Stability (Rectus Abdominis)",
      cues: [
        "Kneel, starting with wheel directly under shoulders.",
        "Brace abs and tuck pelvis under slightly (posterior tilt).",
        "Roll forward, keeping back flat and spine neutral.",
        "Pull back using abs, not arms or hips.",
      ],
      mistakes: [
        "Arching lower back at extension (causes lumbar stress).",
        "Bending hips back first to return to start.",
      ],
    },
  ],
  Shoulders: [
    {
      name: "Overhead Dumbbell Press",
      muscle: "Deltoids",
      cues: [
        "Sit tall, core braced; elbows tucked slightly in (not flared).",
        "Press weights straight up, framing ears at top.",
        "Keep ribs pulled down (don't arch lower back).",
        "Control dumbbells down to shoulder height.",
      ],
      mistakes: [
        "Arching the spine excessively to lift heavier.",
        "Allowing elbows to flare straight out to sides.",
      ],
    },
  ],
};

// --- Quiz Questions ---
interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    question: "Do you need to consume protein within 30 minutes of a workout to build muscle?",
    options: [
      "Yes, the anabolic window closes quickly.",
      "No, total daily protein intake is what matters most.",
      "Yes, but only if you train fasted.",
      "No, you should wait at least 2 hours before eating.",
    ],
    answerIndex: 1,
    explanation:
      "The 'anabolic window' is a myth. While post-workout nutrition is helpful, the body remains highly receptive to protein synthesis for 24-48 hours. Consuming sufficient protein spread throughout the day is far more important.",
  },
  {
    question: "Does sweating more mean you are burning more fat?",
    options: [
      "Yes, sweat is fat cells melting.",
      "Yes, higher sweat rates directly match caloric burn.",
      "No, sweat rate is just a thermal regulation response.",
      "No, sweating actually slows down metabolism.",
    ],
    answerIndex: 2,
    explanation:
      "Sweating is simply the body's mechanism to cool down. It depends on genetics, temperature, and humidity, not on how much fat or calories you are burning. Weight lost immediately after heavy sweating is water weight, not fat.",
  },
  {
    question: "Can you target fat loss from specific body parts (e.g. sit-ups for belly fat)?",
    options: [
      "Yes, spot reduction works with high repetition training.",
      "No, fat loss occurs systemically and is determined by genetics.",
      "Yes, but only when combined with fat-burner supplements.",
      "No, you can only lose fat from your arms and legs first.",
    ],
    answerIndex: 1,
    explanation:
      "Spot reduction is biologically impossible. Exercises like sit-ups build the muscle underneath, but fat is mobilized globally from all over the body. Where you lose fat first is determined entirely by genetics and a sustained caloric deficit.",
  },
  {
    question: "Will lifting heavy weights make women look bulky?",
    options: [
      "Yes, weights automatically build massive masculine bulk.",
      "No, bulk requires high testosterone levels and a large caloric surplus.",
      "Yes, but only if they lift dumbbells heavier than 10kg.",
      "No, but only if they stick to high reps and low weights.",
    ],
    answerIndex: 1,
    explanation:
      "Lifting weights builds lean muscle, strength, and bone density. Building 'bulk' requires massive caloric surpluses and specific hormonal profiles (testosterone). Lifting weights actually shapes a toned, athletic physique.",
  },
  {
    question: "Is muscle soreness (DOMS) the absolute indicator of a successful workout?",
    options: [
      "Yes, no soreness means no muscle growth occurred.",
      "No, soreness indicates novelty, not necessarily optimal stimulus.",
      "Yes, DOMS shows muscle fibers were completely destroyed.",
      "No, DOMS only occurs when your nutrition is completely deficient.",
    ],
    answerIndex: 1,
    explanation:
      "Delayed Onset Muscle Soreness (DOMS) is common when introducing a new exercise or increasing volume, but it is not a direct metric of hypertrophy. You can build muscle and strength without feeling sore, and extreme soreness can actually hinder training frequency.",
  },
];

export default function EducationHub() {
  const [activeTab, setActiveTab] = useState<"anatomy" | "macros" | "quiz">("anatomy");

  // Anatomy Guide state
  const [selectedMuscle, setSelectedMuscle] = useState<string>("Chest");
  const [expandedExercise, setExpandedExercise] = useState<string | null>(null);

  // Macro Matcher state
  const [weight, setWeight] = useState<number>(70);
  const [goal, setGoal] = useState<"loss" | "maintain" | "gain">("maintain");

  // Quiz state
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState<number>(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [showExplanation, setShowExplanation] = useState<boolean>(false);

  // Dynamic Macro calculations
  const calculateCalories = () => {
    // Basic BMR estimate: 10 * weight + 625 (simplified)
    const baseCalories = weight * 24;
    let factor = 1.375; // Moderate activity factor
    const maintenance = Math.round(baseCalories * factor);

    if (goal === "loss") return maintenance - 500;
    if (goal === "gain") return maintenance + 350;
    return maintenance;
  };

  const calories = calculateCalories();

  // Macros split (grams)
  // Loss: High protein, moderate carbs, low fats
  // Maintain: Balanced
  // Gain: High carb, moderate protein, moderate fats
  const getMacros = () => {
    let proteinPct = 0.3;
    let carbPct = 0.45;
    let fatPct = 0.25;

    if (goal === "loss") {
      proteinPct = 0.4;
      carbPct = 0.35;
      fatPct = 0.25;
    } else if (goal === "gain") {
      proteinPct = 0.25;
      carbPct = 0.55;
      fatPct = 0.2;
    }

    const proteinGrams = Math.round((calories * proteinPct) / 4);
    const carbGrams = Math.round((calories * carbPct) / 4);
    const fatGrams = Math.round((calories * fatPct) / 9);

    return {
      protein: proteinGrams,
      carbs: carbGrams,
      fats: fatGrams,
      proteinPct,
      carbPct,
      fatPct,
    };
  };

  const macros = getMacros();

  // Handle Quiz selection
  const handleQuizAnswer = (optionIndex: number) => {
    if (showExplanation) return;
    setSelectedOption(optionIndex);
    setShowExplanation(true);
    if (optionIndex === QUIZ_QUESTIONS[currentQuestionIdx].answerIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setShowExplanation(false);
    if (currentQuestionIdx < QUIZ_QUESTIONS.length - 1) {
      setCurrentQuestionIdx((idx) => idx + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const restartQuiz = () => {
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setQuizFinished(false);
    setScore(0);
    setShowExplanation(false);
  };

  // Get score badge
  const getScoreBadge = () => {
    const pct = score / QUIZ_QUESTIONS.length;
    if (pct === 1) return { title: "Myth-Buster Master", icon: <Award className="w-8 h-8 text-amber-500" /> };
    if (pct >= 0.6) return { title: "Fitness Scholar", icon: <Brain className="w-8 h-8 text-indigo-500" /> };
    return { title: "Casual Learner", icon: <Smile className="w-8 h-8 text-emerald-500" /> };
  };

  const badge = getScoreBadge();

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 bg-[#EEF2FF] text-[#1E1B4B] rounded-[32px] border-4 border-[#C7D2FE] shadow-[0_16px_0_0_#C7D2FE] relative overflow-hidden font-sans">
      {/* Sparkle effects on corners */}
      <div className="absolute top-4 right-4 w-6 h-6 bg-[#EA580C]/10 rounded-full blur-sm pointer-events-none" />
      <div className="absolute bottom-4 left-4 w-8 h-8 bg-[#4F46E5]/10 rounded-full blur-sm pointer-events-none" />

      {/* Header section */}
      <div className="text-center mb-8 pt-4">
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white border-[3px] border-[#C7D2FE] rounded-full text-xs font-bold text-[#4F46E5] shadow-[0_4px_0_0_#C7D2FE] mb-3">
          <BookOpen className="w-4 h-4 text-[#EA580C]" />
          FITCORE ACADEMY
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-[#1E1B4B]">
          Fitness Education Lab
        </h1>
        <p className="text-sm text-[#4F46E5] max-w-md mx-auto mt-2 font-medium">
          Chunky interactive guides to master workout forms, nutrition science, and bust common fitness myths.
        </p>
      </div>

      {/* Claymorphic Tabs Navigation */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8">
        {[
          { id: "anatomy", label: "Anatomy & Form", icon: <Dumbbell className="w-4 h-4" /> },
          { id: "macros", label: "Macro Matcher Lab", icon: <Scale className="w-4 h-4" /> },
          { id: "quiz", label: "Myth-Buster Quiz", icon: <Brain className="w-4 h-4" /> },
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center justify-center gap-2 px-5 py-3 rounded-2xl text-sm font-extrabold border-[3px] transition-all cursor-pointer ${
                isActive
                  ? "bg-[#4F46E5] border-[#1E1B4B] text-white shadow-[0_6px_0_0_#1E1B4B] -translate-y-0.5"
                  : "bg-white border-[#C7D2FE] text-[#4F46E5] hover:border-[#4F46E5] shadow-[0_4px_0_0_#C7D2FE] active:translate-y-0.5 active:shadow-[0_2px_0_0_#C7D2FE]"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Inner Screen Area */}
      <div className="bg-white border-[3px] border-[#C7D2FE] rounded-[24px] p-6 shadow-inner min-h-[400px]">
        <AnimatePresence mode="wait">
          {/* TAB 1: ANATOMY & FORM GUIDE */}
          {activeTab === "anatomy" && (
            <motion.div
              key="anatomy-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="flex flex-col md:flex-row gap-6">
                {/* Left Side: Muscle Buttons */}
                <div className="md:w-1/3 flex flex-wrap md:flex-col gap-2">
                  <span className="text-xs font-black tracking-wider uppercase text-[#818CF8] px-1 block mb-1">
                    Select Muscle Group
                  </span>
                  {Object.keys(MUSCLE_GUIDE).map((muscle) => {
                    const isSelected = selectedMuscle === muscle;
                    return (
                      <button
                        key={muscle}
                        onClick={() => {
                          setSelectedMuscle(muscle);
                          setExpandedExercise(null);
                        }}
                        className={`flex-1 md:flex-none text-left px-4 py-3 rounded-xl font-bold text-xs border-[3px] transition-all cursor-pointer ${
                          isSelected
                            ? "bg-[#EEF2FF] border-[#4F46E5] text-[#4F46E5] shadow-[0_4px_0_0_#4F46E5] -translate-y-0.5"
                            : "bg-white border-[#C7D2FE] text-[#1E1B4B] hover:bg-slate-50"
                        }`}
                      >
                        {muscle} Guide
                      </button>
                    );
                  })}
                </div>

                {/* Right Side: Exercise Cards */}
                <div className="flex-1 space-y-4">
                  <div className="flex items-center gap-2 border-b-2 border-[#EEF2FF] pb-3">
                    <Dumbbell className="w-5 h-5 text-[#EA580C]" />
                    <h3 className="text-lg font-black text-[#1E1B4B] uppercase tracking-wider">
                      {selectedMuscle} Exercises
                    </h3>
                  </div>

                  {MUSCLE_GUIDE[selectedMuscle].map((ex) => {
                    const isExpanded = expandedExercise === ex.name;
                    return (
                      <div
                        key={ex.name}
                        className={`border-[3px] border-[#C7D2FE] rounded-2xl overflow-hidden bg-[#FDFEFE] transition-all shadow-[0_6px_0_0_#C7D2FE] ${
                          isExpanded ? "shadow-[0_4px_0_0_#C7D2FE] -translate-y-0.5 border-[#4F46E5]" : ""
                        }`}
                      >
                        {/* Accordion Header */}
                        <button
                          onClick={() => setExpandedExercise(isExpanded ? null : ex.name)}
                          className="w-full text-left p-4 flex items-center justify-between gap-4 font-bold text-sm text-[#1E1B4B] hover:bg-[#EEF2FF]/20 cursor-pointer"
                        >
                          <div className="flex flex-col">
                            <span className="text-sm font-extrabold text-[#4F46E5]">
                              {ex.name}
                            </span>
                            <span className="text-[10px] text-[#818CF8] uppercase tracking-widest mt-0.5">
                              Target: {ex.muscle}
                            </span>
                          </div>
                          {isExpanded ? (
                            <ChevronUp className="w-5 h-5 text-[#4F46E5]" />
                          ) : (
                            <ChevronDown className="w-5 h-5 text-[#C7D2FE]" />
                          )}
                        </button>

                        {/* Collapsible Content */}
                        {isExpanded && (
                          <div className="p-4 bg-[#EEF2FF]/30 border-t-2 border-[#EEF2FF] space-y-4">
                            {/* Cues List */}
                            <div className="space-y-2">
                              <span className="text-[10px] font-black uppercase text-[#4F46E5] flex items-center gap-1.5">
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                                Interactive Form Cues
                              </span>
                              <ul className="list-disc pl-5 space-y-1.5 text-xs text-[#1E1B4B] font-medium">
                                {ex.cues.map((cue, i) => (
                                  <li key={i} className="leading-relaxed">
                                    {cue}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Mistakes List */}
                            <div className="space-y-2 bg-[#FEF2F2] border-[2px] border-[#FCA5A5] p-3.5 rounded-xl">
                              <span className="text-[10px] font-black uppercase text-red-700 flex items-center gap-1.5">
                                <XCircle className="w-3.5 h-3.5 text-red-500" />
                                Mistakes to Avoid
                              </span>
                              <ul className="list-disc pl-5 space-y-1 text-xs text-red-800 font-semibold">
                                {ex.mistakes.map((mis, i) => (
                                  <li key={i} className="leading-relaxed">
                                    {mis}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: MACRONUTRIENT MATCHER LAB */}
          {activeTab === "macros" && (
            <motion.div
              key="macros-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Inputs card */}
                <div className="space-y-5 bg-[#EEF2FF]/40 border-[3px] border-[#C7D2FE] p-5 rounded-2xl shadow-[0_4px_0_0_#C7D2FE]">
                  <h3 className="font-extrabold text-sm text-[#4F46E5] flex items-center gap-2">
                    <Scale className="w-4 h-4" /> Lab Input Metrics
                  </h3>

                  {/* Weight Slider */}
                  <div className="space-y-2">
                    <div className="flex justify-between font-bold text-xs">
                      <span>Body Weight</span>
                      <span className="text-[#4F46E5]">{weight} kg</span>
                    </div>
                    <input
                      type="range"
                      min="40"
                      max="150"
                      value={weight}
                      onChange={(e) => setWeight(parseInt(e.target.value))}
                      className="w-full accent-[#4F46E5] h-2 bg-[#C7D2FE] rounded-lg cursor-pointer"
                    />
                  </div>

                  {/* Goal Selector */}
                  <div className="space-y-2">
                    <span className="block font-bold text-xs">Caloric & Adaptation Goal</span>
                    <div className="flex gap-2">
                      {[
                        { id: "loss", label: "Fat Loss", color: "hover:bg-red-50" },
                        { id: "maintain", label: "Maintenance", color: "hover:bg-indigo-50" },
                        { id: "gain", label: "Muscle Gain", color: "hover:bg-emerald-50" },
                      ].map((g) => {
                        const isSel = goal === g.id;
                        return (
                          <button
                            key={g.id}
                            onClick={() => setGoal(g.id as any)}
                            className={`flex-1 py-2 px-3 rounded-xl border-[2px] text-xs font-bold transition-all cursor-pointer ${
                              isSel
                                ? "bg-[#4F46E5] border-[#1E1B4B] text-white shadow-[0_4px_0_0_#1E1B4B] -translate-y-0.5"
                                : `bg-white border-[#C7D2FE] text-[#4F46E5] ${g.color}`
                            }`}
                          >
                            {g.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Energy Output Screen */}
                  <div className="bg-white border-[3px] border-[#C7D2FE] rounded-xl p-4 text-center shadow-inner">
                    <span className="text-[10px] font-black tracking-wider uppercase text-[#818CF8]">
                      Estimated Daily Target
                    </span>
                    <div className="text-2xl font-black text-[#EA580C] mt-1">
                      {calories} <span className="text-xs font-bold text-[#1E1B4B]">kcal / day</span>
                    </div>
                    <p className="text-[10px] text-[#4F46E5] font-semibold mt-1">
                      {goal === "loss"
                        ? "Calculated deficit for optimal body fat loss."
                        : goal === "gain"
                        ? "Slight surplus for protein synthesis & recovery."
                        : "Maintenance intake for current physiological equilibrium."}
                    </p>
                  </div>
                </div>

                {/* Macro match progress bars */}
                <div className="space-y-4 flex flex-col justify-center">
                  <h3 className="font-extrabold text-sm text-[#4F46E5] flex items-center gap-2 mb-2">
                    <Apple className="w-4 h-4 text-[#EA580C]" /> Nutrient Ratio Matching
                  </h3>

                  {/* Protein */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-extrabold text-xs">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                        Protein
                      </span>
                      <span>
                        {macros.protein}g{" "}
                        <span className="text-[10px] text-[#818CF8]">
                          ({Math.round(macros.proteinPct * 100)}%)
                        </span>
                      </span>
                    </div>
                    <div className="w-full bg-[#EEF2FF] border-2 border-[#C7D2FE] h-5 rounded-full overflow-hidden p-0.5">
                      <motion.div
                        className="bg-emerald-500 h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${macros.proteinPct * 100}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>

                  {/* Carbs */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-extrabold text-xs">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                        Carbohydrates
                      </span>
                      <span>
                        {macros.carbs}g{" "}
                        <span className="text-[10px] text-[#818CF8]">
                          ({Math.round(macros.carbPct * 100)}%)
                        </span>
                      </span>
                    </div>
                    <div className="w-full bg-[#EEF2FF] border-2 border-[#C7D2FE] h-5 rounded-full overflow-hidden p-0.5">
                      <motion.div
                        className="bg-amber-500 h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${macros.carbPct * 100}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>

                  {/* Fats */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between font-extrabold text-xs">
                      <span className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                        Healthy Fats
                      </span>
                      <span>
                        {macros.fats}g{" "}
                        <span className="text-[10px] text-[#818CF8]">
                          ({Math.round(macros.fatPct * 100)}%)
                        </span>
                      </span>
                    </div>
                    <div className="w-full bg-[#EEF2FF] border-2 border-[#C7D2FE] h-5 rounded-full overflow-hidden p-0.5">
                      <motion.div
                        className="bg-red-400 h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${macros.fatPct * 100}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Educational Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t-2 border-[#EEF2FF]">
                <div className="p-4 bg-emerald-50 border-[2px] border-emerald-200 rounded-xl space-y-1">
                  <h4 className="font-extrabold text-xs text-emerald-800 flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5" /> Protein Role
                  </h4>
                  <p className="text-[10px] text-emerald-700 leading-normal font-medium">
                    The structural block for building and repairing muscle tissue. Keeps you full for longer by slowing digestion.
                  </p>
                </div>
                <div className="p-4 bg-amber-50 border-[2px] border-amber-200 rounded-xl space-y-1">
                  <h4 className="font-extrabold text-xs text-amber-800 flex items-center gap-1">
                    <Zap className="w-3.5 h-3.5" /> Carbohydrates Role
                  </h4>
                  <p className="text-[10px] text-amber-700 leading-normal font-medium">
                    The primary energy source for muscle contractions and high-intensity workouts. Converted into muscle glycogen.
                  </p>
                </div>
                <div className="p-4 bg-red-50 border-[2px] border-red-100 rounded-xl space-y-1">
                  <h4 className="font-extrabold text-xs text-red-800 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5" /> Dietary Fats Role
                  </h4>
                  <p className="text-[10px] text-red-700 leading-normal font-medium">
                    Crucial for testosterone and hormone regulation, cell membrane health, and absorbing fat-soluble vitamins (A, D, E).
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: MYTH-BUSTER QUIZ */}
          {activeTab === "quiz" && (
            <motion.div
              key="quiz-tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.2 }}
              className="flex flex-col justify-center min-h-[350px]"
            >
              {!quizFinished ? (
                <div className="space-y-6">
                  {/* Progress Indicator */}
                  <div className="flex justify-between items-center text-xs font-bold text-[#818CF8] border-b-2 border-[#EEF2FF] pb-3">
                    <span>Question {currentQuestionIdx + 1} of {QUIZ_QUESTIONS.length}</span>
                    <span className="px-2 py-1 bg-[#EEF2FF] rounded-lg text-[#4F46E5]">
                      Current Score: {score}
                    </span>
                  </div>

                  {/* Question Card */}
                  <div className="bg-[#EEF2FF]/40 border-[3px] border-[#C7D2FE] p-6 rounded-2xl shadow-[0_6px_0_0_#C7D2FE]">
                    <span className="inline-block px-2.5 py-0.5 bg-[#EA580C] text-white text-[9px] font-black rounded-full uppercase tracking-wider mb-2">
                      Myth or Fact
                    </span>
                    <h3 className="text-base font-extrabold text-[#1E1B4B] leading-snug">
                      {QUIZ_QUESTIONS[currentQuestionIdx].question}
                    </h3>
                  </div>

                  {/* Options List */}
                  <div className="grid grid-cols-1 gap-2.5">
                    {QUIZ_QUESTIONS[currentQuestionIdx].options.map((option, i) => {
                      const isChosen = selectedOption === i;
                      const isCorrect = QUIZ_QUESTIONS[currentQuestionIdx].answerIndex === i;
                      
                      let btnStyle = "bg-white border-[#C7D2FE] text-[#1E1B4B] hover:border-[#4F46E5] hover:bg-slate-50";
                      
                      if (showExplanation) {
                        if (isCorrect) {
                          btnStyle = "bg-emerald-500 border-[#1E1B4B] text-white shadow-[0_4px_0_0_#1E1B4B]";
                        } else if (isChosen) {
                          btnStyle = "bg-red-500 border-[#1E1B4B] text-white shadow-[0_4px_0_0_#1E1B4B]";
                        } else {
                          btnStyle = "bg-white border-[#E2E8F0] text-slate-400 opacity-60";
                        }
                      } else if (isChosen) {
                        btnStyle = "bg-[#4F46E5] border-[#1E1B4B] text-white shadow-[0_4px_0_0_#1E1B4B] -translate-y-0.5";
                      }

                      return (
                        <button
                          key={i}
                          onClick={() => handleQuizAnswer(i)}
                          disabled={showExplanation}
                          className={`text-left px-5 py-3.5 rounded-xl border-[3px] text-xs font-bold transition-all flex items-center justify-between gap-4 cursor-pointer ${btnStyle}`}
                        >
                          <span>{option}</span>
                          {showExplanation && isCorrect && (
                            <CheckCircle2 className="w-4.5 h-4.5 text-white flex-shrink-0" />
                          )}
                          {showExplanation && isChosen && !isCorrect && (
                            <XCircle className="w-4.5 h-4.5 text-white flex-shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Animated Explanation */}
                  {showExplanation && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-indigo-50 border-[2px] border-indigo-200 p-4 rounded-xl space-y-2"
                    >
                      <span className="text-[10px] font-black uppercase text-[#4F46E5] flex items-center gap-1.5">
                        <Info className="w-3.5 h-3.5 text-[#EA580C]" />
                        Science Explanation
                      </span>
                      <p className="text-xs text-[#1E1B4B] font-medium leading-relaxed">
                        {QUIZ_QUESTIONS[currentQuestionIdx].explanation}
                      </p>
                      <div className="flex justify-end pt-2">
                        <button
                          onClick={handleNextQuestion}
                          className="bg-[#EA580C] hover:bg-[#d94e0b] text-white text-xs font-extrabold px-4 py-2 rounded-xl border-[2px] border-[#1E1B4B] shadow-[0_4px_0_0_#1E1B4B] active:translate-y-0.5 active:shadow-[0_2px_0_0_#1E1B4B] transition-all cursor-pointer"
                        >
                          {currentQuestionIdx === QUIZ_QUESTIONS.length - 1 ? "Finish Quiz" : "Next Question"}
                        </button>
                      </div>
                    </motion.div>
                  )}
                </div>
              ) : (
                /* QUIZ END / RESULTS CARD */
                <motion.div
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-center py-8 space-y-6"
                >
                  <div className="w-20 h-20 bg-[#EEF2FF] border-[3px] border-[#4F46E5] rounded-full flex items-center justify-center mx-auto shadow-[0_6px_0_0_#C7D2FE]">
                    {badge.icon}
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-black tracking-wider uppercase text-[#818CF8]">
                      Quiz Completed!
                    </span>
                    <h3 className="text-2xl font-black text-[#1E1B4B]">
                      Score: {score} / {QUIZ_QUESTIONS.length}
                    </h3>
                    <div className="inline-block px-3 py-1.5 bg-[#EA580C] text-white text-xs font-extrabold rounded-full border-[2px] border-[#1E1B4B] shadow-[0_3px_0_0_#1E1B4B] mt-2">
                      Title unlocked: {badge.title}
                    </div>
                  </div>

                  <p className="text-xs text-[#4F46E5] max-w-sm mx-auto font-medium leading-relaxed">
                    Great job! You've verified your knowledge against major fitness and strength myths. Continue reading guides to refine your daily training.
                  </p>

                  <div className="pt-4">
                    <button
                      onClick={restartQuiz}
                      className="inline-flex items-center gap-2 bg-[#4F46E5] hover:bg-[#3b34b3] text-white text-xs font-extrabold px-5 py-3 rounded-2xl border-[3px] border-[#1E1B4B] shadow-[0_6px_0_0_#1E1B4B] active:translate-y-0.5 active:shadow-[0_2px_0_0_#1E1B4B] transition-all cursor-pointer"
                    >
                      <RefreshCw className="w-4 h-4" /> Try Again
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer Branding Info */}
      <div className="mt-6 text-center text-[10px] font-semibold text-[#818CF8] flex items-center justify-center gap-1">
        <Brain className="w-3.5 h-3.5 text-[#EA580C]" />
        FitCore Academy — Powering Evidence-Based Fitness Science
      </div>
    </div>
  );
}
