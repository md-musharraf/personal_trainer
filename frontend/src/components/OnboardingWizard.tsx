"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Activity, Award, ChevronRight, Scale, User, Calendar, Moon, Droplet, Plus, Minus, Utensils, Briefcase, Wallet, HeartPulse, ShieldAlert } from "lucide-react";
import { api } from "@/lib/api";

const onboardingSchema = z.object({
  firstName: z.string().min(2, "Name must be at least 2 characters"),
  gender: z.enum(["male", "female"]),
  age: z.number().min(10, "Minimum age is 10").max(100, "Maximum age is 100"),
  height: z.number().min(100, "Height must be at least 100 cm").max(250, "Height must be below 250 cm"),
  weight: z.number().min(30, "Weight must be at least 30 kg").max(300, "Weight must be below 300 kg"),
  targetWeight: z.number().min(30, "Target must be at least 30 kg").max(300, "Target must be below 300 kg").optional(),
  activityLevel: z.string(),
  fitnessGoal: z.string(),
  gymFrequency: z.string(),
  city: z.string().min(2, "City must be at least 2 characters"),
  state: z.string().min(2, "State must be at least 2 characters"),
  sleepHours: z.number().min(2, "Sleep hours must be at least 2").max(24, "Sleep hours cannot exceed 24"),
  waterIntake: z.string().min(1, "Please select a water intake pattern"),
  workoutExperience: z.string().min(1, "Please select an experience level"),
  daysPerWeek: z.number().min(1, "Must be at least 1 day").max(7, "Cannot exceed 7 days"),
  workoutLocation: z.string().min(1, "Please select a workout location"),
  equipment: z.array(z.string()).min(1, "Please select at least one equipment option"),
  timeAvailability: z.number().min(10, "Minimum session duration is 10 minutes").max(180, "Maximum session duration is 180 minutes"),
  occupation: z.string().min(1, "Please select an occupation"),
  dietType: z.string().min(1, "Please select a diet type"),
  country: z.string().optional(),
  monthlyBudget: z.number().min(1, "Monthly budget must be positive").max(1000000, "Monthly budget cannot exceed 1,000,000"),
  injuries: z.array(z.string()).min(1, "Please select at least one option"),
  medicalConditions: z.array(z.string()).min(1, "Please select at least one option"),
  mobilityRestrictions: z.array(z.string()).min(1, "Please select at least one option"),
  healthDetails: z.string().optional(),
  supplements: z.array(z.string()).min(1, "Please select at least one option"),
  recommendSupplements: z.boolean(),
});

type OnboardingFormValues = z.infer<typeof onboardingSchema>;

interface OnboardingProps {
  onComplete: (data: {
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
  }) => void;
}

export default function OnboardingWizard({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      firstName: "",
      gender: "male",
      age: 26,
      height: 180,
      weight: 80,
      targetWeight: 75,
      activityLevel: "moderate",
      fitnessGoal: "fat_loss",
      gymFrequency: "3-4",
      city: "",
      state: "",
      sleepHours: 8,
      waterIntake: "moderate",
      workoutExperience: "beginner",
      daysPerWeek: 3,
      workoutLocation: "gym",
      equipment: ["barbell", "dumbbell", "cables"],
      timeAvailability: 60,
      occupation: "professional",
      dietType: "non_veg",
      country: "IN",
      monthlyBudget: 10000,
      injuries: ["none"],
      medicalConditions: ["none"],
      mobilityRestrictions: ["none"],
      healthDetails: "",
      supplements: ["none"],
      recommendSupplements: true,
    },
  });

  const watchFitnessGoal = watch("fitnessGoal");
  const watchGymFrequency = watch("gymFrequency");
  const watchHeight = watch("height");
  const watchWeight = watch("weight");
  const watchSleepHours = watch("sleepHours");
  const watchWaterIntake = watch("waterIntake");
  const watchWorkoutExperience = watch("workoutExperience");
  const watchDaysPerWeek = watch("daysPerWeek");
  const watchWorkoutLocation = watch("workoutLocation");
  const watchEquipment = watch("equipment");
  const watchTimeAvailability = watch("timeAvailability");
  const watchOccupation = watch("occupation");
  const watchDietType = watch("dietType");
  const watchCountry = watch("country") || "IN";
  const watchMonthlyBudget = watch("monthlyBudget");
  const watchInjuries = watch("injuries");
  const watchMedicalConditions = watch("medicalConditions");
  const watchMobilityRestrictions = watch("mobilityRestrictions");
  const watchHealthDetails = watch("healthDetails");
  const watchSupplements = watch("supplements");
  const watchRecommendSupplements = watch("recommendSupplements");

  const toggleSupplement = (id: string) => {
    const current = watchSupplements || ["none"];
    if (id === "none") {
      setValue("supplements", ["none"]);
      return;
    }
    const filtered = current.filter(x => x !== "none");
    if (filtered.includes(id)) {
      const next = filtered.filter(x => x !== id);
      setValue("supplements", next.length === 0 ? ["none"] : next);
    } else {
      setValue("supplements", [...filtered, id]);
    }
  };

  const toggleInjury = (id: string) => {
    const current = watchInjuries || ["none"];
    if (id === "none") {
      setValue("injuries", ["none"]);
      return;
    }
    const filtered = current.filter(x => x !== "none");
    if (filtered.includes(id)) {
      const next = filtered.filter(x => x !== id);
      setValue("injuries", next.length === 0 ? ["none"] : next);
    } else {
      setValue("injuries", [...filtered, id]);
    }
  };

  const toggleMedicalCondition = (id: string) => {
    const current = watchMedicalConditions || ["none"];
    if (id === "none") {
      setValue("medicalConditions", ["none"]);
      return;
    }
    const filtered = current.filter(x => x !== "none");
    if (filtered.includes(id)) {
      const next = filtered.filter(x => x !== id);
      setValue("medicalConditions", next.length === 0 ? ["none"] : next);
    } else {
      setValue("medicalConditions", [...filtered, id]);
    }
  };

  const toggleMobilityRestriction = (id: string) => {
    const current = watchMobilityRestrictions || ["none"];
    if (id === "none") {
      setValue("mobilityRestrictions", ["none"]);
      return;
    }
    const filtered = current.filter(x => x !== "none");
    if (filtered.includes(id)) {
      const next = filtered.filter(x => x !== id);
      setValue("mobilityRestrictions", next.length === 0 ? ["none"] : next);
    } else {
      setValue("mobilityRestrictions", [...filtered, id]);
    }
  };

  const handleSleepChange = (change: number) => {
    const current = watchSleepHours || 8;
    const nextVal = Math.min(Math.max(current + change, 4), 16);
    setValue("sleepHours", nextVal);
  };

  const handleDaysChange = (change: number) => {
    const current = watchDaysPerWeek || 3;
    const nextVal = Math.min(Math.max(current + change, 1), 7);
    setValue("daysPerWeek", nextVal);
  };

  const getCurrencyConfig = (cCode: string) => {
    switch (cCode) {
      case "US": return { symbol: "$", code: "USD", step: 50, def: 300 };
      case "CA": return { symbol: "CA$", code: "CAD", step: 50, def: 400 };
      case "GB": return { symbol: "£", code: "GBP", step: 25, def: 250 };
      case "AU": return { symbol: "A$", code: "AUD", step: 50, def: 450 };
      case "EU": return { symbol: "€", code: "EUR", step: 50, def: 300 };
      case "IN":
      default: return { symbol: "₹", code: "INR", step: 1000, def: 10000 };
    }
  };

  const handleBudgetChange = (direction: number) => {
    const config = getCurrencyConfig(watchCountry);
    const current = watchMonthlyBudget || config.def;
    const nextVal = Math.min(Math.max(current + (direction * config.step), config.step), config.def * 10);
    setValue("monthlyBudget", nextVal);
  };

  const toggleEquipment = (eqId: string) => {
    const current = watchEquipment || [];
    if (current.includes(eqId)) {
      setValue("equipment", current.filter((item) => item !== eqId));
    } else {
      setValue("equipment", [...current, eqId]);
    }
  };

  const calculateLiveBMI = () => {
    if (!watchHeight || !watchWeight || isNaN(watchHeight) || isNaN(watchWeight) || watchHeight <= 0) {
      return null;
    }
    const heightM = watchHeight / 100;
    const bmi = watchWeight / (heightM * heightM);
    return Math.round(bmi * 10) / 10;
  };

  const getBMICategory = (bmi: number) => {
    if (bmi < 18.5) return { category: "Underweight", color: "text-amber-600", bg: "bg-amber-500/5", border: "border-amber-500/10" };
    if (bmi < 25) return { category: "Normal weight", color: "text-emerald-600", bg: "bg-emerald-500/5", border: "border-emerald-500/10" };
    if (bmi < 30) return { category: "Overweight", color: "text-orange-600", bg: "bg-orange-500/5", border: "border-orange-500/10" };
    return { category: "Obese", color: "text-red-600", bg: "bg-red-500/5", border: "border-red-500/10" };
  };

  const getBmiPosition = (val: number) => {
    const minBmi = 15;
    const maxBmi = 35;
    const percentage = ((val - minBmi) / (maxBmi - minBmi)) * 100;
    return Math.min(Math.max(percentage, 0), 100);
  };

  const getAvailableGoals = (bmi: number | null) => {
    const defaultGoals = [
      { id: "muscle_gain", label: "Build Muscle" },
      { id: "strength", label: "Gain Strength" },
      { id: "endurance", label: "Endurance" },
    ];

    if (bmi === null) return defaultGoals;

    if (bmi < 18.5) {
      return [
        { id: "weight_gain", label: "Weight Gain" },
        ...defaultGoals
      ];
    } else if (bmi < 25) {
      return defaultGoals;
    } else {
      return [
        { id: "fat_loss", label: "Fat Loss" },
        ...defaultGoals
      ];
    }
  };

  const liveBmi = calculateLiveBMI();
  const availableGoals = getAvailableGoals(liveBmi);

  // Auto-correction for invalid fitnessGoal
  useEffect(() => {
    if (watchFitnessGoal && !availableGoals.some((g) => g.id === watchFitnessGoal)) {
      setValue("fitnessGoal", availableGoals[0].id);
    }
  }, [liveBmi, availableGoals, watchFitnessGoal, setValue]);

  const calculateNutrition = (data: OnboardingFormValues) => {
    const { weight, height, age, gender, activityLevel, fitnessGoal } = data;
    
    // BMR (Mifflin-St Jeor Equation)
    let bmr = 0;
    if (gender === "male") {
      bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
      bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    // TDEE
    const multipliers: Record<string, number> = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9,
      athlete: 2.1,
    };
    const tdee = bmr * (multipliers[activityLevel] || 1.55);

    // BMI
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);

    // Calorie Target based on Goal
    let calories = tdee;
    if (fitnessGoal === "fat_loss") {
      calories = tdee - 500;
    } else if (fitnessGoal === "muscle_gain" || fitnessGoal === "weight_gain") {
      calories = tdee + 300;
    } else if (fitnessGoal === "strength" || fitnessGoal === "endurance") {
      calories = tdee;
    }

    const proteinGrams = weight * 2;
    const proteinCalories = proteinGrams * 4;
    const fatCalories = calories * 0.25;
    const fatGrams = fatCalories / 9;
    const carbCalories = calories - (proteinCalories + fatCalories);
    const carbGrams = carbCalories / 4;

    return {
      bmi: Math.round(bmi * 10) / 10,
      bmr: Math.round(bmr),
      tdee: Math.round(tdee),
      maintenanceCalories: Math.round(tdee),
      calories: Math.round(calories),
      protein: Math.round(proteinGrams),
      carbs: Math.round(carbGrams),
      fats: Math.round(fatGrams),
      waterTarget: data.waterIntake === "high" ? 4000 : data.waterIntake === "low" ? 2000 : 3000,
    };
  };

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ["#22c55e", "#3b82f6", "#a855f7"],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ["#22c55e", "#3b82f6", "#a855f7"],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();
  };

  const handleNext = () => {
    if (step < 8) {
      setStep((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setStep((prev) => Math.max(1, prev - 1));
  };

  const onFormSubmit = async (data: OnboardingFormValues) => {
    setIsSubmitting(true);
    try {
      const results = await api.calibrateProfile({
        firstName: data.firstName,
        gender: data.gender,
        age: data.age,
        height: data.height,
        weight: data.weight,
        targetWeight: data.targetWeight,
        activityLevel: data.activityLevel,
        fitnessGoal: data.fitnessGoal,
        city: data.city,
        state: data.state,
        sleepHours: data.sleepHours,
        waterIntake: data.waterIntake,
        workoutExperience: data.workoutExperience,
        daysPerWeek: data.daysPerWeek,
        workoutLocation: data.workoutLocation,
        equipment: data.equipment,
        timeAvailability: data.timeAvailability,
        occupation: data.occupation,
        dietType: data.dietType,
        monthlyBudget: data.monthlyBudget,
        injuries: data.injuries,
        medicalConditions: data.medicalConditions,
        mobilityRestrictions: data.mobilityRestrictions,
        healthDetails: data.healthDetails,
        supplements: data.supplements,
        recommendSupplements: data.recommendSupplements,
      });
      triggerConfetti();
      onComplete({
        bmi: results.bmi,
        bmr: results.bmr,
        tdee: results.tdee,
        maintenanceCalories: results.maintenanceCalories,
        calories: results.targetCalories,
        protein: results.targetProtein,
        carbs: results.targetCarbs,
        fats: results.targetFats,
        waterTarget: results.waterTarget,
        weight: data.weight,
        targetWeight: data.targetWeight || 0,
        fitnessGoal: data.fitnessGoal,
        onboardingCompleted: true,
      });
    } catch (err) {
      console.error("Onboarding calibration failed, falling back to local simulation:", err);
      const results = calculateNutrition(data);
      triggerConfetti();
      onComplete({
        ...results,
        weight: data.weight,
        targetWeight: data.targetWeight || 0,
        fitnessGoal: data.fitnessGoal,
        onboardingCompleted: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 300 : -300,
      opacity: 0,
    }),
  };

  return (
    <div className="w-full max-w-xl mx-auto glass border border-white/5 p-8 rounded-3xl shadow-xl relative overflow-hidden backdrop-blur-md">
      {/* Background soft gradients */}
      <div className="absolute -top-20 -left-20 w-40 h-40 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -right-20 w-40 h-40 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header & Steps indicators */}
      <div className="mb-8 relative z-10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-black tracking-tight text-white font-outfit">
            Calibration Settings
          </h2>
          <span className="text-xs font-semibold px-2.5 py-1 bg-white/5 rounded-full text-slate-400 border border-white/5 font-mono">
            Step {step} of 8
          </span>
        </div>

        {/* Indicator Bar */}
        <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-emerald-500"
            initial={{ width: "12.5%" }}
            animate={{
              width: step === 1 ? "12.5%" : step === 2 ? "25%" : step === 3 ? "37.5%" : step === 4 ? "50%" : step === 5 ? "62.5%" : step === 6 ? "75%" : step === 7 ? "87.5%" : "100%",
            }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      <form 
        onSubmit={handleSubmit(onFormSubmit)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            const target = e.target as HTMLElement;
            if (target && target.tagName !== "TEXTAREA" && target.tagName !== "BUTTON") {
              e.preventDefault();
              if (step < 8) {
                handleNext();
              }
            }
          }
        }}
      >
        <AnimatePresence mode="wait" custom={step}>
          {isSubmitting ? (
            <motion.div
              key="submitting"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-12 text-center"
            >
              <div className="relative w-20 h-20 mb-6">
                <motion.div
                  className="absolute inset-0 rounded-full border-4 border-emerald-500/20 border-t-emerald-500"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                />
              </div>
              <h3 className="text-lg font-black text-white mb-2">Analyzing Profile...</h3>
              <p className="text-xs text-slate-400 max-w-xs">
                Calculating BMI, BMR, and mapping target micro and macronutrients with our neural engine.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={step}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="space-y-6 relative z-10"
            >
              {step === 1 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <User className="text-emerald-500 w-5 h-5" />
                    <h3 className="text-sm font-black text-white font-outfit">Basic Info</h3>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                      First Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Alex"
                      {...register("firstName")}
                      className={`w-full bg-[#111827] border text-xs text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors ${
                        errors.firstName ? "border-red-500/50" : "border-white/10"
                      }`}
                    />
                    {errors.firstName && (
                      <p className="text-[10px] text-red-400 font-semibold">{errors.firstName.message}</p>
                    )}
                  </div>

                  {/* Country / Region Selection */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1">
                      Country / Region
                    </label>
                    <select
                      {...register("country")}
                      onChange={(e) => {
                        const val = e.target.value;
                        setValue("country", val);
                        // Dynamically update default monthly diet budget based on selected country
                        let defaultBudget = 10000;
                        if (val === "US") defaultBudget = 300;
                        else if (val === "CA") defaultBudget = 400;
                        else if (val === "GB") defaultBudget = 250;
                        else if (val === "EU") defaultBudget = 300;
                        else if (val === "AU") defaultBudget = 450;
                        setValue("monthlyBudget", defaultBudget);
                      }}
                      className="w-full bg-white/5 border border-white/5 text-xs text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors [&>option]:bg-slate-950 [&>option]:text-white"
                    >
                      <option value="IN">🇮🇳 India (INR - ₹)</option>
                      <option value="US">🇺🇸 United States (USD - $)</option>
                      <option value="CA">🇨🇦 Canada (CAD - CA$)</option>
                      <option value="GB">🇬🇧 United Kingdom (GBP - £)</option>
                      <option value="AU">🇦🇺 Australia (AUD - A$)</option>
                      <option value="EU">🇪🇺 Europe (EUR - €)</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                        City
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Austin"
                        {...register("city")}
                        className={`w-full bg-[#111827] border text-xs text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors ${
                          errors.city ? "border-red-500/50" : "border-white/10"
                        }`}
                      />
                      {errors.city && (
                        <p className="text-[10px] text-red-400 font-semibold">{errors.city.message}</p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                        State
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Texas"
                        {...register("state")}
                        className={`w-full bg-[#111827] border text-xs text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors ${
                          errors.state ? "border-red-500/50" : "border-white/10"
                        }`}
                      />
                      {errors.state && (
                        <p className="text-[10px] text-red-400 font-semibold">{errors.state.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                        Gender
                      </label>
                      <select
                        {...register("gender")}
                        className="w-full bg-white/5 border border-white/5 text-xs text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors [&>option]:bg-slate-950 [&>option]:text-white"
                      >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                        Age (Years)
                      </label>
                      <input
                        type="number"
                        {...register("age", { valueAsNumber: true })}
                        className={`w-full bg-[#111827] border text-xs text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors ${
                          errors.age ? "border-red-500/50" : "border-white/10"
                        }`}
                      />
                      {errors.age && (
                        <p className="text-[10px] text-red-400 font-semibold">{errors.age.message}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Scale className="text-emerald-500 w-5 h-5" />
                    <h3 className="text-sm font-black text-white font-outfit">Biometrics & Target</h3>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                        Height (cm)
                      </label>
                      <input
                        type="number"
                        {...register("height", { valueAsNumber: true })}
                        className={`w-full bg-[#111827] border text-xs text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors ${
                          errors.height ? "border-red-500/50" : "border-white/10"
                        }`}
                      />
                      {errors.height && (
                        <p className="text-[10px] text-red-400 font-semibold">{errors.height.message}</p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                        Current Weight (kg)
                      </label>
                      <input
                        type="number"
                        {...register("weight", { valueAsNumber: true })}
                        className={`w-full bg-[#111827] border text-xs text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors ${
                          errors.weight ? "border-red-500/50" : "border-white/10"
                        }`}
                      />
                      {errors.weight && (
                        <p className="text-[10px] text-red-400 font-semibold">{errors.weight.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                      Target Weight (kg)
                    </label>
                    <input
                      type="number"
                      {...register("targetWeight", { valueAsNumber: true })}
                      className={`w-full bg-[#111827] border text-xs text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors ${
                        errors.targetWeight ? "border-red-500/50" : "border-white/10"
                      }`}
                    />
                    {errors.targetWeight && (
                      <p className="text-[10px] text-red-400 font-semibold">{errors.targetWeight.message}</p>
                    )}
                  </div>

                  {/* Dynamic BMI Feedback Card */}
                  {(() => {
                    const bmi = calculateLiveBMI();
                    if (!bmi) return null;
                    const bmiInfo = getBMICategory(bmi);
                    return (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`p-4 rounded-xl border ${bmiInfo.bg} ${bmiInfo.border} mt-4 space-y-3`}
                      >
                        <div className="flex justify-between items-center gap-4">
                          <div>
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                              Calculated BMI
                            </p>
                            <div className="flex items-baseline gap-2">
                              <span className="text-2xl font-black text-white font-outfit">{bmi}</span>
                              <span className={`text-xs font-bold ${bmiInfo.color}`}>{bmiInfo.category}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[10px] text-slate-400 max-w-[200px] leading-relaxed font-medium">
                              {bmi < 18.5 && "Below target range. Consider a calorie surplus plan."}
                              {bmi >= 18.5 && bmi < 25 && "Optimal range! Keep doing what you're doing."}
                              {bmi >= 25 && bmi < 30 && "Slightly above target. Calorie deficit might help."}
                              {bmi >= 30 && "High risk range. Focus on sustainable calorie deficit & activity."}
                            </p>
                          </div>
                        </div>

                        {/* BMI Range Indicator Bar */}
                        <div className="relative pt-4">
                          {/* Pointer */}
                          <motion.div
                            className="absolute top-0 flex flex-col items-center -ml-2"
                            animate={{ left: `${getBmiPosition(bmi)}%` }}
                            transition={{ type: "spring", stiffness: 100, damping: 15 }}
                          >
                            <span className="text-[10px] font-extrabold text-white bg-slate-900 shadow-lg px-2 py-0.5 rounded border border-white/10 mb-1 font-mono">
                              {bmi}
                            </span>
                            <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[6px] border-t-slate-900" />
                          </motion.div>

                          {/* Segmented Track */}
                          <div className="h-2 w-full rounded-full overflow-hidden flex bg-white/5 mt-1">
                            <div className="h-full bg-sky-300 w-[17.5%]" title="Underweight (<18.5)" />
                            <div className="h-full bg-emerald-400 w-[32.5%]" title="Normal (18.5-25)" />
                            <div className="h-full bg-orange-400 w-[25%]" title="Overweight (25-30)" />
                            <div className="h-full bg-red-400 w-[25%]" title="Obese (>=30)" />
                          </div>

                          {/* Axis Labels */}
                          <div className="flex justify-between text-[8px] text-slate-400 font-bold px-1 mt-1 font-mono">
                            <span>15.0</span>
                            <span className="mr-8">18.5</span>
                            <span className="mr-6">25.0</span>
                            <span className="mr-6">30.0</span>
                            <span>35.0</span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })()}
                </div>
              )}

              {step === 3 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Activity className="text-emerald-500 w-5 h-5" />
                    <h3 className="text-sm font-black text-white font-outfit">Activity & Lifestyle</h3>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                      Daily Activity Level
                    </label>
                    <select
                      {...register("activityLevel")}
                      className="w-full bg-white/5 border border-white/5 text-xs text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors [&>option]:bg-slate-950 [&>option]:text-white"
                    >
                      <option value="sedentary">Sedentary (Little or no exercise)</option>
                      <option value="light">Lightly Active (1-3 days/week)</option>
                      <option value="moderate">Moderately Active (3-5 days/week)</option>
                      <option value="active">Very Active (6-7 days/week)</option>
                      <option value="athlete">Athlete (Intense training / physical job)</option>
                    </select>
                  </div>

                  <div className="space-y-1 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1">
                      Daily Sleep Hours
                    </label>
                    <div className="flex items-center justify-between bg-white/5 border border-white/5 rounded-xl px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Moon className="text-emerald-500 w-4 h-4" />
                        <span className="text-xs text-white font-extrabold font-mono">
                          {watchSleepHours || 8} hours / night
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleSleepChange(-0.5)}
                          className="p-1.5 bg-white/5 border border-white/10 hover:border-white/20 rounded-lg text-slate-300 hover:text-white transition-all cursor-pointer cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSleepChange(0.5)}
                          className="p-1.5 bg-white/5 border border-white/10 hover:border-white/20 rounded-lg text-slate-300 hover:text-white transition-all cursor-pointer cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <input type="hidden" {...register("sleepHours", { valueAsNumber: true })} />
                  </div>

                  <div className="space-y-1 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-2">
                      Water Intake Pattern
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { id: "low", label: "Low (< 1.5L)", desc: "1-3 glasses" },
                        { id: "moderate", label: "Moderate (1.5-3L)", desc: "4-8 glasses" },
                        { id: "high", label: "High (> 3L)", desc: "8+ glasses" },
                      ].map((w) => (
                        <button
                          key={w.id}
                          type="button"
                          onClick={() => setValue("waterIntake", w.id)}
                          className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer relative ${
                            watchWaterIntake === w.id
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                              : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          <Droplet className={`w-5 h-5 mb-1.5 transition-all duration-300 ${watchWaterIntake === w.id ? "scale-110 fill-blue-400 text-blue-500" : "text-slate-400"}`} />
                          <span className="text-[10px] font-semibold">{w.label}</span>
                          <span className="text-[8px] text-slate-400 font-normal mt-0.5">{w.desc}</span>
                          {watchWaterIntake === w.id && (
                            <div className="absolute top-2 right-2 text-primary">
                              <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                    <input type="hidden" {...register("waterIntake")} />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Award className="text-emerald-500 w-5 h-5" />
                    <h3 className="text-sm font-black text-white font-outfit">Objectives & Frequency</h3>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                      Gym Frequency (Days/Week)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "1-2", label: "1-2 Days", icon: <Calendar className="w-4 h-4" /> },
                        { id: "3-4", label: "3-4 Days", icon: <Calendar className="w-4 h-4" /> },
                        { id: "5+", label: "5+ Days", icon: <Calendar className="w-4 h-4" /> },
                      ].map((freq) => (
                        <button
                          key={freq.id}
                          type="button"
                          onClick={() => setValue("gymFrequency", freq.id)}
                          className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-center transition-all cursor-pointer relative ${
                            watchGymFrequency === freq.id
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                              : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          {freq.icon}
                          <span className="text-[10px]">{freq.label}</span>
                          {watchGymFrequency === freq.id && (
                            <div className="absolute top-2 right-2 text-primary">
                              <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono">
                      Primary Fitness Goal
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {availableGoals.map((g) => (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setValue("fitnessGoal", g.id)}
                          className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer relative ${
                            watchFitnessGoal === g.id
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                              : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          <Award className="w-4.5 h-4.5 mb-1" />
                          <span className="text-[10px]">{g.label}</span>
                          {watchFitnessGoal === g.id && (
                            <div className="absolute top-2 right-2 text-primary">
                              <span className="material-symbols-outlined text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Activity className="text-emerald-500 w-5 h-5" />
                    <h3 className="text-sm font-black text-white font-outfit">Workout Profile</h3>
                  </div>

                  {/* Experience Level */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1">
                      Workout Experience
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "beginner", label: "Beginner", desc: "Just starting out" },
                        { id: "intermediate", label: "Intermediate", desc: "1-2 years exp" },
                        { id: "advanced", label: "Advanced", desc: "3+ years exp" },
                      ].map((exp) => (
                        <button
                          key={exp.id}
                          type="button"
                          onClick={() => setValue("workoutExperience", exp.id)}
                          className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all cursor-pointer ${
                            watchWorkoutExperience === exp.id
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                              : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          <span className="text-[10px] font-bold">{exp.label}</span>
                          <span className="text-[8px] text-slate-400 font-normal mt-0.5">{exp.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Days Available Per Week */}
                  <div className="space-y-1 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1">
                      Days Available Per Week
                    </label>
                    <div className="flex items-center justify-between bg-white/5 border border-white/5 rounded-xl px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Calendar className="text-emerald-500 w-4 h-4" />
                        <span className="text-xs text-white font-extrabold font-mono">
                          {watchDaysPerWeek || 3} Days / Week
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleDaysChange(-1)}
                          className="p-1.5 bg-white/5 border border-white/10 hover:border-white/20 rounded-lg text-slate-300 hover:text-white transition-all cursor-pointer cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDaysChange(1)}
                          className="p-1.5 bg-white/5 border border-white/10 hover:border-white/20 rounded-lg text-slate-300 hover:text-white transition-all cursor-pointer cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <input type="hidden" {...register("daysPerWeek", { valueAsNumber: true })} />
                  </div>

                  {/* Workout Location */}
                  <div className="space-y-1 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1">
                      Workout Location
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { id: "home", label: "Home Workout", desc: "No gym access needed" },
                        { id: "gym", label: "Gym Workout", desc: "Full commercial gym" },
                      ].map((loc) => (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => setValue("workoutLocation", loc.id)}
                          className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
                            watchWorkoutLocation === loc.id
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                              : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          <span className="text-[10px] font-bold">{loc.label}</span>
                          <span className="text-[8px] text-slate-400 font-normal mt-0.5">{loc.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Equipment Available */}
                  <div className="space-y-1 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-2">
                      Equipment Available (Select Multiple)
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "bodyweight", label: "Bodyweight" },
                        { id: "dumbbell", label: "Dumbbells" },
                        { id: "barbell", label: "Barbells" },
                        { id: "bands", label: "Bands" },
                        { id: "kettlebell", label: "Kettlebells" },
                        { id: "cables", label: "Cable Machine" },
                      ].map((eq) => {
                        const isSelected = (watchEquipment || []).includes(eq.id);
                        return (
                          <button
                            key={eq.id}
                            type="button"
                            onClick={() => toggleEquipment(eq.id)}
                            className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                              isSelected
                                ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5 scale-[1.02]"
                                : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                            }`}
                          >
                            <span className="text-[10px]">{eq.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.equipment && (
                      <p className="text-[10px] text-red-400 font-semibold">{errors.equipment.message}</p>
                    )}
                  </div>

                  {/* Time Availability */}
                  <div className="space-y-1 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1">
                      Daily Time Availability
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[30, 45, 60, 90].map((mins) => (
                        <button
                          key={mins}
                          type="button"
                          onClick={() => setValue("timeAvailability", mins)}
                          className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                            watchTimeAvailability === mins
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                              : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          <span className="text-xs font-black font-mono">{mins}</span>
                          <span className="text-[8px] text-slate-400 block font-normal">mins</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Utensils className="text-emerald-500 w-5 h-5" />
                    <h3 className="text-sm font-black text-white font-outfit">Diet Profile</h3>
                  </div>

                  {/* Occupation Selection */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1">
                      Profession / Occupation
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "student", label: "Student", desc: "Budget-friendly & quick prep" },
                        { id: "professional", label: "Working Professional", desc: "Quick/easy meals & prep friendly" },
                        { id: "business", label: "Business Owner", desc: "Flexible but busy, restaurant friendly" },
                        { id: "other", label: "Other / Flexible", desc: "Standard custom diet scheduling" },
                      ].map((occ) => (
                        <button
                          key={occ.id}
                          type="button"
                          onClick={() => setValue("occupation", occ.id)}
                          className={`flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all cursor-pointer ${
                            watchOccupation === occ.id
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                              : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          <Briefcase className={`w-4 h-4 mb-1 ${watchOccupation === occ.id ? "text-emerald-500" : "text-slate-400"}`} />
                          <span className="text-[10px] font-bold">{occ.label}</span>
                          <span className="text-[8px] text-slate-400 font-normal mt-0.5">{occ.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Diet Type Selection */}
                  <div className="space-y-1 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1">
                      Dietary Preference
                    </label>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { id: "vegetarian", label: "Vegetarian", desc: "Veg meals" },
                        { id: "non_veg", label: "Non-Veg", desc: "Meat & fish" },
                        { id: "vegan", label: "Vegan", desc: "Plant-based" },
                        { id: "halal", label: "Halal", desc: "Halal meats" },
                      ].map((diet) => (
                        <button
                          key={diet.id}
                          type="button"
                          onClick={() => setValue("dietType", diet.id)}
                          className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-center transition-all cursor-pointer ${
                            watchDietType === diet.id
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                              : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          <span className="text-[10px] font-bold">{diet.label}</span>
                          <span className="text-[7px] text-slate-400 font-normal mt-0.5">{diet.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Monthly Diet Budget Stepper */}
                  <div className="space-y-1 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1">
                      Monthly Diet Budget ({getCurrencyConfig(watchCountry).code} - {getCurrencyConfig(watchCountry).symbol})
                    </label>
                    <div className="flex items-center justify-between bg-white/5 border border-white/5 rounded-xl px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <Wallet className="text-emerald-500 w-4 h-4" />
                        <span className="text-xs text-white font-extrabold font-mono">
                          {getCurrencyConfig(watchCountry).symbol}{watchMonthlyBudget || getCurrencyConfig(watchCountry).def} / month
                        </span>
                        <span className="text-[9px] text-slate-400 font-mono">
                          (~{getCurrencyConfig(watchCountry).symbol}{Math.round((watchMonthlyBudget || getCurrencyConfig(watchCountry).def) / 30)}/day)
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleBudgetChange(-1)}
                          className="p-1.5 bg-white/5 border border-white/10 hover:border-white/20 rounded-lg text-slate-300 hover:text-white transition-all cursor-pointer cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBudgetChange(1)}
                          className="p-1.5 bg-white/5 border border-white/10 hover:border-white/20 rounded-lg text-slate-300 hover:text-white transition-all cursor-pointer cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <input type="hidden" {...register("monthlyBudget", { valueAsNumber: true })} />
                  </div>
                </div>
              )}

              {step === 7 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <HeartPulse className="text-emerald-500 w-5 h-5" />
                    <h3 className="text-sm font-black text-white font-outfit">Health Assessment</h3>
                  </div>

                  {/* Injuries Selection */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1.5">
                      Injuries (Select All That Apply)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: "none", label: "None / Healthy" },
                        { id: "shoulder", label: "Shoulder Injury" },
                        { id: "knee", label: "Knee Pain/Injury" },
                        { id: "back", label: "Lower Back Pain" },
                        { id: "neck", label: "Neck Strain" },
                        { id: "wrist", label: "Wrist/Elbow Pain" },
                        { id: "ankle", label: "Ankle/Foot Injury" },
                      ].map((item) => {
                        const isSelected = (watchInjuries || []).includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleInjury(item.id)}
                            className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                                : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Medical Conditions Selection */}
                  <div className="space-y-1 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1.5">
                      Medical Conditions (Select All That Apply)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: "none", label: "None" },
                        { id: "asthma", label: "Asthma" },
                        { id: "hypertension", label: "Hypertension / High BP" },
                        { id: "diabetes", label: "Diabetes / Insulin Resistance" },
                        { id: "heart_condition", label: "Heart Condition" },
                      ].map((item) => {
                        const isSelected = (watchMedicalConditions || []).includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleMedicalCondition(item.id)}
                            className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                                : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mobility Restrictions Selection */}
                  <div className="space-y-1 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1.5">
                      Mobility Restrictions (Select All That Apply)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: "none", label: "None / Full Range" },
                        { id: "ankle_mobility", label: "Limited Ankle Mobility" },
                        { id: "hip_tightness", label: "Tight Hips" },
                        { id: "shoulder_impingement", label: "Shoulder Impingement" },
                      ].map((item) => {
                        const isSelected = (watchMobilityRestrictions || []).includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleMobilityRestriction(item.id)}
                            className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                                : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Health Details Textarea */}
                  <div className="space-y-1 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1">
                      Specific Medical/Injury Details (Optional)
                    </label>
                    <div className="relative">
                      <textarea
                        rows={3}
                        placeholder="e.g. Left knee meniscus tear. Avoid heavy loaded knee flexion exercises."
                        {...register("healthDetails")}
                        className="w-full bg-white/5 border border-white/5 text-xs text-white rounded-xl px-4 py-3 focus:outline-none focus:border-emerald-500 transition-colors [&>option]:bg-slate-950 [&>option]:text-white resize-none font-outfit"
                      />
                      <ShieldAlert className="absolute right-3 bottom-3 text-slate-300 w-4 h-4 pointer-events-none" />
                    </div>
                  </div>
                </div>
              )}

              {step === 8 && (
                <div className="space-y-4">
                  <div className="flex items-center gap-3 mb-2">
                    <Award className="text-emerald-500 w-5 h-5" />
                    <h3 className="text-sm font-black text-white font-outfit">Supplement Assessment</h3>
                  </div>

                  {/* Supplements Selection */}
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1.5">
                      Current Supplements (Select All That Apply)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { id: "none", label: "None / No Supplements" },
                        { id: "whey", label: "Whey Protein" },
                        { id: "creatine", label: "Creatine Monohydrate" },
                        { id: "multivitamin", label: "Daily Multivitamin" },
                        { id: "bcaa", label: "BCAAs / EAAs" },
                        { id: "pre_workout", label: "Pre-Workout" },
                        { id: "omega_3", label: "Omega-3 Fish Oil" },
                      ].map((item) => {
                        const isSelected = (watchSupplements || []).includes(item.id);
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => toggleSupplement(item.id)}
                            className={`px-3 py-1.5 rounded-full border text-xs font-semibold transition-all cursor-pointer ${
                              isSelected
                                ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                                : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                            }`}
                          >
                            {item.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Supplement Recommendations Opt-in */}
                  <div className="space-y-2 mt-4">
                    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest font-mono block mb-1">
                      Request AI Supplement Advice?
                    </label>
                    <div className="grid grid-cols-2 gap-4">
                      {[
                        { id: true, label: "Yes, Recommend", desc: "AI will analyze goals and suggest daily dosing/timing" },
                        { id: false, label: "No, Skip", desc: "Only generate food meal plan without supplement notes" },
                      ].map((opt) => (
                        <button
                          key={String(opt.id)}
                          type="button"
                          onClick={() => setValue("recommendSupplements", opt.id)}
                          className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all cursor-pointer ${
                            watchRecommendSupplements === opt.id
                              ? "border-emerald-500 bg-emerald-500/10 text-emerald-400 font-black shadow-lg shadow-emerald-500/5"
                              : "border-white/5 bg-white/5 text-slate-400 hover:border-white/10 hover:text-white"
                          }`}
                        >
                          <span className="text-[10px] font-bold">{opt.label}</span>
                          <span className="text-[8px] text-slate-400 font-normal mt-0.5">{opt.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation buttons */}
              <div className="flex gap-4 pt-4 border-t border-white/5">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl px-4 py-3 font-black transition-all border border-white/5 hover:text-white text-xs cursor-pointer"
                  >
                    Back
                  </button>
                )}
                {step < 8 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl py-3 font-black bg-emerald-500 text-white hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-500/10 active:scale-[0.98] text-xs cursor-pointer"
                  >
                    Continue <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl py-3 font-black bg-emerald-500 text-white hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-500/10 active:scale-[0.98] text-xs cursor-pointer"
                  >
                    Complete Calibration
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
}
