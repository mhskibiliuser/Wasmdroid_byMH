import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'DroidCloud is not connected to its database. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY and reload.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
