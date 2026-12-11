import { createClient } from '@supabase/supabase-js'
import { supabaseKey, supabaseUrl } from './config'
import type { Database } from './database.types'

export const browser = supabaseUrl && supabaseKey ? createClient<Database>(supabaseUrl, supabaseKey) : null
