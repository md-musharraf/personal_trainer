"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Sparkles, 
  DollarSign, 
  TrendingUp, 
  Users, 
  Award, 
  Settings, 
  Search, 
  Filter, 
  Trash2, 
  Shield, 
  CheckCircle, 
  XCircle, 
  Loader2, 
  Save, 
  Activity, 
  Globe,
  Bell,
  Cpu,
  Database,
  ArrowUpRight,
  Plus
} from "lucide-react";
import { api } from "@/lib/api";

export default function GymOwnerPanel() {
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [gym, setGym] = useState<any>(null);
  
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "settings">("overview");
  const [loading, setLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Search & Filter state
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("");
  const [filterPlan, setFilterPlan] = useState("");

  // Gym Config state
  const [gymName, setGymName] = useState("");
  const [gymDomain, setGymDomain] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);

  // Broadcaster & Announcement state
  const [announcementText, setAnnouncementText] = useState("");

  // Local state for interactive Moderation Queue
  const [modQueue, setModQueue] = useState([
    {
      id: "m1",
      title: "Extreme Diet Plan for rapid loss",
      reason: "Medical Risk",
      description: "User published a nutrition routine that violates guidelines regarding safe caloric deficits and extreme exhaustion training.",
      author: "@fit_guru_99",
      type: "risk"
    },
    {
      id: "m2",
      title: "Spam Profile Detected: BotNet_Alpha",
      reason: "Auto-Flag",
      description: "System detected irregular API requests and mass-following behavior matching known spam signatures.",
      author: "System Alert",
      type: "spam"
    },
    {
      id: "m3",
      title: "Inappropriate Gym Selfie Upload",
      reason: "NSFW Risk",
      description: "NSFW content flag detected by automated media filter.",
      author: "User Reported (x4)",
      type: "image",
      imageUrl: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=200&auto=format&fit=crop"
    }
  ]);

  // Toast Notification state
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, gymData] = await Promise.all([
        api.getOwnerDashboardStats(),
        api.getGymSettings()
      ]);
      setStats(statsData);
      setGym(gymData);
      setGymName(gymData.name);
      setGymDomain(gymData.domain);
    } catch (err: any) {
      showToast(err.message || "Failed to load dashboard data", "error");
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    try {
      setUsersLoading(true);
      const usersData = await api.getOwnerUsers(search, filterRole, filterPlan);
      setUsers(usersData);
    } catch (err: any) {
      showToast(err.message || "Failed to load users list", "error");
    } finally {
      setUsersLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadDashboardData();
  }, []);

  // Fetch users whenever filters or tab changes
  useEffect(() => {
    if (activeTab === "users") {
      loadUsers();
    }
  }, [activeTab, filterRole, filterPlan]);

  // Debounced search trigger
  useEffect(() => {
    if (activeTab !== "users") return;
    const delayDebounceFn = setTimeout(() => {
      loadUsers();
    }, 450);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      setUpdatingId(userId);
      await api.updateUserRole(userId, newRole);
      showToast(`User role updated to ${newRole} successfully.`);
      // Update local state
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole } : u));
      // Refresh dashboard stats in background
      api.getOwnerDashboardStats().then(setStats).catch(console.error);
    } catch (err: any) {
      showToast(err.message || "Failed to update role", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePlanChange = async (userId: string, newPlan: string) => {
    try {
      setUpdatingId(userId);
      await api.updateUserSubscription(userId, newPlan);
      showToast(`User subscription updated to ${newPlan} successfully.`);
      // Update local state
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, plan: newPlan } : u));
      // Refresh dashboard stats in background
      api.getOwnerDashboardStats().then(setStats).catch(console.error);
    } catch (err: any) {
      showToast(err.message || "Failed to update subscription", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteUser = async (userId: string, userEmail: string) => {
    if (!confirm(`Are you absolutely sure you want to delete ${userEmail}? This will erase all their fitness history, workouts, and profiles.`)) {
      return;
    }

    try {
      setUpdatingId(userId);
      await api.deleteUser(userId);
      showToast("User has been deleted from the database.");
      setUsers(prev => prev.filter(u => u.id !== userId));
      // Refresh stats
      api.getOwnerDashboardStats().then(setStats).catch(console.error);
    } catch (err: any) {
      showToast(err.message || "Failed to delete user", "error");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveGymSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gym?.id) return;
    try {
      setSavingSettings(true);
      const updated = await api.updateGymSettings(gym.id, gymName, gymDomain);
      setGym(updated);
      showToast("Gym white-label settings saved successfully.");
    } catch (err: any) {
      showToast(err.message || "Failed to save settings", "error");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!announcementText.trim()) return;
    showToast(`Broadcast notification successfully sent to ${stats?.totalUsers || 1240} gym members.`);
    setAnnouncementText("");
  };

  const handleDismissMod = (id: string) => {
    setModQueue(prev => prev.filter(item => item.id !== id));
    showToast("Report dismissed successfully.");
  };

  const handleBanUserMod = (id: string, author: string) => {
    setModQueue(prev => prev.filter(item => item.id !== id));
    showToast(`User ${author} was blocked and banned from the server.`);
  };

  if (loading) {
    return (
      <div className="w-full max-w-4xl mx-auto glass p-8 rounded-3xl border border-white/5 shadow-2xl relative flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-10 h-10 text-lime-400 animate-spin mb-4" />
        <p className="text-slate-400 text-sm font-semibold tracking-wide font-outfit uppercase">Aggregating SaaS Analytics...</p>
      </div>
    );
  }

  // Calculate percentages for charts
  const totalSubscribers = stats?.totalUsers || 1;
  const freePct = Math.round(((stats?.subscriptionBreakdown?.FREE || 0) / totalSubscribers) * 100);
  const premiumPct = Math.round(((stats?.subscriptionBreakdown?.PREMIUM || 0) / totalSubscribers) * 100);
  const enterprisePct = Math.round(((stats?.subscriptionBreakdown?.ENTERPRISE || 0) / totalSubscribers) * 100);

  // Maximum value for Goal chart scaling
  const maxGoalVal = Math.max(
    stats?.goalsBreakdown?.FAT_LOSS || 1,
    stats?.goalsBreakdown?.MUSCLE_GAIN || 1,
    stats?.goalsBreakdown?.ATHLETICISM || 1
  );

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6 relative pb-16">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div 
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-24 right-4 md:right-12 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-2xl border text-xs font-bold shadow-2xl backdrop-blur-md ${
              toast.type === "success" 
                ? "bg-emerald-950/90 border-emerald-500/35 text-emerald-350 shadow-emerald-500/10"
                : "bg-red-950/90 border-red-500/35 text-red-350 shadow-red-500/10"
            }`}
          >
            {toast.type === "success" ? (
              <span className="material-symbols-outlined text-emerald-400 text-lg">check_circle</span>
            ) : (
              <span className="material-symbols-outlined text-red-400 text-lg">error</span>
            )}
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-6 border-b border-white/5 gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-2xl font-black text-white font-outfit tracking-tight">
              {gym?.name || "Metro Gym Portal"}
            </h2>
            <span className="text-[9px] bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 px-2 py-0.5 rounded-full font-black uppercase tracking-wider">
              FITCORE AI OWNER
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1.5 font-medium font-outfit">
            Analyze tenant growth, modify subscriber tiers, manage staff roles, and configure white-label domains
          </p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex bg-white/5 p-1 rounded-xl border border-white/5 self-stretch md:self-auto justify-between md:justify-start">
          <button
            onClick={() => setActiveTab("overview")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "overview"
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/10"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <span className="material-symbols-outlined text-sm">dashboard</span>
            <span>Overview</span>
          </button>
          <button
            onClick={() => setActiveTab("users")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "users"
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/10"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <span className="material-symbols-outlined text-sm">group</span>
            <span>Directory</span>
          </button>
          <button
            onClick={() => setActiveTab("settings")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === "settings"
                ? "bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/10"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <span className="material-symbols-outlined text-sm">settings</span>
            <span>SaaS Config</span>
          </button>
        </div>
      </div>

      {/* Main Tab Views */}
      <AnimatePresence mode="wait">
        {activeTab === "overview" && (
          <motion.div
            key="overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* Stats Cards Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Total Users */}
              <div className="glass-card p-5 relative overflow-hidden group border border-white/5 bg-slate-900/50">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none"></div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block">Total Members</span>
                    <h3 className="text-3xl font-black text-white mt-1 font-outfit">{stats?.totalUsers}</h3>
                  </div>
                  <div className="w-9 h-9 bg-white/5 border border-white/5 rounded-xl flex items-center justify-center text-emerald-450 group-hover:scale-105 transition-transform duration-300">
                    <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>group</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3.5 text-[9px] font-bold text-slate-400">
                  <span className="text-emerald-450 font-black">+{stats?.standardUsers}</span>
                  <span>clients calibrated</span>
                </div>
              </div>

              {/* Active Users */}
              <div className="glass-card p-5 relative overflow-hidden group border border-white/5 bg-slate-900/50">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-transparent pointer-events-none"></div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block">Weekly Active</span>
                    <h3 className="text-3xl font-black text-white mt-1 font-outfit">{stats?.activeUsers}</h3>
                  </div>
                  <div className="w-9 h-9 bg-white/5 border border-white/5 rounded-xl flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform duration-300">
                    <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>directions_run</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3.5 text-[9px] font-bold text-slate-400">
                  <span className="text-emerald-455 font-black">
                    {Math.round(((stats?.activeUsers || 0) / (stats?.totalUsers || 1)) * 100)}%
                  </span>
                  <span>weekly engagement rate</span>
                </div>
              </div>

              {/* Monthly Recurring Revenue */}
              <div className="glass-card p-5 relative overflow-hidden group border border-white/5 bg-slate-900/50 col-span-2 lg:col-span-1">
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent pointer-events-none"></div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block">Monthly MRR</span>
                    <h3 className="text-3xl font-black text-emerald-450 mt-1 font-outfit">{stats?.mrr}</h3>
                  </div>
                  <div className="w-9 h-9 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform duration-300">
                    <span className="material-symbols-outlined text-lg">payments</span>
                  </div>
                </div>
                {/* Mini sparkline simulation */}
                <div className="flex items-center justify-between gap-3 mt-2">
                  <div className="text-[9px] font-bold text-slate-400 flex items-center gap-0.5">
                    <span className="material-symbols-outlined text-emerald-400 text-xs">trending_up</span>
                    <span>+5.2% this mo</span>
                  </div>
                  <div className="w-20 h-6 opacity-60">
                    <svg className="w-full h-full overflow-visible" viewBox="0 0 100 30">
                      <path className="text-emerald-400" d="M0,28 C15,22 25,12 45,18 C65,22 75,4 100,2" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5"></path>
                      <path d="M0,28 C15,22 25,12 45,18 C65,22 75,4 100,2 L100,30 L0,30 Z" fill="url(#miniGrad)" opacity="0.15"></path>
                      <defs>
                        <linearGradient id="miniGrad" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="#4be277" stopOpacity="1"></stop>
                          <stop offset="100%" stopColor="#4be277" stopOpacity="0"></stop>
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Coaches & Staff */}
              <div className="glass-card p-5 relative overflow-hidden group border border-white/5 bg-slate-900/50">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent pointer-events-none"></div>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block">Coaching Staff</span>
                    <h3 className="text-3xl font-black text-white mt-1 font-outfit">{stats?.coaches}</h3>
                  </div>
                  <div className="w-9 h-9 bg-white/5 border border-white/5 rounded-xl flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform duration-300">
                    <span className="material-symbols-outlined text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>award</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-3.5 text-[9px] font-bold text-slate-400">
                  <span className="text-indigo-400 font-black">{stats?.admins}</span>
                  <span>Admins online</span>
                </div>
              </div>
            </div>

            {/* Middle Row: System Health, Moderation, & Operations */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Server Health (from admin_console.html) */}
              <div className="glass-card p-5 border border-white/5 bg-slate-900/50 flex flex-col justify-between">
                <div>
                  <h3 className="text-[10px] font-bold text-slate-350 uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>System Server Diagnostics</span>
                  </h3>
                  
                  <div className="grid grid-cols-3 gap-2 mt-6">
                    {/* CPU Ring */}
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="relative w-16 h-16">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" fill="none" r="15.915" stroke="rgba(255,255,255,0.05)" strokeWidth="3.5" />
                          <circle
                            cx="18"
                            cy="18"
                            fill="none"
                            r="15.915"
                            stroke="#4be277"
                            strokeDasharray="45 100"
                            strokeLinecap="round"
                            strokeWidth="3.5"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center text-xs font-black text-white font-mono">45%</div>
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">CPU</span>
                    </div>

                    {/* MEM Ring */}
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="relative w-16 h-16">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" fill="none" r="15.915" stroke="rgba(255,255,255,0.05)" strokeWidth="3.5" />
                          <circle
                            cx="18"
                            cy="18"
                            fill="none"
                            r="15.915"
                            stroke="#adc6ff"
                            strokeDasharray="72 100"
                            strokeLinecap="round"
                            strokeWidth="3.5"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center text-xs font-black text-white font-mono">72%</div>
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">MEM</span>
                    </div>

                    {/* DB Ring */}
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="relative w-16 h-16">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                          <circle cx="18" cy="18" fill="none" r="15.915" stroke="rgba(255,255,255,0.05)" strokeWidth="3.5" />
                          <circle
                            cx="18"
                            cy="18"
                            fill="none"
                            r="15.915"
                            stroke="#4be277"
                            strokeDasharray="12 100"
                            strokeLinecap="round"
                            strokeWidth="3.5"
                          />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white font-mono">12ms</div>
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">DB I/O</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 bg-red-950/20 border border-red-500/20 rounded-xl p-3.5 flex items-start gap-2.5">
                  <span className="material-symbols-outlined text-red-400 text-base mt-0.5">warning</span>
                  <div>
                    <div className="text-[10px] text-red-400 font-extrabold uppercase tracking-wider">API Latency Approaching</div>
                    <div className="text-[9px] text-slate-400 mt-0.5 leading-relaxed">External checkouts experiencing high latency. Calibrating fallback nodes.</div>
                  </div>
                </div>
              </div>

              {/* Flagged Content Moderation Queue (from admin_console.html) */}
              <div className="glass-card p-5 border border-white/5 bg-slate-900/50 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-[10px] font-bold text-slate-350 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-red-400 text-base">flag</span>
                      <span>Moderation Queue</span>
                    </h3>
                    {modQueue.length > 0 && (
                      <span className="bg-red-500/10 border border-red-500/20 text-red-400 text-[8px] font-black px-2 py-0.5 rounded-full uppercase">
                        {modQueue.length} Pending
                      </span>
                    )}
                  </div>

                  <div className="space-y-2.5 max-h-[190px] overflow-y-auto pr-1">
                    {modQueue.map((item) => (
                      <div key={item.id} className="bg-white/[0.02] border border-white/5 rounded-xl p-3 space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <h4 className="text-[11px] font-bold text-white leading-tight truncate">{item.title}</h4>
                          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border uppercase whitespace-nowrap shrink-0 ${
                            item.type === "risk" ? "bg-red-500/10 border-red-500/20 text-red-400" :
                            item.type === "spam" ? "bg-cyan-500/10 border-cyan-500/20 text-cyan-400" :
                            "bg-amber-500/10 border-amber-500/20 text-amber-400"
                          }`}>
                            {item.reason}
                          </span>
                        </div>
                        <p className="text-[9px] text-slate-450 leading-relaxed line-clamp-2">{item.description}</p>
                        
                        {item.type === "image" && item.imageUrl && (
                          <div className="relative w-full h-12 rounded-lg overflow-hidden border border-white/10 group/img">
                            <img alt="Flagged content" className="w-full h-full object-cover blur-[4px] scale-110" src={item.imageUrl} />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                              <span className="material-symbols-outlined text-white/60 text-base">visibility_off</span>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-1.5 border-t border-white/5 text-[9px] font-semibold text-slate-400">
                          <span>By {item.author}</span>
                          <div className="flex gap-2.5">
                            <button 
                              onClick={() => handleDismissMod(item.id)}
                              className="text-slate-400 hover:text-white transition-colors uppercase text-[8px] font-black cursor-pointer"
                            >
                              Dismiss
                            </button>
                            <button 
                              onClick={() => handleBanUserMod(item.id, item.author)}
                              className="text-red-400 hover:text-red-300 transition-colors uppercase text-[8px] font-black cursor-pointer"
                            >
                              Ban User
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                    {modQueue.length === 0 && (
                      <div className="text-center py-8 text-slate-500 text-[10px] italic">
                        Moderation queue cleared. No flagged content detected.
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/5 text-center mt-3">
                  <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">
                    Powered by AWS Rekognition & FitCore Moderation Engine
                  </span>
                </div>
              </div>

              {/* Broadcast Composer (from gym_management.html) */}
              <div className="glass-card p-5 border border-white/5 bg-slate-900/50 flex flex-col justify-between">
                <div>
                  <h3 className="text-[10px] font-bold text-slate-350 uppercase tracking-widest flex items-center gap-1.5 mb-4">
                    <span className="material-symbols-outlined text-emerald-400 text-base">campaign</span>
                    <span>Push Announcement Broadcaster</span>
                  </h3>
                  
                  <form onSubmit={handleSendBroadcast} className="space-y-3">
                    <textarea 
                      value={announcementText}
                      onChange={(e) => setAnnouncementText(e.target.value)}
                      placeholder="Type custom broadcast notification to all facility members..."
                      className="w-full bg-slate-950 border border-white/5 rounded-xl p-3 text-[11px] text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500 transition-colors resize-none h-24"
                    ></textarea>
                    
                    <div className="flex justify-end gap-2">
                      <button 
                        type="button" 
                        onClick={() => showToast("Announcement saved to drafts.")}
                        className="px-3 py-2 border border-white/5 bg-white/5 rounded-xl text-[9px] font-black text-white hover:bg-white/10 transition-colors uppercase cursor-pointer"
                      >
                        Drafts
                      </button>
                      <button 
                        type="submit"
                        className="px-4 py-2 bg-emerald-500 text-slate-950 rounded-xl text-[9px] font-black hover:bg-emerald-400 transition-colors uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                      >
                        <span>Send Push</span>
                        <span className="material-symbols-outlined text-[10px]">send</span>
                      </button>
                    </div>
                  </form>
                </div>

                <div className="text-[8px] text-slate-550 italic mt-3 pt-3 border-t border-white/5 flex items-center justify-between">
                  <span>Queue status: Idle</span>
                  <span>1,240 Target Nodes</span>
                </div>
              </div>
            </div>

            {/* Bottom Row: User Growth vs Revenue SVG Chart & Subscription + Goals Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Growth SVG Chart */}
              <div className="glass-card p-5 border border-white/5 bg-slate-900/50 lg:col-span-2 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-[10px] font-bold text-slate-350 uppercase tracking-widest">
                      User Growth vs Revenue Trends
                    </h3>
                    <div className="flex gap-4">
                      <div className="flex items-center gap-1 text-[9px] text-slate-400 font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>Users</span>
                      </div>
                      <div className="flex items-center gap-1 text-[9px] text-slate-400 font-bold">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                        <span>Revenue</span>
                      </div>
                    </div>
                  </div>

                  <div className="relative w-full h-40 mt-6 border-b border-l border-white/10">
                    {/* Grid lines */}
                    <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                      <div className="border-b border-white/5 w-full h-0"></div>
                      <div className="border-b border-white/5 w-full h-0"></div>
                      <div className="border-b border-white/5 w-full h-0"></div>
                      <div className="border-b border-white/5 w-full h-0"></div>
                    </div>
                    {/* Custom SVG Line Chart */}
                    <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                      {/* Area Fill for Users */}
                      <path d="M 0 88 Q 20 78 40 58 T 80 28 T 100 8 L 100 100 L 0 100 Z" fill="url(#areaGrad)" opacity="0.06" />
                      {/* Users Path */}
                      <path d="M 0 88 Q 20 78 40 58 T 80 28 T 100 8" fill="none" stroke="#4be277" strokeWidth="2.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                      {/* Revenue Path */}
                      <path d="M 0 95 Q 30 85 50 68 T 80 38 T 100 18" fill="none" stroke="#adc6ff" strokeWidth="2.5" strokeDasharray="4,4" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                      {/* Markers */}
                      <circle cx="80" cy="28" r="3" fill="#051424" stroke="#4be277" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                      <circle cx="100" cy="8" r="3" fill="#051424" stroke="#4be277" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                      
                      <defs>
                        <linearGradient id="areaGrad" x1="0" x2="0" y1="0" y2="1">
                          <stop offset="0%" stopColor="#4be277" />
                          <stop offset="100%" stopColor="transparent" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                  <div className="flex justify-between mt-2 text-[9px] font-bold text-slate-500 font-mono">
                    <span>JAN</span>
                    <span>FEB</span>
                    <span>MAR</span>
                    <span>APR</span>
                    <span>MAY</span>
                    <span>JUN</span>
                  </div>
                </div>

                <div className="text-[9px] text-slate-400 font-medium italic mt-4 pt-3 border-t border-white/5">
                  Aggregate SaaS customer acquisition cost (CAC) decreased by 14.8% over Q2.
                </div>
              </div>

              {/* Distributions Card */}
              <div className="glass-card p-5 border border-white/5 bg-slate-900/50 flex flex-col justify-between">
                <div>
                  <h3 className="text-[10px] font-bold text-slate-350 uppercase tracking-widest mb-4">
                    Tier & Goal Distributions
                  </h3>
                  
                  {/* Subscription breakdown bars */}
                  <div className="space-y-3.5">
                    {/* Free */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-slate-400">Free Tier</span>
                        <span className="text-slate-300 font-mono">{stats?.subscriptionBreakdown?.FREE} ({freePct}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-slate-500 rounded-full" 
                          initial={{ width: 0 }} 
                          animate={{ width: `${freePct}%` }}
                          transition={{ duration: 0.8 }}
                        />
                      </div>
                    </div>

                    {/* Premium */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-emerald-450 flex items-center gap-0.5">
                          <span className="material-symbols-outlined text-xs animate-pulse">sparkles</span> Premium ($19/mo)
                        </span>
                        <span className="text-emerald-350 font-mono">{stats?.subscriptionBreakdown?.PREMIUM} ({premiumPct}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" 
                          initial={{ width: 0 }} 
                          animate={{ width: `${premiumPct}%` }}
                          transition={{ duration: 0.8 }}
                        />
                      </div>
                    </div>

                    {/* Enterprise */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] font-bold">
                        <span className="text-indigo-400">Enterprise ($99/mo)</span>
                        <span className="text-indigo-350 font-mono">{stats?.subscriptionBreakdown?.ENTERPRISE} ({enterprisePct}%)</span>
                      </div>
                      <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full" 
                          initial={{ width: 0 }} 
                          animate={{ width: `${enterprisePct}%` }}
                          transition={{ duration: 0.8 }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Goals Distribution chart */}
                  <div className="mt-6 border-t border-white/5 pt-4">
                    <span className="text-[9px] text-slate-450 font-extrabold uppercase tracking-wider block mb-3">User Objectives</span>
                    
                    <div className="flex items-end justify-around h-20 pt-1.5">
                      {/* Fat Loss */}
                      <div className="flex flex-col items-center gap-1.5 w-14">
                        <span className="text-[8px] font-bold text-orange-400 font-mono">
                          {stats?.goalsBreakdown?.FAT_LOSS || 0}
                        </span>
                        <motion.div
                          className="w-7 bg-gradient-to-t from-orange-600 to-amber-400 rounded-t shadow"
                          style={{ originY: 1 }}
                          initial={{ height: 0 }}
                          animate={{ height: `${((stats?.goalsBreakdown?.FAT_LOSS || 0) / maxGoalVal) * 45}px` }}
                          transition={{ duration: 0.6 }}
                        />
                        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Fat Loss</span>
                      </div>

                      {/* Muscle Gain */}
                      <div className="flex flex-col items-center gap-1.5 w-14">
                        <span className="text-[8px] font-bold text-cyan-400 font-mono">
                          {stats?.goalsBreakdown?.MUSCLE_GAIN || 0}
                        </span>
                        <motion.div
                          className="w-7 bg-gradient-to-t from-cyan-600 to-teal-400 rounded-t shadow"
                          style={{ originY: 1 }}
                          initial={{ height: 0 }}
                          animate={{ height: `${((stats?.goalsBreakdown?.MUSCLE_GAIN || 0) / maxGoalVal) * 45}px` }}
                          transition={{ duration: 0.6 }}
                        />
                        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Muscle</span>
                      </div>

                      {/* Athleticism */}
                      <div className="flex flex-col items-center gap-1.5 w-14">
                        <span className="text-[8px] font-bold text-fuchsia-400 font-mono">
                          {stats?.goalsBreakdown?.ATHLETICISM || 0}
                        </span>
                        <motion.div
                          className="w-7 bg-gradient-to-t from-fuchsia-600 to-pink-400 rounded-t shadow"
                          style={{ originY: 1 }}
                          initial={{ height: 0 }}
                          animate={{ height: `${((stats?.goalsBreakdown?.ATHLETICISM || 0) / maxGoalVal) * 45}px` }}
                          transition={{ duration: 0.6 }}
                        />
                        <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Athletic</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="text-[8px] text-slate-500 italic mt-4 border-t border-white/5 pt-2 text-right">
                  Stripe billing configurations active
                </div>
              </div>
            </div>

            {/* Heatmap & Staff Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Equipment Heatmap (from gym_management.html) */}
              <div className="glass-card p-5 border border-white/5 bg-slate-900/50 lg:col-span-2 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="text-[10px] font-bold text-slate-350 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-lg">fitness_center</span>
                      <span>Equipment Zone Usage Heatmap</span>
                    </h3>
                    <span className="text-[8px] text-slate-500 font-bold uppercase">Real-time load sensor</span>
                  </div>

                  <div className="space-y-3.5 mt-4">
                    {/* Cardio Zone */}
                    <div>
                      <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-2 flex justify-between">
                        <span>Cardio & Treadmill Zone</span>
                        <span className="text-emerald-450">High Load</span>
                      </div>
                      <div className="grid grid-cols-7 gap-2">
                        <div className="w-full aspect-square rounded bg-emerald-500/80 shadow" title="Mon: 80%"></div>
                        <div className="w-full aspect-square rounded bg-emerald-500/90 shadow" title="Tue: 90%"></div>
                        <div className="w-full aspect-square rounded bg-emerald-500/40 shadow" title="Wed: 40%"></div>
                        <div className="w-full aspect-square rounded bg-emerald-500/20 shadow" title="Thu: 20%"></div>
                        <div className="w-full aspect-square rounded bg-emerald-500/60 shadow" title="Fri: 60%"></div>
                        <div className="w-full aspect-square rounded bg-emerald-500/100 shadow-lg shadow-emerald-500/10 border border-emerald-400/20" title="Sat: Peak 100%"></div>
                        <div className="w-full aspect-square rounded bg-emerald-500/70 shadow" title="Sun: 70%"></div>
                      </div>
                    </div>

                    {/* Weights Zone */}
                    <div>
                      <div className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-2 flex justify-between">
                        <span>Free Weights & Strength Arena</span>
                        <span className="text-cyan-400">Medium Load</span>
                      </div>
                      <div className="grid grid-cols-7 gap-2">
                        <div className="w-full aspect-square rounded bg-cyan-500/70 shadow" title="Mon: 70%"></div>
                        <div className="w-full aspect-square rounded bg-cyan-500/80 shadow" title="Tue: 80%"></div>
                        <div className="w-full aspect-square rounded bg-cyan-500/95 shadow-lg shadow-cyan-500/10 border border-cyan-400/20" title="Wed: 95%"></div>
                        <div className="w-full aspect-square rounded bg-cyan-500/50 shadow" title="Thu: 50%"></div>
                        <div className="w-full aspect-square rounded bg-cyan-500/40 shadow" title="Fri: 40%"></div>
                        <div className="w-full aspect-square rounded bg-cyan-500/80 shadow" title="Sat: 80%"></div>
                        <div className="w-full aspect-square rounded bg-cyan-500/60 shadow" title="Sun: 60%"></div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center text-[9px] font-bold text-slate-500 mt-4 pt-3 border-t border-white/5">
                  <span>Legend: Darker color represents higher sensor load</span>
                  <div className="flex gap-1 items-center">
                    <span>Low</span>
                    <div className="w-1.5 h-1.5 rounded bg-emerald-500/20"></div>
                    <div className="w-1.5 h-1.5 rounded bg-emerald-500/50"></div>
                    <div className="w-1.5 h-1.5 rounded bg-emerald-500/90"></div>
                    <span>High</span>
                  </div>
                </div>
              </div>

              {/* Staff on duty (from gym_management.html) */}
              <div className="glass-card p-5 border border-white/5 bg-slate-900/50 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-[10px] font-bold text-slate-350 uppercase tracking-widest flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-lg text-emerald-450">badge</span>
                      <span>Staff on Duty Shifts</span>
                    </h3>
                    <button 
                      onClick={() => showToast("Staff shift manager activated.")}
                      className="text-emerald-450 text-[9px] font-extrabold uppercase hover:underline cursor-pointer"
                    >
                      Shift Panel
                    </button>
                  </div>

                  <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none snap-x">
                    {/* Trainer Card 1 */}
                    <div className="min-w-[125px] flex-1 bg-white/[0.02] border border-white/5 rounded-2xl p-3 flex flex-col items-center text-center snap-start relative">
                      <div className="relative mb-2.5">
                        <img 
                          alt="Trainer Marcus" 
                          className="w-14 h-14 rounded-full object-cover border-2 border-emerald-500/20"
                          src="https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=150&auto=format&fit=crop" 
                        />
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full" title="Active"></div>
                      </div>
                      <span className="text-[11px] font-bold text-white leading-tight">Marcus T.</span>
                      <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Lead Coach</span>
                    </div>

                    {/* Trainer Card 2 */}
                    <div className="min-w-[125px] flex-1 bg-white/[0.02] border border-white/5 rounded-2xl p-3 flex flex-col items-center text-center snap-start relative">
                      <div className="relative mb-2.5">
                        <img 
                          alt="Trainer Elena" 
                          className="w-14 h-14 rounded-full object-cover border-2 border-cyan-500/20" 
                          src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop"
                        />
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-slate-900 rounded-full" title="Active"></div>
                      </div>
                      <span className="text-[11px] font-bold text-white leading-tight">Elena R.</span>
                      <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider mt-0.5">Yoga Studio</span>
                    </div>

                    {/* Add Shift button */}
                    <button 
                      onClick={() => showToast("Assigning new coach shift.")}
                      className="min-w-[100px] bg-white/[0.01] hover:bg-white/[0.03] transition-colors border-2 border-dashed border-white/10 rounded-2xl p-3 flex flex-col items-center justify-center text-center snap-start cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-slate-950 flex items-center justify-center border border-white/5 text-slate-450 mb-1">
                        <Plus className="w-4 h-4" />
                      </div>
                      <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Assign Shift</span>
                    </button>
                  </div>
                </div>

                <div className="text-[8px] text-slate-550 italic mt-3 pt-3 border-t border-white/5 text-center">
                  Live occupancy index: 14 staff blocks checked in today
                </div>
              </div>
            </div>

            {/* Facility Operations Links & Recent Client Enrollments */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Recent Signups list */}
              <div className="glass-card p-5 border border-white/5 bg-slate-900/50 lg:col-span-2">
                <div className="flex justify-between items-center mb-4">
                  <h4 className="text-[10px] font-bold text-slate-350 uppercase tracking-widest flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-lg text-emerald-450">how_to_reg</span>
                    <span>Recent Client Enrollments</span>
                  </h4>
                  <span className="text-[8px] text-slate-500 font-bold uppercase">Last 10 registrations</span>
                </div>

                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-500 font-bold">
                        <th className="py-2.5 font-bold uppercase text-[9px] tracking-wider">User Info</th>
                        <th className="py-2.5 font-bold uppercase text-[9px] tracking-wider">System Role</th>
                        <th className="py-2.5 font-bold uppercase text-[9px] tracking-wider">SaaS Plan</th>
                        <th className="py-2.5 font-bold uppercase text-[9px] tracking-wider">Calibration</th>
                        <th className="py-2.5 font-bold uppercase text-[9px] tracking-wider text-right">Registered</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats?.recentSignups?.map((signup: any) => (
                        <tr key={signup.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                          <td className="py-3">
                            <div className="font-extrabold text-white flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-[9px] font-bold border border-white/10 text-emerald-400">
                                {signup.name ? signup.name[0].toUpperCase() : "U"}
                              </div>
                              <div>
                                <div className="text-xs">{signup.name}</div>
                                <div className="text-[9px] text-slate-500 font-semibold">{signup.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3">
                            <span className={`px-2.5 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                              signup.role === "ADMIN" ? "bg-red-400/10 border border-red-500/20 text-red-400" :
                              signup.role === "COACH" ? "bg-indigo-400/10 border border-indigo-500/20 text-indigo-400" :
                              "bg-slate-500/10 border border-white/10 text-slate-400"
                            }`}>
                              {signup.role}
                            </span>
                          </td>
                          <td className="py-3 font-bold text-xs">
                            <span className={
                              signup.plan === "ENTERPRISE" ? "text-indigo-400 font-black" :
                              signup.plan === "PREMIUM" ? "text-emerald-450 font-bold" :
                              "text-slate-400 font-semibold"
                            }>
                              {signup.plan}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${
                              signup.onboardingCompleted 
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                                : "bg-zinc-800 text-zinc-500 border border-zinc-700"
                            }`}>
                              {signup.onboardingCompleted ? "Calibrated" : "Pending"}
                            </span>
                          </td>
                          <td className="py-3 text-right text-slate-450 font-mono text-[10px]">
                            {new Date(signup.createdAt).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric"
                            })}
                          </td>
                        </tr>
                      ))}
                      {(!stats?.recentSignups || stats.recentSignups.length === 0) && (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-500 italic">
                            No users registered on the platform yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Facility Operations Links */}
              <div className="glass-card p-5 border border-white/5 bg-slate-900/50 flex flex-col justify-between">
                <div>
                  <h3 className="text-[10px] font-bold text-slate-350 uppercase tracking-widest mb-4">
                    Facility Operations
                  </h3>
                  
                  <div className="space-y-2.5">
                    <button 
                      onClick={() => showToast("Gym inventory checklist active.")}
                      className="w-full flex items-center justify-between p-3.5 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.04] transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-cyan-950/40 border border-cyan-800/20 flex items-center justify-center text-cyan-400">
                          <span className="material-symbols-outlined text-lg">inventory_2</span>
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-white">Inventory Controls</div>
                          <div className="text-[9px] text-slate-400 font-semibold mt-0.5">Supplies & Retail logs</div>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-slate-500 group-hover:translate-x-0.5 transition-transform text-sm">chevron_right</span>
                    </button>

                    <button 
                      onClick={() => showToast("Facility maintenance system offline in sandbox.")}
                      className="w-full flex items-center justify-between p-3.5 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.04] transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-red-950/40 border border-red-800/20 flex items-center justify-center text-red-400">
                          <span className="material-symbols-outlined text-lg">build</span>
                        </div>
                        <div>
                          <div className="text-xs font-extrabold text-white">Maintenance Hub</div>
                          <div className="text-[9px] text-red-450 font-black uppercase mt-0.5 tracking-wider">2 Tickets Open</div>
                        </div>
                      </div>
                      <span className="material-symbols-outlined text-slate-500 group-hover:translate-x-0.5 transition-transform text-sm">chevron_right</span>
                    </button>
                  </div>
                </div>

                <div className="text-[8px] text-slate-550 italic mt-4 border-t border-white/5 pt-2 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-xs">local_shipping</span>
                  <span>Retail stock status: calibrated</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === "users" && (
          <motion.div
            key="users"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-4"
          >
            {/* Search and Filters panel */}
            <div className="flex flex-col md:flex-row gap-3 bg-white/5 border border-white/5 p-4 rounded-2xl backdrop-blur-md">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="w-4.5 h-4.5 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search user directory by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-[#111827] border border-white/5 rounded-xl py-2.5 pl-11 pr-4 text-xs focus:outline-none focus:border-emerald-500 transition-colors placeholder:text-slate-500 text-white font-semibold"
                />
              </div>

              {/* Filters */}
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 bg-white/5 border border-white/5 px-3 rounded-xl">
                  <span className="material-symbols-outlined text-slate-400 text-base">filter_list</span>
                  <select
                    value={filterRole}
                    onChange={(e) => setFilterRole(e.target.value)}
                    className="bg-transparent border-0 py-2.5 text-[10px] font-black uppercase tracking-wider focus:outline-none text-white cursor-pointer"
                  >
                    <option value="" className="bg-slate-900">All Roles</option>
                    <option value="USER" className="bg-slate-900">USER</option>
                    <option value="COACH" className="bg-slate-900">COACH</option>
                    <option value="ADMIN" className="bg-slate-900">ADMIN</option>
                  </select>
                </div>

                <div className="flex items-center gap-1.5 bg-white/5 border border-white/5 px-3 rounded-xl">
                  <span className="material-symbols-outlined text-slate-400 text-base">payments</span>
                  <select
                    value={filterPlan}
                    onChange={(e) => setFilterPlan(e.target.value)}
                    className="bg-transparent border-0 py-2.5 text-[10px] font-black uppercase tracking-wider focus:outline-none text-white cursor-pointer"
                  >
                    <option value="" className="bg-slate-900">All Plans</option>
                    <option value="FREE" className="bg-slate-900">FREE</option>
                    <option value="PREMIUM" className="bg-slate-900">PREMIUM</option>
                    <option value="ENTERPRISE" className="bg-slate-900">ENTERPRISE</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Users list table */}
            <div className="bg-white/5 border border-white/5 rounded-2xl p-5 overflow-hidden backdrop-blur-md">
              {usersLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <Loader2 className="w-8 h-8 text-emerald-400 animate-spin mb-3" />
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Syncing user directory...</p>
                </div>
              ) : (
                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse text-xs min-w-[700px]">
                    <thead>
                      <tr className="border-b border-white/5 text-slate-500 font-bold">
                        <th className="py-2.5 font-bold uppercase text-[9px] tracking-wider">Client Info</th>
                        <th className="py-2.5 font-bold uppercase text-[9px] tracking-wider">Registered</th>
                        <th className="py-2.5 font-bold uppercase text-[9px] tracking-wider">Calibration</th>
                        <th className="py-2.5 font-bold uppercase text-[9px] tracking-wider">System Role</th>
                        <th className="py-2.5 font-bold uppercase text-[9px] tracking-wider">SaaS Plan</th>
                        <th className="py-2.5 font-bold uppercase text-[9px] tracking-wider text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u: any) => (
                        <tr key={u.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                          <td className="py-3.5">
                            <div className="flex items-center gap-2.5">
                              <div className="w-7 h-7 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold border border-white/10 text-emerald-400">
                                {u.firstName ? u.firstName[0].toUpperCase() : u.email[0].toUpperCase()}
                              </div>
                              <div>
                                <div className="font-extrabold text-white flex items-center gap-1.5">
                                  {u.firstName || u.lastName ? `${u.firstName} ${u.lastName}` : "Pending Calibration"}
                                  {u.gender && (
                                    <span className="text-[9px] text-slate-500 font-semibold lowercase">
                                      ({u.gender})
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-slate-500 mt-0.5 font-medium">{u.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 text-slate-400 font-mono text-[10px]">
                            {new Date(u.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3.5">
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${
                              u.onboardingCompleted 
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                                : "bg-zinc-800 text-zinc-550 border border-zinc-700"
                            }`}>
                              {u.onboardingCompleted ? "Complete" : "Pending"}
                            </span>
                          </td>
                          <td className="py-3.5">
                            <select
                              value={u.role}
                              disabled={updatingId === u.id}
                              onChange={(e) => handleRoleChange(u.id, e.target.value)}
                              className="bg-slate-900 border border-white/5 rounded-lg py-1 px-2 text-[10px] font-black focus:outline-none focus:border-emerald-500 transition-colors text-white cursor-pointer"
                            >
                              <option value="USER">USER</option>
                              <option value="COACH">COACH</option>
                              <option value="ADMIN">ADMIN</option>
                            </select>
                          </td>
                          <td className="py-3.5">
                            <select
                              value={u.plan}
                              disabled={updatingId === u.id}
                              onChange={(e) => handlePlanChange(u.id, e.target.value)}
                              className="bg-slate-900 border border-white/5 rounded-lg py-1 px-2 text-[10px] font-black focus:outline-none focus:border-emerald-500 transition-colors text-white cursor-pointer"
                            >
                              <option value="FREE">FREE</option>
                              <option value="PREMIUM">PREMIUM</option>
                              <option value="ENTERPRISE">ENTERPRISE</option>
                            </select>
                          </td>
                          <td className="py-3.5 text-right">
                            {updatingId === u.id ? (
                              <Loader2 className="w-4 h-4 text-slate-400 animate-spin inline" />
                            ) : (
                              <button
                                onClick={() => handleDeleteUser(u.id, u.email)}
                                className="p-2 rounded-lg bg-red-950/40 border border-red-900/30 text-red-400 hover:bg-red-900/30 transition-colors cursor-pointer inline-flex items-center justify-center"
                                title="Delete user"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                      {users.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-slate-500 italic">
                            No users matched your query. Try broadening your filters or search keywords.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {activeTab === "settings" && (
          <motion.div
            key="settings"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="space-y-6"
          >
            {/* White-label settings form */}
            <form onSubmit={handleSaveGymSettings} className="p-6 bg-white/5 border border-white/5 rounded-2xl space-y-5 backdrop-blur-md">
              <h3 className="text-xs font-bold text-slate-200 uppercase tracking-widest flex items-center gap-2">
                <Globe className="w-4.5 h-4.5 text-emerald-450" />
                <span>Tenant & White-Label Domain Config</span>
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block">Gym / Facility Name</label>
                  <input
                    type="text"
                    value={gymName}
                    onChange={(e) => setGymName(e.target.value)}
                    required
                    placeholder="e.g. AuraFit Powerhouse"
                    className="w-full bg-[#111827] border border-white/5 rounded-xl py-3 px-4 text-xs focus:outline-none focus:border-emerald-500 transition-colors text-white font-semibold"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[9px] text-slate-400 font-bold uppercase tracking-widest block">Custom Domain / Subdomain</label>
                  <input
                    type="text"
                    value={gymDomain}
                    onChange={(e) => setGymDomain(e.target.value)}
                    required
                    placeholder="e.g. powerhouse.aurafit.ai"
                    className="w-full bg-[#111827] border border-white/5 rounded-xl py-3 px-4 text-xs focus:outline-none focus:border-emerald-500 transition-colors text-white font-semibold"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-white/5 flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 text-slate-950 font-black text-[10px] uppercase tracking-wider transition-all cursor-pointer hover:bg-emerald-400 hover:shadow-lg hover:shadow-emerald-500/10 disabled:opacity-50"
                >
                  {savingSettings ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Settings</span>
                </button>
              </div>
            </form>

            {/* Other Configs Display */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Payment configs */}
              <div className="p-5 bg-white/5 border border-white/5 rounded-2xl space-y-4 backdrop-blur-md">
                <h4 className="text-xs font-bold text-slate-350 uppercase tracking-widest flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-450" />
                  <span>SaaS Billing Connectors</span>
                </h4>
                <div className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Stripe Webhooks</span>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded text-[9px] font-black uppercase">
                        Connected
                      </span>
                      <span className="text-slate-400 font-semibold text-[10px]">Stripe checkout active</span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Razorpay Payments</span>
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 rounded text-[9px] font-black uppercase">
                        Active (IN)
                      </span>
                      <span className="text-slate-400 font-semibold text-[10px]">INR payment routes bound</span>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Subscription Duration</span>
                    <p className="font-bold text-slate-300 text-xs">12 Months (Standard Auto-renew)</p>
                  </div>
                </div>
              </div>

              {/* Developer / System Info */}
              <div className="p-5 bg-white/5 border border-white/5 rounded-2xl space-y-4 backdrop-blur-md">
                <h4 className="text-xs font-bold text-slate-350 uppercase tracking-widest flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-indigo-400" />
                  <span>LLM AI Calibration API</span>
                </h4>
                <div className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Core Calibration Agent</span>
                    <p className="font-bold text-slate-350">Gemini Pro 3.5 AI Engine</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Calibration Memory Model</span>
                    <p className="font-bold text-slate-350">Semantic Vector Store (PGVector)</p>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Queue Worker</span>
                    <p className="font-bold text-slate-350">BullMQ (Redis Core) Online</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
