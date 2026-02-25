import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabase = createClient(
    process.env.VITE_SUPABASE_URL || '',
    process.env.VITE_SUPABASE_ANON_KEY || ''
);

async function checkTables() {
    const { data, error } = await supabase
        .from('available_tours')
        .select('*');

    if (error) {
        console.log('Error fetching available_tours:', error.message);
    } else {
        console.log('available_tours count:', data?.length);
        console.log('Sample row:', data?.[0]);
    }

    const { data: bookings, error: bError } = await supabase
        .from('bookings')
        .select('count');
    console.log('Bookings status:', bError ? bError.message : 'OK');
}

checkTables();
