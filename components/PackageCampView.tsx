import React from 'react';
import { motion } from 'motion/react';
import { useSalon } from '../store/SalonContext';
import { 
  Gift, 
  Sparkles, 
  Zap, 
  Crown, 
  ArrowRight, 
  Timer, 
  CheckCircle2,
  CalendarDays
} from 'lucide-react';

export const PackageCampView: React.FC = () => {
  const { servicePackages, campaigns } = useSalon();

  return (
    <section className="relative py-32 px-8 bg-[#050505]">
      <div className="max-w-7xl mx-auto space-y-32">
        
        {/* Active Campaigns - Editorial Style */}
        <div className="space-y-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="space-y-4">
               <div className="flex items-center gap-3 text-[#c5a059]">
                 <Zap className="fill-[#c5a059]" size={20} />
                 <span className="text-[10px] font-black uppercase tracking-[0.4em]">Limited Editions</span>
               </div>
               <h2 className="text-6xl md:text-8xl font-['Cormorant_Garamond'] italic text-white leading-none tracking-tight">Eşsiz Fırsatlar.</h2>
               <p className="text-white/40 text-sm font-medium tracking-widest uppercase max-w-lg">Sadece sınırlı bir süre için geçerli olan özel deneyimler ve indirimler.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {campaigns.filter(c => c.active).map((camp, idx) => (
              <motion.div 
                key={camp.id}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.1 }}
                className="group relative h-[500px] rounded-[3rem] overflow-hidden border border-white/10"
              >
                {camp.bannerImage ? (
                  <img src={camp.bannerImage} alt={camp.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-[#c5a059]/20 to-black/80" />
                )}
                
                <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors" />

                <div className="absolute inset-0 p-12 flex flex-col justify-between">
                   <div className="flex justify-between items-start">
                      <div className="px-4 py-2 bg-[#c5a059] rounded-full text-black text-[10px] font-black uppercase tracking-widest">
                         %{camp.discountRate} INDIRIM
                      </div>
                      <div className="w-12 h-12 bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl flex items-center justify-center text-white">
                         <Timer size={20} />
                      </div>
                   </div>

                   <div className="space-y-6 max-w-sm">
                      <h3 className="text-4xl font-['Unbounded'] font-bold text-white uppercase tracking-tighter leading-none">{camp.title}</h3>
                      <p className="text-white/60 text-sm font-medium leading-relaxed">{camp.description}</p>
                      <div className="flex items-center gap-4 text-white/40 text-[10px] font-black uppercase tracking-widest">
                         <CalendarDays size={14} className="text-[#c5a059]" /> Geçerlilik: {camp.validUntil}
                      </div>
                      <button className="px-8 py-4 bg-white text-black hover:bg-[#c5a059] transition-all rounded-2xl font-['Unbounded'] font-bold text-[10px] uppercase tracking-wider flex items-center gap-3">
                         RANDEVU AL <ArrowRight size={14} />
                      </button>
                   </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Packages - Bento Grid Style */}
        <div className="space-y-16">
          <div className="text-center space-y-4">
             <div className="flex items-center justify-center gap-3 text-[#c5a059]">
               <Crown size={20} />
               <span className="text-[10px] font-black uppercase tracking-[0.4em]">Ritual Bundles</span>
             </div>
             <h2 className="text-5xl font-['Unbounded'] font-bold text-white uppercase tracking-tighter">İmza Paketler.</h2>
             <div className="w-24 h-[1px] bg-[#c5a059]/30 mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {servicePackages.map((pkg, idx) => (
              <motion.div
                key={pkg.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className="group p-10 bg-white/5 border border-white/5 rounded-[3rem] hover:bg-white/[0.08] hover:border-[#c5a059]/20 transition-all duration-500 flex flex-col justify-between h-full"
              >
                <div className="space-y-8">
                   <div className="flex items-center justify-between">
                     <div className="w-12 h-12 bg-[#c5a059]/10 rounded-2xl flex items-center justify-center text-[#c5a059]">
                       <Gift size={24} />
                     </div>
                     {pkg.minTier.includes('GOLD') && (
                       <span className="text-[9px] font-black uppercase tracking-widest text-[#c5a059] bg-[#c5a059]/10 px-3 py-1 rounded-full border border-[#c5a059]/20">GOLD & PLUS</span>
                     )}
                   </div>
                   
                   <div>
                     <h3 className="text-2xl font-bold text-white uppercase tracking-tight mb-4 group-hover:text-[#c5a059] transition-colors">{pkg.name}</h3>
                     <p className="text-white/40 text-[11px] font-medium leading-relaxed tracking-wider uppercase">{pkg.description}</p>
                   </div>

                   <div className="space-y-3">
                     {pkg.features.map((feature, fIdx) => (
                       <div key={fIdx} className="flex items-center gap-3 text-white/60 text-[10px] font-bold uppercase tracking-widest">
                         <CheckCircle2 size={12} className="text-[#c5a059]" /> {feature}
                       </div>
                     ))}
                   </div>
                </div>

                <div className="mt-12 pt-8 border-t border-white/5 space-y-6">
                   <div className="flex items-end justify-between">
                      <div className="space-y-1">
                        <span className="text-[9px] font-black text-white/20 uppercase tracking-widest">Başlayan Fiyatlarla</span>
                        <div className="text-3xl font-['Unbounded'] font-black text-white">{pkg.price}₺</div>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] font-black text-[#c5a059] uppercase tracking-widest bg-[#c5a059]/10 px-3 py-1 rounded-full">%{Math.round(((pkg.features.length * 500) / pkg.price) * 10)} Tasarruf</span>
                      </div>
                   </div>
                   <button className="w-full py-5 bg-white/5 border border-white/10 hover:bg-white hover:text-black transition-all rounded-2xl font-['Unbounded'] font-bold text-[10px] uppercase tracking-widest">
                      INCELE VE SATIN AL
                   </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

      </div>
    </section>
  );
};
