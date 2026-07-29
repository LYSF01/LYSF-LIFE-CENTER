
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSalon } from '../store/SalonContext';
import { ShieldCheck, Lock, ArrowRight, Fingerprint, Cpu, ShieldAlert, X } from 'lucide-react';
import { UserRole } from '../types';

interface AdminLoginViewProps {
  onBack: () => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({ onBack }) => {
  const { login, firebaseLogin, showToast } = useSalon();
  const [pass, setPass] = useState('');
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [securityLevel, setSecurityLevel] = useState(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Special validation for admin/staff
      if (!email.includes('@') && email.length > 0) {
        showToast('Geçersiz yetki formatı.', 'ERROR');
        return;
      }

      const success = await firebaseLogin(email, pass);
      if (success) {
        showToast('Yetkili girişi başarılı. Sistem yükleniyor...', 'SUCCESS');
      } else {
        // Fallback to local keys if needed, but with extra check
        if (login(pass)) {
          showToast('Yerel yetki doğrulandı.', 'INFO');
        } else {
          showToast('Yetkisiz erişim denemesi kaydedildi.', 'ERROR');
          setSecurityLevel(prev => prev + 1);
        }
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] flex items-center justify-center p-6 font-['Montserrat'] relative overflow-hidden">
      {/* Matrix-like background effect */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#1e1b4b,transparent)]"></div>
        <div className="grid grid-cols-12 h-full w-full gap-4 opacity-10">
          {Array.from({ length: 144 }).map((_, i) => (
            <div key={i} className="h-full border-r border-white/5"></div>
          ))}
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full relative z-10"
      >
        <button 
          onClick={onBack}
          className="absolute -top-16 left-1/2 -translate-x-1/2 flex items-center gap-2 text-white/20 hover:text-white transition-all font-black text-[10px] uppercase tracking-[0.5em] group"
        >
          <X size={16} className="group-hover:rotate-90 transition-transform" />
          GÜVENLİ ÇIKIŞ
        </button>

        <div className="text-center mb-12">
          <div className="relative inline-block">
            <motion.div 
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 border-2 border-dashed border-indigo-500/30 rounded-full scale-150"
            />
            <div className="w-24 h-24 bg-gradient-to-br from-indigo-600 to-slate-900 rounded-3xl flex items-center justify-center relative z-10 shadow-2xl border border-white/10">
              <ShieldCheck size={40} className="text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-black text-white tracking-[0.2em] mt-8 mb-2 italic">CORE ACCESS</h1>
          <p className="text-indigo-400 text-[10px] font-black uppercase tracking-[0.4em]">Yönetici & Personel Terminali</p>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-3xl border border-white/5 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
          {securityLevel > 2 && (
            <div className="absolute inset-0 bg-rose-500/10 flex items-center justify-center z-50 backdrop-blur-sm">
               <div className="text-center p-8">
                  <ShieldAlert size={48} className="text-rose-500 mx-auto mb-4 animate-bounce" />
                  <h4 className="text-white font-black uppercase tracking-widest">ERİŞİM ENGELLENDİ</h4>
                  <p className="text-rose-400 text-[10px] mt-2">Çok fazla hatalı deneme. Sistem kilitlendi.</p>
                  <button onClick={() => setSecurityLevel(0)} className="mt-6 text-white/40 text-[10px] underline">Sıfırla</button>
               </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-3">
              <label className="text-[9px] font-black text-white/30 uppercase tracking-[0.3em] flex items-center gap-2">
                <Cpu size={12} /> Yetkili Kimliği
              </label>
              <input 
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="E-Mail veya ID"
                className="w-full bg-black/40 border border-white/5 rounded-2xl py-5 px-6 text-white text-lg font-bold outline-none focus:border-indigo-500 transition-all placeholder:text-white/10"
              />
            </div>

            <div className="space-y-3">
              <label className="text-[9px] font-black text-white/30 uppercase tracking-[0.3em] flex items-center gap-2">
                <Lock size={12} /> Güvenlik Anahtarı
              </label>
              <input 
                type="password"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-black/40 border border-white/5 rounded-2xl py-5 px-6 text-white text-lg font-bold outline-none focus:border-indigo-500 transition-all placeholder:text-white/10 tracking-[0.5em]"
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-indigo-600 text-white font-black py-5 rounded-2xl shadow-xl transition-all flex items-center justify-center gap-3 hover:bg-indigo-500 active:scale-95 disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  SİSTEME BAĞLAN <Fingerprint size={20} />
                </>
              )}
            </button>
          </form>
        </div>

        <div className="mt-12 text-center">
          <p className="text-white/10 text-[8px] font-black uppercase tracking-[0.5em]">
            L'YSF VIP LIFE CENTER SECURITY PROTOCOL v4.0
          </p>
        </div>
      </motion.div>
    </div>
  );
};
