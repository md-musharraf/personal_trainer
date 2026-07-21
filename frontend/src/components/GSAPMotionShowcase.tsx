"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { Sparkles, Activity, ShieldCheck, Zap, HeartHandshake } from "lucide-react";

export default function GSAPMotionShowcase() {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const cardGridRef = useRef<HTMLDivElement>(null);
  const circleRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    // GSAP context ensures cleanups on unmount
    const ctx = gsap.context(() => {
      // 1. Title Split/Reveal Animation
      if (titleRef.current) {
        gsap.fromTo(
          titleRef.current,
          { opacity: 0, y: 30, filter: "blur(10px)" },
          { opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power4.out" }
        );
      }

      // 2. Subtitle staggered fade-in
      if (subtitleRef.current) {
        gsap.fromTo(
          subtitleRef.current,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 1.2, delay: 0.3, ease: "power3.out" }
        );
      }

      // 3. Staggered card entrance in the grid
      if (cardGridRef.current) {
        const cards = cardGridRef.current.children;
        gsap.fromTo(
          cards,
          { opacity: 0, scale: 0.85, y: 40 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.8,
            delay: 0.5,
            stagger: 0.15,
            ease: "back.out(1.7)"
          }
        );
      }

      // 4. Moving physics background particles (magnetic hover)
      circleRefs.current.forEach((circle, i) => {
        if (!circle) return;
        
        // Loop float animation
        gsap.to(circle, {
          y: "random(-30, 30)",
          x: "random(-30, 30)",
          duration: "random(4, 8)",
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: i * 0.5
        });
      });

    }, containerRef);

    return () => ctx.revert();
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Make circle elements float towards/away from mouse slightly
    circleRefs.current.forEach((circle, idx) => {
      if (!circle) return;
      const speed = (idx + 1) * 0.08;
      
      gsap.to(circle, {
        x: (x - rect.width / 2) * speed,
        y: (y - rect.height / 2) * speed,
        duration: 0.6,
        ease: "power2.out"
      });
    });
  };

  const handleMouseLeave = () => {
    // Reset hover coordinates
    circleRefs.current.forEach((circle, idx) => {
      if (!circle) return;
      gsap.to(circle, {
        x: 0,
        y: 0,
        duration: 1.2,
        ease: "elastic.out(1, 0.3)"
      });
    });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="w-full max-w-4xl mx-auto glass p-8 rounded-3xl border-zinc-800 shadow-2xl relative overflow-hidden min-h-[600px] flex flex-col justify-center"
    >
      {/* Floating Interactive Background Orbs (GSAP Target) */}
      <div
        ref={(el) => { circleRefs.current[0] = el; }}
        className="absolute top-20 left-20 w-36 h-36 bg-lime-400/10 rounded-full blur-3xl pointer-events-none"
      />
      <div
        ref={(el) => { circleRefs.current[1] = el; }}
        className="absolute bottom-20 right-20 w-44 h-44 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"
      />
      <div
        ref={(el) => { circleRefs.current[2] = el; }}
        className="absolute top-1/2 left-2/3 w-32 h-32 bg-cyan-400/10 rounded-full blur-3xl pointer-events-none"
      />

      {/* Main Content */}
      <div className="relative z-10 text-center space-y-6 max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-850 rounded-full text-xs font-semibold text-lime-400 mb-2">
          <Sparkles className="w-3.5 h-3.5" /> GSAP Core Integration
        </div>
        
        <h1
          ref={titleRef}
          className="text-4xl md:text-5xl font-black tracking-tight text-white font-outfit leading-tight"
        >
          Dynamic Kinetic Flow <br />
          <span className="bg-gradient-to-r from-lime-400 via-cyan-400 to-purple-500 bg-clip-text text-transparent">
            Powered by GSAP & CSS
          </span>
        </h1>

        <p ref={subtitleRef} className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
          Hover your mouse around this section! The three dimensional vectors in the background track your cursor with custom easing and decay variables.
        </p>

        {/* Card Grid Staggered Reveal */}
        <div ref={cardGridRef} className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-10">
          {[
            {
              title: "60 FPS Easing",
              desc: "GSAP bypasses react DOM diffs for maximum performance on canvas & SVG rendering.",
              icon: <Zap className="w-5 h-5 text-lime-400" />
            },
            {
              title: "Adaptive Easing",
              desc: "Elastic physics springs and custom bezier interpolation for organic feeling layouts.",
              icon: <Activity className="w-5 h-5 text-cyan-400" />
            },
            {
              title: "Garbage Safe",
              desc: "Clean component lifecycle hooks automatically garbage collect references.",
              icon: <ShieldCheck className="w-5 h-5 text-purple-400" />
            }
          ].map((item, index) => (
            <div
              key={index}
              className="p-5 bg-zinc-900/60 border border-zinc-850 rounded-2xl text-left space-y-3 hover:border-zinc-800 transition-all hover:bg-zinc-900 duration-300 group"
            >
              <div className="w-10 h-10 rounded-xl bg-zinc-950 flex items-center justify-center border border-zinc-800 group-hover:scale-105 transition-transform">
                {item.icon}
              </div>
              <h3 className="font-bold text-white text-sm">{item.title}</h3>
              <p className="text-[11px] text-zinc-500 leading-normal">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
