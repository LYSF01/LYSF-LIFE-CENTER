
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Settings, Check, X, Info } from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { CookiePreferences } from '../types';

export const CookieConsent: React.FC<{ onLegal?: (modal: string) => void }> = ({ onLegal }) => {
  const { siteConfig, cookiePreferences, updateCookiePreferences } = useSalon();
  const [showDetails, setShowDetails] = useState(false);
  const [tempPrefs, setTempPrefs] = useState<Omit<CookiePreferences, 'consentTimestamp'>>({
    essential: true,
    analytics: true,
    marketing: false,
    functional: true
  });

  if (cookiePreferences) return null;

  const handleAcceptAll = () => {
    updateCookiePreferences({
      essential: true,
      analytics: true,
      marketing: true,
      functional: true,
      consentTimestamp: new Date().toISOString()
    });
  };

  const handleSavePreferences = () => {
    updateCookiePreferences({
      ...tempPrefs,
      essential: true, // Always true
      consentTimestamp: new Date().toISOString()
    });
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-6 left-6 right-6 z-[200] max-w-4xl mx-auto"
      >
        <div className="bg-[#080808] text-white rounded-[2.5rem] shadow-2xl border border-white/5 p-8 md:p-10 flex flex-col gap-8 backdrop-blur-xl">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-[#c5a059]/10 rounded-2xl flex items-center justify-center text-[#c5a059]">
                <Shield size={32} />
              </div>
              <div>
                <h3 className="text-xl font-black uppercase tracking-[0.2em]">{siteConfig.cookies.title}</h3>
                <p className="text-white/50 text-sm font-medium max-w-xl">
                  {siteConfig.cookies.message} 
                  <button onClick={() => onLegal?.('KVKK')} className="text-[#c5a059] hover:underline ml-1">KVKK Aydınlatma Metni</button>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="flex-1 md:flex-none px-6 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest text-white/50 border border-white/5 hover:bg-white/5 transition-all flex items-center justify-center gap-2"
              >
                <Settings size={16} /> Ayarlar
              </button>
              <button
                onClick={handleAcceptAll}
                className="flex-1 md:flex-none px-8 py-4 bg-[#c5a059] text-black rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white transition-all shadow-xl shadow-[#c5a059]/20"
              >
                KABUL ET
              </button>
            </div>
          </div>

          {showDetails && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-white/5 pt-8"
            >
              {[
                { key: 'essential', label: 'Zorunlu', desc: siteConfig.cookies.categories.essential, locked: true },
                { key: 'functional', label: 'Fonksiyonel', desc: siteConfig.cookies.categories.functional, locked: false },
                { key: 'analytics', label: 'Analiz', desc: siteConfig.cookies.categories.analytics, locked: false },
                { key: 'marketing', label: 'Pazarlama', desc: siteConfig.cookies.categories.marketing, locked: false }
              ].map((cookie) => (
                <div key={cookie.key} className="p-5 bg-white/5 rounded-3xl border border-white/5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-black text-[10px] uppercase tracking-widest text-[#c5a059]">{cookie.label}</span>
                    <button
                      disabled={cookie.locked}
                      onClick={() => setTempPrefs({ ...tempPrefs, [cookie.key]: !tempPrefs[cookie.key as keyof typeof tempPrefs] })}
                      className={`w-10 h-6 rounded-full relative transition-all ${tempPrefs[cookie.key as keyof typeof tempPrefs] || cookie.locked ? 'bg-emerald-500' : 'bg-white/10'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-all ${tempPrefs[cookie.key as keyof typeof tempPrefs] || cookie.locked ? 'left-5' : 'left-1'}`} />
                    </button>
                  </div>
                  <p className="text-[10px] text-white/40 font-medium leading-relaxed">{cookie.desc}</p>
                </div>
              ))}
              <div className="lg:col-span-4 flex justify-end">
                 <button
                   onClick={handleSavePreferences}
                   className="px-6 py-3 bg-white text-black rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-[#c5a059] transition-all"
                 >
                   TERCİHLERİ KAYDET
                 </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
