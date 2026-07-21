"use client";

import { useState, useEffect } from "react";
import BottomNav from "@/components/BottomNav";
import DashboardHome from "@/components/DashboardHome";
import OnboardingWizard from "@/components/OnboardingWizard";
import AICoachChat from "@/components/AICoachChat";
import WorkoutModule from "@/components/WorkoutModule";
import DietModule from "@/components/DietModule";
import ProgressTracking from "@/components/ProgressTracking";
import HabitsTracker from "@/components/HabitsTracker";
import LoginView from "@/components/LoginView";
import TrainerPanel from "@/components/TrainerPanel";
import GymOwnerPanel from "@/components/GymOwnerPanel";
import PremiumUpgrade from "@/components/PremiumUpgrade";
import EducationHub from "@/components/EducationHub";
import { Sparkles, LogOut } from "lucide-react";
import { api } from "@/lib/api";

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState("home");
  const [userEmail, setUserEmail] = useState("");
  const [panelMode, setPanelMode] = useState<"client" | "trainer" | "gym-owner">("client");
  
  // Simulated Onboarding State
  const [onboardingData, setOnboardingData] = useState({
    bmi: 0,
    bmr: 0,
    tdee: 0,
    maintenanceCalories: 0,
    calories: 0,
    protein: 0,
    carbs: 0,
    fats: 0,
    waterTarget: 0,
    weight: 0,
    targetWeight: 0,
    fitnessGoal: "",
    onboardingCompleted: false,
  });

  const fetchOnboarding = async () => {
    try {
      const onboardingRes = await api.getOnboarding();
      if (onboardingRes && onboardingRes.onboarding) {
        setOnboardingData({
          bmi: onboardingRes.onboarding.bmi,
          bmr: onboardingRes.onboarding.bmr,
          tdee: onboardingRes.onboarding.tdee || 0,
          maintenanceCalories: onboardingRes.onboarding.maintenanceCalories || 0,
          calories: onboardingRes.onboarding.targetCalories,
          protein: onboardingRes.onboarding.targetProtein,
          carbs: onboardingRes.onboarding.targetCarbs,
          fats: onboardingRes.onboarding.targetFats,
          waterTarget: onboardingRes.onboarding.waterTarget || 3000,
          weight: onboardingRes.onboarding.weight || 0,
          targetWeight: onboardingRes.onboarding.targetWeight || 0,
          fitnessGoal: onboardingRes.onboarding.fitnessGoal || "",
          onboardingCompleted: true,
        });
      }
    } catch (e) {
      console.error("Failed to load onboarding metrics", e);
    }
  };

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        setIsCheckingAuth(false);
        return;
      }
      try {
        const response = await api.getProfile();
        setUserEmail(response.user.email);
        setIsAuthenticated(true);
        // Load onboarding data on mount
        try {
          const onboardingRes = await api.getOnboarding();
          if (onboardingRes && onboardingRes.onboarding) {
            setOnboardingData({
              bmi: onboardingRes.onboarding.bmi,
              bmr: onboardingRes.onboarding.bmr,
              tdee: onboardingRes.onboarding.tdee || 0,
              maintenanceCalories: onboardingRes.onboarding.maintenanceCalories || 0,
              calories: onboardingRes.onboarding.targetCalories,
              protein: onboardingRes.onboarding.targetProtein,
              carbs: onboardingRes.onboarding.targetCarbs,
              fats: onboardingRes.onboarding.targetFats,
              waterTarget: onboardingRes.onboarding.waterTarget || 3000,
              weight: onboardingRes.onboarding.weight || 0,
              targetWeight: onboardingRes.onboarding.targetWeight || 0,
              fitnessGoal: onboardingRes.onboarding.fitnessGoal || "",
              onboardingCompleted: true,
            });
          }
        } catch (e) {
          console.error("Failed to load onboarding metrics", e);
        }
      } catch (err) {
        console.error("Session verification failed, logging out", err);
        localStorage.removeItem("token");
      } finally {
        setIsCheckingAuth(false);
      }
    };
    checkAuth();
  }, []);

  const handleAuthSuccess = async (email: string) => {
    setUserEmail(email);
    setIsAuthenticated(true);
    await fetchOnboarding();
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsAuthenticated(false);
    setUserEmail("");
    setOnboardingData({
      bmi: 0,
      bmr: 0,
      tdee: 0,
      maintenanceCalories: 0,
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      waterTarget: 0,
      weight: 0,
      targetWeight: 0,
      fitnessGoal: "",
      onboardingCompleted: false,
    });
  };

  const handleOnboardingComplete = (data: typeof onboardingData) => {
    setOnboardingData(data);
    setActiveTab("home");
  };

  const renderClientComponent = () => {
    switch (activeTab) {
      case "home":
        return <DashboardHome onboardingData={onboardingData} setActiveTab={setActiveTab} />;
      case "onboarding":
        return <OnboardingWizard onComplete={handleOnboardingComplete} />;
      case "chat":
        return <AICoachChat />;
      case "workout":
        return <WorkoutModule />;
      case "diet":
        return <DietModule />;
      case "academy":
        return <EducationHub />;
      case "profile": {
        const namePart = userEmail ? userEmail.split("@")[0] : "athlete";
        const userName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
        return (
          <div className="space-y-6 w-full animate-fade-in">
            {/* Profile Overview Header Card */}
            <div className="glass p-6 rounded-[24px] flex flex-col md:flex-row justify-between items-center gap-4 relative overflow-hidden border border-white/5">
              <div className="absolute -top-12 -left-12 w-24 h-24 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xl font-black font-outfit">
                  {userName.charAt(0)}
                </div>
                <div>
                  <h2 className="text-base font-black text-white font-outfit leading-tight">{userName}</h2>
                  <p className="text-[10px] text-slate-400 mt-1 font-mono">{userEmail}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="text-[8px] font-bold bg-emerald-500/10 text-emerald-450 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {(onboardingData.fitnessGoal || "FITNESS").replace("_", " ")}
                    </span>
                    <span className="text-[8px] font-bold bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Active Aura
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-2 w-full md:w-auto relative z-10">
                <button 
                  onClick={() => setActiveTab("academy")} 
                  className="flex-1 md:flex-initial px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/10 active:scale-95 rounded-xl text-[10px] text-white transition-all font-bold cursor-pointer"
                >
                  Academy
                </button>
                <button 
                  onClick={() => setActiveTab("premium")} 
                  className="flex-1 md:flex-initial px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white active:scale-95 rounded-xl text-[10px] font-black shadow-lg shadow-emerald-500/15 cursor-pointer"
                >
                  Upgrade Pro
                </button>
              </div>
            </div>

            {/* Progress & Habits Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start w-full">
              <div className="lg:col-span-2">
                <ProgressTracking />
              </div>
              <div className="lg:col-span-1">
                <HabitsTracker />
              </div>
            </div>
          </div>
        );
      }
      case "premium":
        return <PremiumUpgrade />;
      default:
        return <DashboardHome onboardingData={onboardingData} setActiveTab={setActiveTab} />;
    }
  };

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen w-full bg-slate-950 items-center justify-center p-6 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-4 border-lime-400/20 border-t-lime-400 animate-spin" />
          <p className="text-xs font-semibold text-zinc-400 uppercase tracking-wider font-outfit">Syncing Aura Calibration...</p>
        </div>
      </div>
    );
  }

  // Auth gate
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen w-full bg-slate-950 items-center justify-center p-6">
        <LoginView onSuccess={handleAuthSuccess} />
      </div>
    );
  }

  // Onboarding gate (Phase 2)
  if (!onboardingData.onboardingCompleted) {
    return (
      <div className="flex min-h-screen w-full bg-slate-950 items-center justify-center p-6 animate-fade-in">
        <OnboardingWizard onComplete={handleOnboardingComplete} />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen w-full bg-slate-950 text-slate-100 antialiased relative overflow-hidden">
      {/* Visual background glow elements */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Floating Dashboard Switcher Bar */}
      <header className="glass border-b border-white/5 py-4 px-6 sticky top-0 z-40 flex items-center justify-between backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-8.5 h-8.5 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center text-primary shadow-lg shadow-primary/10">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div>
            <h1 className="font-black text-sm tracking-widest font-outfit text-white bg-clip-text">FITCORE AI</h1>
            <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider block">
              {panelMode === "client" ? "Fitness App" : panelMode === "trainer" ? "Trainer Portal" : "Owner Portal"}
            </span>
          </div>
        </div>

        {/* Portal Modes Toggle Buttons */}
        <div className="flex gap-1 bg-white/5 p-1 rounded-xl border border-white/5 items-center">
          <button
            onClick={() => setPanelMode("client")}
            className={`px-3.5 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
              panelMode === "client"
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/15"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            Client App
          </button>
          <button
            onClick={() => setPanelMode("trainer")}
            className={`px-3.5 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
              panelMode === "trainer"
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/15"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            Trainer
          </button>
          <button
            onClick={() => setPanelMode("gym-owner")}
            className={`px-3.5 py-1.5 rounded-lg text-[10px] font-black transition-all cursor-pointer ${
              panelMode === "gym-owner"
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/15"
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
          >
            Owner
          </button>
          <div className="w-px h-4 bg-white/10 mx-1.5" />
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-2 rounded-lg bg-red-950/40 text-red-400 border border-red-900/30 hover:bg-red-900/30 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Viewport Core Frame */}
      <main className="flex-1 flex flex-col md:flex-row justify-center items-start py-8 px-4 md:px-8 gap-8 overflow-y-auto pb-28 max-w-7xl mx-auto w-full">
        {panelMode === "client" && (
          <div className="hidden md:block w-64 shrink-0">
            <BottomNav
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              onboardingCompleted={onboardingData.onboardingCompleted}
              isSidebar={true}
            />
          </div>
        )}
        <div className="flex-1 w-full max-w-5xl">
          {panelMode === "client" ? (
            renderClientComponent()
          ) : panelMode === "trainer" ? (
            <TrainerPanel />
          ) : (
            <GymOwnerPanel />
          )}
        </div>
      </main>

      {/* Fixed Bottom Navigation - Only visible in Client Mode on mobile */}
      {panelMode === "client" && (
        <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto z-50 md:hidden">
          <BottomNav
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            onboardingCompleted={onboardingData.onboardingCompleted}
          />
        </div>
      )}
    </div>
  );
}
