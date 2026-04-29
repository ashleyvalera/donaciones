
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://hiaheuyhqajfbmnkujax.supabase.co'
const supabaseKey = 'sb_publishable_anAvU6EWPJif7mGN-qq5Sg_A0SOoxki'

export const supabase = createClient(supabaseUrl, supabaseKey)