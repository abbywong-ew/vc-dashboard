import Papa from 'papaparse'
import { supabase } from '../lib/supabase'

// Fetch data from local CSV (Fallback / Offline support)
async function fetchFromCSV() {
    const response = await fetch('/data/sales_data.csv')
    if (!response.ok) throw new Error('Failed to fetch CSV data')
    const text = await response.text()

    return new Promise((resolve, reject) => {
        Papa.parse(text, {
            header: true,
            dynamicTyping: true,
            skipEmptyLines: true,
            complete: (results) => resolve(results.data),
            error: (err) => reject(new Error(err.message)),
        })
    })
}

// Fetch data from Supabase
async function fetchFromSupabase() {
    const { data, error } = await supabase
        .from('sales_data')
        .select('*')
        .order('date', { ascending: true })

    if (error) {
        console.error("Supabase Error:", error.message)
        throw new Error('Supabase query failed')
    }

    return data
}

/**
 * Main API function to fetch dashboard data.
 * It elegantly falls back to the CSV if Supabase is not configured yet
 * or if there are connection issues.
 */
export async function getDashboardData() {
    const dataSource = import.meta.env.VITE_DATA_SOURCE || 'csv'

    if (dataSource === 'supabase' && supabase) {
        try {
            console.log('🔗 Fetching data from Supabase Database (VITE_DATA_SOURCE=supabase)...')
            const data = await fetchFromSupabase()

            if (data && data.length > 0) {
                return data
            }

            console.warn('⚠️ Supabase table `sales_data` is empty. Falling back to local CSV data.')
        } catch (err) {
            console.warn('⚠️ Supabase connection failed. Falling back to local CSV data.')
        }
    } else {
        console.log(`📄 Using ${dataSource === 'csv' ? 'local CSV' : 'automatic fallback'}. Fetching sales_data.csv...`)
    }

    return await fetchFromCSV()
}
