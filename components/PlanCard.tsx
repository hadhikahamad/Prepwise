"use client";

import { useState } from "react";
import { 
  Calendar, 
  BookOpen, 
  Clock, 
  Flame, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  Copy, 
  Check
} from "lucide-react";
import { StudyPlan } from "@/lib/supabase";

interface PlanCardProps {
  plan: StudyPlan;
  onDelete: (id: string) => void;
}

// Markdown formatter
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

export default function PlanCard({ plan, onDelete }: PlanCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const daysRemaining = () => {
    const exam = new Date(plan.exam_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const diffTime = exam.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const remaining = daysRemaining();

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(plan.plan);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Are you sure you want to delete the study plan for ${plan.subject}?`)) {
      setIsDeleting(true);
      onDelete(plan.id);
    }
  };

  // Get letter color for subject avatar
  const getAvatarStyle = () => {
    const char = plan.subject.charAt(0).toUpperCase();
    const colors: Record<string, string> = {
      A: "from-red-500 to-rose-600",
      B: "from-orange-500 to-amber-600",
      C: "from-yellow-500 to-amber-600",
      D: "from-green-500 to-emerald-600",
      E: "from-teal-500 to-cyan-600",
      F: "from-blue-500 to-indigo-600",
      G: "from-purple-500 to-violet-600",
      H: "from-pink-500 to-rose-600",
    };
    const key = Object.keys(colors).includes(char) ? char : "A";
    return colors[key] || "from-primary to-secondary";
  };

  return (
    <div className={`glass rounded-2xl transition-all duration-300 overflow-hidden glow-card border border-white/5 ${
      isExpanded ? "col-span-full shadow-2xl ring-1 ring-primary/20" : "hover:-translate-y-1 shadow-md hover:shadow-xl hover:border-white/10"
    } ${isDeleting ? "opacity-40 pointer-events-none scale-95" : ""}`}>
      
      {/* Plan Card Header */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-5 sm:p-6 flex items-start gap-4 cursor-pointer select-none"
      >
        {/* Avatar badge */}
        <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${getAvatarStyle()} flex items-center justify-center font-bold text-lg text-white shadow-md shadow-black/20 shrink-0`}>
          {plan.subject.charAt(0).toUpperCase()}
        </div>

        {/* Content summary */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="font-bold text-white text-base sm:text-lg truncate block max-w-[200px] sm:max-w-xs">
              {plan.subject}
            </span>
            <span className="text-zinc-500 text-xs">•</span>
            {remaining > 0 ? (
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                remaining <= 3 
                  ? "bg-rose-500/20 text-rose-400 border border-rose-500/20 animate-pulse" 
                  : remaining <= 7 
                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/20" 
                    : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/20"
              }`}>
                {remaining} {remaining === 1 ? 'day' : 'days'} left
              </span>
            ) : remaining === 0 ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent/20 text-accent border border-accent/20">
                Exam Today
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-500 border border-white/5">
                Completed
              </span>
            )}
          </div>

          <p className="text-zinc-400 text-xs sm:text-sm line-clamp-1 mb-3">
            {plan.topics}
          </p>

          {/* Details Row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-zinc-600" />
              {new Date(plan.exam_date).toLocaleDateString(undefined, { 
                month: "short", 
                day: "numeric", 
                year: "numeric" 
              })}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-zinc-600" />
              {plan.study_hours_per_day}h/day
            </span>
            <span className="flex items-center gap-1">
              <Flame className="h-3.5 w-3.5 text-zinc-600" />
              {plan.difficulty_level || "Balanced"}
            </span>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-2 self-center sm:self-start">
          <button
            onClick={handleCopy}
            title="Copy Schedule"
            className="p-2 rounded-lg bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/10 text-zinc-400 hover:text-white transition-all cursor-pointer"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
          </button>
          
          <button
            onClick={handleDelete}
            title="Delete Plan"
            className="p-2 rounded-lg bg-white/5 border border-white/5 hover:bg-red-500/10 hover:border-red-500/20 text-zinc-400 hover:text-rose-400 transition-all cursor-pointer"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <div className="p-1 text-zinc-500">
            {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
        </div>
      </div>

      {/* Expanded details containing the generated study plan */}
      {isExpanded && (
        <div className="border-t border-white/5 bg-black/30 p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Study Schedule Details
            </span>
            <span className="text-xs text-zinc-400">
              Created {new Date(plan.created_at).toLocaleDateString()}
            </span>
          </div>

          <div className="prose-plan p-5 bg-black/40 border border-white/5 rounded-xl overflow-y-auto max-h-[400px]">
            <div dangerouslySetInnerHTML={{ __html: parseMarkdown(plan.plan) }} />
          </div>
        </div>
      )}
    </div>
  );
}
