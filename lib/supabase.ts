import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export interface StudyPlan {
  id: string;
  created_at: string;
  subject: string;
  topics: string;
  exam_date: string;
  plan: string;
  study_hours_per_day: number;
  difficulty_level: string;
}

// LocalStorage helpers as fallback
const LOCAL_STORAGE_KEY = "prepwise_study_plans";

function getLocalPlans(): StudyPlan[] {
  if (typeof window === "undefined") return [];
  const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function saveLocalPlan(plan: Omit<StudyPlan, "id" | "created_at">): StudyPlan {
  const newPlan: StudyPlan = {
    ...plan,
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
    created_at: new Date().toISOString(),
  };
  const plans = getLocalPlans();
  plans.unshift(newPlan);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(plans));
  return newPlan;
}

function deleteLocalPlan(id: string): void {
  const plans = getLocalPlans();
  const filtered = plans.filter((p) => p.id !== id);
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
}

// Unified API helpers
export async function getStudyPlans(): Promise<StudyPlan[]> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("study_plans")
        .select("*")
        .order("created_at", { ascending: false });
      
      if (error) {
        console.error("Supabase fetch error, falling back to localStorage:", error);
        return getLocalPlans();
      }
      return data || [];
    } catch (err) {
      console.error("Supabase exceptions, falling back to localStorage:", err);
      return getLocalPlans();
    }
  }
  return getLocalPlans();
}

export async function saveStudyPlan(
  plan: Omit<StudyPlan, "id" | "created_at">
): Promise<StudyPlan> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("study_plans")
        .insert([plan])
        .select()
        .single();
      
      if (error) {
        console.error("Supabase insert error, saving to localStorage:", error);
        return saveLocalPlan(plan);
      }
      return data;
    } catch (err) {
      console.error("Supabase exception during insert, saving to localStorage:", err);
      return saveLocalPlan(plan);
    }
  }
  return saveLocalPlan(plan);
}

export async function deleteStudyPlan(id: string): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from("study_plans").delete().eq("id", id);
      if (error) {
        console.error("Supabase delete error, attempting local delete:", error);
        deleteLocalPlan(id);
        return true;
      }
      return true;
    } catch (err) {
      console.error("Supabase exception during delete, attempting local delete:", err);
      deleteLocalPlan(id);
      return true;
    }
  }
  deleteLocalPlan(id);
  return true;
}
