
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, CheckCircle2, Sparkles, Zap, DollarSign, Heart, Users, Package, MessageSquare } from 'lucide-react';
import { useSalon } from '../store/SalonContext';

export const SystemAutoUpdater: React.FC = () => {
  const { applySystemEvolution, systemEvolutions, userSettings } = useSalon();
  const [status, setStatus] = useState<'idle' | 'checking' | 'updating' | 'verifying' | 'completed' | 'showing_notes'>('idle');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');
  const [currentUpdate, setCurrentUpdate] = useState<any>(null);

  useEffect(() => {
    // Initial check after 10 seconds
    const timer = setTimeout(() => {
      if (status === 'idle' && systemEvolutions.length > 0 && userSettings.system?.autoUpdate) {
        startUpdate();
      }
    }, 10000);

    return () => clearTimeout(timer);
  }, [systemEvolutions, userSettings.system?.autoUpdate]);

  const getDomainIcon = (domain: string) => {
    switch (domain) {
      case 'Financial': return <DollarSign size={20} />;
      case 'Wellness': return <Heart size={20} />;
      case 'Staff': return <Users size={20} />;
      case 'Inventory': return <Package size={20} />;
      case 'CustomerExperience': return <MessageSquare size={20} />;
      default: return <RefreshCw size={20} />;
    }
  };

  const startUpdate = async () => {
    if (systemEvolutions.length === 0) return;
    
    // Pick the first available evolution
    const update = systemEvolutions[0];
    if (!update) return;
    setCurrentUpdate(update);
    
    setStatus('checking');
    setMessage('Sistem güncellemeleri kontrol ediliyor...');
    await new Promise(r => setTimeout(r, 3000));

    setStatus('updating');
    setMessage(`Yükleniyor: ${update.title}`);
    
    let p = 0;
    const pInterval = setInterval(() => {
      p += Math.random() * 10;
      if (p >= 100) {
        p = 100;
        clearInterval(pInterval);
        completeUpdate(update);
      }
      setProgress(p);
    }, 200);
  };

  const completeUpdate = async (update: any) => {
    setMessage('Değişiklikler uygulanıyor...');
    await new Promise(r => setTimeout(r, 1500));
    
    setStatus('verifying');
    setMessage('Sistem bütünlüğü doğrulanıyor...');
    await new Promise(r => setTimeout(r, 2000));

    applySystemEvolution(update);
    
    setStatus('completed');
    setMessage('Güncelleme tamamlandı! Yeni özellikler aktif.');
    await new Promise(r => setTimeout(r, 2000));
    setStatus('showing_notes');
  };

  if (status === 'idle') return null;

  return (
    <>
      <div className="fixed bottom-6 right-6 z-[100]">
        <AnimatePresence>
          {status !== 'showing_notes' && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.9 }}
              className="bg-black/90 backdrop-blur-2xl text-white rounded-3xl shadow-[0_20px_50px_rgba(197,160,89,0.15)] border border-[#c5a059]/20 p-6 w-80 overflow-hidden relative"
            >
              <div className="flex items-center gap-4 mb-4">
                <div className={`p-3 rounded-2xl ${status === 'completed' ? 'bg-[#c5a059]/10 text-[#c5a059]' : 'bg-indigo-500/10 text-indigo-400'}`}>
                  {status === 'completed' ? <CheckCircle2 size={20} /> : (
                    currentUpdate?.domain ? getDomainIcon(currentUpdate.domain) : <RefreshCw size={20} className="animate-spin text-[#c5a059]" />
                  )}
                </div>
                <div>
                  <p className="text-[9px] font-black text-[#c5a059] uppercase tracking-widest">
                    {currentUpdate?.domain ? `${currentUpdate.domain} Güncellemesi` : 'L\'YSF AI Engine'}
                  </p>
                  <p className="text-xs font-semibold text-slate-100 truncate">{message}</p>
                </div>
              </div>

              {(status === 'updating' || status === 'checking') && (
                <div className="space-y-2">
                  <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-gradient-to-r from-[#c5a059] to-[#ebd095]"
                      initial={{ width: 0 }}
                      animate={{ width: `${progress}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[8px] font-black text-[#c5a059] uppercase tracking-widest">
                    <span className="animate-pulse">Sistem Optimizasyonu</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                </div>
              )}

              {status === 'completed' && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-[10px] font-black text-amber-400 uppercase tracking-widest"
                >
                  <Sparkles size={12} className="animate-pulse" />
                  Yeni Özellikler Kullanıma Hazır
                </motion.div>
              )}

              <div className="absolute -bottom-4 -right-4 opacity-5 text-amber-500">
                <Zap size={80} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {status === 'showing_notes' && currentUpdate && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#080808] text-white rounded-[3rem] shadow-[0_0_50px_rgba(197,160,89,0.1)] border border-[#c5a059]/20 p-10 w-full max-w-xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-10 opacity-5 text-[#c5a059]"><Sparkles size={120} /></div>
              
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <span className="px-3 py-1 bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/30 text-[9px] font-black uppercase tracking-widest rounded-full">Otonom Evrim</span>
                  <span className="text-[#c5a059]/60 text-[9px] font-black uppercase tracking-widest">{currentUpdate.version || 'v3.5'}</span>
                </div>

                <h2 className="text-3xl md:text-4xl font-light font-serif-luxury italic tracking-tight text-[#c5a059] mb-4">{currentUpdate.title}</h2>
                <p className="text-white/60 font-medium text-sm leading-relaxed mb-8">L'YSF ekosistemi yapay zeka motoru tarafından otonom olarak güncellendi. İşte bu sürümle sunulan yeni ayrıcalıklar:</p>

                <div className="space-y-4 mb-10">
                  <div className="flex items-start gap-4 bg-white/[0.02] p-6 rounded-[2rem] border border-white/5">
                    <div className="mt-1 text-[#c5a059]"><Sparkles size={24} /></div>
                    <div>
                      <p className="text-white font-black text-lg mb-2">{currentUpdate.title}</p>
                      <p className="text-white/40 font-medium text-xs leading-relaxed">{currentUpdate.description}</p>
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[8px] font-black uppercase tracking-widest rounded-lg">
                          Beklenen Etki: {currentUpdate.estimatedImprovement}
                        </span>
                        <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[8px] font-black uppercase tracking-widest rounded-lg">
                          Alan: {currentUpdate.domain}
                        </span>
                        {currentUpdate.impact && (
                          <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[8px] font-black uppercase tracking-widest rounded-lg">
                            Önem: {currentUpdate.impact}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => setStatus('idle')}
                  className="w-full py-5 bg-[#c5a059] hover:bg-white text-black font-black uppercase tracking-[0.2em] text-[10px] transition-all rounded-full shadow-2xl shadow-[#c5a059]/10"
                >
                  SİSTEMİ KULLANMAYA DEVAM ET
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
