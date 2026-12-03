import { createClient } from '@supabase/supabase-js';

const url = 'https://supabase.co';
const key = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJiZXJocGN3cW1hdXJpZmVic3dlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyNTA2NzUsImV4cCI6MjExMTgyNjY3NX0.8_RuHPphJRDSVDbf5gIFYEYqDG7VKO0XIQhWWWQVKkU';

export const supabase = createClient(url, key);
