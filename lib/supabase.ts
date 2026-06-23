import { createClient } from "@supabase/supabase-js";



const supabaseUrl = "https://htlwtclamrxjvjgacsca.supabase.co";

const supabaseAnonKey = "sb_publishable_aWKz4iTiOIroDAA6FaHrjQ_O3Hf2zkK";



export const supabase = createClient(supabaseUrl, supabaseAnonKey);