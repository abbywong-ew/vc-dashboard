import React, { useState, useEffect, useMemo } from 'react'
import { getDashboardData } from './services/dataService'
import {
    TrendingUp,
    ShoppingCart,
    DollarSign,
    BarChart3,
    LayoutDashboard,
    Table as TableIcon,
    RefreshCcw,
    ArrowUpRight,
    ArrowDownRight,
    Filter,
    Calendar,
    X,
    Target,
    Zap,
    Lightbulb,
    AlertTriangle,
    Sparkles,
    Bot,
    BrainCircuit,
    Settings
} from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    BarChart,
    Bar,
    Cell,
    PieChart,
    Pie
} from 'recharts'
import { format, parseISO, startOfDay, endOfDay } from 'date-fns'
import { GoogleGenerativeAI } from "@google/generative-ai"

const KPICard = ({ title, value, icon: Icon, trend, color }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6"
    >
        <div className="flex items-center justify-between mb-4">
            <div className={`p-2 rounded-lg bg-primary-50 text-primary-600`}>
                <Icon size={24} />
            </div>
            {trend !== undefined && (
                <span className={`flex items-center text-xs font-semibold px-2 py-1 rounded-full ${trend > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                    }`}>
                    {trend > 0 ? <ArrowUpRight size={14} className="mr-1" /> : <ArrowDownRight size={14} className="mr-1" />}
                    {Math.abs(trend)}%
                </span>
            )}
        </div>
        <div>
            <h3 className="kpi-title">{title}</h3>
            <p className="kpi-value">{value}</p>
        </div>
    </motion.div>
)

const InsightCard = ({ title, value, label, icon: Icon, colorClass }) => (
    <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white border border-slate-200 p-4 rounded-xl flex items-center gap-4 hover:shadow-md transition-shadow"
    >
        <div className={`p-3 rounded-full ${colorClass}`}>
            <Icon size={20} />
        </div>
        <div>
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest leading-none mb-1">{title}</h4>
            <p className="font-bold text-slate-800 text-sm leading-tight">{value}</p>
            <p className="text-[10px] text-slate-500 font-medium">{label}</p>
        </div>
    </motion.div>
)

const COLORS = ['#0ea5e9', '#0284c7', '#0369a1', '#075985', '#0c4a6e']

export default function App() {
    const [data, setData] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)

    // AI Insights State
    const [aiLoading, setAiLoading] = useState(false)
    const [aiInsights, setAiInsights] = useState(null)
    const [selectedModel, setSelectedModel] = useState("gemini-2.5-flash")

    // Filters State
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        product: 'All Products',
        channel: 'All Channels'
    })

    useEffect(() => {
        const fetchData = async () => {
            try {
                const results = await getDashboardData()

                setData(results)
                setLoading(false)

                if (results && results.length > 0) {
                    const dates = results.map(d => d.date).sort()
                    setFilters(prev => ({
                        ...prev,
                        startDate: dates[0],
                        endDate: dates[dates.length - 1]
                    }))
                }
            } catch (err) {
                setError(err.message)
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    const filterOptions = useMemo(() => {
        return {
            products: ['All Products', ...new Set(data.map(d => d.product).filter(Boolean))],
            channels: ['All Channels', ...new Set(data.map(d => d.channel).filter(Boolean))]
        }
    }, [data])

    const filteredData = useMemo(() => {
        return data.filter(row => {
            const rowDate = parseISO(row.date)
            const matchesDate = (!filters.startDate || rowDate >= startOfDay(parseISO(filters.startDate))) &&
                (!filters.endDate || rowDate <= endOfDay(parseISO(filters.endDate)))
            const matchesProduct = filters.product === 'All Products' || row.product === filters.product
            const matchesChannel = filters.channel === 'All Channels' || row.channel === filters.channel
            return matchesDate && matchesProduct && matchesChannel
        })
    }, [data, filters])

    // Advanced Insights Logic
    const automatedInsights = useMemo(() => {
        if (!filteredData.length) return null

        // Revenue by Product
        const prodRev = filteredData.reduce((acc, row) => {
            acc[row.product] = (acc[row.product] || 0) + row.revenue
            return acc
        }, {})
        const bestProd = Object.entries(prodRev).sort((a, b) => b[1] - a[1])[0]

        // Revenue by Channel
        const chanRev = filteredData.reduce((acc, row) => {
            acc[row.channel] = (acc[row.channel] || 0) + row.revenue
            return acc
        }, {})
        const bestChan = Object.entries(chanRev).sort((a, b) => b[1] - a[1])[0]

        // Best CR Channel
        const chanMetrics = filteredData.reduce((acc, row) => {
            if (!acc[row.channel]) acc[row.channel] = { orders: 0, visitors: 0 }
            acc[row.channel].orders += (row.orders || 0)
            acc[row.channel].visitors += (row.visitors || 0)
            return acc
        }, {})
        const bestCR = Object.entries(chanMetrics)
            .map(([name, m]) => ({ name, cr: m.visitors > 0 ? (m.orders / m.visitors) * 100 : 0 }))
            .sort((a, b) => b.cr - a.cr)[0]

        // Highest Revenue Day
        const dayRev = filteredData.reduce((acc, row) => {
            acc[row.date] = (acc[row.date] || 0) + row.revenue
            return acc
        }, {})
        const bestDay = Object.entries(dayRev).sort((a, b) => b[1] - a[1])[0]

        return {
            bestProduct: bestProd[0],
            productRevenue: bestProd[1],
            bestChannel: bestChan[0],
            channelRevenue: bestChan[1],
            bestCRChannel: bestCR.name,
            crValue: bestCR.cr.toFixed(1) + '%',
            peakDay: format(parseISO(bestDay[0]), 'MMM dd'),
            peakRevenue: bestDay[1]
        }
    }, [filteredData])

    const stats = useMemo(() => {
        const totalRev = filteredData.reduce((s, r) => s + (r.revenue || 0), 0)
        const totalOrd = filteredData.reduce((s, r) => s + (r.orders || 0), 0)
        const totalCost = filteredData.reduce((s, r) => s + (r.cost || 0), 0)
        return {
            revenue: totalRev,
            orders: totalOrd,
            profit: totalRev - totalCost,
            aov: totalOrd > 0 ? totalRev / totalOrd : 0
        }
    }, [filteredData])

    const formatCurrency = (val) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val)
    const formatNumber = (val) => new Intl.NumberFormat('en-US').format(val)

    // AI Insight Generation
    const generateAIInsights = async () => {
        const apiKey = import.meta.env.VITE_GEMINI_API_KEY
        if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
            alert("Missing API Key. Please add VITE_GEMINI_API_KEY to your .env file.")
            return
        }

        setAiLoading(true)
        try {
            const genAI = new GoogleGenerativeAI(apiKey)
            const model = genAI.getGenerativeModel({ model: selectedModel })

            const summary = `
        Executive Sales Summary:
        - Total Revenue: $${stats.revenue}
        - Total Orders: ${stats.orders}
        - Net Profit: $${stats.profit}
        - Best Product: ${automatedInsights?.bestProduct}
        - Best Channel: ${automatedInsights?.bestChannel}
        - Conversion Rate Leader: ${automatedInsights?.bestCRChannel} (${automatedInsights?.crValue})
      `

            const prompt = `Analyze this business data and provide concise insights in JSON format.
      Structure the response as: { "alerts": [], "opportunities": [], "suggestions": [] }
      Keep each item extremely short (one sentence). Focus on patterns and improvements.
      Data: ${summary}`

            const result = await model.generateContent(prompt)
            const text = result.response.text()

            // Attempt to parse JSON from response
            const jsonStr = text.match(/\{[\s\S]*\}/)?.[0] || text
            setAiInsights(JSON.parse(jsonStr))
        } catch (err) {
            console.error(err)
            alert("Failed to generate AI insights. Check console for details.")
        } finally {
            setAiLoading(false)
        }
    }

    if (loading) return null

    return (
        <div className="min-h-screen bg-slate-50 p-4 lg:p-10 font-sans">
            <header className="mb-8 flex flex-col xl:flex-row xl:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
                        <div className="p-2 bg-primary-600 rounded-lg text-white shadow-lg shadow-primary-200">
                            <Sparkles size={28} />
                        </div>
                        InsightHub <span className="text-primary-600 font-medium">Pro</span>
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">Data-driven intelligence for growth teams</p>
                </div>

                {/* Filter Bar */}
                <div className="bg-white border border-slate-200 p-2 rounded-2xl shadow-sm flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2 px-3 py-2 bg-slate-50 rounded-xl">
                        <Calendar size={14} className="text-primary-500" />
                        <input type="date" className="text-xs bg-transparent border-none focus:ring-0" value={filters.startDate} onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))} />
                        <span className="text-slate-300">-</span>
                        <input type="date" className="text-xs bg-transparent border-none focus:ring-0" value={filters.endDate} onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))} />
                    </div>
                    <select className="text-xs font-bold bg-white border border-slate-100 rounded-xl px-4 py-2" value={filters.product} onChange={e => setFilters(f => ({ ...f, product: e.target.value }))}>
                        {filterOptions.products.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                    <select className="text-xs font-bold bg-white border border-slate-100 rounded-xl px-4 py-2" value={filters.channel} onChange={e => setFilters(f => ({ ...f, channel: e.target.value }))}>
                        {filterOptions.channels.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
            </header>

            {/* Logic Insights Panel */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <InsightCard title="Star Performer" value={automatedInsights?.bestProduct} label={`${formatCurrency(automatedInsights?.productRevenue)} Revenue`} icon={Target} colorClass="bg-amber-50 text-amber-600" />
                <InsightCard title="Engine of Growth" value={automatedInsights?.bestChannel} label="Top Revenue Channel" icon={Zap} colorClass="bg-indigo-50 text-indigo-600" />
                <InsightCard title="Peak Momentum" value={automatedInsights?.peakDay} label={`${formatCurrency(automatedInsights?.peakRevenue)} in 24h`} icon={TrendingUp} colorClass="bg-emerald-50 text-emerald-600" />
                <InsightCard title="Highest Efficiency" value={automatedInsights?.bestCRChannel} label={`${automatedInsights?.crValue} Conv. Rate`} icon={BrainCircuit} colorClass="bg-rose-50 text-rose-600" />
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-4 gap-8 mb-8">
                <div className="xl:col-span-3 space-y-8">
                    {/* KPIs */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        <KPICard title="Period Revenue" value={formatCurrency(stats.revenue)} icon={DollarSign} trend={12} />
                        <KPICard title="Total Orders" value={formatNumber(stats.orders)} icon={ShoppingCart} trend={8} />
                    </div>

                    {/* Charts Grid */}
                    <div className="card p-6">
                        <div className="h-[300px]">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={filteredData.slice(-14)}>
                                    <defs>
                                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1} /><stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} /></linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                    <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={v => format(parseISO(v), 'MM/dd')} />
                                    <Tooltip />
                                    <Area type="monotone" dataKey="revenue" stroke="#0ea5e9" strokeWidth={3} fill="url(#colorRev)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                </div>

                {/* AI INSIGHTS PANEL */}
                <div className="xl:col-span-1">
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-slate-900 text-white rounded-3xl p-6 shadow-2xl h-full flex flex-col"
                    >
                        <div className="flex items-center justify-between mb-8">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/10 rounded-xl">
                                    <Bot size={24} className="text-primary-400" />
                                </div>
                                <h3 className="font-bold text-lg">AI Advisory</h3>
                            </div>
                            <button
                                onClick={generateAIInsights}
                                disabled={aiLoading}
                                className="p-2 bg-primary-600 hover:bg-primary-500 rounded-xl transition-colors disabled:opacity-50"
                            >
                                {aiLoading ? <RefreshCcw size={18} className="animate-spin" /> : <Sparkles size={18} />}
                            </button>
                        </div>

                        <div className="bg-white/5 p-4 rounded-2xl mb-8 space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs text-slate-400 font-medium flex items-center gap-2">
                                    <Settings size={12} /> Model Selection
                                </span>
                                <select
                                    className="bg-transparent text-[10px] font-bold border-none focus:ring-0 text-primary-400 p-0 cursor-pointer"
                                    value={selectedModel}
                                    onChange={e => setSelectedModel(e.target.value)}
                                >
                                    <option value="gemini-2.5-flash">Gemini 2.5 Flash (Free Tier)</option>
                                    <option value="gemini-2.5-pro">Gemini 2.5 Pro (Restricted)</option>
                                    <option value="gemini-2.0-flash-lite">Gemini 2.0 Flash-Lite (Fastest)</option>
                                    <option value="gemini-3.1-pro-preview">Gemini 3.1 Pro (Preview)</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex-1 space-y-6 overflow-y-auto pr-2 custom-scrollbar">
                            {!aiInsights && !aiLoading && (
                                <div className="h-full flex flex-col items-center justify-center text-center px-4">
                                    <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mb-4">
                                        <BrainCircuit size={24} className="text-slate-500" />
                                    </div>
                                    <p className="text-sm text-slate-400">Tap the spark to generate intelligent business insights.</p>
                                </div>
                            )}

                            {aiLoading && (
                                <div className="space-y-4">
                                    {[1, 2, 3].map(i => (
                                        <div key={i} className="animate-pulse flex gap-3">
                                            <div className="w-2 h-2 rounded-full bg-white/10 mt-1.5 shrink-0" />
                                            <div className="space-y-2 flex-1">
                                                <div className="h-2 bg-white/10 rounded w-1/4" />
                                                <div className="h-2 bg-white/10 rounded w-full" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {aiInsights && (
                                <>
                                    {/* Alerts */}
                                    {aiInsights.alerts?.length > 0 && (
                                        <div>
                                            <h4 className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-widest mb-3">
                                                <AlertTriangle size={14} /> Critical Alerts
                                            </h4>
                                            <div className="space-y-3">
                                                {aiInsights.alerts.map((a, i) => (
                                                    <div key={i} className="text-sm text-slate-300 pl-4 border-l border-rose-900/50 py-1">{a}</div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Opportunities */}
                                    {aiInsights.opportunities?.length > 0 && (
                                        <div>
                                            <h4 className="flex items-center gap-2 text-primary-400 text-xs font-bold uppercase tracking-widest mb-3">
                                                <Zap size={14} /> Opportunities
                                            </h4>
                                            <div className="space-y-3">
                                                {aiInsights.opportunities.map((o, i) => (
                                                    <div key={i} className="text-sm text-slate-300 pl-4 border-l border-primary-900/50 py-1">{o}</div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Suggestions */}
                                    {aiInsights.suggestions?.length > 0 && (
                                        <div>
                                            <h4 className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-3">
                                                <Lightbulb size={14} /> Strategic Moves
                                            </h4>
                                            <div className="space-y-3">
                                                {aiInsights.suggestions.map((s, i) => (
                                                    <div key={i} className="text-sm text-slate-300 pl-4 border-l border-emerald-900/50 py-1">{s}</div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        <div className="mt-8 pt-6 border-t border-white/5 text-[10px] text-slate-500 font-medium">
                            Powered by Google Gemini | v1.2 Intelligence
                        </div>
                    </motion.div>
                </div>
            </div>
            {/* DATA SOURCE INDICATOR & TABLE */}
            <div className="mt-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-600">
                            <TableIcon size={20} />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-800">Raw Data Inventory</h2>
                            <p className="text-xs text-slate-500 font-medium">Detailed log of all transactions from the active source</p>
                        </div>
                    </div>

                    {/* Source Badge */}
                    <div className={`px-4 py-2 rounded-xl border flex items-center gap-2 text-xs font-bold transition-all ${import.meta.env.VITE_DATA_SOURCE === 'supabase'
                            ? 'bg-emerald-50 border-emerald-100 text-emerald-600 shadow-sm shadow-emerald-100'
                            : 'bg-amber-50 border-amber-100 text-amber-600 shadow-sm shadow-amber-100'
                        }`}>
                        <div className={`w-2 h-2 rounded-full animate-pulse ${import.meta.env.VITE_DATA_SOURCE === 'supabase' ? 'bg-emerald-500' : 'bg-amber-500'
                            }`} />
                        {import.meta.env.VITE_DATA_SOURCE === 'supabase' ? 'LIVE SUPABASE DATABASE' : 'LOCAL CSV SOURCE'}
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto overflow-y-auto max-h-[400px] custom-scrollbar">
                        <table className="w-full text-left border-collapse">
                            <thead className="sticky top-0 bg-white/80 backdrop-blur-md z-10">
                                <tr>
                                    {['Date', 'Product', 'Channel', 'Orders', 'Revenue', 'Cost', 'Visitors'].map((header) => (
                                        <th key={header} className="px-6 py-4 text-[10px] font-bold text-slate-400 uppercase tracking-widest border-b border-slate-50">
                                            {header}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filteredData.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4 text-xs font-medium text-slate-600 border-b border-slate-50">
                                            {format(parseISO(row.date), 'MMM dd, yyyy')}
                                        </td>
                                        <td className="px-6 py-4 border-b border-slate-50">
                                            <span className="px-2 py-1 bg-primary-50 text-primary-600 rounded text-[10px] font-bold">
                                                {row.product}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-xs font-medium text-slate-500 border-b border-slate-50">
                                            {row.channel}
                                        </td>
                                        <td className="px-6 py-4 text-xs font-bold text-slate-700 border-b border-slate-50">
                                            {row.orders}
                                        </td>
                                        <td className="px-6 py-4 text-xs font-bold text-emerald-600 border-b border-slate-50">
                                            {formatCurrency(row.revenue)}
                                        </td>
                                        <td className="px-6 py-4 text-xs font-medium text-slate-400 border-b border-slate-50">
                                            {formatCurrency(row.cost)}
                                        </td>
                                        <td className="px-6 py-4 text-xs font-medium text-slate-400 border-b border-slate-50">
                                            {formatNumber(row.visitors)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {!filteredData.length && (
                        <div className="p-20 text-center flex flex-col items-center gap-4">
                            <div className="p-4 bg-slate-50 rounded-full text-slate-300">
                                <Filter size={32} />
                            </div>
                            <p className="text-slate-400 font-medium">No results found for current filters</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
