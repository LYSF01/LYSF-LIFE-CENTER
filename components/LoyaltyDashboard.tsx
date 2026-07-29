import React from 'react';
import { motion } from 'motion/react';
import { useSalon } from '../store/SalonContext';
import { 
  Sparkles, 
  Trophy, 
  Gift, 
  History, 
  ArrowUpRight, 
  ShieldCheck, 
  ChevronRight,
  Gem,
  Lock,
  Droplets
} from 'lucide-react';

export const LoyaltyDashboard: React.FC = () => {
  const { customers, currentUser, skinAnalyses } = useSalon();
  
  // Find current customer data
  const customer = customers.find(c => c.id === currentUser?.uid) || customers[0]; 
  
  // Find latest skin analysis for this customer
  const latestAnalysis = skinAnalyses
    .filter(a => a.phone === customer?.phone || a.customerName === customer?.fullName)
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())[0];
  
  if (!customer) return null;

  const dna = customer.dna;
  const currentPoints = dna.loyaltyPuan || 0;
  const totalSpent = dna.totalSpent || 0;

  const tiers = [
    { id: 'BRONZE', name: 'Bronze Aura', color: 'text-orange-400', bg: 'bg-orange-400/10', limit: 0, perks: 'Her işlemden %5 puan' },
    { id: 'SILVER', name: 'Silver Aura', color: 'text-slate-300', bg: 'bg-slate-300/10', limit: 5000, perks: 'Her işlemden %7 puan + Ücretsiz içecek' },
    { id: 'GOLD', name: 'Gold Aura', color: 'text-yellow-500', bg: 'bg-yellow-500/10', limit: 15000, perks: 'Her işlemden %10 puan + Öncelikli randevu' },
    { id: 'PLATINUM', name: 'Platinum VIP', color: 'text-indigo-400', bg: 'bg-indigo-400/10', limit: 40000, perks: 'Her işlemden %15 puan + Ücretsiz VIP suit' },
    { id: 'BLACK_VIP', name: 'Diamond Master', color: 'text-[#c5a059]', bg: 'bg-[#c5a059]/10', limit: 100000, perks: 'Sınırsız Lounge erişimi + Concierge hizmeti' }
  ];

  const currentTierIndex = tiers.findIndex(t => totalSpent < t.limit) - 1;
  const currentTier = currentTierIndex >= 0 ? tiers[currentTierIndex] : tiers[0];
  const nextTier = tiers[currentTierIndex + 1] || tiers[tiers.length - 1];
  const progressToNext = nextTier ? Math.min((totalSpent / nextTier.limit) * 100, 100) : 100;

  const loyaltyRewards = [
    { id: 'rew_1', title: 'Medikal Manikür', points: 350, description: '350 Aura Puan karşılığında tamamen ücretsiz manikür seansı.' },
    { id: 'rew_2', title: '%20 İndirim Çeki', points: 500, description: 'Seçeceğiniz tek bir işlemde geçerli %20 anında indirim.' },
    { id: 'rew_3', title: 'Hızlı Cilt Bakımı', points: 800, description: '800 Puan ile 30 dakikalık ekspres cilt yenileme ritüeli.' },
    { id: 'rew_4', title: 'Vücut Analizi & Detoks', points: 250, description: 'Profesyonel Tanita analizi ve size özel detoks tarifi.' }
  ];

  return (
    <section className="relative py-20 px-8 bg-[#050505] rounded-[3rem] border border-white/5 overflow-hidden">
      <div className="absolute top-0 right-0 p-20 opacity-5 pointer-events-none">
         <Gem size={300} className="text-[#c5a059]" />
      </div>

      <div className="max-w-5xl mx-auto space-y-16">
        
        {/* Header & Status Card */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
           <div className="lg:col-span-2 p-10 bg-gradient-to-br from-white/10 to-transparent border border-white/10 rounded-[2.5rem] space-y-8">
              <div className="flex items-center gap-4">
                 <div className={`p-4 rounded-2xl ${currentTier.bg} ${currentTier.color}`}>
                    <Trophy size={32} />
                 </div>
                 <div>
                    <h2 className="text-3xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">L'YSF AURA LOYALTY</h2>
                    <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.3em]">Üyelik Seviyeniz: <span className={currentTier.color}>{currentTier.name}</span></p>
                 </div>
              </div>

              <div className="space-y-4">
                 <div className="flex justify-between items-end">
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Sıradaki Seviye: {nextTier?.name}</span>
                    <span className="text-white/60 text-xs font-bold">{totalSpent.toLocaleString()}₺ / {nextTier?.limit.toLocaleString()}₺</span>
                 </div>
                 <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${progressToNext}%` }}
                      className="h-full bg-[#c5a059]"
                    />
                 </div>
                 <p className="text-[10px] text-white/20 italic tracking-wide">Diamond üyelik için {Math.max(0, (nextTier?.limit || 0) - totalSpent)}₺ daha harcamanız gerekmektedir.</p>
              </div>
           </div>

           <div className="p-10 bg-[#c5a059] rounded-[2.5rem] flex flex-col justify-between text-black">
              <div className="space-y-1">
                 <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest opacity-60">
                    <Sparkles size={14} /> Mevcut Aura Puan
                 </div>
                 <div className="text-5xl font-['Unbounded'] font-black tracking-tighter">{currentPoints}</div>
              </div>
              <button className="w-full py-4 bg-black text-white rounded-2xl font-['Unbounded'] font-bold text-[10px] uppercase tracking-widest hover:scale-105 transition-all">
                 PUANLARI KULLAN
              </button>
           </div>
        </div>

        {/* Beauty DNA Section - WOW FEATURE */}
        {latestAnalysis && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-10 bg-gradient-to-br from-indigo-500/10 via-transparent to-[#c5a059]/10 border border-white/5 rounded-[3rem] space-y-8"
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
               <div className="space-y-2">
                  <div className="flex items-center gap-3">
                     <div className="p-2 bg-[#c5a059]/20 rounded-lg text-[#c5a059]">
                        <Droplets size={20} />
                     </div>
                     <h3 className="text-xl font-['Unbounded'] font-black uppercase tracking-tight text-white">DIGITAL BEAUTY DNA</h3>
                  </div>
                  <p className="text-white/40 text-[9px] font-black uppercase tracking-[0.4em]">Son Analiz: {new Date(latestAnalysis.timestamp).toLocaleDateString()}</p>
               </div>
               <div className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl">
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-widest block mb-0.5">Tespit Edilen Tip</span>
                  <span className="text-sm font-bold text-[#c5a059] uppercase">{latestAnalysis.skinType}</span>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="space-y-4">
                  <span className="text-[10px] font-black text-white/40 uppercase tracking-widest block ml-1">AI Diagnostic Insight</span>
                  <p className="text-sm text-white/70 leading-relaxed italic border-l-2 border-[#c5a059] pl-6 py-1">
                     "{latestAnalysis.aiAdvice}"
                  </p>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 bg-white/5 border border-white/5 rounded-3xl">
                     <span className="text-[9px] font-black text-[#c5a059] uppercase tracking-widest block mb-2">Önerilen Protokol</span>
                     <div className="text-[10px] font-bold text-white/80 uppercase line-clamp-2">{latestAnalysis.recommendedServices?.[0] || 'Özel Analiz'}</div>
                  </div>
                  <div className="p-5 bg-white/5 border border-white/5 rounded-3xl">
                     <span className="text-[9px] font-black text-[#c5a059] uppercase tracking-widest block mb-2">Ev Devam Odak</span>
                     <div className="text-[10px] font-bold text-white/80 uppercase line-clamp-2">{latestAnalysis.recommendedProducts?.[0] || 'Bakım Yağı'}</div>
                  </div>
               </div>
            </div>
          </motion.div>
        )}

        {/* Rewards & Redemption */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-8">
               <h3 className="text-[11px] font-black text-[#c5a059] uppercase tracking-[0.5em] flex items-center gap-3">
                  <Gift size={16} /> Ödül Seçenekleri
               </h3>
               <div className="grid grid-cols-1 gap-4">
                  {loyaltyRewards.map(reward => (
                    <div key={reward.id} className="group p-6 bg-white/5 border border-white/5 rounded-3xl hover:bg-white/10 transition-all flex items-center justify-between">
                       <div className="space-y-1">
                          <h4 className="text-sm font-bold text-white uppercase tracking-tight">{reward.title}</h4>
                          <p className="text-[10px] text-white/40 uppercase tracking-widest leading-relaxed">{reward.description}</p>
                       </div>
                       <div className="text-right ml-4">
                          <div className={`text-xl font-['Unbounded'] font-black ${currentPoints >= reward.points ? 'text-[#c5a059]' : 'text-white/10'}`}>
                             {reward.points} <span className="text-[10px]">P</span>
                          </div>
                          {currentPoints >= reward.points ? (
                            <button className="text-[9px] font-black text-[#c5a059] uppercase tracking-widest underline decoration-2 underline-offset-4 hover:text-white transition-colors">ŞİMDİ KULLAN</button>
                          ) : (
                            <div className="flex items-center gap-1 justify-end text-[9px] font-black text-white/20 uppercase tracking-widest bg-white/5 py-1 px-2 rounded-full mt-2"><Lock size={10} /> {reward.points - currentPoints} EKSİK</div>
                          )}
                       </div>
                    </div>
                  ))}
               </div>
            </div>

            <div className="space-y-8">
               <h3 className="text-[11px] font-black text-[#c5a059] uppercase tracking-[0.5em] flex items-center gap-3">
                  <History size={16} /> Son İşlemler
               </h3>
               <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex items-center justify-between p-4 border-b border-white/5">
                       <div className="flex items-center gap-4">
                          <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center text-green-500">
                             <ArrowUpRight size={16} />
                          </div>
                          <div>
                             <p className="text-[10px] font-bold text-white uppercase tracking-tight">Hizmet Kazanımı</p>
                             <p className="text-[9px] text-white/30 uppercase tracking-widest">Seans Kazanımı</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-sm font-black text-green-500">+{120 * i}</p>
                          <p className="text-[8px] text-white/20 uppercase tracking-widest">May 2026</p>
                       </div>
                    </div>
                  ))}
               </div>
               
               <div className="p-8 bg-white/[0.02] border border-white/5 rounded-3xl space-y-4">
                  <div className="flex items-center gap-3 text-white/40">
                     <ShieldCheck size={18} />
                     <span className="text-[10px] font-black uppercase tracking-[0.2em]">Güvenli Bakiye</span>
                  </div>
                  <p className="text-[9px] text-white/20 font-medium leading-relaxed uppercase tracking-widest">
                    Puanlarınız her takvim yılı sonunda sıfırlanır. Harcanan her 100₺ için 5 Aura Puan kazanırsınız.
                  </p>
                  <button className="flex items-center gap-2 text-[10px] font-black text-[#c5a059] uppercase tracking-[0.2em] hover:gap-4 transition-all">
                    KURALLARI İNCELE <ChevronRight size={14} />
                  </button>
               </div>
            </div>
        </div>

      </div>
    </section>
  );
};
