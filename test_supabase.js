const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

async function testSupabase() {
    if (!supabaseUrl || !supabaseAnonKey) {
        console.error("❌ Missing Supabase credentials in .env");
        return;
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    try {
        const { data, error } = await supabase
            .from('sales_data')
            .select('count', { count: 'exact', head: true });

        if (error) {
            console.error("❌ Supabase connection error:", error.message);
            if (error.message.includes("does not exist")) {
                console.log("💡 Tip: Ensure you ran the SQL snippet to create the 'sales_data' table.");
            }
        } else {
            console.log("✅ Supabase connection successful!");
            console.log(`📊 Current row count in 'sales_data': ${data || 0}`);
        }
    } catch (err) {
        console.error("❌ Unexpected error:", err);
    }
}

testSupabase();
