import React, { useState, useEffect } from "react";
import { 
  ShieldAlert, 
  TrendingDown, 
  FileText, 
  Mail, 
  History, 
  Database, 
  Send, 
  Loader2, 
  CheckCircle2,
  AlertTriangle,
  LayoutDashboard,
  Settings,
  UploadCloud,
  User,
  Bell,
  Search,
  ChevronRight,
  Plus,
  Trash2,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  ArrowUp,
  Moon,
  Sun,
  LogOut
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from "recharts";
import { analyzeQuote } from "./services/geminiService";
import { AnalysisResult, Benchmark, NegotiationHistory } from "./types";

export default function App() {
  const [quoteText, setQuoteText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [benchmarks, setBenchmarks] = useState<Benchmark[]>([]);
  const [history, setHistory] = useState<NegotiationHistory[]>([]);
  const [activeTab, setActiveTab] = useState<"dashboard" | "upload" | "history" | "benchmarks" | "logs" | "settings">("dashboard");
  const [isAutonomous, setIsAutonomous] = useState(true);
  const [executionStatus, setExecutionStatus] = useState<string | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Fetch data on mount
  useEffect(() => {
    fetchBenchmarks();
    fetchHistory();
  }, []);

  // Dark Mode toggle
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const fetchBenchmarks = async () => {
    const res = await fetch("/api/benchmarks");
    const data = await res.json();
    setBenchmarks(data);
  };

  const fetchHistory = async () => {
    const res = await fetch("/api/history");
    const data = await res.json();
    setHistory(data);
  };

  const handleAnalyze = async () => {
    if (!quoteText.trim()) return;
    setIsAnalyzing(true);
    setExecutionStatus(null);
    setResult(null);
    try {
      const analysis = await analyzeQuote(quoteText, benchmarks);
      setResult(analysis);
      
      // Automatically add items to benchmarks
      const vendorName = analysis.summary.split(" ")[0] || "Unknown Vendor";
      for (const item of analysis.line_items) {
        await fetch("/api/benchmarks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            item_name: item.name,
            unit_price: item.unitPrice,
            vendor_name: vendorName
          })
        });
      }
      fetchBenchmarks();
      
      if (isAutonomous) {
        setExecutionStatus("Executing autonomous decision...");
        const status = analysis.decision === "ACCEPT" ? "Accepted" : "Negotiating";
        const finalPrice = analysis.decision === "ACCEPT" ? analysis.total_quote_value : analysis.recommended_counter_offer;
        
        setTimeout(async () => {
          await saveToHistory(status, finalPrice, analysis);
          setExecutionStatus(`Action Executed: ${status} at $${finalPrice.toLocaleString()}`);
        }, 1500);
      }
    } catch (error) {
      console.error("Analysis failed:", error);
      alert("Failed to analyze quote. Please check your API key and input.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const saveToHistory = async (status: string, finalPrice: number, currentResult?: AnalysisResult) => {
    const resToUse = currentResult || result;
    if (!resToUse) return;
    const vendorName = resToUse.summary.split(" ")[0] || "Unknown Vendor";
    await fetch("/api/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vendor_name: vendorName,
        original_quote: resToUse.total_quote_value,
        counter_offer: resToUse.recommended_counter_offer,
        final_price: finalPrice,
        status
      })
    });
    fetchHistory();
  };

  const chartData = result?.line_items.map(item => ({
    name: item.name.length > 15 ? item.name.substring(0, 12) + "..." : item.name,
    current: item.unitPrice,
    benchmark: item.benchmarkPrice || item.unitPrice * 0.9,
  })) || [];

  return (
    <div className="flex min-h-screen bg-[var(--bg-main)] transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-72 bg-navy-900 flex flex-col sticky top-0 h-screen z-40">
        <div className="p-8 flex items-center gap-3">
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center border border-white/10">
            <ShieldAlert className="text-white w-6 h-6" />
          </div>
          <span className="font-extrabold tracking-tight text-2xl text-white">ProcureAI</span>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {[
            { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
            { id: "upload", label: "Upload Quote", icon: UploadCloud },
            { id: "history", label: "Vendor History", icon: History },
            { id: "benchmarks", label: "Benchmarks", icon: Database },
            { id: "logs", label: "Negotiation Logs", icon: FileText },
            { id: "settings", label: "Settings", icon: Settings },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`sidebar-item w-full ${
                activeTab === item.id 
                  ? "sidebar-item-active" 
                  : ""
              }`}
            >
              <item.icon size={20} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/5">
          <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center">
                <ShieldAlert className="text-white w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-white uppercase tracking-wider">Autonomous Mode</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-white/60 font-medium">Active Protection</span>
              <button 
                onClick={() => setIsAutonomous(!isAutonomous)}
                className={`w-10 h-5 rounded-full transition-colors relative ${isAutonomous ? "bg-emerald-600" : "bg-white/20"}`}
              >
                <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isAutonomous ? "left-6" : "left-1"}`} />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-20 bg-[var(--bg-card)] border-b border-[var(--border-color)] flex items-center justify-between px-10 sticky top-0 z-30 transition-colors duration-300">
          <div className="flex items-center gap-4 bg-[var(--bg-main)] px-4 py-2 rounded-xl border border-[var(--border-color)] w-96 transition-colors duration-300">
            <Search size={18} className="text-slate-400" />
            <input 
              type="text" 
              placeholder="Search quotes, vendors, or benchmarks..." 
              className="bg-transparent border-none focus:ring-0 text-sm w-full text-[var(--text-primary)]"
            />
          </div>

          <div className="flex items-center gap-6">
            <button className="relative p-2 text-slate-400 hover:text-slate-600 transition-colors">
              <Bell size={22} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-600 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-[1px] bg-[var(--border-color)]"></div>
            
            <div className="relative">
              <div 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity"
              >
                <div className="text-right">
                  <p className="text-sm font-bold text-[var(--text-primary)]">Anant Prasad</p>
                  <p className="text-[10px] text-[var(--text-muted)] font-medium uppercase tracking-wider">Founder & Product Architect</p>
                </div>
                <div className="w-10 h-10 bg-slate-100 rounded-full overflow-hidden border border-[var(--border-color)]">
                  <img 
                    src="https://picsum.photos/seed/anant/200/200" 
                    alt="Anant Prasad" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
              </div>

              <AnimatePresence>
                {isProfileOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setIsProfileOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15, ease: "easeOut" }}
                      className="absolute right-0 mt-4 w-64 bg-[var(--bg-card)] border border-[var(--border-color)] rounded-xl shadow-xl z-50 overflow-hidden"
                    >
                      <div className="p-2 space-y-1">
                        <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-slate-50 dark:hover:bg-white/5 rounded-lg transition-colors">
                          <User size={18} className="text-[var(--text-muted)]" />
                          View Profile
                        </button>
                        <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] hover:bg-slate-50 dark:hover:bg-white/5 rounded-lg transition-colors">
                          <Settings size={18} className="text-[var(--text-muted)]" />
                          Profile Settings
                        </button>
                        
                        <div className="px-4 py-2.5 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {isDarkMode ? (
                              <Moon size={18} className="text-[var(--text-muted)]" />
                            ) : (
                              <Sun size={18} className="text-[var(--text-muted)]" />
                            )}
                            <span className="text-sm font-medium text-[var(--text-primary)]">Dark Mode</span>
                          </div>
                          <button 
                            onClick={() => setIsDarkMode(!isDarkMode)}
                            className={`w-10 h-5 rounded-full transition-colors relative ${isDarkMode ? "bg-emerald-600" : "bg-slate-200"}`}
                          >
                            <div className={`absolute top-1 w-3 h-3 bg-white rounded-full transition-all ${isDarkMode ? "left-6" : "left-1"}`} />
                          </button>
                        </div>
                      </div>

                      <div className="border-t border-[var(--border-color)] p-2">
                        <button className="w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                          <LogOut size={18} />
                          Logout
                        </button>
                      </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        <main className="p-10 space-y-12 max-w-7xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {activeTab === "dashboard" ? (
              <motion.div
                key="dashboard-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h1 className="text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">Executive Dashboard</h1>
                    <p className="text-[var(--text-muted)] mt-2 text-lg">Real-time overview of procurement performance and savings.</p>
                  </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div className="kpi-card kpi-accent-navy">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-[var(--bg-main)] text-navy-900 dark:text-white rounded-xl">
                        <History size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Total Negotiated</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">
                      ${history.reduce((acc, curr) => acc + curr.original_quote, 0).toLocaleString()}
                    </h3>
                    <div className="mt-2 flex items-center gap-1 text-[var(--text-muted)] text-xs font-medium">
                      <span>Across {history.length} quotes</span>
                    </div>
                  </div>

                  <div className="kpi-card kpi-accent-emerald">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 rounded-xl">
                        <TrendingDown size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Total Savings</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-emerald-600">
                      ${history.reduce((acc, curr) => acc + (curr.original_quote - curr.final_price), 0).toLocaleString()}
                    </h3>
                    <div className="mt-2 flex items-center gap-1 text-emerald-600 text-xs font-medium">
                      <ArrowUp size={14} className="text-emerald-600" />
                      <span>{history.length > 0 ? ((history.reduce((acc, curr) => acc + (curr.original_quote - curr.final_price), 0) / history.reduce((acc, curr) => acc + curr.original_quote, 1)) * 100).toFixed(1) : 0}% avg. savings</span>
                    </div>
                  </div>

                  <div className="kpi-card kpi-accent-navy">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-[var(--bg-main)] text-navy-900 dark:text-white rounded-xl">
                        <Database size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Benchmarks</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">
                      {benchmarks.length}
                    </h3>
                    <div className="mt-2 flex items-center gap-1 text-[var(--text-muted)] text-xs font-medium">
                      <span>Verified price points</span>
                    </div>
                  </div>

                  <div className="kpi-card kpi-accent-navy">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-[var(--bg-main)] text-navy-900 dark:text-white rounded-xl">
                        <CheckCircle2 size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Success Rate</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">
                      {history.length > 0 ? ((history.filter(h => h.status === "Accepted").length / history.length) * 100).toFixed(0) : 0}%
                    </h3>
                    <div className="mt-2 flex items-center gap-1 text-[var(--text-muted)] text-xs font-medium">
                      <span>Accepted offers</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  <div className="bg-[var(--bg-card)] rounded-3xl p-8 border border-[var(--border-color)] shadow-sm">
                    <h3 className="text-lg font-bold text-[var(--text-primary)] mb-6">Recent Activity</h3>
                    <div className="space-y-6">
                      {history.slice(0, 5).map((h) => (
                        <div key={h.id} className="flex items-center justify-between p-4 bg-[var(--bg-main)] rounded-2xl border border-[var(--border-color)]">
                          <div>
                            <p className="font-bold text-[var(--text-primary)]">{h.vendor_name}</p>
                            <p className="text-xs text-[var(--text-muted)]">{new Date(h.created_at).toLocaleDateString()}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-mono font-bold text-emerald-600">${h.final_price.toLocaleString()}</p>
                            <p className={`text-[10px] font-bold uppercase tracking-widest ${h.status === "Accepted" ? "text-emerald-600" : "text-amber-600"}`}>{h.status}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[var(--bg-card)] rounded-3xl p-8 border border-[var(--border-color)] shadow-sm">
                    <h3 className="text-lg font-bold text-[var(--text-primary)] mb-6">Savings by Vendor</h3>
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={history.slice(0, 5).map(h => ({ name: h.vendor_name, savings: h.original_quote - h.final_price }))}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#334155" : "#E2E8F0"} />
                          <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: isDarkMode ? '#94A3B8' : '#6B7280', fontSize: 10 }} />
                          <YAxis axisLine={false} tickLine={false} tick={{ fill: isDarkMode ? '#94A3B8' : '#6B7280', fontSize: 10 }} />
                          <Tooltip 
                            contentStyle={{ 
                              backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                              borderRadius: '12px', 
                              border: isDarkMode ? '1px solid #334155' : 'none', 
                              boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                              color: isDarkMode ? '#F1F5F9' : '#111827'
                            }}
                            itemStyle={{ color: '#1F7A5C' }}
                          />
                          <Bar dataKey="savings" fill="#1F7A5C" radius={[4, 4, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : activeTab === "upload" ? (
              <motion.div
                key="analysis-view"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                {/* Welcome Section */}
                <div className="flex justify-between items-end">
                  <div>
                    <h1 className="text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">Procurement Command Center</h1>
                    <p className="text-[var(--text-muted)] mt-2 text-lg">Execute data-driven negotiations with autonomous intelligence.</p>
                  </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div className="kpi-card kpi-accent-navy">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-[var(--bg-main)] text-navy-900 dark:text-white rounded-xl">
                        <FileText size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Total Value</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">
                      {result ? `$${result.total_quote_value.toLocaleString()}` : "$0.00"}
                    </h3>
                    <div className="mt-2 flex items-center gap-1 text-[var(--text-muted)] text-xs font-medium">
                      <span>Base Quote Amount</span>
                    </div>
                  </div>

                  <div className="kpi-card kpi-accent-emerald">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 rounded-xl">
                        <TrendingDown size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Est. Savings</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-emerald-600">
                      {result ? `$${result.estimated_savings.toLocaleString()}` : "$0.00"}
                    </h3>
                    <div className="mt-2 flex items-center gap-1 text-emerald-600 text-xs font-medium">
                      <ArrowUp size={14} className="text-emerald-600" />
                      <span>{result ? `${((result.estimated_savings / result.total_quote_value) * 100).toFixed(1)}%` : "0%"} potential</span>
                    </div>
                  </div>

                  <div className="kpi-card kpi-accent-amber">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-amber-50 dark:bg-amber-500/10 text-amber-500 rounded-xl">
                        <ShieldAlert size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Risk Score</span>
                    </div>
                    <h3 className={`text-2xl font-extrabold ${
                      result?.risk_score === "High" ? "text-red-600" : 
                      result?.risk_score === "Medium" ? "text-amber-500" : "text-emerald-600"
                    }`}>
                      {result?.risk_score || "N/A"}
                    </h3>
                    <div className="mt-2 flex items-center gap-1 text-[var(--text-muted)] text-xs font-medium">
                      <span>Based on {result?.risk_flags.length || 0} flags</span>
                    </div>
                  </div>

                  <div className="kpi-card kpi-accent-navy">
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-[var(--bg-main)] text-navy-900 dark:text-white rounded-xl">
                        <BarChart3 size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">Intensity</span>
                    </div>
                    <h3 className="text-2xl font-extrabold text-[var(--text-primary)]">
                      {result?.decision === "NEGOTIATE" ? "Strong" : "Moderate"}
                    </h3>
                    <div className="mt-2 flex items-center gap-1 text-[var(--text-muted)] text-xs font-medium">
                      <span>Autonomous decision</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                  {/* Input Area */}
                  <div className="lg:col-span-12 space-y-8">
                    <div className="bg-[var(--bg-card)] rounded-3xl p-8 border border-[var(--border-color)] shadow-sm">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-[var(--text-primary)]">Quote Input</h3>
                        <div className="flex gap-4">
                          <button 
                            onClick={() => { setQuoteText(""); setResult(null); setExecutionStatus(null); }}
                            className="btn-secondary py-2 px-4"
                          >
                            <UploadCloud size={16} />
                            Clear / New
                          </button>
                        </div>
                      </div>
                      <textarea
                        value={quoteText}
                        onChange={(e) => setQuoteText(e.target.value)}
                        placeholder="Paste vendor quote text here..."
                        className="w-full h-64 bg-[var(--bg-main)] rounded-2xl p-6 text-sm focus:outline-none focus:ring-2 focus:ring-navy-900/10 border border-[var(--border-color)] resize-none font-mono mb-6 text-[var(--text-primary)]"
                      />
                      <div className="flex justify-end">
                        <button 
                          onClick={handleAnalyze}
                          disabled={isAnalyzing || !quoteText.trim()}
                          className="btn-primary w-full md:w-auto justify-center"
                        >
                          {isAnalyzing ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                          Analyze & Execute Negotiation
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Analysis Results Section */}
                  <div className="lg:col-span-12 space-y-12">
                    {result && (
                      <div className="flex items-center gap-4">
                        <div className="h-[1px] flex-1 bg-[var(--border-color)]"></div>
                        <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-[var(--text-muted)]">Analysis Results</h2>
                        <div className="h-[1px] flex-1 bg-[var(--border-color)]"></div>
                      </div>
                    )}

                    {executionStatus && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-5 bg-navy-900 text-white rounded-2xl flex items-center justify-between shadow-xl shadow-navy-900/20"
                      >
                        <div className="flex items-center gap-3">
                          {executionStatus.includes("Executing") ? (
                            <Loader2 className="animate-spin" size={18} />
                          ) : (
                            <CheckCircle2 className="text-emerald-400" size={18} />
                          )}
                          <span className="text-sm font-bold tracking-tight">{executionStatus}</span>
                        </div>
                        <button className="text-[10px] font-bold uppercase tracking-widest bg-white/10 px-3 py-1 rounded-lg hover:bg-white/20">
                          View Log
                        </button>
                      </motion.div>
                    )}

                    {result ? (
                      <div className="space-y-12">
                        {/* Executive Summary & Insight */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="bg-[var(--bg-card)] rounded-3xl p-8 border border-[var(--border-color)] shadow-sm">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-[var(--text-muted)] mb-4">Quote Summary</h3>
                            <p className="text-lg font-bold text-[var(--text-primary)] leading-snug">
                              {result.summary}
                            </p>
                            <div className="mt-6 flex flex-wrap gap-2">
                              {result.risk_flags.map((flag, i) => (
                                <span key={i} className="px-3 py-1 bg-red-50 dark:bg-red-500/10 text-red-600 text-[10px] font-bold rounded-full border border-red-100 dark:border-red-500/20">
                                  {flag}
                                </span>
                              ))}
                            </div>
                          </div>
                          
                          <div className="bg-navy-900 rounded-3xl p-8 text-white shadow-xl shadow-navy-900/20">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-white/40 mb-4">AI Executive Insight</h3>
                            <p className="text-sm leading-relaxed opacity-90 italic">
                              "{result.decision_justification}"
                            </p>
                            <div className="mt-6 flex items-center gap-3">
                              <div className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                                result.decision === "ACCEPT" ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"
                              }`}>
                                {result.decision}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Negotiation Strategy */}
                        <div className="bg-[var(--bg-card)] rounded-3xl p-8 border border-[var(--border-color)] shadow-sm">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-[var(--bg-main)] rounded-lg">
                              <ShieldAlert size={18} className="text-navy-900 dark:text-white" />
                            </div>
                            <h3 className="text-lg font-bold text-[var(--text-primary)]">Negotiation Strategy</h3>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div className="space-y-4">
                              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                                {result.negotiation_strategy}
                              </p>
                            </div>
                            <div className="bg-[var(--bg-main)] rounded-2xl p-6 border border-[var(--border-color)]">
                              <h4 className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] mb-3">Recommended Counter</h4>
                              <p className="text-3xl font-extrabold text-emerald-600 font-mono">
                                ${result.recommended_counter_offer.toLocaleString()}
                              </p>
                              <p className="text-xs text-[var(--text-muted)] mt-2 font-medium">
                                Target savings: ${result.estimated_savings.toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Price Comparison Chart */}
                        <div className="bg-[var(--bg-card)] rounded-3xl p-8 border border-[var(--border-color)] shadow-sm">
                          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-6">Price Comparison (Unit Price)</h3>
                          <div className="h-64 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? "#334155" : "#E2E8F0"} />
                                <XAxis 
                                  dataKey="name" 
                                  axisLine={false} 
                                  tickLine={false} 
                                  tick={{ fill: isDarkMode ? '#94A3B8' : '#6B7280', fontSize: 10 }} 
                                />
                                <YAxis 
                                  axisLine={false} 
                                  tickLine={false} 
                                  tick={{ fill: isDarkMode ? '#94A3B8' : '#6B7280', fontSize: 10 }} 
                                />
                                <Tooltip 
                                  contentStyle={{ 
                                    backgroundColor: isDarkMode ? '#1E293B' : '#FFFFFF',
                                    borderRadius: '12px', 
                                    border: isDarkMode ? '1px solid #334155' : 'none', 
                                    boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
                                    color: isDarkMode ? '#F1F5F9' : '#111827'
                                  }}
                                />
                                <Bar dataKey="current" name="Quoted Price" radius={[4, 4, 0, 0]}>
                                  {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.current > entry.benchmark ? '#DC2626' : '#1F7A5C'} />
                                  ))}
                                </Bar>
                                <Bar dataKey="benchmark" name="Benchmark" fill={isDarkMode ? "#334155" : "#E5E7EB"} radius={[4, 4, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>
                        </div>

                        {/* Conversation Log */}
                        <div className="bg-[var(--bg-card)] rounded-3xl p-8 border border-[var(--border-color)] shadow-sm">
                          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-6 flex items-center gap-2">
                            <Mail size={20} className="text-[var(--text-muted)]" />
                            Negotiation Conversation
                          </h3>
                          <div className="space-y-4">
                            {result.conversation.map((msg, idx) => (
                              <div key={idx} className={`flex ${msg.role === "AGENT" ? "justify-end" : "justify-start"}`}>
                                <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                                  msg.role === "AGENT" 
                                    ? "bg-navy-900 text-white rounded-tr-none" 
                                    : "bg-[var(--bg-main)] text-[var(--text-primary)] rounded-tl-none border border-[var(--border-color)]"
                                }`}>
                                  <div className="flex justify-between items-center mb-1 gap-4">
                                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-60">
                                      {msg.role === "AGENT" ? "ProcureAI Agent" : "Vendor"}
                                    </span>
                                    <span className="text-[10px] opacity-40">{msg.timestamp}</span>
                                  </div>
                                  <p className="leading-relaxed">{msg.message}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Line Items */}
                        <div className="bg-[var(--bg-card)] rounded-3xl border border-[var(--border-color)] shadow-sm overflow-hidden">
                          <div className="p-6 border-b border-[var(--border-color)] flex justify-between items-center">
                            <h3 className="font-bold text-[var(--text-primary)]">Extracted Line Items</h3>
                            <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">{result.line_items.length} Items</span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                              <thead>
                                <tr className="bg-[var(--bg-main)] text-[var(--text-muted)] uppercase text-[10px] font-bold tracking-widest">
                                  <th className="px-8 py-4">Item</th>
                                  <th className="px-8 py-4">Qty</th>
                                  <th className="px-8 py-4">Unit Price</th>
                                  <th className="px-8 py-4">Benchmark</th>
                                  <th className="px-8 py-4">Variance</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-[var(--border-color)]">
                                {result.line_items.map((item, idx) => (
                                  <tr key={idx} className="hover:bg-[var(--bg-main)] transition-colors">
                                    <td className="px-8 py-5 font-semibold text-[var(--text-primary)]">{item.name}</td>
                                    <td className="px-8 py-5 text-[var(--text-muted)]">{item.quantity}</td>
                                    <td className="px-8 py-5 font-mono text-[var(--text-primary)]">${item.unitPrice.toLocaleString()}</td>
                                    <td className="px-8 py-5 text-[var(--text-muted)] font-mono">
                                      {item.benchmarkPrice ? `$${item.benchmarkPrice.toLocaleString()}` : "N/A"}
                                    </td>
                                    <td className="px-8 py-5">
                                      <span className={`px-2 py-1 rounded-md text-[10px] font-bold ${
                                        (item.variance || 0) > 10 ? "bg-red-50 dark:bg-red-500/10 text-red-600" : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600"
                                      }`}>
                                        {item.variance ? `${item.variance}%` : "0%"}
                                      </span>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="h-[600px] flex flex-col items-center justify-center text-[var(--text-muted)] border-2 border-dashed border-[var(--border-color)] rounded-3xl p-12 bg-[var(--bg-card)]">
                        <div className="w-20 h-20 bg-[var(--bg-main)] rounded-full flex items-center justify-center mb-6">
                          <UploadCloud size={40} strokeWidth={1.5} />
                        </div>
                        <h3 className="text-xl font-bold text-[var(--text-primary)] mb-2">Ready for Analysis</h3>
                        <p className="text-[var(--text-muted)] text-center max-w-xs">Paste a quote or upload a file to start the autonomous procurement process.</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ) : activeTab === "benchmarks" ? (
              <motion.div
                key="benchmarks-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h1 className="text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">Market Benchmarks</h1>
                    <p className="text-[var(--text-muted)] mt-2 text-lg">Historical pricing data used for variance detection.</p>
                  </div>
                  <button className="btn-primary">
                    <Plus size={18} />
                    Add Benchmark
                  </button>
                </div>

                <div className="bg-[var(--bg-card)] rounded-3xl border border-[var(--border-color)] shadow-sm overflow-hidden">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-[var(--bg-main)] text-[var(--text-muted)] uppercase text-[10px] font-bold tracking-widest">
                        <th className="px-10 py-6">Item Name</th>
                        <th className="px-10 py-6">Unit Price</th>
                        <th className="px-10 py-6">Last Vendor</th>
                        <th className="px-10 py-6">Date</th>
                        <th className="px-10 py-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-color)]">
                      {benchmarks.map((b) => (
                        <tr key={b.id} className="hover:bg-[var(--bg-main)] transition-colors">
                          <td className="px-10 py-6 font-bold text-[var(--text-primary)]">{b.item_name}</td>
                          <td className="px-10 py-6 text-emerald-600 font-mono font-bold">${b.unit_price.toLocaleString()}</td>
                          <td className="px-10 py-6 text-[var(--text-muted)]">{b.vendor_name}</td>
                          <td className="px-10 py-6 text-[var(--text-muted)] opacity-60">{new Date(b.purchase_date).toLocaleDateString()}</td>
                          <td className="px-10 py-6 text-right">
                            <button className="p-2 text-[var(--text-muted)] hover:text-red-600 transition-colors">
                              <Trash2 size={18} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            ) : activeTab === "logs" ? (
              <motion.div
                key="logs-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h1 className="text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">Negotiation Logs</h1>
                    <p className="text-[var(--text-muted)] mt-2 text-lg">Audit trail of autonomous agent actions and decisions.</p>
                  </div>
                </div>

                {result?.negotiation_log ? (
                  <div className="bg-[var(--bg-card)] rounded-3xl border border-[var(--border-color)] shadow-sm overflow-hidden">
                    <div className="p-8 space-y-8">
                      {result.negotiation_log.map((log, idx) => (
                        <div key={idx} className="flex gap-6 relative">
                          {idx !== result.negotiation_log.length - 1 && (
                            <div className="absolute left-6 top-12 bottom-0 w-[2px] bg-[var(--border-color)]"></div>
                          )}
                          <div className="w-12 h-12 rounded-2xl bg-[var(--bg-main)] flex items-center justify-center shrink-0 z-10 border border-[var(--border-color)]">
                            <span className="text-navy-900 dark:text-white font-bold text-sm">{idx + 1}</span>
                          </div>
                          <div className="flex-1 pb-8">
                            <div className="flex justify-between items-start mb-2">
                              <h4 className="font-bold text-[var(--text-primary)]">{log.step}</h4>
                              <span className="text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-widest">{log.timestamp}</span>
                            </div>
                            <p className="text-sm text-[var(--text-muted)] bg-[var(--bg-main)] p-4 rounded-xl border border-[var(--border-color)]">
                              {log.action}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="h-[400px] flex flex-col items-center justify-center text-[var(--text-muted)] bg-[var(--bg-card)] rounded-3xl border border-[var(--border-color)] border-dashed">
                    <FileText size={48} strokeWidth={1} />
                    <p className="mt-4 font-bold text-[var(--text-primary)]">No Logs Available</p>
                    <p className="text-[var(--text-muted)] text-sm">Analyze a quote to generate negotiation logs.</p>
                  </div>
                )}
              </motion.div>
            ) : activeTab === "history" ? (
              <motion.div
                key="history-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-12"
              >
                <h1 className="text-4xl font-extrabold text-[var(--text-primary)] tracking-tight">Vendor History</h1>
                
                <div className="grid grid-cols-1 gap-6">
                  {history.map((h) => (
                    <div key={h.id} className="bg-[var(--bg-card)] p-8 rounded-3xl border border-[var(--border-color)] shadow-sm flex items-center justify-between hover:border-navy-900/20 transition-all group">
                      <div className="flex items-center gap-6">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm ${
                          h.status === "Accepted" ? "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600" : "bg-amber-50 dark:bg-amber-500/10 text-amber-600"
                        }`}>
                          {h.status === "Accepted" ? <CheckCircle2 size={24} /> : <TrendingDown size={24} />}
                        </div>
                        <div>
                          <h4 className="font-bold text-xl text-[var(--text-primary)]">{h.vendor_name}</h4>
                          <p className="text-sm text-[var(--text-muted)] font-medium">{new Date(h.created_at).toLocaleString()}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-16">
                        <div className="text-right">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] block mb-1">Original</span>
                          <span className="font-mono text-sm line-through text-[var(--text-muted)] opacity-50">${h.original_quote.toLocaleString()}</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] block mb-1">Final Price</span>
                          <span className="font-mono text-xl font-extrabold text-emerald-600">${h.final_price.toLocaleString()}</span>
                        </div>
                        <div className="text-right w-32">
                          <span className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                            h.status === "Accepted" ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"
                          }`}>
                            {h.status}
                          </span>
                        </div>
                        <ChevronRight className="text-[var(--text-muted)] group-hover:text-navy-900 dark:group-hover:text-white transition-colors" />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="h-[600px] flex flex-col items-center justify-center text-[var(--text-muted)]">
                <Settings size={64} strokeWidth={1} />
                <p className="mt-4 font-bold text-[var(--text-primary)]">Module Under Construction</p>
                <p className="text-[var(--text-muted)] text-sm">This section will be available in the next update.</p>
              </div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
