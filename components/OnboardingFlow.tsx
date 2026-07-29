
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  User, 
  CheckCircle2, 
  ChevronRight, 
  Rocket, 
  Heart,
  Camera,
  ArrowRight,
  X
} from 'lucide-react';
import { useSalon } from '../store/SalonContext';

interface OnboardingFlowProps {
  isOpen: boolean;
  onComplete: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ isOpen, onComplete }) => {
  const { currentUser, updateUserProfile, showToast } = useSalon();
  const [step, setStep] = useState<'welcome' | 'profile' | 'success'>('welcome');
  const [formData, setFormData] = useState({
    displayName: currentUser?.displayName || '',
    bio: '',
    phone: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (currentUser?.displayName) {
      setFormData(prev => ({ ...prev, displayName: currentUser.displayName || '' }));
    }
  }, [currentUser]);

  if (!isOpen) return null;

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await updateUserProfile({ displayName: formData.displayName });
      // In a real app, we'd save bio/phone to a users collection in Firestore
      setStep('success');
    } catch (error) {
      showToast('Profil güncellenirken bir hata oluştu.', 'ERROR');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-900/90 backdrop-blur-xl p-4">
      <AnimatePresence mode="wait">
        {step === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 1.1, y: -20 }}
            className="bg-white w-full max-w-2xl rounded-[3rem] p-12 shadow-2xl text-center relative overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 via-purple-500 to-rose-500"></div>
            
            <button 
              onClick={onComplete}
              className="absolute top-6 right-6 p-3 text-slate-400 hover:text-rose-500 transition-colors"
              title="Atla"
            >
              <X size={24} />
            </button>

            <div className="w-24 h-24 bg-indigo-50 text-indigo-600 rounded-[2rem] flex items-center justify-center mx-auto mb-8 animate-bounce">
              <Rocket size={48} />
            </div>

            <h2 className="text-4xl font-black italic text-slate-900 tracking-tighter mb-4">
              L'YSF Elite OS'e Hoş Geldiniz!
            </h2>
            <p className="text-slate-500 font-medium text-lg mb-10 leading-relaxed">
              İşletmenizi dijital çağın ötesine taşımaya hazır mısınız? Sizin için her şeyi hazırladık. Başlamadan önce profilinizi kişiselleştirelim.
            </p>

            <button
              onClick={() => setStep('profile')}
              className="group flex items-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-indigo-600 transition-all shadow-xl shadow-slate-900/20 mx-auto"
            >
              Hadi Başlayalım
              <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>

            {/* Decorative elements */}
            <div className="absolute -bottom-10 -left-10 opacity-5 text-slate-900">
              <Sparkles size={200} />
            </div>
          </motion.div>
        )}

        {step === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            className="bg-white w-full max-w-2xl rounded-[3rem] p-12 shadow-2xl relative overflow-hidden"
          >
            <div className="flex items-center gap-4 mb-8">
              <div className="p-4 bg-rose-50 text-rose-500 rounded-2xl">
                <User size={24} />
              </div>
              <div className="flex-1">
                <h3 className="text-2xl font-black italic text-slate-900">Profilini Oluştur</h3>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Adım 1 / 2</p>
              </div>
              <button 
                onClick={onComplete}
                className="p-3 text-slate-300 hover:text-rose-500 transition-colors"
                title="Şimdi Değil"
              >
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Ad Soyad</label>
                <input
                  type="text"
                  required
                  value={formData.displayName}
                  onChange={e => setFormData({ ...formData, displayName: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none font-bold text-slate-900 transition-all"
                  placeholder="Örn: Ahmet Yılmaz"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Telefon Numarası</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none font-bold text-slate-900 transition-all"
                  placeholder="05xx xxx xx xx"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Kısa Biyografi</label>
                <textarea
                  value={formData.bio}
                  onChange={e => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-indigo-100 outline-none font-bold text-slate-900 transition-all h-32 resize-none"
                  placeholder="Kendinizden kısaca bahsedin..."
                />
              </div>

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-emerald-500 disabled:bg-slate-300 transition-all shadow-xl flex items-center justify-center gap-3"
                >
                  {isSubmitting ? 'Kaydediliyor...' : 'Profilimi Kaydet'}
                  <ArrowRight size={20} />
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {step === 'success' && (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-2xl rounded-[3rem] p-12 shadow-2xl text-center relative overflow-hidden"
          >
            <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-[2rem] flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 size={48} />
            </div>

            <h2 className="text-4xl font-black italic text-slate-900 tracking-tighter mb-4">
              Harika Görünüyorsun!
            </h2>
            <p className="text-slate-500 font-medium text-lg mb-10 leading-relaxed">
              Profilin hazır. Şimdi sana L'YSF Life Center'ın büyüleyici dünyasını gezdirelim. Hazır mısın?
            </p>

            <button
              onClick={onComplete}
              className="group flex items-center gap-3 px-10 py-5 bg-emerald-500 text-white rounded-2xl font-black uppercase tracking-widest text-sm hover:bg-emerald-600 transition-all shadow-xl shadow-emerald-500/20 mx-auto"
            >
              Tura Başla
              <Sparkles size={20} className="animate-pulse" />
            </button>

            {/* Confetti simulation with CSS */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
               {[...Array(20)].map((_, i) => (
                 <motion.div
                   key={i}
                   initial={{ y: -20, x: Math.random() * 600, opacity: 1 }}
                   animate={{ y: 600, opacity: 0 }}
                   transition={{ duration: 2 + Math.random() * 2, repeat: Infinity, delay: Math.random() * 5 }}
                   className={`absolute w-2 h-2 rounded-full ${['bg-rose-400', 'bg-indigo-400', 'bg-emerald-400', 'bg-amber-400'][Math.floor(Math.random() * 4)]}`}
                 />
               ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
