"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";

interface MealItem {
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

interface Meal {
  id: string;
  name: string;
  iconName: string;
  items: MealItem[];
}

export default function DietModule() {
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [activePlan, setActivePlan] = useState<any>(null);
  const [waterIntakeMl, setWaterIntakeMl] = useState(0);
  const [dailyLog, setDailyLog] = useState<any>(null);

  const [meals, setMeals] = useState<Meal[]>([]);
  const [activeMealId, setActiveMealId] = useState("");
  const [newItem, setNewItem] = useState({ name: "", calories: 150, protein: 10, carbs: 15, fats: 5 });
  const [showAddForm, setShowAddForm] = useState(false);

  const [scanning, setScanning] = useState(false);
  const [scanFeedback, setScanFeedback] = useState("");

  // Fridge recipe generator states
  const [fridgeIngredients, setFridgeIngredients] = useState<string[]>([
    "Chicken Breast", "Eggs", "Spinach", "Rice", "Avocado", "Oats", "Whey Protein", "Greek Yogurt", "Banana", "Tortilla wrap"
  ]);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>([]);
  const [customIngredient, setCustomIngredient] = useState("");
  const [recipeMealType, setRecipeMealType] = useState("Lunch");
  const [generatingRecipe, setGeneratingRecipe] = useState(false);
  const [generatedRecipe, setGeneratedRecipe] = useState<any>(null);
  const [recipeFeedback, setRecipeFeedback] = useState("");

  const handleToggleIngredient = (ing: string) => {
    setSelectedIngredients(prev =>
      prev.includes(ing) ? prev.filter(x => x !== ing) : [...prev, ing]
    );
  };

  const handleAddCustomIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customIngredient.trim()) return;
    const trimmed = customIngredient.trim();
    if (!fridgeIngredients.includes(trimmed)) {
      setFridgeIngredients(prev => [...prev, trimmed]);
    }
    if (!selectedIngredients.includes(trimmed)) {
      setSelectedIngredients(prev => [...prev, trimmed]);
    }
    setCustomIngredient("");
  };

  const handleGenerateRecipe = async () => {
    if (selectedIngredients.length === 0) {
      setRecipeFeedback("Please select at least one ingredient.");
      return;
    }
    setGeneratingRecipe(true);
    setRecipeFeedback("AI is crafting a tailored recipe...");
    setGeneratedRecipe(null);
    try {
      const recipe = await api.generateRecipe(selectedIngredients, recipeMealType);
      if (recipe && recipe.recipeName) {
        setGeneratedRecipe(recipe);
        setRecipeFeedback("");
      } else {
        setRecipeFeedback("Failed to generate a recipe. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setRecipeFeedback("Error connecting to AI Recipe generator.");
    } finally {
      setGeneratingRecipe(false);
    }
  };

  const handleLogGeneratedRecipe = async () => {
    if (!generatedRecipe) return;
    try {
      const targetMealName = recipeMealType;
      await api.addMealItem({
        mealName: targetMealName,
        foodName: generatedRecipe.recipeName,
        calories: generatedRecipe.calories,
        protein: generatedRecipe.protein,
        carbs: generatedRecipe.carbs,
        fats: generatedRecipe.fats,
      });

      const updatedPlan = await api.getActiveDietPlan();
      setActivePlan(updatedPlan);
      if (updatedPlan) {
        loadDietPlan(updatedPlan);
      }

      const log = await api.logDailyMeal({
        calories: generatedRecipe.calories,
        protein: generatedRecipe.protein,
        carbs: generatedRecipe.carbs,
        fats: generatedRecipe.fats
      });
      setDailyLog(log);

      alert(`Successfully logged "${generatedRecipe.recipeName}" to your ${targetMealName}!`);
      setGeneratedRecipe(null);
      setSelectedIngredients([]);
    } catch (err) {
      console.error("Failed to log generated recipe", err);
      alert("Failed to log recipe. Please try again.");
    }
  };

  const handlePhotoScan = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setScanning(true);
    setScanFeedback("Analyzing meal photo...");

    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        const base64Data = base64String.split(",")[1];
        const mimeType = file.type;

        try {
          const result = await api.analyzeFoodPhoto(base64Data, mimeType);
          if (result && result.foodName) {
            setNewItem({
              name: result.foodName,
              calories: Math.round(result.calories) || 150,
              protein: Math.round(result.protein) || 10,
              carbs: Math.round(result.carbs) || 15,
              fats: Math.round(result.fats) || 5
            });
            setScanFeedback(`Detected: "${result.foodName}"! Review values below.`);
          } else {
            setScanFeedback("Could not identify food. Please enter manually.");
          }
        } catch (err) {
          console.error("Food vision API failed", err);
          setScanFeedback("Failed to analyze. Please enter manually.");
        } finally {
          setScanning(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error(err);
      setScanning(false);
      setScanFeedback("File reading error.");
    }
  };

  const getMealIconName = (name: string) => {
    switch (name.toLowerCase()) {
      case "breakfast":
        return "coffee";
      case "lunch":
        return "restaurant_menu";
      case "dinner":
        return "dinner_dining";
      case "snacks":
      case "snack":
      default:
        return "cookie";
    }
  };

  const loadDietPlan = (plan: any) => {
    if (!plan || !plan.meals) return;
    const mapped: Meal[] = plan.meals.map((m: any) => ({
      id: m.id,
      name: m.name,
      iconName: getMealIconName(m.name),
      items: m.items.map((item: any) => ({
        name: item.foodName,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fats: item.fats,
      })),
    }));
    setMeals(mapped);
    if (mapped.length > 0) {
      const existing = mapped.find(m => m.id === activeMealId);
      if (!existing) {
        setActiveMealId(mapped[0].id);
      }
    }
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const plan = await api.getActiveDietPlan();
      setActivePlan(plan);
      if (plan) {
        loadDietPlan(plan);
      }
      const water = await api.getWaterIntake();
      setWaterIntakeMl(water.amountMl);
      const log = await api.getDailyNutritionLog();
      setDailyLog(log);
    } catch (err) {
      console.error("Failed to load diet or water info", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGeneratePlan = async () => {
    setGenerating(true);
    try {
      const plan = await api.generateDietPlan();
      setActivePlan(plan);
      if (plan) {
        loadDietPlan(plan);
      }
    } catch (err) {
      console.error("Failed to generate diet plan", err);
    } finally {
      setGenerating(false);
    }
  };

  const handleAddMealItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;

    const currentMeal = meals.find((m) => m.id === activeMealId);
    if (!currentMeal) return;

    try {
      await api.addMealItem({
        mealName: currentMeal.name,
        foodName: newItem.name,
        calories: newItem.calories,
        protein: newItem.protein,
        carbs: newItem.carbs,
        fats: newItem.fats,
      });
      
      const updatedPlan = await api.getActiveDietPlan();
      setActivePlan(updatedPlan);
      if (updatedPlan) {
        loadDietPlan(updatedPlan);
      }
    } catch (err) {
      console.error("Failed to add food item", err);
    }

    setNewItem({ name: "", calories: 150, protein: 10, carbs: 15, fats: 5 });
    setShowAddForm(false);
  };

  const handleLogMeal = async (meal: Meal) => {
    try {
      let mealCals = 0, mealPro = 0, mealCarbs = 0, mealFats = 0;
      meal.items.forEach(i => {
        mealCals += i.calories;
        mealPro += i.protein;
        mealCarbs += i.carbs;
        mealFats += i.fats;
      });
      const log = await api.logDailyMeal({
        calories: mealCals,
        protein: mealPro,
        carbs: mealCarbs,
        fats: mealFats
      });
      setDailyLog(log);
    } catch (err) {
      console.error("Failed to log meal", err);
    }
  };

  const handleAddWater = async () => {
    try {
      const res = await api.logWater(250);
      setWaterIntakeMl(res.amountMl);
    } catch (err) {
      console.error("Failed to log water", err);
    }
  };

  const calculateTotals = () => {
    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fats = 0;

    meals.forEach((m) => {
      m.items.forEach((item) => {
        calories += item.calories;
        protein += item.protein;
        carbs += item.carbs;
        fats += item.fats;
      });
    });

    return { calories: calories || 2000, protein: protein || 150, carbs: carbs || 200, fats: fats || 65 };
  };

  const totals = calculateTotals();
  const activeMeal = meals.find((m) => m.id === activeMealId) || meals[0];

  // Dynamic current week days calculation
  const getWeekDays = () => {
    const days = [];
    const currentDate = new Date();
    const currentDay = currentDate.getDay();
    const distance = (currentDay + 6) % 7; // distance to Monday
    const monday = new Date(currentDate);
    monday.setDate(currentDate.getDate() - distance);

    const dayNames = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
    for (let i = 0; i < 7; i++) {
      const day = new Date(monday);
      day.setDate(monday.getDate() + i);
      days.push({
        name: dayNames[i],
        dateNum: day.getDate(),
        isToday: day.toDateString() === currentDate.toDateString(),
      });
    }
    return days;
  };

  const weekDays = getWeekDays();

  // Circular progress math
  const eatenCalories = dailyLog?.calories || 0;
  const goalCalories = totals.calories;
  const percentage = Math.min(eatenCalories / goalCalories, 1);
  const strokeDashoffset = 282.7 - percentage * 282.7;

  // Hydration calculation
  const waterTargetMl = 3000;
  const loggedGlasses = Math.min(Math.floor(waterIntakeMl / 250), 8);
  const targetGlasses = 8;

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400 w-full glass rounded-2xl min-h-[300px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider font-outfit">Calibrating Daily Nutrition...</p>
        </div>
      </div>
    );
  }

  if (!activePlan) {
    return (
      <div className="w-full glass p-8 rounded-2xl space-y-6 text-center min-h-[300px] flex flex-col justify-center">
        <div className="w-16 h-16 bg-primary/10 border border-primary/30 rounded-full flex items-center justify-center text-primary mx-auto">
          <span className="material-symbols-outlined text-3xl">restaurant_menu</span>
        </div>
        <div className="space-y-2 max-w-sm mx-auto">
          <h3 className="text-lg font-black text-white font-outfit">No Active Diet Plan</h3>
          <p className="text-xs text-slate-400">
            Let our AI Sports Dietitian synthesize a custom daily macro structure calibrated to your biometric thresholds.
          </p>
        </div>
        <button
          onClick={handleGeneratePlan}
          disabled={generating}
          className="w-full max-w-xs mx-auto bg-primary text-black hover:bg-primary-container disabled:bg-primary/50 py-3.5 rounded-xl font-extrabold transition-all shadow-lg shadow-primary/20 text-xs flex items-center justify-center gap-2 cursor-pointer"
        >
          {generating ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
              Synthesizing nutrition...
            </>
          ) : (
            "Synthesize My AI Diet Plan"
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6 animate-fade-in">
      {/* Date Strip */}
      <div className="flex overflow-x-auto no-scrollbar gap-2.5 pb-2 -mx-4 px-4">
        {weekDays.map((day, idx) => (
          <div
            key={idx}
            className={`flex-shrink-0 w-14 h-18 rounded-xl flex flex-col items-center justify-center border transition-all ${
              day.isToday
                ? "bg-primary/10 border-primary/30 text-primary relative overflow-hidden"
                : "bg-white/5 border-white/5 text-slate-400"
            }`}
          >
            {day.isToday && <div className="absolute inset-0 bg-primary/5 pointer-events-none" />}
            <span className={`text-[9px] font-bold ${day.isToday ? "text-primary z-10" : "text-slate-400"}`}>
              {day.name}
            </span>
            <span className={`text-base font-extrabold mt-1 ${day.isToday ? "text-primary z-10" : "text-white"}`}>
              {day.dateNum}
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Calorie Ring, Macros & Hydration */}
        <div className="col-span-1 lg:col-span-5 space-y-6">
          {/* Calorie Ring Card */}
          <section className="glass-card rounded-3xl p-6 flex flex-col items-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-8 -mt-8 pointer-events-none"></div>
            <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest w-full text-left mb-4">Daily Calories</h2>
            
            <div className="relative w-44 h-44 mb-6">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background circle */}
                <circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.05)"
                  strokeWidth="5"
                />
                {/* Foreground progress circle */}
                <motion.circle
                  cx="50"
                  cy="50"
                  r="45"
                  fill="none"
                  stroke="url(#calorieGradient)"
                  strokeWidth="6"
                  strokeDasharray="282.7"
                  initial={{ strokeDashoffset: 282.7 }}
                  animate={{ strokeDashoffset }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  strokeLinecap="round"
                />
                <defs>
                  <linearGradient id="calorieGradient" x1="0%" x2="100%" y1="0%" y2="100%">
                    <stop offset="0%" stopColor="#22c55e" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-white font-outfit">{eatenCalories.toLocaleString()}</span>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-0.5">Eaten</span>
              </div>
            </div>

            <div className="flex justify-between w-full text-center">
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Goal</span>
                <span className="text-sm font-extrabold text-white font-mono">{goalCalories.toLocaleString()}</span>
              </div>
              <div className="w-px bg-white/10 h-7 self-center"></div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Remaining</span>
                <span className={`text-sm font-extrabold font-mono ${goalCalories - eatenCalories > 0 ? "text-primary" : "text-amber-500"}`}>
                  {Math.max(0, goalCalories - eatenCalories).toLocaleString()}
                </span>
              </div>
              <div className="w-px bg-white/10 h-7 self-center"></div>
              <div className="flex flex-col gap-0.5">
                <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Burned</span>
                <span className="text-sm font-extrabold text-[#f59e0b] font-mono">350</span>
              </div>
            </div>
          </section>

          {/* Macro Bar Cards (Bento) */}
          <section className="grid grid-cols-3 gap-3">
            {/* Protein */}
            <div className="glass rounded-2xl p-3 flex flex-col gap-2 relative">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-[#3B82F6]">Protein</span>
                <span className="material-symbols-outlined text-sm text-[#3B82F6]">fitness_center</span>
              </div>
              <div className="mt-1">
                <span className="text-base font-extrabold text-white">{dailyLog?.protein || 0}g</span>
                <span className="text-[8px] text-slate-400 font-bold block">/ {totals.protein}g</span>
              </div>
              <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden mt-1">
                <div
                  className="bg-[#3B82F6] h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(((dailyLog?.protein || 0) / totals.protein) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* Carbs */}
            <div className="glass rounded-2xl p-3 flex flex-col gap-2 relative">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-[#f97316]">Carbs</span>
                <span className="material-symbols-outlined text-sm text-[#f97316]">bakery_dining</span>
              </div>
              <div className="mt-1">
                <span className="text-base font-extrabold text-white">{dailyLog?.carbs || 0}g</span>
                <span className="text-[8px] text-slate-400 font-bold block">/ {totals.carbs}g</span>
              </div>
              <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden mt-1">
                <div
                  className="bg-[#f97316] h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(((dailyLog?.carbs || 0) / totals.carbs) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* Fat */}
            <div className="glass rounded-2xl p-3 flex flex-col gap-2 relative">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-bold text-[#eab308]">Fat</span>
                <span className="material-symbols-outlined text-sm text-[#eab308]">opacity</span>
              </div>
              <div className="mt-1">
                <span className="text-base font-extrabold text-white">{dailyLog?.fats || 0}g</span>
                <span className="text-[8px] text-slate-400 font-bold block">/ {totals.fats}g</span>
              </div>
              <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden mt-1">
                <div
                  className="bg-[#eab308] h-full rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(((dailyLog?.fats || 0) / totals.fats) * 100, 100)}%` }}
                />
              </div>
            </div>
          </section>

          {/* Water Hydration Card */}
          <section className="glass rounded-3xl p-5 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Hydration</h3>
                <p className="text-[10px] text-slate-400 font-bold tracking-wide mt-0.5">
                  Logged: {loggedGlasses} / {targetGlasses} Glasses ({~~(waterIntakeMl)}ml)
                </p>
              </div>
              <button
                onClick={handleAddWater}
                className="flex items-center gap-1 bg-[#111827] border border-white/10 hover:border-white/20 text-slate-200 px-3 py-1.5 rounded-lg text-xs font-bold transition-all active:scale-[0.98] cursor-pointer"
              >
                <span className="material-symbols-outlined text-xs">add</span> Add 250ml
              </button>
            </div>
            
            {/* Render water drops */}
            <div className="flex justify-between gap-1 pt-1.5">
              {Array.from({ length: 8 }).map((_, i) => {
                const isActive = i < loggedGlasses;
                return (
                  <button
                    key={i}
                    onClick={handleAddWater}
                    className={`p-1 flex items-center justify-center transition-all ${
                      isActive ? "text-[#3B82F6] scale-110" : "text-white/10 hover:text-white/20"
                    } cursor-pointer`}
                  >
                    <span className="material-symbols-outlined text-2xl" style={{ fontVariationSettings: `'FILL' ${isActive ? 1 : 0}` }}>water_drop</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* AI Fridge Recipe Generator */}
          <section className="glass rounded-3xl p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-secondary" style={{ fontVariationSettings: "'FILL' 1" }}>kitchen</span>
              </div>
              <div>
                <h3 className="text-xs font-black text-white font-outfit">AI Fridge Recipe Generator</h3>
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Cook with what you have</p>
              </div>
            </div>

            <p className="text-[10px] text-slate-400 leading-relaxed font-medium">
              Select available ingredients from your kitchen, pick a meal category, and let AI cook up a premium, macro-aligned recipe.
            </p>

            {/* Ingredients Selection Area */}
            <div className="space-y-3">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Select Available Ingredients</span>
              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                {fridgeIngredients.map((ing) => {
                  const isSelected = selectedIngredients.includes(ing);
                  return (
                    <button
                      key={ing}
                      type="button"
                      onClick={() => handleToggleIngredient(ing)}
                      className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all duration-200 cursor-pointer border ${
                        isSelected
                          ? "bg-secondary text-black border-secondary font-bold"
                          : "bg-white/5 border-white/5 text-slate-400 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      {ing} {isSelected && "✓"}
                    </button>
                  );
                })}
              </div>

              {/* Add Custom Ingredient Inline */}
              <form onSubmit={handleAddCustomIngredient} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add other ingredient (e.g. Garlic)..."
                  value={customIngredient}
                  onChange={(e) => setCustomIngredient(e.target.value)}
                  className="flex-1 bg-[#111827] border border-white/10 rounded-lg px-2.5 py-1.5 text-[10px] text-white focus:outline-none focus:border-secondary"
                />
                <button
                  type="submit"
                  className="bg-white/5 border border-white/10 hover:bg-white/10 text-white text-[10px] px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer"
                >
                  Add
                </button>
              </form>
            </div>

            {/* Meal Category Selector */}
            <div className="space-y-2">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Meal Category</span>
              <div className="grid grid-cols-4 gap-1.5 bg-[#111827] p-1 rounded-xl border border-white/5">
                {["Breakfast", "Lunch", "Dinner", "Snacks"].map((mealOpt) => (
                  <button
                    key={mealOpt}
                    type="button"
                    onClick={() => setRecipeMealType(mealOpt)}
                    className={`py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                      recipeMealType === mealOpt
                        ? "bg-secondary text-black"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {mealOpt}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions & Feedback */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleGenerateRecipe}
                disabled={generatingRecipe || selectedIngredients.length === 0}
                className="w-full bg-secondary text-black hover:bg-secondary-container disabled:opacity-50 disabled:cursor-not-allowed py-2.5 rounded-xl text-xs font-black transition-all shadow-md shadow-secondary/15 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {generatingRecipe ? (
                  <>
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-black/20 border-t-black animate-spin" />
                    <span>AI is blending ingredients...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">auto_awesome</span>
                    <span>Generate AI Recipe</span>
                  </>
                )}
              </button>

              {recipeFeedback && (
                <p className="text-[9px] font-bold text-secondary mt-2 text-center animate-pulse">{recipeFeedback}</p>
              )}
            </div>

            {/* Generated Recipe Drawer/Card */}
            <AnimatePresence>
              {generatedRecipe && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="bg-[#111827]/80 border border-secondary/20 rounded-2xl p-4 mt-3 space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[8px] font-bold text-secondary uppercase tracking-widest font-mono">Suggested Recipe</span>
                      <h4 className="text-xs font-black text-white mt-0.5">{generatedRecipe.recipeName}</h4>
                      <p className="text-[9px] text-slate-400 mt-0.5">Prep: {generatedRecipe.prepTime}</p>
                    </div>
                    <span className="text-xs font-black text-secondary">{generatedRecipe.calories} kcal</span>
                  </div>

                  {/* Recipe Macros */}
                  <div className="grid grid-cols-3 gap-2 bg-white/5 p-2 rounded-xl border border-white/5 text-center">
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 block font-mono">Protein</span>
                      <span className="text-xs font-black text-[#3B82F6]">{generatedRecipe.protein}g</span>
                    </div>
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 block font-mono">Carbs</span>
                      <span className="text-xs font-black text-[#f97316]">{generatedRecipe.carbs}g</span>
                    </div>
                    <div>
                      <span className="text-[8px] font-bold text-slate-400 block font-mono">Fat</span>
                      <span className="text-xs font-black text-[#eab308]">{generatedRecipe.fats}g</span>
                    </div>
                  </div>

                  {/* Instructions */}
                  <div className="space-y-1.5">
                    <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest block font-mono">Instructions</span>
                    <ol className="list-decimal pl-4 text-[9px] text-slate-300 space-y-1 leading-normal font-medium">
                      {generatedRecipe.instructions.map((step: string, sIdx: number) => (
                        <li key={sIdx}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  {/* Log Action Button */}
                  <button
                    type="button"
                    onClick={handleLogGeneratedRecipe}
                    className="w-full bg-[#111827] border border-secondary/30 hover:border-secondary/60 hover:bg-secondary/5 text-secondary py-2 rounded-xl text-[10px] font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-xs">restaurant_menu</span>
                    <span>Log & Eat This Meal</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </div>

        {/* Right Column: AI Suggestion & Active Meal List */}
        <div className="col-span-1 lg:col-span-7 space-y-6">
          {/* AI Meal Suggestion */}
          {activePlan.description && (
            <section className="glass rounded-3xl p-5 relative overflow-hidden border border-white/5">
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none"></div>
              <div className="relative z-10 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-white font-outfit">AI Coach Suggestion</h3>
                    <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Custom Diet Plan Insights</p>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-slate-350">{activePlan.description}</p>
              </div>
            </section>
          )}

          {/* Meal Selection Tabs */}
          {meals.length > 0 && (
            <div className="flex gap-2 bg-[#111827] p-1 rounded-2xl border border-white/5">
              {meals.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setActiveMealId(m.id);
                    setShowAddForm(false);
                  }}
                  className={`flex-1 py-2.5 px-2 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    activeMealId === m.id
                      ? "bg-primary text-black shadow-lg shadow-primary/10"
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">{m.iconName}</span>
                  {m.name}
                </button>
              ))}
            </div>
          )}

          {/* Active Meal Section */}
          {activeMeal && (
            <div className="glass p-5 rounded-2xl space-y-4">
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-lg">{activeMeal.iconName}</span>
                  <h3 className="font-extrabold text-white text-xs uppercase tracking-wide">{activeMeal.name} List</h3>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleLogMeal(activeMeal)}
                    className="flex items-center gap-1 text-[10px] bg-primary text-black px-3 py-1.5 rounded-lg font-black hover:bg-primary-container shadow-md shadow-primary/10 cursor-pointer transition-colors animate-fade-in"
                  >
                    Log Meal
                  </button>
                  <button
                    onClick={() => setShowAddForm((prev) => !prev)}
                    className="flex items-center gap-1 text-[10px] text-primary font-bold hover:text-white transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-xs">add</span> Add Food
                  </button>
                </div>
              </div>

              {/* Add Food Inline Form */}
              <AnimatePresence>
                {showAddForm && (
                  <motion.form
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    onSubmit={handleAddMealItem}
                    className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-3 overflow-hidden"
                  >
                    {/* AI Vision Scanner */}
                    <div className="flex flex-col gap-2 border-b border-white/5 pb-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">AI Vision Scanner</span>
                        <span className="text-[8px] bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">New</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-2 bg-[#111827] border border-white/10 hover:border-white/20 hover:bg-white/5 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-[0.98] cursor-pointer shrink-0">
                          <span className="material-symbols-outlined text-sm">photo_camera</span>
                          <span>Scan Food Photo</span>
                          <input 
                            type="file" 
                            accept="image/*" 
                            onChange={handlePhotoScan} 
                            className="hidden" 
                            disabled={scanning}
                          />
                        </label>
                        {scanning && (
                          <div className="flex items-center gap-2">
                            <span className="w-3.5 h-3.5 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                            <span className="text-[10px] text-slate-400 font-medium">Scanning...</span>
                          </div>
                        )}
                        {scanFeedback && !scanning && (
                          <span className="text-[10px] text-emerald-450 font-bold bg-emerald-500/5 border border-emerald-500/10 px-2 py-1.5 rounded-lg">
                            {scanFeedback}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="col-span-2">
                        <input
                          type="text"
                          placeholder="Food Name (e.g. Scrambled Eggs)"
                          value={newItem.name}
                          onChange={(e) => setNewItem((prev) => ({ ...prev, name: e.target.value }))}
                          className="w-full bg-[#111827] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-primary"
                          required
                        />
                      </div>
                      <div>
                        <input
                          type="number"
                          placeholder="Calories"
                          value={newItem.calories}
                          onChange={(e) =>
                            setNewItem((prev) => ({ ...prev, calories: parseInt(e.target.value) || 0 }))
                          }
                          className="w-full bg-[#111827] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div>
                        <input
                          type="number"
                          placeholder="Protein (g)"
                          value={newItem.protein}
                          onChange={(e) =>
                            setNewItem((prev) => ({ ...prev, protein: parseInt(e.target.value) || 0 }))
                          }
                          className="w-full bg-[#111827] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div>
                        <input
                          type="number"
                          placeholder="Carbs (g)"
                          value={newItem.carbs}
                          onChange={(e) =>
                            setNewItem((prev) => ({ ...prev, carbs: parseInt(e.target.value) || 0 }))
                          }
                          className="w-full bg-[#111827] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-primary"
                        />
                      </div>
                      <div>
                        <input
                          type="number"
                          placeholder="Fats (g)"
                          value={newItem.fats}
                          onChange={(e) =>
                            setNewItem((prev) => ({ ...prev, fats: parseInt(e.target.value) || 0 }))
                          }
                          className="w-full bg-[#111827] border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <button
                        type="submit"
                        className="bg-primary text-black hover:bg-primary-container text-xs px-3 py-2 rounded-lg font-black transition-colors cursor-pointer"
                      >
                        Save Food
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white text-xs px-3 py-2 rounded-lg transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Meal Food Items List */}
              <div className="space-y-2">
                {activeMeal.items.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-6">No food logged for this meal yet.</p>
                ) : (
                  activeMeal.items.map((item, index) => (
                    <div
                      key={index}
                      className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between animate-fade-in"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">{item.name}</h4>
                        <span className="text-[9px] text-slate-400 font-medium">
                          P: {item.protein}g | C: {item.carbs}g | F: {item.fats}g
                        </span>
                      </div>
                      <span className="text-xs font-black text-white">{item.calories} kcal</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
