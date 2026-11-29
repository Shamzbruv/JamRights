import { createClient } from '@supabase/supabase-js';
import { productionSupabase } from './productionSupabase';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
const deployed = import.meta.env.PROD && window.location.hostname === productionSupabase.hostname;
const settings = url && key ? { url, key } : deployed ? productionSupabase : null;

function createBrowserClient(config) {
  if (!config) return null;

  try {
    return createClient(config.url, config.key);
  } catch {
    return null;
  }
}

export const supabase = createBrowserClient(settings);
