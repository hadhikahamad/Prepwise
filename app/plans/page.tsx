"use client";

import { useState, useEffect } from "react";
import { getStudyPlans, deleteStudyPlan, StudyPlan } from "@/lib/supabase";
import PlanCard from "@/components/PlanCard";
import { Search, Sparkles, RefreshCw, BookOpen } from "lucide-react";
import Link from "next/link";

export default function PlansPage() {
  const [plans, setPlans] = useState<StudyPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"created" | "exam">("created");

  const loadPlans = async () => {
    setLoading(true);
    try {
      const data = await getStudyPlans();
      setPlans(data);
    } catch (err) {
      console.error("Error loading plans:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleDelete = async (id: string) => {
    try {
      const success = await deleteStudyPlan(id);
      if (success) {
        setPlans((prev) => prev.filter((p) => p.id !== id));
      } else {
        alert("Failed to delete plan.");
      }
    } catch (err) {
      console.error(err);
      alert("Error occurred deleting plan.");
    }
  };

  // Filter & Sort
  const filteredPlans = plans
    .filter((plan) => 
      plan.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      plan.topics.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "created") {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      } else {
        return new Date(a.exam_date).getTime() - new Date(b.exam_date).getTime();
      }
    });

  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-black text-white flex items-center gap-2">
            <BookOpen className="text-primary h-8 w-8" />
            Your Saved Study Schedules
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Access and manage all your generated study roadmaps and track exam counts.
          </p>
        </div>

        <button
          onClick={loadPlans}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-semibold text-zinc-300 hover:text-white transition-all cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Filters Toolbar */}
      {plans.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center gap-4 bg-white/5 border border-white/5 p-4 rounded-2xl">
          {/* Search bar */}
          <div className="relative w-full sm:flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-zinc-500" />
            <input
              type="text"
              placeholder="Search by subject or topics..."
              className="glass-input pl-10 pr-4 py-2.5 rounded-xl w-full text-sm text-white placeholder-zinc-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Sort dropdown */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end shrink-0">
            <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">
              Sort By:
            </span>
            <select
              className="glass-input px-3 py-2 rounded-xl text-sm text-zinc-300 cursor-pointer"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as "created" | "exam")}
            >
              <option value="created">Date Saved</option>
              <option value="exam">Exam Date</option>
            </select>
          </div>
        </div>
      )}

      {/* Grid List */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center space-y-4">
          <div className="h-10 w-10 rounded-full border-2 border-primary/20 border-t-primary animate-spin"></div>
          <p className="text-zinc-400 text-sm">Retrieving your schedules...</p>
        </div>
      ) : filteredPlans.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPlans.map((plan) => (
            <PlanCard 
              key={plan.id} 
              plan={plan} 
              onDelete={handleDelete} 
            />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="glass rounded-3xl p-10 text-center max-w-xl mx-auto py-16 space-y-6">
          <div className="h-16 w-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto border border-primary/20">
            <Sparkles className="h-8 w-8 text-primary animate-pulse" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-white">No schedules found</h3>
            <p className="text-zinc-400 text-sm max-w-md mx-auto">
              {searchQuery 
                ? "No saved plans match your search query. Try adjusting filters."
                : "You haven't generated any study schedules yet. Let's create your first one!"}
            </p>
          </div>

          {!searchQuery && (
            <Link
              href="/"
              className="glass-button inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold hover:scale-[1.02] transition-transform"
            >
              Create Study Plan
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
