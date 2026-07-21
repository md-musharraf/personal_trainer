"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { api } from "@/lib/api";

const getProPricing = (countryCode: string) => {
  switch (countryCode) {
    case "US": return { symbol: "$", annual: "99.99", monthly: "14.99", annualMo: "8.33", annualOriginal: "179.88", code: "USD" };
    case "CA": return { symbol: "CA$", annual: "129.99", monthly: "19.99", annualMo: "10.83", annualOriginal: "239.88", code: "CAD" };
    case "GB": return { symbol: "£", annual: "79.99", monthly: "11.99", annualMo: "6.66", annualOriginal: "143.88", code: "GBP" };
    case "AU": return { symbol: "A$", annual: "149.99", monthly: "22.99", annualMo: "12.50", annualOriginal: "275.88", code: "AUD" };
    case "EU": return { symbol: "€", annual: "99.99", monthly: "14.99", annualMo: "8.33", annualOriginal: "179.88", code: "EUR" };
    case "IN":
    default: return { symbol: "₹", annual: "9,999", monthly: "1,499", annualMo: "833", annualOriginal: "17,988", code: "INR" };
  }
};

export default function PremiumUpgrade() {
  const [country, setCountry] = useState("IN");
  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">("annual");

  useEffect(() => {
    api.getOnboarding()
      .then((res) => {
        if (res?.onboarding?.country) {
          setCountry(res.onboarding.country);
        }
      })
      .catch((err) => {
        console.error("Failed to load country for premium pricing:", err);
      });
  }, []);

  const pricing = getProPricing(country);

  const features = [
    "Personalized AI Workout Plans",
    "Advanced Performance Analytics",
    "Real-time Form Correction",
    "Nutrition & Macro Tracking",
    "Integration with Wearables",
    "Ad-free Experience"
  ];

  return (
    <div className="w-full relative min-h-[calc(100vh-120px)] animate-fade-in">
      {/* Background radial gradient */}
      <div className="absolute top-0 left-0 w-full h-[320px] bg-gradient-to-b from-[#22C55E]/10 to-transparent z-0 pointer-events-none rounded-t-[30px]" />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start relative z-10 w-full">
        {/* Left Column: Hero & Features */}
        <div className="col-span-1 md:col-span-6 space-y-6 flex flex-col pt-4">
          {/* Hero Section */}
          <section className="flex flex-col items-center md:items-start text-center md:text-left">
            <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4 border border-primary/30 shadow-[0_0_20px_rgba(75,226,119,0.25)]">
              <span className="material-symbols-outlined text-[32px] text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-white font-outfit tracking-tight">Unlock FitCore Pro</h1>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed mt-2">
              Elevate your training with AI-driven insights and unlimited premium workouts.
            </p>
          </section>

          {/* Feature List */}
          <section className="glass rounded-2xl p-5 border border-white/5 space-y-3.5">
            <ul className="space-y-3">
              {features.map((feat, idx) => (
                <li key={idx} className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary text-[18px]">check_circle</span>
                  <span className="text-xs font-semibold text-slate-200">{feat}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Testimonials (Widescreen) */}
          <div className="hidden md:flex items-center gap-2 mt-4 animate-fade-in">
            <div className="flex -space-x-1.5">
              <img className="w-5.5 h-5.5 rounded-full border border-slate-900 object-cover" alt="User 1" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBl8dK4B9J6B-0HngPsWO9lSZxKVffqHnzQItq0V4lqcoewz_e3W10AXS7LAQXiAQUO-hAtjszKU2lHIERwiEeQYS1Q3Pmu55Hfrfe_5Tqct3prWov4PBMJx3Z6-tW4h5OSlofM-fisEtF-w9Os9JKDQUd2lomkUIqyH3BCOfQlBD5aQfvPUbTXJ14SPQsfV5XfnS4bR0gG0se2WQUxnG8SaF8Poy8NekF_ae1_2VBHzaqgZpmQ9DST1KAApLLSxXJN3lowSc6umRAG" />
              <img className="w-5.5 h-5.5 rounded-full border border-slate-900 object-cover" alt="User 2" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDALBoWgQErJZu5UojWU-IceEw8BdSFTq7yS2TJYTBszxTNmHzh28AfHO-CrrDzNyMiz2mA7FZo-gapSI76JfyKk3XdtXLruKuNyb1wpL4XbggYm5XUQm-dmriHyoSdVBG-0ThD00FYIs-np7hk0rvYchCfyGrrNxKPl7DeyzbEXMtAKZsTnQRYHI9nwMYzy-JfMoJ0qRGuwaj4-KHcgTwnoS6eNyFjhIOGCKpM9efu6Bhqvwy91cI_8wWXhG5lJqoOPbvko02qeq-k" />
              <img className="w-5.5 h-5.5 rounded-full border border-slate-900 object-cover" alt="User 3" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBsaIV0utym-PiJHuDXJXEIabR2mEtzmZsdRSY04llgy94bIaXAZ6OGAnZS4vpGyq7x4QkE4S4SnksDw2THLl54PZ4POsU-nUdIDGivouNv9TrJINa4yEnOIJPi5gwhp7-4R6uVQnn1xxzxvFD9HHPNfF3c6HSRaPAtxgPgx5zWRAv1zhY6lupk6t0VCeGQcUIlFdaHrPuT8wBMD5yqlLJBH0xWHl9gSZ9QecxIjIJxbwT5_JnEQyOvp-Cc8GDlzLjaNPbLNU5nbexW" />
            </div>
            <span className="text-[10px] text-slate-400 font-bold font-outfit uppercase">50K+ athletes trust FitCore</span>
          </div>
        </div>

        {/* Right Column: Plan Selection & Checkout CTA */}
        <div className="col-span-1 md:col-span-6 space-y-6 pt-0 md:pt-4">
          {/* Plan Selection */}
          <section className="flex flex-col gap-3">
            {/* Annual Plan (Default Selected) */}
            <button
              onClick={() => setBillingCycle("annual")}
              className={`w-full text-left bg-[#111827] rounded-2xl p-4.5 relative transition-all cursor-pointer ${
                billingCycle === "annual"
                  ? "border-2 border-primary shadow-[0_0_15px_rgba(75,226,119,0.15)]"
                  : "border border-white/10 opacity-70 hover:opacity-100"
              }`}
            >
              <div className="absolute -top-3 right-4 bg-primary text-black font-black text-[8px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                Best Value
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-xs font-extrabold text-white mb-1 uppercase tracking-wide">Annual Plan</div>
                  <div className="text-[10px] text-slate-400 font-mono">{pricing.symbol}{pricing.annual} / year</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-extrabold text-primary font-mono">{pricing.symbol}{pricing.annualMo} / mo</div>
                  <div className="text-[10px] text-slate-500 line-through mt-0.5 font-mono">{pricing.symbol}{pricing.annualOriginal}</div>
                </div>
              </div>
            </button>

            {/* Monthly Plan */}
            <button
              onClick={() => setBillingCycle("monthly")}
              className={`w-full text-left bg-[#111827] rounded-2xl p-4.5 transition-all cursor-pointer ${
                billingCycle === "monthly"
                  ? "border-2 border-primary shadow-[0_0_15px_rgba(75,226,119,0.15)]"
                  : "border border-white/10 opacity-70 hover:opacity-100"
              }`}
            >
              <div className="flex justify-between items-center">
                <div>
                  <div className="text-xs font-extrabold text-white mb-1 uppercase tracking-wide">Monthly Plan</div>
                  <div className="text-[10px] text-slate-400 font-mono">{pricing.symbol}{pricing.monthly} / month</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-extrabold text-primary font-mono">{pricing.symbol}{pricing.monthly} / mo</div>
                </div>
              </div>
            </button>
          </section>

          {/* CTA Button Block */}
          <section className="flex flex-col items-center">
            <button className="w-full h-[52px] bg-primary text-black rounded-xl font-black text-xs flex items-center justify-center gap-1.5 active:scale-[0.98] transition-all cursor-pointer shadow-lg shadow-primary/20 hover:bg-primary-container">
              Start 7-Day Free Trial
            </button>
            <p className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-2 text-center">
              Cancel anytime. {pricing.symbol}{billingCycle === "annual" ? pricing.annual : pricing.monthly}/{billingCycle === "annual" ? "yr" : "mo"} after trial.
            </p>

            {/* Testimonials (Mobile Only) */}
            <div className="flex md:hidden items-center gap-2 mt-5">
              <div className="flex -space-x-1.5">
                <img className="w-5.5 h-5.5 rounded-full border border-slate-900 object-cover" alt="User 1" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBl8dK4B9J6B-0HngPsWO9lSZxKVffqHnzQItq0V4lqcoewz_e3W10AXS7LAQXiAQUO-hAtjszKU2lHIERwiEeQYS1Q3Pmu55Hfrfe_5Tqct3prWov4PBMJx3Z6-tW4h5OSlofM-fisEtF-w9Os9JKDQUd2lomkUIqyH3BCOfQlBD5aQfvPUbTXJ14SPQsfV5XfnS4bR0gG0se2WQUxnG8SaF8Poy8NekF_ae1_2VBHzaqgZpmQ9DST1KAApLLSxXJN3lowSc6umRAG" />
                <img className="w-5.5 h-5.5 rounded-full border border-slate-900 object-cover" alt="User 2" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDALBoWgQErJZu5UojWU-IceEw8BdSFTq7yS2TJYTBszxTNmHzh28AfHO-CrrDzNyMiz2mA7FZo-gapSI76JfyKk3XdtXLruKuNyb1wpL4XbggYm5XUQm-dmriHyoSdVBG-0ThD00FYIs-np7hk0rvYchCfyGrrNxKPl7DeyzbEXMtAKZsTnQRYHI9nwMYzy-JfMoJ0qRGuwaj4-KHcgTwnoS6eNyFjhIOGCKpM9efu6Bhqvwy91cI_8wWXhG5lJqoOPbvko02qeq-k" />
                <img className="w-5.5 h-5.5 rounded-full border border-slate-900 object-cover" alt="User 3" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBsaIV0utym-PiJHuDXJXEIabR2mEtzmZsdRSY04llgy94bIaXAZ6OGAnZS4vpGyq7x4QkE4S4SnksDw2THLl54PZ4POsU-nUdIDGivouNv9TrJINa4yEnOIJPi5gwhp7-4R6uVQnn1xxzxvFD9HHPNfF3c6HSRaPAtxgPgx5zWRAv1zhY6lupk6t0VCeGQcUIlFdaHrPuT8wBMD5yqlLJBH0xWHl9gSZ9QecxIjIJxbwT5_JnEQyOvp-Cc8GDlzLjaNPbLNU5nbexW" />
              </div>
              <span className="text-[10px] text-slate-400 font-bold font-outfit uppercase">50K+ athletes trust FitCore</span>
            </div>

            {/* Footer Terms */}
            <div className="flex gap-4 text-[9px] text-slate-500 font-bold mt-5">
              <a className="hover:text-primary transition-colors" href="#">Terms of Service</a>
              <span>•</span>
              <a className="hover:text-primary transition-colors" href="#">Privacy Policy</a>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
