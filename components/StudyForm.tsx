"use client";

import { useState, useEffect } from "react";
import { 
  Sparkles, 
  Calendar, 
  BookOpen, 
  Clock, 
  Flame, 
  Copy, 
  Check, 
  ArrowRight,
  RefreshCw,
  BookOpenCheck
} from "lucide-react";
import { saveStudyPlan } from "@/lib/supabase";

// Helper to format basic markdown to JSX-friendly HTML
function parseMarkdown(text: string) {
  if (!text) return "";
  
  const lines = text.split("\n");
  let inList = false;
  let inOrderedList = false;
  
  const parsedLines = lines.map((line) => {
    const trimmed = line.trim();
    
    // Headers
    if (trimmed.startsWith("### ")) {
      return `<h3>${trimmed.slice(4)}</h3>`;
    }
    if (trimmed.startsWith("## ")) {
      return `<h2>${trimmed.slice(3)}</h2>`;
    }
    if (trimmed.startsWith("# ")) {
      return `<h1>${trimmed.slice(2)}</h1>`;
    }
    
    // Bold text **bold**
    let formatted = trimmed.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
    
    // Bullet lists
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const item = formatted.slice(2);
      let listPrefix = "";
      if (!inList) {
        inList = true;
        listPrefix = "<ul class='list-disc pl-5 space-y-1 my-2'>";
      }
      return `${listPrefix}<li>${item}</li>`;
    } else if (inList) {
      inList = false;
      return "</ul>" + (trimmed ? `<p>${formatted}</p>` : "");
    }

    // Numbered lists
    const matchNumbered = trimmed.match(/^(\d+)\.\s(.*)/);
    if (matchNumbered) {
      const item = matchNumbered[2];
      let listPrefix = "";
      if (!inOrderedList) {
        inOrderedList = true;
        listPrefix = "<ol class='list-decimal pl-5 space-y-1 my-2'>";
      }
      return `${listPrefix}<li>${item}</li>`;
    } else if (inOrderedList) {
      inOrderedList = false;
      return "</ol>" + (trimmed ? `<p>${formatted}</p>` : "");
    }
    
    if (trimmed === "") {
      return "<br/>";
    }
    
    return `<p>${formatted}</p>`;
  });
  
  let html = parsedLines.join("");
  if (inList) html += "</ul>";
  if (inOrderedList) html += "</ol>";
  
  return html.replace(/(<br\/>)+/g, "<br/>");
}

const LOADING_STEPS = [
  "Formulating personalized study framework...",
  "Analyzing exam target timeline...",
  "Structuring topic distribution & priorities...",
  "Optimizing daily study segments...",
  "Finalizing your smart study roadmap..."
];

export default function StudyForm() {
  const [subject, setSubject] = useState("");
  const [topics, setTopics] = useState("");
  const [examDate, setExamDate] = useState("");
  const [hoursPerDay, setHoursPerDay] = useState(2);
  const [difficultyLevel, setDifficultyLevel] = useState("Balanced");
  
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [generatedPlan, setGeneratedPlan] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  // Cycling loading steps text
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (loading) {
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 3000);
    }
    return () => clearInterval(interval);
  }, [loading]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!subject || !topics || !examDate) {
      alert("Please fill in all core fields.");
      return;
    }

    setLoading(true);
    setLoadingStep(0);
    setGeneratedPlan(null);
    setIsSaved(false);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          subject,
          topics,
          examDate,
          studyHours: hoursPerDay,
          difficulty: difficultyLevel,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "API Error");
      }

      setGeneratedPlan(data.plan);

      // Auto-save generated plan
      try {
        await saveStudyPlan({
          subject,
          topics,
          exam_date: examDate,
          plan: data.plan,
          study_hours_per_day: hoursPerDay,
          difficulty_level: difficultyLevel,
        });
        setIsSaved(true);
      } catch (saveErr) {
        console.error("Auto-save failed:", saveErr);
      }

    } catch (err: any) {
      console.error(err);
      alert(`Error generating plan: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }

  const copyToClipboard = () => {
    if (!generatedPlan) return;
    navigator.clipboard.writeText(generatedPlan);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    setSubject("");
    setTopics("");
    setExamDate("");
    setHoursPerDay(2);
    setDifficultyLevel("Balanced");
    setGeneratedPlan(null);
    setIsSaved(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {!generatedPlan ? (
        <div className="glass rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden">
          {/* Decorative radial gradients inside form */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-secondary/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="mb-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-3">
              <Sparkles className="text-primary h-7 w-7 animate-pulse" />
              Design Your Study Roadmap
            </h2>
            <p className="text-zinc-400 mt-2 text-sm sm:text-base">
              Enter your study targets and let our AI model structure the ideal day-by-day learning path.
            </p>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center space-y-6">
              <div className="relative flex items-center justify-center">
                {/* Custom glowing spinner */}
                <div className="h-16 w-16 rounded-full border-4 border-primary/20 border-t-primary animate-spin"></div>
                <div className="absolute h-10 w-10 rounded-full bg-gradient-to-tr from-primary to-secondary animate-pulse opacity-55"></div>
              </div>
              <div className="text-center">
                <p className="text-white font-semibold text-lg animate-pulse">
                  Crafting Study Schedule...
                </p>
                <p className="text-zinc-400 text-sm mt-1 transition-all duration-500">
                  {LOADING_STEPS[loadingStep]}
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Subject Input */}
                <div className="space-y-2">
                  <label className="text-zinc-300 font-semibold text-sm flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-primary" />
                    Subject Name
                  </label>
                  <input
                    placeholder="e.g. Organic Chemistry, Physics II"
                    className="glass-input p-3.5 rounded-xl w-full text-white placeholder-zinc-500"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    required
                  />
                </div>

                {/* Exam Date Input */}
                <div className="space-y-2">
                  <label className="text-zinc-300 font-semibold text-sm flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-secondary" />
                    Exam Date
                  </label>
                  <input
                    type="date"
                    className="glass-input p-3.5 rounded-xl w-full text-white scheme-dark"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Topics Input */}
              <div className="space-y-2">
                <label className="text-zinc-300 font-semibold text-sm flex items-center gap-2">
                  <BookOpenCheck className="h-4 w-4 text-accent" />
                  Core Topics to Cover
                </label>
                <textarea
                  placeholder="e.g. Alkanes & Alkenes, Stereochemistry, Resonance structures (separate with commas or newlines)"
                  className="glass-input p-4 rounded-xl w-full min-h-[120px] text-white placeholder-zinc-500 resize-none"
                  value={topics}
                  onChange={(e) => setTopics(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Study Hours Selection */}
                <div className="space-y-2">
                  <label className="text-zinc-300 font-semibold text-sm flex items-center gap-2">
                    <Clock className="h-4 w-4 text-primary" />
                    Study Target ({hoursPerDay} {hoursPerDay === 1 ? 'hour' : 'hours'}/day)
                  </label>
                  <div className="flex items-center gap-4">
                    <input
                      type="range"
                      min="1"
                      max="8"
                      className="w-full accent-primary bg-zinc-800 rounded-lg appearance-none h-2 cursor-pointer"
                      value={hoursPerDay}
                      onChange={(e) => setHoursPerDay(Number(e.target.value))}
                    />
                    <span className="text-white font-bold bg-white/5 border border-white/10 px-3 py-1 rounded-lg text-sm min-w-[40px] text-center">
                      {hoursPerDay}h
                    </span>
                  </div>
                </div>

                {/* Study Intensity */}
                <div className="space-y-2">
                  <label className="text-zinc-300 font-semibold text-sm flex items-center gap-2">
                    <Flame className="h-4 w-4 text-accent animate-bounce" />
                    Study Pace / Intensity
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {["Relaxed", "Balanced", "Intense"].map((level) => (
                      <button
                        key={level}
                        type="button"
                        onClick={() => setDifficultyLevel(level)}
                        className={`py-2.5 rounded-xl border text-xs font-semibold tracking-wider transition-all duration-300 uppercase ${
                          difficultyLevel === level
                            ? "bg-gradient-to-r from-primary/20 to-secondary/20 border-primary text-white shadow-lg shadow-primary/10"
                            : "border-white/5 bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="glass-button w-full py-4 rounded-xl flex items-center justify-center gap-2 group hover:scale-[1.01]"
              >
                Generate Smart Study Plan
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1.5 transition-transform" />
              </button>
            </form>
          )}
        </div>
      ) : (
        /* Generated Plan Output Container */
        <div className="glass rounded-3xl p-6 sm:p-10 shadow-2xl space-y-6 animate-fade-in relative">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/20 text-primary border border-primary/20">
                  {difficultyLevel} Pace
                </span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-secondary/20 text-secondary border border-secondary/20">
                  {hoursPerDay} Hours / Day
                </span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">
                Your AI Study Plan: <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">{subject}</span>
              </h2>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Copy Button */}
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold text-zinc-300 hover:text-white transition-all duration-200 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy Plan
                  </>
                )}
              </button>

              {/* Start Over Button */}
              <button
                onClick={handleReset}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold text-zinc-300 hover:text-white transition-all duration-200 cursor-pointer"
              >
                <RefreshCw className="h-4 w-4" />
                Reset
              </button>
            </div>
          </div>

          {/* Database Saving Status Alert */}
          {isSaved && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-4 py-3 rounded-xl flex items-center justify-between text-sm">
              <span className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
                Plan has been automatically synchronized and saved.
              </span>
              <span className="text-xs uppercase font-bold tracking-wider text-emerald-500">Saved</span>
            </div>
          )}

          {/* Generated Plan Render */}
          <div className="prose-plan p-6 bg-black/40 border border-white/5 rounded-2xl overflow-y-auto max-h-[500px]">
            <div dangerouslySetInnerHTML={{ __html: parseMarkdown(generatedPlan) }} />
          </div>
        </div>
      )}
    </div>
  );
}