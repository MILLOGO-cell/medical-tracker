import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://aiyimbbruglqnnemvlxq.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_YbRl0AZfJ7HDgR6KUgljXg_9aQZFUV-';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);