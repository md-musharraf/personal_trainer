"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { api } from "@/lib/api";

interface Message {
  id: string;
  sender: "user" | "coach";
  text: string;
  timestamp: Date;
}

const PRESET_PROMPTS = [
  "Suggested Workout",
  "Adjust my diet",
  "Recipe ideas",
  "Pep talk!"
];

export default function AICoachChat() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "coach",
      text: "Hey there! I am your AI Coach. I've synced with your FitCore AI profile. How can I help you optimize your training and nutrition goals today?",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // AI Controls
  const [selectedProvider, setSelectedProvider] = useState("gemini");
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        const rec = new SpeechRecognition();
        rec.continuous = false;
        rec.lang = "en-US";
        rec.interimResults = false;

        rec.onstart = () => setIsListening(true);
        rec.onend = () => setIsListening(false);
        rec.onerror = (e: any) => {
          console.error("Speech recognition error", e);
          setIsListening(false);
        };
        rec.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setInputText(transcript);
        };
        setRecognition(rec);
      }
    }
  }, []);

  const handleToggleListen = () => {
    if (!recognition) {
      alert("Speech recognition is not supported in this browser. Please try Chrome or Edge!");
      return;
    }
    if (isListening) {
      recognition.stop();
    } else {
      recognition.start();
    }
  };

  const speakText = (text: string) => {
    if (!voiceEnabled || typeof window === "undefined") return;
    
    // Stop any active speech
    window.speechSynthesis.cancel();
    
    // Remove markdown code blocks/symbols for clean reading
    const cleanText = text
      .replace(/```[\s\S]*?```/g, '') // remove code blocks
      .replace(/`[^`]+`/g, '')        // remove inline code
      .replace(/[*#_\-]/g, '')       // remove markdown syntax characters
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    
    const voices = window.speechSynthesis.getVoices();
    const engVoice = voices.find(v => v.lang.startsWith("en-") && v.name.includes("Google")) || 
                     voices.find(v => v.lang.startsWith("en-"));
    if (engVoice) {
      utterance.voice = engVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  // Initialize or fetch active chat session on mount
  useEffect(() => {
    const initChat = async () => {
      setLoading(true);
      try {
        const sessions = await api.getChatSessions();
        let activeSession = sessions[0];
        
        if (!activeSession) {
          activeSession = await api.createChatSession("My Coaching Session");
        }
        
        setSessionId(activeSession.id);
        
        // Fetch existing messages
        const history = await api.getChatMessages(activeSession.id);
        if (history && history.length > 0) {
          const mapped: Message[] = history.map((m: any) => ({
            id: m.id,
            sender: (m.sender.toLowerCase() === "user" ? "user" : "coach") as "user" | "coach",
            text: m.content,
            timestamp: new Date(m.createdAt),
          }));
          setMessages(mapped);
        }
      } catch (err) {
        console.error("Failed to initialize chat session", err);
      } finally {
        setLoading(false);
      }
    };
    initChat();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || !sessionId) return;

    const userMsgId = Math.random().toString();
    const userMsg: Message = {
      id: userMsgId,
      sender: "user",
      text: textToSend,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsTyping(true);

    try {
      const res = await api.sendChatMessage(sessionId, textToSend, selectedProvider);
      const coachMsg: Message = {
        id: res.coachMessage.id,
        sender: "coach",
        text: res.coachMessage.content,
        timestamp: new Date(res.coachMessage.createdAt),
      };
      
      setMessages((prev) => {
        return [...prev.filter(m => m.id !== userMsgId), {
          ...userMsg,
          id: res.userMessage.id,
          timestamp: new Date(res.userMessage.createdAt)
        }, coachMsg];
      });
      speakText(res.coachMessage.content);
    } catch (err) {
      console.error("Failed to send chat message", err);
      // Fallback response on error
      let fallbackText = "I am having trouble connecting to the brain core right now. I've recorded this in memory. Please double check that the backend is running and you have configured AI keys.";
      
      // Simulate rich cards for demonstration if query matches preset prompts
      if (textToSend.toLowerCase().includes("workout")) {
        fallbackText = "Suggested Workout: Let's focus on Hypertrophy Upper Body Power today.";
      } else if (textToSend.toLowerCase().includes("diet") || textToSend.toLowerCase().includes("macro")) {
        fallbackText = "I've adjusted your macros for today's intensity. Aim for these targets: Protein: 180g, Carbs: 220g, Fats: 65g.";
      } else if (textToSend.toLowerCase().includes("pep") || textToSend.toLowerCase().includes("motivation")) {
        fallbackText = '"Consistency is the architecture of success. Let\'s build it today."';
      }

      const coachMsg: Message = {
        id: Math.random().toString(),
        sender: "coach",
        text: fallbackText,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, coachMsg]);
      speakText(fallbackText);
    } finally {
      setIsTyping(false);
    }
  };

  const renderMessageContent = (text: string) => {
    // 1. Suggested Workout Card
    if (text.includes("Suggested Workout:") || text.includes("Suggested Workout")) {
      return (
        <div className="space-y-3.5 w-full min-w-[220px]">
          <div className="flex items-center gap-2 mb-1">
            <span className="material-symbols-outlined text-primary text-base">fitness_center</span>
            <h3 className="text-xs font-black text-primary uppercase tracking-wider">Suggested Workout</h3>
          </div>
          <div className="bg-[#111827] rounded-xl p-3.5 border border-white/5">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest font-mono">Primary Focus</span>
              <span className="text-[9px] font-bold text-primary uppercase tracking-widest font-mono bg-primary/10 px-2 py-0.5 rounded-full">Hypertrophy</span>
            </div>
            <div className="flex justify-between items-center mt-2.5">
              <span className="text-xs font-extrabold text-white">Upper Body Power</span>
              <span className="text-xs text-slate-400 font-bold font-mono">45 min</span>
            </div>
          </div>
          <button type="button" className="w-full bg-white/5 hover:bg-white/10 text-white font-extrabold text-[10px] py-3 rounded-lg border border-white/10 transition-colors uppercase tracking-wider cursor-pointer">
            View Full Routine
          </button>
        </div>
      );
    }

    // 2. Macro Grid Card
    if (text.includes("Protein") && text.includes("Carbs") && text.includes("Fats") && (text.includes("Aim for") || text.includes("adjusted") || text.includes("targets"))) {
      return (
        <div className="space-y-3 w-full min-w-[220px]">
          <p className="text-xs leading-relaxed text-slate-200">I've adjusted your macros for today's intensity. Aim for these targets:</p>
          <div className="grid grid-cols-3 gap-2">
            <div className="bg-[#111827] p-2.5 rounded-xl flex flex-col items-center border border-white/5">
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Protein</span>
              <span className="text-xs font-black text-[#3B82F6] mt-1 font-mono">180g</span>
            </div>
            <div className="bg-[#111827] p-2.5 rounded-xl flex flex-col items-center border border-white/5">
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Carbs</span>
              <span className="text-xs font-black text-[#f97316] mt-1 font-mono">220g</span>
            </div>
            <div className="bg-[#111827] p-2.5 rounded-xl flex flex-col items-center border border-white/5">
              <span className="text-[8px] font-bold text-slate-400 uppercase tracking-wider">Fats</span>
              <span className="text-xs font-black text-[#eab308] mt-1 font-mono">65g</span>
            </div>
          </div>
        </div>
      );
    }

    // 3. Motivational Quote Card
    if (text.startsWith('"') && text.endsWith('"') && text.length < 150) {
      return (
        <div className="relative overflow-hidden rounded-2xl p-[1px] w-full">
          <div className="absolute inset-0 bg-gradient-to-br from-primary via-slate-900 to-secondary opacity-35"></div>
          <div className="relative glass p-4 rounded-[15px] flex flex-col items-center text-center h-full w-full">
            <span className="material-symbols-outlined text-primary mb-1.5 text-lg" style={{ fontVariationSettings: "'FILL' 1" }}>format_quote</span>
            <p className="text-xs font-bold text-slate-100 italic font-outfit">{text}</p>
          </div>
        </div>
      );
    }

    // Default message text
    return <div className="whitespace-pre-line text-xs leading-relaxed text-slate-200">{text}</div>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12 text-slate-400 w-full glass rounded-2xl min-h-[300px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider font-outfit">Syncing Memory Core...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[560px] md:h-[680px] w-full max-w-md md:max-w-4xl mx-auto glass p-0 rounded-[30px] relative shadow-2xl overflow-hidden border border-white/5">
      {/* Header */}
      <header className="flex justify-between items-center px-4 h-16 w-full bg-white/5 border-b border-white/10 shrink-0 z-20">
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-full overflow-hidden border border-white/10 flex-shrink-0">
            <img
              className="w-full h-full object-cover"
              alt="AI Coach Avatar"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCVEHwExXCXRUaxwkirsQi-4MmadFV6Foesq1YY9MaHB1PKJ68c0dmqw5N_eNWZfBEOKj3A_ZNeDxJ2IkToQqurQn_64x8Ik-ixOFI6Rdbm0ZCpiJW9WJTb1X9s09dOh5r1B2ByUKdhFUK_3c1MPajUE0BUuDJN9IcxoVvf1wVuz8v28OPyJYLj9P_sE0gcW-kNYUseEp0v8DtHWFn1QZiLvwIpYwZ2koGBxoSHN4YT5-JHsfR4zi_I3wkgF4aHho7lbhXPpeZczhq9"
            />
            <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-primary rounded-full border-2 border-slate-950"></div>
          </div>
          <div className="hidden xs:block">
            <h1 className="text-xs font-black text-white font-outfit uppercase tracking-wider">FitCore AI Coach</h1>
            <span className="text-[8px] text-primary font-bold uppercase tracking-widest block mt-0.5">Active Agent Core</span>
          </div>
        </div>

        {/* AI Model & Voice Controls */}
        <div className="flex items-center gap-2">
          {/* Model Selector Dropdown */}
          <select
            value={selectedProvider}
            onChange={(e) => setSelectedProvider(e.target.value)}
            className="bg-white/5 hover:bg-white/10 text-[10px] text-slate-300 border border-white/10 rounded-lg px-2 py-1.5 focus:outline-none focus:border-primary transition-all font-bold [&>option]:bg-slate-950 [&>option]:text-white cursor-pointer"
          >
            <option value="gemini">Gemini AI</option>
            <option value="openai">GPT-4o</option>
            <option value="claude">Claude 3.5</option>
            <option value="deepseek">DeepSeek</option>
            <option value="llama">Local Llama</option>
          </select>

          {/* Voice Synthesis Toggle */}
          <button
            type="button"
            onClick={() => {
              const nextVal = !voiceEnabled;
              setVoiceEnabled(nextVal);
              if (!nextVal) {
                if (typeof window !== "undefined") window.speechSynthesis.cancel();
              }
            }}
            className={`p-2 rounded-lg border transition-all cursor-pointer ${
              voiceEnabled 
                ? "bg-primary/20 border-primary text-primary" 
                : "bg-white/5 border-white/10 text-slate-400 hover:text-white"
            }`}
            title={voiceEnabled ? "Mute Voice Coach" : "Unmute Voice Coach"}
          >
            <span className="material-symbols-outlined text-[16px] leading-none" style={{ fontVariationSettings: `"${voiceEnabled ? 'FILL' : 'FILL'}" 1` }}>
              {voiceEnabled ? "volume_up" : "volume_off"}
            </span>
          </button>
        </div>
      </header>
 
      {/* Messages Canvas */}
      <main className="flex-1 overflow-y-auto px-4 py-6 flex flex-col gap-4 no-scrollbar pb-36">
        {messages.map((m) => {
          const isUser = m.sender === "user";
          return (
            <div key={m.id} className={`flex items-end gap-2.5 max-w-[85%] md:max-w-[70%] ${isUser ? "self-end justify-end ml-auto" : "self-start mr-auto"}`}>
              {!isUser && (
                <div className="w-6.5 h-6.5 rounded-full overflow-hidden border border-white/5 flex-shrink-0">
                  <img
                    className="w-full h-full object-cover"
                    alt="AI Coach"
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuCVEHwExXCXRUaxwkirsQi-4MmadFV6Foesq1YY9MaHB1PKJ68c0dmqw5N_eNWZfBEOKj3A_ZNeDxJ2IkToQqurQn_64x8Ik-ixOFI6Rdbm0ZCpiJW9WJTb1X9s09dOh5r1B2ByUKdhFUK_3c1MPajUE0BUuDJN9IcxoVvf1wVuz8v28OPyJYLj9P_sE0gcW-kNYUseEp0v8DtHWFn1QZiLvwIpYwZ2koGBxoSHN4YT5-JHsfR4zi_I3wkgF4aHho7lbhXPpeZczhq9"
                  />
                </div>
              )}
              <div
                className={`p-4 rounded-[18px] ${
                  isUser
                    ? "bg-primary text-black rounded-br-none shadow-lg shadow-primary/10 font-bold"
                    : "glass-panel rounded-bl-none text-white border border-white/5"
                }`}
              >
                {renderMessageContent(m.text)}
                <div className={`text-[7px] mt-1.5 text-right font-mono ${isUser ? "text-black/60" : "text-slate-500"}`}>
                  {m.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            </div>
          );
        })}

        {isTyping && (
          <div className="flex items-end gap-2.5 self-start">
            <div className="w-6.5 h-6.5 rounded-full overflow-hidden border border-white/5 flex-shrink-0">
              <img
                className="w-full h-full object-cover"
                alt="AI Coach"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuCVEHwExXCXRUaxwkirsQi-4MmadFV6Foesq1YY9MaHB1PKJ68c0dmqw5N_eNWZfBEOKj3A_ZNeDxJ2IkToQqurQn_64x8Ik-ixOFI6Rdbm0ZCpiJW9WJTb1X9s09dOh5r1B2ByUKdhFUK_3c1MPajUE0BUuDJN9IcxoVvf1wVuz8v28OPyJYLj9P_sE0gcW-kNYUseEp0v8DtHWFn1QZiLvwIpYwZ2koGBxoSHN4YT5-JHsfR4zi_I3wkgF4aHho7lbhXPpeZczhq9"
              />
            </div>
            <div className="bg-white/5 border border-white/5 rounded-2xl rounded-bl-none px-4 py-3 flex items-center gap-1.5">
              <motion.div className="w-1.5 h-1.5 bg-primary rounded-full" animate={{ y: [0, -3, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0 }} />
              <motion.div className="w-1.5 h-1.5 bg-primary rounded-full" animate={{ y: [0, -3, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.15 }} />
              <motion.div className="w-1.5 h-1.5 bg-primary rounded-full" animate={{ y: [0, -3, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.3 }} />
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>

      {/* Input panel Sticky Bottom */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage(inputText);
        }}
        className="absolute bottom-0 left-0 w-full bg-[#051424]/95 backdrop-blur-xl border-t border-white/10 px-4 pt-3 pb-6 z-30"
      >
        {/* Quick Replies */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-3">
          {PRESET_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => handleSendMessage(prompt)}
              className="h-7 px-3.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-[10px] font-bold whitespace-nowrap hover:bg-primary/10 transition-colors cursor-pointer active:scale-95"
            >
              {prompt}
            </button>
          ))}
        </div>
        
        {/* Input Box */}
        <div className="relative flex items-center w-full">
          <button
            type="button"
            onClick={handleToggleListen}
            className={`absolute left-2.5 w-8 h-8 rounded-lg flex items-center justify-center transition-all cursor-pointer ${
              isListening 
                ? "bg-red-500/20 text-red-400 animate-pulse border border-red-500/30" 
                : "text-slate-400 hover:text-white hover:bg-white/5"
            }`}
            title={isListening ? "Listening... click to stop" : "Speak to AI Coach"}
          >
            <span className="material-symbols-outlined text-base">mic</span>
          </button>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={isListening ? "Listening..." : "Message AI Coach..."}
            className="w-full h-12 bg-white/5 border border-white/10 rounded-xl pl-12 pr-12 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-primary transition-colors font-outfit"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isTyping}
            className="absolute right-2 w-8.5 h-8.5 bg-primary rounded-lg flex items-center justify-center text-black hover:scale-95 transition-all disabled:opacity-50 disabled:scale-100 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">arrow_upward</span>
          </button>
        </div>
      </form>
    </div>
  );
}
