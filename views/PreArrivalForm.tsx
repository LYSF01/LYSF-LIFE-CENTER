
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Coffee, Music, Sun, Wind, CheckCircle2, ChevronRight, Sparkles } from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { useLanguage } from '../store/LanguageContext';

export const PreArrivalForm: React.FC = () => {
  const { t } = useLanguage();
  const { showToast, addInquiry } = useSalon();
  const [step, setStep] = useState(1);
  const [preferences, setPreferences] = useState({
    coffee: '',
    music: '',
    lighting: 'Soft',
    temperature: '22°C',
    fragrance: 'Baccarat'
  });

  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async () => {
    try {
      await addInquiry({
        type: 'PRE_ARRIVAL',
        name: 'VIP Misafir',
        phone: 'Belirtilmedi',
        email: 'Belirtilmedi',
        subject: 'Giriş Öncesi VIP Formu',
        message: `İçecek: ${preferences.coffee || 'Seçilmedi'}, Müzik: ${preferences.music || 'Seçilmedi'}, Koku: ${preferences.fragrance || 'Seçilmedi'}, Işık: ${preferences.lighting || 'Seçilmedi'}`,
        details: preferences,
        status: 'NEW'
      });
      setIsSubmitted(true);
      showToast("Tercihleriniz kaydedildi. Sizi bekliyoruz!", 'SUCCESS');
    } catch (err) {
      console.error(err);
      showToast("Bir hata oluştu.", 'ERROR');
    }
  };

  const options = {
    coffee: ['Espresso', 'Flat White', 'Türk Kahvesi', 'Bitki Çayı', 'Detoks Suyu'],
    music: ['Deep House', 'Classical', 'Nature Sounds', 'Jazz', 'Silence'],
    lighting: ['Soft Gold', 'Daylight', 'Deep Relax', 'Vibrant'],
    fragrance: ['Baccarat Rouge', 'Sandalwood', 'Lavender', 'Citrus']
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full text-center space-y-8"
        >
          <div className="w-24 h-24 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={48} />
          </div>
          <h2 className="text-4xl font-black italic text-white tracking-tighter">Her Şey Hazır!</h2>
          <p className="text-slate-400 font-medium">Seçimleriniz VIP odanıza uygulandı. L'YSF deneyimi için sabırsızlanıyoruz.</p>
          <button onClick={() => window.location.href = '/'} className="px-12 py-5 bg-[#c5a059] text-black font-black uppercase tracking-widest rounded-2xl hover:scale-105 transition-all">
            Ana Sayfaya Dön
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white py-20 px-6">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10 text-[#c5a059] text-[10px] font-black uppercase tracking-[0.3em] mb-6"
          >
            <Sparkles size={14} /> VIP Pre-Arrival Experience
          </motion.div>
          <h1 className="text-6xl font-black italic tracking-tighter mb-4">{t('prearrival.title')}</h1>
          <p className="text-slate-400 text-lg font-medium">{t('prearrival.subtitle')}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Left Side: Progress & Info */}
          <div className="space-y-8">
            <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 space-y-8">
              <div className="flex items-center gap-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black italic text-xl ${step >= 1 ? 'bg-[#c5a059] text-black' : 'bg-white/10 text-white/40'}`}>1</div>
                <div>
                  <h3 className="font-black italic text-lg uppercase tracking-tight">İçecek Seçimi</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Girişte sizi karşılayacak lezzet</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black italic text-xl ${step >= 2 ? 'bg-[#c5a059] text-black' : 'bg-white/10 text-white/40'}`}>2</div>
                <div>
                  <h3 className="font-black italic text-lg uppercase tracking-tight">Atmosfer & Müzik</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Ruhunuzu dinlendirecek frekans</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black italic text-xl ${step >= 3 ? 'bg-[#c5a059] text-black' : 'bg-white/10 text-white/40'}`}>3</div>
                <div>
                  <h3 className="font-black italic text-lg uppercase tracking-tight">Koku & Işık</h3>
                  <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">Duyularınıza hitap eden detaylar</p>
                </div>
              </div>
            </div>

            <div className="p-8 bg-[#c5a059]/10 rounded-[2.5rem] border border-[#c5a059]/20">
              <p className="text-sm font-bold text-[#c5a059] leading-relaxed italic">
                "Gerçek lüks, siz daha istemeden ihtiyacınız olanın hazır olmasıdır. L'YSF'de her randevu bir seremoniye dönüşür."
              </p>
            </div>
          </div>

          {/* Right Side: Form Content */}
          <div className="bg-white/5 border border-white/10 rounded-[3rem] p-10 relative overflow-hidden">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <Coffee className="text-[#c5a059]" size={32} />
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter">İçecek</h2>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    {options.coffee.map(opt => (
                      <button 
                        key={opt}
                        onClick={() => { setPreferences({...preferences, coffee: opt}); setStep(2); }}
                        className={`p-6 rounded-2xl border text-left transition-all group ${preferences.coffee === opt ? 'bg-[#c5a059] border-[#c5a059] text-black' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-black italic uppercase tracking-widest">{opt}</span>
                          <ChevronRight size={20} className={preferences.coffee === opt ? 'text-black' : 'text-white/20 group-hover:text-white'} />
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <Music className="text-[#c5a059]" size={32} />
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter">Müzik</h2>
                  </div>
                  <div className="grid grid-cols-1 gap-4">
                    {options.music.map(opt => (
                      <button 
                        key={opt}
                        onClick={() => { setPreferences({...preferences, music: opt}); setStep(3); }}
                        className={`p-6 rounded-2xl border text-left transition-all group ${preferences.music === opt ? 'bg-[#c5a059] border-[#c5a059] text-black' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-black italic uppercase tracking-widest">{opt}</span>
                          <ChevronRight size={20} className={preferences.music === opt ? 'text-black' : 'text-white/20 group-hover:text-white'} />
                        </div>
                      </button>
                    ))}
                  </div>
                  <button onClick={() => setStep(1)} className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors">Geri Dön</button>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-8"
                >
                  <div className="flex items-center gap-4 mb-8">
                    <Sun className="text-[#c5a059]" size={32} />
                    <h2 className="text-3xl font-black italic uppercase tracking-tighter">Atmosfer</h2>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-4 block">Işık Seviyesi</label>
                      <div className="grid grid-cols-2 gap-3">
                        {options.lighting.map(opt => (
                          <button 
                            key={opt}
                            onClick={() => setPreferences({...preferences, lighting: opt})}
                            className={`py-4 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${preferences.lighting === opt ? 'bg-[#c5a059] border-[#c5a059] text-black' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-4 block">İmza Koku</label>
                      <div className="grid grid-cols-2 gap-3">
                        {options.fragrance.map(opt => (
                          <button 
                            key={opt}
                            onClick={() => setPreferences({...preferences, fragrance: opt})}
                            className={`py-4 rounded-xl border text-[10px] font-black uppercase tracking-widest transition-all ${preferences.fragrance === opt ? 'bg-[#c5a059] border-[#c5a059] text-black' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={handleSubmit}
                    className="w-full py-6 bg-[#c5a059] text-black font-black uppercase tracking-widest rounded-2xl hover:scale-105 transition-all shadow-2xl shadow-[#c5a059]/20 mt-8"
                  >
                    Deneyimi Onayla
                  </button>
                  <button onClick={() => setStep(2)} className="text-xs font-black uppercase tracking-widest text-white/40 hover:text-white transition-colors block mx-auto">Geri Dön</button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};
