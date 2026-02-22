import Link from "next/link";
import { ShieldAlert, ArrowRight } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#0B1F3B] flex flex-col items-center justify-center text-white p-6">
      <div className="w-20 h-20 bg-white/10 rounded-2xl flex items-center justify-center border border-white/20 mb-8 animate-pulse">
        <ShieldAlert className="text-white w-10 h-10" />
      </div>
      
      <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 text-center">
        AI Agent Running Successfully
      </h1>
      
      <p className="text-white/60 text-lg md:text-xl max-w-2xl text-center mb-12 leading-relaxed">
        ProcureAI's autonomous negotiation engine is active and ready to optimize your enterprise procurement workflows.
      </p>

      <Link 
        href="/dashboard" 
        className="group bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-all flex items-center gap-3 shadow-xl shadow-emerald-900/20"
      >
        Enter Command Center
        <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
      </Link>

      <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
          <h3 className="font-bold text-emerald-400 mb-2 uppercase text-xs tracking-widest">Status</h3>
          <p className="text-sm">System Operational</p>
        </div>
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
          <h3 className="font-bold text-emerald-400 mb-2 uppercase text-xs tracking-widest">Environment</h3>
          <p className="text-sm">Production Ready</p>
        </div>
        <div className="bg-white/5 border border-white/10 p-6 rounded-2xl">
          <h3 className="font-bold text-emerald-400 mb-2 uppercase text-xs tracking-widest">Engine</h3>
          <p className="text-sm">Gemini 3.1 Pro</p>
        </div>
      </div>
    </div>
  );
}
