"use client";

import StudyForm from "@/components/StudyForm";
import { Sparkles, Calendar, Zap, ShieldCheck } from "lucide-react";

export default function Home() {
  return (
    <div className="flex-1 flex flex-col items-center px-4 sm:px-6 lg:px-8 py-12 relative">
      
      {/* Hero Header Area */}
      <div className="text-center max-w-2xl mx-auto mb-12 space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-semibold text-primary tracking-wide uppercase">
          <Sparkles className="h-3 w-3 animate-pulse" />
          Next-Gen Academic Assistant
        </div>
        
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-white leading-tight">
          Master Your Exams with{" "}
          <span className="bg-gradient-to-r from-primary via-purple-400 to-secondary bg-clip-text text-transparent drop-shadow-sm">
            PrepWise AI
          </span>
        </h1>
        
        <p className="text-zinc-400 text-base sm:text-lg max-w-xl mx-auto">
          No more cramming or chaos. Input your subject parameters and immediately receive a tailored learning roadmap.
        </p>
      </div>

      {/* Main Form Component Wrapper */}
      <div className="w-full max-w-4xl mx-auto z-10">
        <StudyForm />
      </div>

      {/* Feature Grid Below */}
      <div className="max-w-4xl mx-auto mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6 w-full">
        {/* Feature 1 */}
        <div className="glass p-5 rounded-2xl border border-white/5 space-y-3 hover:border-white/10 transition-colors duration-200">
          <div className="h-10 w-10 rounded-xl bg-primary/15 border border-primary/20 flex items-center justify-center">
            <Zap className="h-5 w-5 text-primary" />
          </div>
          <h3 className="font-bold text-white text-base">Adaptive AI Scheduling</h3>
          <p className="text-zinc-400 text-xs leading-relaxed">
            Adapts study depth and day distributions to match your selected difficulty intensity and daily hours.
          </p>
        </div>

        {/* Feature 2 */}
        <div className="glass p-5 rounded-2xl border border-white/5 space-y-3 hover:border-white/10 transition-colors duration-200">
          <div className="h-10 w-10 rounded-xl bg-secondary/15 border border-secondary/20 flex items-center justify-center">
            <Calendar className="h-5 w-5 text-secondary" />
          </div>
          <h3 className="font-bold text-white text-base">Smart Milestones</h3>
          <p className="text-zinc-400 text-xs leading-relaxed">
            Segments learning material into acquisition, active recall, and consolidation stages for peak memory retention.
          </p>
        </div>

        {/* Feature 3 */}
        <div className="glass p-5 rounded-2xl border border-white/5 space-y-3 hover:border-white/10 transition-colors duration-200">
          <div className="h-10 w-10 rounded-xl bg-accent/15 border border-accent/20 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-accent" />
          </div>
          <h3 className="font-bold text-white text-base">Local & Cloud Resilience</h3>
          <p className="text-zinc-400 text-xs leading-relaxed">
            Seamlessly synchronizes to Supabase cloud while maintaining a localized fallback sandbox if offline.
          </p>
        </div>
      </div>

    </div>
  );
}