import { createClient } from '@supabase/supabase-js'
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js'

// A anon key é pública por design — a segurança vem do RLS no Supabase
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
