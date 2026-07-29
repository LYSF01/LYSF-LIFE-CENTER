
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, CheckCircle, Zap, Sparkles } from 'lucide-react';

export const SystemUpdates: React.FC = () => {
  const [update, setUpdate] = useState<{ title: string; icon: React.ReactNode } | null>(null);

  const updates = [
    { title: "AI Concierge v2.5 Aktif Edildi", icon: <Zap size={14} className="text-[#c5a059]" /> },
    { title: "Longevity Protokolleri Güncellendi", icon: <RefreshCw size={14} className="text-[#c5a059]" /> },
    { title: "VIP Rezervasyon Sistemi Optimize Edildi", icon: <CheckCircle size={14} className="text-[#c5a059]" /> },
    { title: "Yeni Estetik Trendleri Yüklendi", icon: <Sparkles size={14} className="text-[#c5a059]" /> }
  ];

  useEffect(() => {
    const timer = setTimeout(() => {
      const randomUpdate = updates[Math.floor(Math.random() * updates.length)];
      setUpdate(randomUpdate);
      
      const hideTimer = setTimeout(() => {
        setUpdate(null);
      }, 5000);

      return () => clearTimeout(hideTimer);
    }, 3000);

    return () => clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {update && (
        <motion.div
          initial={{ opacity: 0, x: -20, y: 10 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: -20, scale: 0.95 }}
          transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
          className="fixed bottom-8 left-8 z-50 flex items-center gap-4 px-6 py-4 bg-black/40 border border-white/5 rounded-2xl backdrop-blur-3xl shadow-2xl"
        >
          <div className="w-10 h-10 rounded-full bg-[#c5a059]/10 flex items-center justify-center border border-[#c5a059]/20">
            {React.cloneElement(update.icon as React.ReactElement<any>, { size: 16, strokeWidth: 1.5 })}
          </div>
          <div>
            <p className="text-[8px] font-bold uppercase tracking-[0.3em] text-[#c5a059]/60 mb-1">System Intelligence</p>
            <p className="text-[10px] font-semibold text-white/80 tracking-wide">{update.title}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
