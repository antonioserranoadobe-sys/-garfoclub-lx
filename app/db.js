import { createClient } from '@supabase/supabase-js';

const url = 'https://supabase.co';
const key = 'sb_publishable_ZRy8rpk7h8paIfr6EKnVaw_UqsWIBPN';

export const supabase = createClient(url, key);
