"use client";

import { useState, useEffect } from "react";
import { Mail, Lock, Sparkles, AlertCircle } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { api } from "@/lib/api";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

interface LoginViewProps {
  onSuccess: (email: string) => void;
}

export default function LoginView({ onSuccess }: LoginViewProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    
    if (typeof window !== "undefined") {
      if ((window as any).google) {
        initializeGoogle(clientId);
      } else {
        const interval = setInterval(() => {
          if ((window as any).google) {
            initializeGoogle(clientId);
            clearInterval(interval);
          }
        }, 500);
        return () => clearInterval(interval);
      }
    }
  }, []);

  const initializeGoogle = (clientId?: string) => {
    if (!(window as any).google) return;
    
    (window as any).google.accounts.id.initialize({
      client_id: clientId || "MOCK_CLIENT_ID",
      callback: handleGoogleCredentialResponse,
    });

    const googleBtnDiv = document.getElementById("google-signin-btn-container");
    if (googleBtnDiv && clientId) {
      (window as any).google.accounts.id.renderButton(googleBtnDiv, {
        theme: "dark",
        size: "large",
        width: 380,
        text: "continue_with",
        shape: "rectangular",
      });
    }
  };

  const handleGoogleCredentialResponse = async (response: any) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      const apiResponse = await api.loginWithGoogle(response.credential);
      localStorage.setItem("token", apiResponse.token);
      onSuccess(apiResponse.user.email);
    } catch (err: any) {
      setErrorMsg(err.message || "Google Authentication failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setErrorMsg("");
    try {
      if (isSignUp) {
        const response = await api.register(data.email, data.password);
        localStorage.setItem("token", response.token);
        onSuccess(response.user.email);
      } else {
        const response = await api.login(data.email, data.password);
        localStorage.setItem("token", response.token);
        onSuccess(response.user.email);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Authentication failed. Please verify credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  const triggerGoogleLogin = () => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
    if (!clientId) {
      // simulated dev fallback
      setIsLoading(true);
      setErrorMsg("");
      setTimeout(async () => {
        try {
          const apiResponse = await api.loginWithGoogle("simulated-google-user@gmail.com");
          localStorage.setItem("token", apiResponse.token);
          onSuccess(apiResponse.user.email);
        } catch (err: any) {
          setErrorMsg(err.message || "Simulated login failed.");
        } finally {
          setIsLoading(false);
        }
      }, 1000);
    } else {
      if ((window as any).google) {
        (window as any).google.accounts.id.prompt();
      } else {
        setErrorMsg("Google login service is still loading, please wait.");
      }
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Main Authentication Card */}
      <div className="glass-card rounded-[24px] p-8 shadow-2xl relative overflow-hidden">
        {/* Subtle decorative gradient orb in background */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary-container/20 rounded-full blur-3xl pointer-events-none"></div>
        
        {/* Header Section */}
        <div className="text-center mb-stack-lg relative z-10">
          <div className="flex items-center justify-center gap-2 mb-stack-md">
            <span className="material-symbols-outlined text-primary-container text-4xl">fitness_center</span>
            <h1 className="font-hero-lg text-hero-lg text-on-background tracking-tighter">FitCore AI</h1>
          </div>
          <h2 className="font-title-md text-title-md text-on-surface">
            {isSignUp ? "Create FitCore Account" : "Sign in to FitCore"}
          </h2>
          <p className="font-body-md text-body-md text-tertiary mt-2">
            {isSignUp ? "Sign up below to calibrate your profiles." : "Enter your details below to continue."}
          </p>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 mb-4 relative z-10">
            <span className="material-symbols-outlined text-sm">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Section */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-stack-md relative z-10">
          {/* Email Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-[#94A3B8]">mail</span>
            </div>
            <input
              type="email"
              placeholder="Email address"
              {...register("email")}
              className={`block w-full h-input-h pl-12 pr-4 bg-[#111827] border rounded-input text-on-surface font-body-md placeholder-[#94A3B8] focus:ring-1 focus:ring-primary-container focus:border-primary-container transition-colors duration-200 ${
                errors.email ? "border-red-500/50" : "border-white/10"
              }`}
            />
          </div>
          {errors.email && (
            <p className="text-[10px] text-red-400 font-semibold mt-1">{errors.email.message}</p>
          )}

          {/* Password Input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-[#94A3B8]">lock</span>
            </div>
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              {...register("password")}
              className={`block w-full h-input-h pl-12 pr-12 bg-[#111827] border rounded-input text-on-surface font-body-md placeholder-[#94A3B8] focus:ring-1 focus:ring-primary-container focus:border-primary-container transition-colors duration-200 ${
                errors.password ? "border-red-500/50" : "border-white/10"
              }`}
            />
            <button
              aria-label="Toggle password visibility"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-[#94A3B8] hover:text-on-surface transition-colors focus:outline-none cursor-pointer"
            >
              <span className="material-symbols-outlined">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
          {errors.password && (
            <p className="text-[10px] text-red-400 font-semibold mt-1">{errors.password.message}</p>
          )}

          {/* Forgot Password Link */}
          {!isSignUp && (
            <div className="flex justify-end">
              <a className="font-label-xs text-label-xs text-tertiary hover:text-primary-container transition-colors" href="#">Forgot Password?</a>
            </div>
          )}

          {/* Submit Button */}
          <button
            className="w-full h-btn-h bg-primary-container text-black font-section-sm text-section-sm rounded-btn flex items-center justify-center gap-2 hover:bg-primary transition-colors springy-active mt-stack-sm cursor-pointer disabled:opacity-50"
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? (
              <span className="w-5 h-5 rounded-full border-2 border-black/20 border-t-black animate-spin" />
            ) : isSignUp ? (
              <>
                Create Account
                <span className="material-symbols-outlined">arrow_forward</span>
              </>
            ) : (
              <>
                Sign In
                <span className="material-symbols-outlined">arrow_forward</span>
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-stack-lg z-10">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-white/10"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 text-tertiary font-label-xs text-label-xs bg-[#0B1220]">or continue with</span>
          </div>
        </div>

        {/* Social Logins */}
        <div className="grid grid-cols-2 gap-4 relative z-10">
          {/* Custom Google Trigger / Native Container */}
          <div className="col-span-2 flex flex-col items-center">
            <div id="google-signin-btn-container" className="w-full flex justify-center mb-2" />
            
            {!process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
              <button
                type="button"
                onClick={triggerGoogleLogin}
                className="w-full h-input-h flex items-center justify-center gap-2 border border-white/20 rounded-input hover:bg-white/5 transition-colors springy-active text-on-surface font-section-sm text-section-sm cursor-pointer"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
                </svg>
                Google
              </button>
            )}
          </div>
          
          {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
            <button
              className="h-input-h flex items-center justify-center gap-2 border border-white/20 rounded-input hover:bg-white/5 transition-colors springy-active text-on-surface font-section-sm text-section-sm cursor-pointer"
              type="button"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"></path>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"></path>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"></path>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"></path>
              </svg>
              Google
            </button>
          )}
          <button
            className="h-input-h flex items-center justify-center gap-2 bg-white text-black border border-white rounded-input hover:bg-gray-100 transition-colors springy-active font-section-sm text-section-sm cursor-pointer"
            type="button"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.04 2.26-.78 3.59-.8 1.58.02 2.81.63 3.56 1.6-3.15 1.87-2.61 5.7.57 6.85-.75 1.83-1.8 3.54-2.8 4.52zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"></path>
            </svg>
            Apple
          </button>
        </div>

        {/* Dev Mode Bypass Option */}
        <div className="mt-4 pt-4 border-t border-white/5 flex flex-col items-center relative z-10">
          <button
            type="button"
            onClick={() => {
              localStorage.setItem("token", "mock-dev-token");
              onSuccess("dev-bypass-user@fitcore.ai");
            }}
            className="w-full h-input-h flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 hover:from-emerald-500/20 hover:to-teal-500/20 border border-emerald-500/30 text-emerald-450 rounded-input transition-all duration-200 font-section-sm text-xs cursor-pointer shadow-lg shadow-emerald-500/5"
          >
            <span className="material-symbols-outlined text-sm animate-pulse">terminal</span>
            <span>Bypass Login (Dev Mode)</span>
          </button>
        </div>

        {/* Switch Link */}
        <div className="mt-stack-lg text-center relative z-10">
          <p className="font-body-md text-body-md text-tertiary">
            {isSignUp ? "Already have an account?" : "New to FitCore?"}
            <button
              type="button"
              onClick={() => {
                setIsSignUp((prev) => !prev);
                setErrorMsg("");
              }}
              className="text-on-surface font-semibold hover:text-primary-container transition-colors ml-1.5 cursor-pointer bg-transparent border-none p-0 inline min-h-0"
            >
              {isSignUp ? "Sign In" : "Create Account"}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
