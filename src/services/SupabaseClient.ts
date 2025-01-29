import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://hcnqmcrsmmjokbpoluko.supabase.co"; // Ganti dengan URL proyek Anda
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhjbnFtY3JzbW1qb2ticG9sdWtvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Mzc0NzkyNDAsImV4cCI6MjA1MzA1NTI0MH0.ZO4giOHctz2XPdWKaSwcbvru2ItVmoc5jjsDP7rxw5M"; // Ganti dengan API key Anda

console.log("Supabase URL:", SUPABASE_URL);
console.log("Supabase Anon Key:", SUPABASE_ANON_KEY);

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
