import { createClient } from "@supabase/supabase-js";

// These will be replaced with actual values after Supabase connection
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://placeholder.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || "placeholder";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type ResultData = {
  id: string;
  user_id: string;
  institute: string;
  degree: string;
  semester: number;
  exam: string;
  student_id_start: string;
  student_id_end: string;
  include_diploma: boolean;
  diploma_id_start?: string;
  diploma_id_end?: string;
  results_count: number;
  results_data: unknown;
  created_at: string;
  updated_at: string;
};
