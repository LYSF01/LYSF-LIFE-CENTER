
import React, { useState, useEffect } from 'react';
import { useSalon } from '../store/SalonContext';
import { motion, AnimatePresence } from 'motion/react';
import { UserRole } from '../types';
import { 
  Lock, 
  ArrowRight, 
  Mail, 
  X, 
  ChevronRight, 
  User, 
  Phone,
  Sparkles,
  ShieldCheck
} from 'lucide-react';

interface LoginViewProps {
  onBack?: () => void;
  onAdminAccess?: () => void;
}

export const LoginView: React.FC<LoginViewProps> = ({ onBack, onAdminAccess }) => {
  const { firebaseLogin, firebaseRegister, firebaseResetPassword, showToast } = useSalon();
  const [pass, setPass] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [adminTapCount, setAdminTapCount] = useState(0);

  const handleAdminTap = () => {
    setAdminTapCount(prev => prev + 1);
    if (adminTapCount + 1 >= 7) {
      onAdminAccess?.();
      setAdminTapCount(0);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      if (isResetting) {
        if (!email) {
          showToast('Lütfen e-posta adresinizi girin.', 'ERROR');
          return;
        }
        await firebaseResetPassword(email);
        setIsResetting(false);
      } else if (isRegistering) {
        if (pass.length < 6) {
          showToast('Şifre en az 6 karakter olmalıdır.', 'ERROR');
          return;
        }
        const success = await firebaseRegister(email, pass, { fullName: name, phone: phone });
        if (success) setIsRegistering(false);
      } else {
        await firebaseLogin(email, pass);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 font-['Montserrat'] relative overflow-hidden">
      {/* Luxury Background */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-[#c5a059]/10 blur-[150px] rounded-full" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-indigo-500/5 blur-[150px] rounded-full" />
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-5" />
      </div>

      {onBack && (
        <button
          onClick={onBack}
          className="absolute top-6 left-6 z-20 flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-all font-medium text-sm backdrop-blur-md"
        >
          <X size={18} /> Kapat
        </button>
      )}

      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-2 gap-0 bg-white/[0.02] backdrop-blur-3xl border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl relative z-10">
        
        {/* Left Side: Branding & Welcome */}
        <div className="hidden lg:flex flex-col justify-between p-16 bg-gradient-to-br from-white/[0.05] to-transparent border-r border-white/10">
          <div onClick={handleAdminTap} className="cursor-default select-none">
            <div className="w-16 h-16 bg-[#c5a059] rounded-2xl flex items-center justify-center mb-8 shadow-2xl shadow-[#c5a059]/20">
              <Sparkles size={32} className="text-black" />
            </div>
            <h1 className="text-5xl font-['Cormorant_Garamond'] font-light italic text-white leading-tight mb-4">
              L'YSF <br /> <span className="not-italic font-bold tracking-[0.2em] text-2xl uppercase text-[#c5a059]">VIP Life Center</span>
            </h1>
            <p className="text-white/40 text-sm font-light leading-relaxed max-w-xs">
              Kişiselleştirilmiş lüks deneyiminize hoş geldiniz. Size özel ayrıcalıklar dünyasına adım atın.
            </p>
          </div>

          <div className="space-y-6">
            <div className="flex items-center gap-4 text-white/20">
              <div className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center">
                <ShieldCheck size={18} />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.3em]">Güvenli Erişim Protokolü</span>
            </div>
          </div>
        </div>

        {/* Right Side: Login Form */}
        <div className="p-10 lg:p-20 flex flex-col justify-center bg-white/[0.01]">
          <div className="mb-8 lg:hidden text-center">
            <h2 className="text-4xl font-['Cormorant_Garamond'] font-light italic text-white mb-2">L'YSF VIP</h2>
            <div className="h-px w-16 bg-gradient-to-r from-transparent via-[#c5a059] to-transparent mx-auto" />
          </div>

          <div className="mb-10 text-center lg:text-left">
            <AnimatePresence mode="wait">
              <motion.div
                key={isRegistering ? "reg" : isResetting ? "reset" : "login"}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-4xl font-['Cormorant_Garamond'] font-medium text-white mb-3">
                  {isRegistering ? 'Ayrıcalıklar Dünyasına Adım Atın' : (isResetting ? 'Şifre Sıfırlama' : 'VIP Girişi')}
                </h2>
                <p className="text-white/40 text-sm font-light">
                  {isRegistering 
                    ? 'L\'YSF Life Center\'ın sunduğu eşsiz deneyimlere erişmek için kayıt olun.' 
                    : (isResetting ? 'Sisteme kayıtlı e-posta adresinizi girin.' : 'Kendinize vakit ayırmanın en lüks hali.')}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <AnimatePresence mode="popLayout">
                {isRegistering && !isResetting && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: -20 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: -20 }}
                    className="space-y-4 overflow-hidden"
                  >
                    <div className="relative group">
                      <div className="absolute left-6 top-1/2 -translate-y-1/2 text-[#c5a059] transition-transform group-focus-within:scale-110">
                        <User size={18} strokeWidth={1.5} />
                      </div>
                      <input 
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Ad Soyad"
                        className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white text-sm font-medium outline-none focus:border-[#c5a059]/50 focus:bg-white/[0.05] transition-all placeholder:text-white/10"
                        required={isRegistering}
                      />
                    </div>
                    <div className="relative group">
                      <div className="absolute left-6 top-1/2 -translate-y-1/2 text-[#c5a059] transition-transform group-focus-within:scale-110">
                        <Phone size={18} strokeWidth={1.5} />
                      </div>
                      <input 
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Telefon Numarası"
                        className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white text-sm font-medium outline-none focus:border-[#c5a059]/50 focus:bg-white/[0.05] transition-all placeholder:text-white/10"
                        required={isRegistering}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-[#c5a059] transition-transform group-focus-within:scale-110">
                  <Mail size={18} strokeWidth={1.5} />
                </div>
                <input 
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="E-posta Adresi"
                  className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white text-sm font-medium outline-none focus:border-[#c5a059]/50 focus:bg-white/[0.05] transition-all placeholder:text-white/10"
                  required
                />
              </div>

              {!isResetting && (
                <div className="relative group z-10">
                  <div className="absolute left-6 top-1/2 -translate-y-1/2 text-[#c5a059] transition-transform group-focus-within:scale-110">
                    <Lock size={18} strokeWidth={1.5} />
                  </div>
                  <input 
                    type="password"
                    value={pass}
                    onChange={(e) => setPass(e.target.value)}
                    placeholder="Şifre"
                    className="w-full bg-white/[0.03] border border-white/10 rounded-2xl py-5 pl-16 pr-6 text-white text-sm font-medium outline-none focus:border-[#c5a059]/50 focus:bg-white/[0.05] transition-all placeholder:text-white/10"
                    required={!isResetting}
                  />
                </div>
              )}
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-[#c5a059] text-black font-black text-xs uppercase tracking-[0.3em] py-6 rounded-2xl shadow-2xl shadow-[#c5a059]/20 transition-all flex items-center justify-center gap-4 active:scale-[0.98] hover:bg-[#d4b16a] hover:shadow-[#c5a059]/40 disabled:opacity-50"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
              ) : (
                <>
                  {isResetting ? 'Sıfırlama Gönder' : (isRegistering ? 'Hesap Oluştur' : 'Giriş Yap')}
                  <ArrowRight size={18} strokeWidth={2.5} />
                </>
              )}
            </button>

            <div className="flex flex-col items-center gap-6 pt-6">
              <button 
                type="button"
                onClick={() => { setIsRegistering(!isRegistering); setIsResetting(false); }}
                className="text-white/40 text-[9px] font-bold uppercase tracking-[0.3em] hover:text-[#c5a059] transition-colors relative group"
              >
                {isRegistering ? 'Zaten üyeyim, giriş yap' : 'Henüz üye değil misiniz? Kayıt olun'}
                <div className="absolute -bottom-1 left-0 w-0 h-px bg-[#c5a059]/40 group-hover:w-full transition-all duration-300" />
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Footer Info */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center w-full px-6">
        <p className="text-white/10 text-[8px] font-bold uppercase tracking-[0.5em]">
          L'YSF VIP Life Center © 2026 • Tablet Mode v2.1
        </p>
      </div>
    </div>
  );
};
