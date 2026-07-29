
import React from 'react';
import { motion } from 'motion/react';
import { useSalon } from '../store/SalonContext';
import { 
  Instagram, 
  MessageCircle, 
  MapPin, 
  Calendar, 
  ShoppingBag, 
  User, 
  Heart, 
  Globe,
  ArrowRight,
  Sparkles,
  Zap
} from 'lucide-react';
import { AIConcierge } from '../components/AIConcierge';
import { SystemUpdates } from '../components/SystemUpdates';

interface LinkBioPageProps {
  onLogin: () => void;
}

const LinkButton: React.FC<{ 
  icon: React.ReactNode; 
  title: string; 
  subtitle?: string; 
  onClick?: () => void; 
  href?: string;
  primary?: boolean;
  delay?: number;
}> = ({ icon, title, subtitle, onClick, href, primary, delay = 0 }) => {
  const content = (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
      whileHover={{ 
        scale: 1.01, 
        backgroundColor: primary ? '#d4b16a' : 'rgba(255, 255, 255, 0.06)',
        borderColor: primary ? '#d4b16a' : 'rgba(255, 255, 255, 0.2)'
      }}
      whileTap={{ scale: 0.99 }}
      className={`w-full p-6 rounded-[2rem] flex items-center gap-6 transition-all border backdrop-blur-xl ${
        primary 
          ? 'bg-[#c5a059] border-[#c5a059] text-black shadow-2xl shadow-[#c5a059]/20' 
          : 'bg-white/[0.02] border-white/5 text-white shadow-sm'
      }`}
    >
      <div className={`p-3.5 rounded-2xl ${primary ? 'bg-black/5' : 'bg-white/5'} flex items-center justify-center`}>
        {React.cloneElement(icon as React.ReactElement<any>, { size: 18, strokeWidth: 1.5 })}
      </div>
      <div className="flex-1 text-left">
        <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] leading-none mb-1.5">{title}</h3>
        {subtitle && <p className={`text-[9px] font-medium uppercase opacity-40 tracking-[0.15em]`}>{subtitle}</p>}
      </div>
      <div className={`opacity-30 group-hover:opacity-100 transition-opacity`}>
        <ArrowRight size={14} strokeWidth={1.5} />
      </div>
    </motion.div>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="w-full block group">
        {content}
      </a>
    );
  }

  return (
    <button onClick={onClick} className="w-full block group">
      {content}
    </button>
  );
};

export const LinkBioPage: React.FC<LinkBioPageProps> = ({ onLogin }) => {
  const { mediaSettings } = useSalon();
  const [timeOfDay, setTimeOfDay] = React.useState<'day' | 'night'>('day');

  React.useEffect(() => {
    const hour = new Date().getHours();
    setTimeOfDay(hour >= 6 && hour < 18 ? 'day' : 'night');
  }, []);
  
  return (
    <div className={`min-h-screen ${timeOfDay === 'day' ? 'bg-[#080808]' : 'bg-[#040404]'} text-white font-['Montserrat'] selection:bg-[#c5a059] selection:text-black flex flex-col items-center px-6 py-24 overflow-x-hidden relative transition-colors duration-1000`}>
      {/* Immersive Background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className={`absolute top-[-10%] left-[-5%] w-[70%] h-[70%] ${timeOfDay === 'day' ? 'bg-[#c5a059]/12' : 'bg-[#c5a059]/8'} blur-[160px] rounded-full animate-pulse transition-colors duration-1000`} />
        <div className={`absolute bottom-[-10%] right-[-5%] w-[70%] h-[70%] ${timeOfDay === 'day' ? 'bg-amber-500/3' : 'bg-indigo-500/3'} blur-[160px] rounded-full transition-colors duration-1000`} />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03] mix-blend-overlay" />
        <div className="absolute top-[20%] left-[50%] -translate-x-1/2 w-[120%] h-[100%] bg-gradient-to-b from-transparent via-[#c5a059]/3 to-transparent blur-[100px]" />
      </div>

      {/* Header */}
      <div className="relative z-10 flex flex-col items-center text-center mb-20">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, ease: [0.23, 1, 0.32, 1] }}
          className="relative mb-12"
        >
          <div className="w-36 h-36 rounded-full bg-gradient-to-br from-[#c5a059]/40 via-[#f5d089]/20 to-[#8e6d3d]/40 p-[1px] shadow-2xl">
            <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden p-1">
               <img 
                 src={mediaSettings.logoUrl || "https://picsum.photos/seed/luxury/200/200"} 
                 alt="L'YSF Logo" 
                 className="w-full h-full object-cover rounded-full"
               />
            </div>
          </div>
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-6 border border-white/5 rounded-full border-dashed opacity-50"
          />
          <motion.div 
            animate={{ rotate: -360 }}
            transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
            className="absolute -inset-10 border border-[#c5a059]/10 rounded-full border-dashed opacity-30"
          />
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          <h1 className="text-6xl font-['Cormorant_Garamond'] font-light italic text-white tracking-tight mb-4">
            L'YSF
          </h1>
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="h-px w-8 bg-gradient-to-r from-transparent to-[#c5a059]/40" />
            <span className="font-bold text-xs tracking-[0.5em] uppercase text-[#c5a059]">VIP Life Center</span>
            <div className="h-px w-8 bg-gradient-to-l from-transparent to-[#c5a059]/40" />
          </div>
        </motion.div>
        
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-[9px] font-semibold text-white/30 uppercase tracking-[0.7em] mb-8"
        >
          Exclusive VIP Experience
        </motion.p>

        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex items-center gap-3 px-6 py-2.5 bg-white/[0.03] rounded-full border border-white/5 backdrop-blur-xl"
        >
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_12px_rgba(16,185,129,0.4)] animate-pulse" />
          <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-white/60">Şu An Açık • VIP Hizmet</span>
        </motion.div>
      </div>

      {/* Links Container */}
      <div className="relative z-10 w-full max-w-md space-y-6">
        {/* Smart Recommendation Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 1, ease: [0.23, 1, 0.32, 1] }}
          className="w-full p-8 rounded-[2.5rem] bg-gradient-to-br from-[#c5a059]/10 via-transparent to-transparent border border-[#c5a059]/20 backdrop-blur-2xl mb-10 overflow-hidden relative group"
        >
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-[#c5a059]/5 blur-3xl rounded-full group-hover:bg-[#c5a059]/10 transition-colors duration-700" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-[#c5a059]/10 rounded-lg">
                <Sparkles size={12} className="text-[#c5a059]" />
              </div>
              <span className="text-[9px] font-bold uppercase tracking-[0.4em] text-[#c5a059]/80">Günün VIP Önerisi</span>
            </div>
            <h2 className="text-2xl font-['Cormorant_Garamond'] font-bold italic mb-3 leading-tight">Longevity Detox Protokolü</h2>
            <p className="text-[10px] text-white/40 leading-relaxed mb-6 uppercase tracking-[0.15em] font-medium">
              Hücresel yenilenme ve derin arınma için size özel hazırlanan protokolümüzü keşfedin.
            </p>
            <button 
              onClick={onLogin}
              className="group/btn relative px-7 py-3 overflow-hidden rounded-full transition-all duration-300"
            >
              <div className="absolute inset-0 bg-white group-hover/btn:bg-[#c5a059] transition-colors duration-300" />
              <span className="relative z-10 text-black text-[9px] font-bold uppercase tracking-[0.3em] group-hover/btn:text-white transition-colors duration-300">Detayları Gör</span>
            </button>
          </div>
        </motion.div>

        <LinkButton 
          primary
          icon={<Calendar />}
          title="Online Randevu"
          subtitle="Hemen Seansınızı Planlayın"
          onClick={onLogin}
          delay={0.9}
        />
        
        <LinkButton 
          icon={<User />}
          title="Üye Girişi"
          subtitle="Ayrıcalıklı Dünyanıza Erişin"
          onClick={onLogin}
          delay={1.0}
        />

        <LinkButton 
          icon={<ShoppingBag />}
          title="L'YSF E-Boutique"
          subtitle="Küratörlüğünü Yaptığımız Ürünler"
          href="#"
          delay={1.1}
        />

        <LinkButton 
          icon={<Heart />}
          title="Wellness & Spa"
          subtitle="Longevity Protokollerimiz"
          href="#"
          delay={1.2}
        />

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="pt-12 pb-6 flex items-center gap-6"
        >
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
          <p className="text-[9px] font-bold text-white/15 uppercase tracking-[0.6em]">İletişim</p>
          <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
        </motion.div>

        <LinkButton 
          icon={<Instagram />}
          title="Instagram"
          subtitle="@lysfvip - Estetik & Yaşam"
          href="https://instagram.com"
          delay={1.4}
        />

        <LinkButton 
          icon={<MessageCircle />}
          title="WhatsApp VIP"
          subtitle="Kişisel Asistanınıza Bağlanın"
          href="https://wa.me/905515049902"
          delay={1.5}
        />

        <LinkButton 
          icon={<MapPin />}
          title="Yol Tarifi"
          subtitle="VIP Konumumuza Ulaşın"
          href="https://maps.google.com"
          delay={1.6}
        />
      </div>

      {/* Footer */}
      <div className="relative z-10 mt-32 text-center">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="flex flex-col items-center gap-6"
        >
          <div className="flex items-center justify-center gap-4">
            <div className="h-px w-10 bg-gradient-to-r from-transparent to-white/5" />
            <Sparkles size={14} className="text-[#c5a059]/40" />
            <div className="h-px w-10 bg-gradient-to-l from-transparent to-white/5" />
          </div>
          <div className="space-y-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.6em] text-white/30 block">The Art of Longevity</span>
            <p className="text-[8px] font-medium uppercase tracking-[0.4em] text-white/10">© 2026 L'YSF VIP LIFE CENTER</p>
          </div>
        </motion.div>
      </div>

      <AIConcierge />
      <SystemUpdates />
    </div>
  );
};
