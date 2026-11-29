import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type HeadacheLog = {
  id: string;
  user_id: string;
  occurred_at: string;
  headache_level: number;
  sleep_hours: number | null;
  meal_content: string | null;
  stress_level: number;
  medication_taken: boolean;
  time_of_day: string | null;
  memo: string | null;
  pressure: number | null;
  weather: string | null;
  temperature: number | null;
  created_at: string;
};

export type HeadacheLogInput = {
  occurred_at: string;
  headache_level: number;
  sleep_hours: number | null;
  meal_content: string | null;
  stress_level: number;
  medication_taken: boolean;
  time_of_day: string | null;
  memo: string | null;
  pressure: number | null;
  weather: string | null;
  temperature: number | null;
};

export type Profile = {
  id: string;
  display_name: string;
  created_at: string;
  weather_city: string | null;
  weather_lat: number | null;
  weather_lon: number | null;
};
