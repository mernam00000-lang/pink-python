import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// null until the keys are added, so the site still loads without them
export const supabase = url && key ? createClient(url, key) : null;
