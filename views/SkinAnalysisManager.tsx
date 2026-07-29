import React from 'react';
import { motion } from 'motion/react';
import { useSalon } from '../store/SalonContext';
import { 
  Sparkles, 
  Search, 
  Calendar, 
  Phone, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  ArrowRight,
  Filter,
  User,
  ExternalLink,
  Droplets
} from 'lucide-react';

export const SkinAnalysisManager: React.FC = () => {
  const { skinAnalyses, updateSkinAnalysisStatus } = useSalon();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20';
      case 'REVIEWED': return 'bg-blue-500/10 text-blue-500 border-blue-500/20';
      case 'CONTACTED': return 'bg-green-500/10 text-green-500 border-green-500/20';
      default: return 'bg-white/5 text-white/40 border-white/10';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PENDING': return 'BEKLEMEDE';
      case 'REVIEWED': return 'İNCELENDİ';
      case 'CONTACTED': return 'İLETİŞİME GEÇİLDİ';
      default: return status;
    }
  };

  return (
    <div className="p-8 md:p-12 space-y-12 bg-[#050505] min-h-screen text-white">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
             <div className="p-3 bg-[#c5a059]/10 rounded-2xl">
                <Sparkles size={24} className="text-[#c5a059]" />
             </div>
             <h1 className="text-4xl md:text-5xl font-['Unbounded'] font-black uppercase tracking-tighter">AURA <span className="text-[#c5a059]">ANALİZLERİ</span></h1>
          </div>
          <p className="text-white/40 text-xs font-medium uppercase tracking-[0.3em] ml-1">AI Destekli Cilt Analiz Başvuruları ({skinAnalyses.length})</p>
        </div>

        <div className="flex items-center gap-4">
           <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input 
                type="text" 
                placeholder="Müşteri Ara..." 
                className="bg-white/5 border border-white/10 rounded-2xl py-3 pl-12 pr-6 text-sm outline-none focus:border-[#c5a059] transition-all w-64"
              />
           </div>
           <button className="p-3 bg-white/5 border border-white/10 rounded-2xl text-white/60 hover:bg-white/10">
              <Filter size={20} />
           </button>
        </div>
      </div>

      {/* Analytics Insights */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {[
          { label: 'En Sık Kaygı', value: 'AKNE', trend: '+12%', icon: AlertCircle },
          { label: 'Dominant Cilt', value: 'KARMA', trend: 'Stabil', icon: Droplets },
          { label: 'Analiz Skor', value: '84/100', trend: 'Yüksek', icon: Sparkles },
          { label: 'Dönüşüm', value: '%24', trend: '+5%', icon: ArrowRight }
        ].map((stat, i) => (
          <div key={i} className="p-8 bg-white/5 border border-white/5 rounded-3xl space-y-2">
             <div className="flex items-center justify-between">
                <stat.icon size={16} className="text-[#c5a059]" />
                <span className="text-[10px] font-black text-green-500">{stat.trend}</span>
             </div>
             <p className="text-[9px] font-black text-white/40 uppercase tracking-widest">{stat.label}</p>
             <h4 className="text-2xl font-['Unbounded'] font-black">{stat.value}</h4>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {skinAnalyses.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map((report) => (
          <motion.div 
            key={report.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="group bg-white/5 border border-white/5 rounded-[2.5rem] p-8 hover:bg-white/[0.08] hover:border-[#c5a059]/30 transition-all flex flex-col gap-8 shadow-2xl relative overflow-hidden"
          >
            <div className={`absolute top-0 right-0 px-6 py-2 rounded-bl-3xl border-l border-b font-black text-[10px] uppercase tracking-widest ${getStatusColor(report.status)}`}>
               {getStatusLabel(report.status)}
            </div>

            <div className="flex items-start justify-between">
               <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-[#c5a059]/10 rounded-3xl flex items-center justify-center text-[#c5a059] border border-[#c5a059]/20">
                     <User size={32} />
                  </div>
                  <div className="space-y-1">
                     <h3 className="text-xl font-['Unbounded'] font-black uppercase tracking-tight">{report.customerName}</h3>
                     <div className="flex items-center gap-3 text-white/40 text-[10px] font-bold uppercase tracking-widest">
                        <Phone size={14} className="text-[#c5a059]" /> {report.phone}
                        <span className="opacity-20 text-xs">|</span>
                        <Calendar size={14} className="text-[#c5a059]" /> {new Date(report.timestamp).toLocaleDateString()}
                     </div>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
               <div className="p-5 bg-black/40 rounded-3xl border border-white/5">
                  <span className="text-[9px] font-black text-[#c5a059] uppercase tracking-widest block mb-1">Cilt Tipi</span>
                  <span className="text-sm font-bold uppercase tracking-tight">{report.skinType}</span>
               </div>
               <div className="p-5 bg-black/40 rounded-3xl border border-white/5">
                  <span className="text-[9px] font-black text-[#c5a059] uppercase tracking-widest block mb-1">Kaygılar</span>
                  <div className="flex flex-wrap gap-1">
                     {report.concerns.map((c, i) => (
                       <span key={i} className="text-[9px] bg-white/10 px-2 py-0.5 rounded-full text-white/60">{c}</span>
                     ))}
                  </div>
               </div>
            </div>

            <div className="space-y-4">
               <div className="flex items-center gap-2 text-[10px] font-black text-[#c5a059] uppercase tracking-[0.3em]">
                  <ArrowRight size={14} /> AI Analiz Özeti
               </div>
               <p className="text-xs text-white/60 leading-relaxed italic line-clamp-3">
                  "{report.aiAdvice}"
               </p>
            </div>

            <div className="flex items-center gap-3 pt-4 border-t border-white/5">
               {report.status !== 'CONTACTED' && (
                 <button 
                  onClick={() => updateSkinAnalysisStatus(report.id, report.status === 'PENDING' ? 'REVIEWED' : 'CONTACTED')}
                  className="flex-1 py-4 bg-[#c5a059] text-black rounded-2xl font-['Unbounded'] font-black text-[10px] uppercase tracking-widest hover:scale-[1.02] transition-transform"
                 >
                   {report.status === 'PENDING' ? 'İNCELENDİ OLARAK İŞARETLE' : 'MÜŞTERİYİ ARADIM'}
                 </button>
               )}
               <button className="px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-white hover:bg-white/10 group-hover:border-[#c5a059]/50 transition-all">
                  <ExternalLink size={18} />
               </button>
            </div>
          </motion.div>
        ))}

        {skinAnalyses.length === 0 && (
          <div className="col-span-full py-40 flex flex-col items-center gap-6 text-white/20">
             <Clock size={60} />
             <p className="text-xs font-black uppercase tracking-[0.5em]">Henüz bir analiz başvurusu bulunmuyor.</p>
          </div>
        )}
      </div>
    </div>
  );
};
