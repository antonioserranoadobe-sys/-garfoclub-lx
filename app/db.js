import { createClient } from '@supabase/supabase-js';

const url = 'https://supabase.co'.trim();
const key = 'sb_publishable_ZRy8rpk7h8paIfr6EKnVaw_UqsWIBPN'.trim();

export const supabase = createClient(url, key);
