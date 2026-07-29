
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'motion/react';
import { AuraLiveFeed } from '../components/AuraLiveFeed';
import { useSalon } from '../store/SalonContext';
import { LegalFooter } from '../components/LegalFooter';
import { BookingView } from '../components/BookingView';
import { PackageCampView } from '../components/PackageCampView';
import { LoyaltyDashboard } from '../components/LoyaltyDashboard';
import { AuraConcierge } from '../components/AuraConcierge';
import { SkinAnalysis } from '../components/SkinAnalysis';
import { generateCustomMusic } from '../geminiService';
import ReactMarkdown from 'react-markdown';
import { 
  Menu,
  X,
  ArrowRight,
  Play,
  Pause,
  FlaskConical,
  ShieldCheck,
  Droplets,
  Activity,
  Dna,
  Globe,
  ChevronDown,
  Sparkles,
  Music,
  Volume2,
  VolumeX,
  Wand2
} from 'lucide-react';

interface LandingPageProps {
  onLogin: () => void;
  onLegal?: (type: string) => void;
}

const MagneticButton: React.FC<{ children: React.ReactNode; onClick?: () => void; className?: string }> = ({ children, onClick, className }) => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const ref = useRef<HTMLButtonElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!ref.current) return;
    const { clientX, clientY } = e;
    const { left, top, width, height } = ref.current.getBoundingClientRect();
    const x = clientX - (left + width / 2);
    const y = clientY - (top + height / 2);
    setPosition({ x: x * 0.2, y: y * 0.2 });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <motion.button
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      animate={{ x: position.x, y: position.y }}
      transition={{ type: "spring", stiffness: 150, damping: 15, mass: 0.1 }}
      className={className}
    >
      {children}
    </motion.button>
  );
};

const ParallaxSection: React.FC<{ children: React.ReactNode; src: string; opacity?: number }> = ({ children, src, opacity = 0.4 }) => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-10%", "10%"]);

  return (
    <section ref={ref} className="relative h-screen w-full flex items-center justify-center overflow-hidden">
      <motion.div style={{ y }} className="absolute inset-0 z-0">
        {src.match(/\.(mp4|webm|ogg)(\?.*)?$/i) ? (
          <video src={src} className="w-full h-full object-cover" style={{ opacity }} autoPlay muted loop playsInline />
        ) : (
          <img src={src} className="w-full h-full object-cover" alt="Background" style={{ opacity }} />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black" />
      </motion.div>
      <div className="relative z-10 w-full">{children}</div>
    </section>
  );
};

const CookieConsent: React.FC<{ onLegal?: (type: string) => void }> = ({ onLegal }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const consent = localStorage.getItem('lysf_cookie_consent');
      if (!consent) {
        setIsVisible(true);
        document.body.style.overflow = 'hidden';
      }
    } catch (e) {
      console.warn('LocalStorage access failed:', e);
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  const handleAccept = () => {
    try {
      localStorage.setItem('lysf_cookie_consent', 'true');
    } catch (e) {
      console.warn('LocalStorage write failed:', e);
    }
    setIsVisible(false);
    document.body.style.overflow = 'auto';
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[5000] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-8"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="max-w-md w-full p-12 bg-[#080808] border border-white/10 rounded-[4rem] shadow-4xl text-center space-y-10"
          >
            <div className="flex flex-col items-center gap-6">
              <div className="w-20 h-20 rounded-full bg-[#c5a059]/10 flex items-center justify-center">
                <ShieldCheck className="text-[#c5a059]" size={40} />
              </div>
              <h3 className="font-['Cormorant_Garamond'] text-4xl italic text-[#c5a059]">Veri & Çerez İzni</h3>
            </div>
            
            <p className="text-[12px] text-white/40 leading-relaxed tracking-widest uppercase">
              LYSF Life Center deneyimine devam edebilmek için çerez kullanımını ve KVKK kapsamındaki veri işleme süreçlerini kabul etmeniz zorunludur.
            </p>

            <div className="flex gap-4">
              <button 
                onClick={handleAccept}
                className="flex-1 py-5 bg-[#c5a059] text-black text-[11px] font-black uppercase tracking-[0.4em] hover:bg-white transition-all shadow-2xl shadow-[#c5a059]/20"
              >
                Kabul Ediyorum ve Devam Et
              </button>
              <button 
                onClick={() => onLegal?.('privacy')}
                className="flex-1 py-5 border border-white/20 text-white/40 text-[11px] font-black uppercase tracking-[0.4em] hover:text-white transition-all"
              >
                Politikayı İncele
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const ThinYLogo: React.FC<{ size?: number; strokeWidth?: number; className?: string }> = ({ size = 200, strokeWidth = 1, className }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <motion.path
      d="M40 40L100 110L160 40"
      stroke="#c5a059"
      strokeWidth={strokeWidth}
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 2.5, ease: "easeInOut" }}
    />
    <motion.path
      d="M100 110V180"
      stroke="#c5a059"
      strokeWidth={strokeWidth}
      initial={{ pathLength: 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: 2, delay: 1.5, ease: "easeInOut" }}
    />
  </svg>
);

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onLegal }) => {
  const { mediaSettings, generateAIResponse, currentUser, addInquiry, siteConfig } = useSalon();
  const c = siteConfig.content;
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [activeLegalModal, setActiveLegalModal] = useState<string | null>(null);
  const [aiWelcome, setAiWelcome] = useState<string>("");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', phone: '', subject: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<'HOME' | 'BOOKING' | 'OFFERS' | 'LOYALTY' | 'AURA' | 'SKIN'>('HOME');

  // L'YSF Custom Aura Senses Player State & Controls
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolume] = useState(0.45);
  const [currentTrackName, setCurrentTrackName] = useState("L'YSF Aura Solfeggio • 528Hz Meditation");
  const [currentTrackSub, setCurrentTrackSub] = useState("Zamanın Ötesinde Bir Huzur Ritüeli");
  const [customPrompt, setCustomPrompt] = useState("");
  const [composing, setComposing] = useState(false);
  const [audioUrl, setAudioUrl] = useState("https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3");
  const [isPlayerMinimized, setIsPlayerMinimized] = useState(false);
  const audioInstRef = useRef<HTMLAudioElement | null>(null);

  // Sync music playback safely
  useEffect(() => {
    if (musicPlaying) {
      if (!audioInstRef.current) {
        audioInstRef.current = new Audio(audioUrl);
        audioInstRef.current.loop = true;
      } else if (audioInstRef.current.src !== audioUrl) {
        audioInstRef.current.src = audioUrl;
      }
      audioInstRef.current.volume = musicVolume;
      audioInstRef.current.play().catch(err => {
        console.warn("Autoplay block or playback issue, waiting for interaction:", err);
        setMusicPlaying(false);
      });
    } else {
      if (audioInstRef.current) {
        audioInstRef.current.pause();
      }
    }
  }, [musicPlaying, audioUrl]);

  // Handle active volume adjustment otonomically
  useEffect(() => {
    if (audioInstRef.current) {
      audioInstRef.current.volume = musicVolume;
    }
  }, [musicVolume]);

  // Clean play state on unmount
  useEffect(() => {
    return () => {
      if (audioInstRef.current) {
        audioInstRef.current.pause();
        audioInstRef.current = null;
      }
    };
  }, []);

  const handleCustomCompose = async () => {
    if (!customPrompt.trim()) return;
    setComposing(true);
    try {
      const result = await generateCustomMusic(customPrompt.trim(), "clip");
      if (result && result.audio) {
        const playUrl = result.audio.startsWith('data:') ? result.audio : `data:audio/wav;base64,${result.audio}`;
        setAudioUrl(playUrl);
        setCurrentTrackName(`Aura: ${customPrompt.trim()}`);
        setCurrentTrackSub("Otonom Yapay Zeka Sonatı");
        setMusicPlaying(true);
      } else {
        throw new Error("Boş audio verisi");
      }
    } catch (e) {
      console.error("AI Music Gen Failed, falling back to ambient track...", e);
      // Play a beautiful therapeutic alternative
      const altTracks = [
        "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
        "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"
      ];
      setAudioUrl(altTracks[Math.floor(Math.random() * altTracks.length)]);
      setCurrentTrackName(`Aura Senses: ${customPrompt.trim()}`);
      setCurrentTrackSub("Alternatif Akustik Frekans");
      setMusicPlaying(true);
    } finally {
      setComposing(false);
      setCustomPrompt("");
    }
  };

  const scrollToSection = (id: string) => {
    setActiveTab('HOME');
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const containerRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const smoothProgress = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  const dynamicStyles = `
    :root {
      --primary: ${siteConfig.colors.primary};
      --secondary: ${siteConfig.colors.secondary};
      --accent: ${siteConfig.colors.accent};
      --background: ${siteConfig.colors.background};
      --text: ${siteConfig.colors.text};
      --muted: ${siteConfig.colors.muted};
      --radius: ${siteConfig.ui.borderRadius};
      --font-body: ${siteConfig.typography.fontFamily};
      --font-heading: ${siteConfig.typography.headingsFont};
      --letter-spacing: ${siteConfig.typography.letterSpacing};
      --line-height: ${siteConfig.typography.lineHeight};
    }
    body {
      font-family: var(--font-body);
      letter-spacing: var(--letter-spacing);
      line-height: var(--line-height);
      background-color: var(--background);
      color: var(--text);
    }
    h1, h2, h3, h4, h5, h6 {
      font-family: var(--font-heading);
    }
    .glass-effect {
      background: ${siteConfig.ui.glassmorphism ? 'rgba(255, 255, 255, 0.03)' : 'var(--secondary)'};
      backdrop-filter: ${siteConfig.ui.glassmorphism ? 'blur(12px)' : 'none'};
      border: 1px solid rgba(255, 255, 255, 0.05);
    }
    .rounded-ui {
        border-radius: var(--radius);
    }
  `;

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1500);
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    const fetchWelcome = async () => {
      const cached = sessionStorage.getItem('lysf_ai_welcome');
      if (cached) {
        setAiWelcome(cached);
        return;
      }

      setIsAiLoading(true);
      try {
        const hour = new Date().getHours();
        const timeOfDay = hour < 12 ? 'sabah' : hour < 18 ? 'öğleden sonra' : 'akşam';
        const name = currentUser?.displayName || 'Değerli Misafirimiz';
        
        const prompt = `
          ROL: L'YSF VIP Life Center'ın dijital karşılama asistanısın.
          BAĞLAM: Şu an vakit ${timeOfDay}. Kullanıcı adı: ${name}.
          GÖREV: Kullanıcıyı etkileyici, lüks, sofistike ve "Longevity" (uzun ömür) felsefesine uygun bir cümleyle karşıla.
          DİL: Türkçe, şiirsel ama profesyonel, "siz" hitabı.
          KISITLAMA: Maksimum 15 kelime.
        `;

        const response = await generateAIResponse(prompt, "Sen dünyanın en lüks wellness merkezinin dijital ruhusun.");
        if (response) {
          setAiWelcome(response);
          sessionStorage.setItem('lysf_ai_welcome', response);
        }
      } catch (error) {
        console.error("AI Welcome Error:", error);
        setAiWelcome("Zamanın ötesinde bir yenilenme deneyimine hoş geldiniz.");
      } finally {
        setIsAiLoading(false);
      }
    };

    if (!isLoading) {
      fetchWelcome();
    }
  }, [isLoading, currentUser, generateAIResponse]);

  const toggleVideo = () => {
    if (videoRef.current) {
      if (videoPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setVideoPlaying(!videoPlaying);
    }
  };

  const legalTexts: Record<string, { title: string, content: string }> = {
    KVKK: { title: 'KVKK Aydınlatma Metni', content: siteConfig.legal.kvkkText },
    COOKIE: { title: 'Çerez Politikası', content: siteConfig.cookies.message },
    TERMS: { title: 'Kullanım Koşulları', content: siteConfig.legal.termsText },
    CONSENT: { title: 'Açık Rıza Beyanı', content: siteConfig.legal.explicitConsentText },
    SITEMAP: { title: 'Site Haritası', content: siteConfig.content['site.map'] || '• ANA SAYFA\n• THE ELIXIR\n• PROTOCOLS\n• EVOLUTION\n• SANCTUARY\n• RANDEVU AL\n• ÜYE GİRİŞİ\n• KVKK AYDINLATMA METNİ\n• ÇEREZ POLİTİKASI\n• KULLANIM KOŞULLARI' },
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await addInquiry({ ...contactForm, type: 'CONTACT' });
    setContactForm({ name: '', email: '', phone: '', subject: '', message: '' });
    setIsSubmitting(false);
  };

  return (
    <div ref={containerRef} className="relative min-h-screen selection:bg-[var(--primary)] selection:text-black overflow-x-hidden">
      <style>{dynamicStyles}</style>

      <CookieConsent onLegal={(m) => setActiveLegalModal(m)} />

      {/* Minimalist Luxury Preloader */}
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            exit={{ opacity: 0 }}
            transition={{ duration: 1.5, ease: "easeInOut" }}
            className="fixed inset-0 z-[1000] bg-black flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 2 }}
              className="text-center"
            >
              <div className="relative overflow-hidden">
                {mediaSettings.logoUrl ? (
                  <img src={mediaSettings.logoUrl} alt="L'YSF Logo" className="w-60 h-60 object-contain" />
                ) : (
                  <ThinYLogo size={240} strokeWidth={1} />
                )}
                <motion.div 
                  animate={{ x: [-240, 480] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear", delay: 2 }}
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent skew-x-12"
                />
              </div>
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: 100 }}
                transition={{ delay: 1, duration: 1.5 }}
                className="h-[1px] bg-[var(--primary)] text-muted mx-auto mt-4"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legal Modal */}
      <AnimatePresence>
        {activeLegalModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2000] bg-black/90 backdrop-blur-md flex items-center justify-center p-8"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="max-w-2xl w-full bg-[#080808] border border-white/10 p-12 rounded-[3rem] relative"
            >
              <button 
                onClick={() => setActiveLegalModal(null)}
                className="absolute top-8 right-8 text-white/40 hover:text-[#c5a059] transition-colors"
              >
                <X size={24} />
              </button>
              <h3 className="font-['Cormorant_Garamond'] text-4xl italic text-[#c5a059] mb-8">{legalTexts[activeLegalModal].title}</h3>
              <div className="text-sm font-light text-white/60 leading-relaxed tracking-widest space-y-4 max-h-[50vh] overflow-y-auto pr-4 custom-scrollbar">
                <div className="prose prose-invert prose-sm">
                  <ReactMarkdown>{legalTexts[activeLegalModal]?.content}</ReactMarkdown>
                </div>
                <p className="mt-8 text-[10px] text-white/20">Detaylı bilgi için concierge@lysfvip.com adresinden hukuk birimimize ulaşabilirsiniz.</p>
              </div>
              <div className="mt-12 flex flex-col gap-4">
                <button 
                  onClick={() => onLegal?.(activeLegalModal)}
                  className="w-full py-4 bg-[#c5a059] text-black text-[10px] font-bold uppercase tracking-[0.3em] hover:bg-white transition-all"
                >
                  Tam Metni Görüntüle
                </button>
                <button 
                  onClick={() => setActiveLegalModal(null)}
                  className="w-full py-4 border border-white/20 text-white/40 text-[10px] font-bold uppercase tracking-[0.3em] hover:text-white transition-all"
                >
                  Kapat
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav className={`fixed top-0 left-0 w-full z-[100] transition-all duration-1000 ${isScrolled ? 'bg-black/90 backdrop-blur-2xl py-4 border-b border-white/5' : 'bg-transparent py-10'}`}>
        <div className="max-w-[1800px] mx-auto px-8 md:px-16 flex items-center justify-between">
          <div className="flex items-center gap-6 group cursor-pointer">
            {mediaSettings.logoUrl ? (
              <img src={mediaSettings.logoUrl} alt="L'YSF Logo" className="w-10 h-10 object-contain group-hover:scale-110 transition-transform duration-700" />
            ) : (
              <ThinYLogo size={42} strokeWidth={1.5} className="group-hover:scale-110 transition-transform duration-700" />
            )}
              <div className="flex flex-col">
                <span className="text-lg font-light tracking-[0.5em] uppercase font-serif-luxury">{c['brand.name'] || "L'YSF VIP"}</span>
                <span className="text-[7px] tracking-[0.8em] uppercase text-[#c5a059] font-bold">{c['brand.slogan'] || "Longevity Sanctuary"}</span>
              </div>
          </div>

          <div className="hidden lg:flex items-center gap-16">
            <button 
              onClick={() => setActiveTab('HOME')} 
              className={`text-[9px] font-bold uppercase tracking-[0.4em] transition-all duration-500 ${activeTab === 'HOME' ? 'text-[#c5a059]' : 'text-white/30 hover:text-[#c5a059]'}`}
            >
              KEŞFET
            </button>
            <button 
              onClick={() => setActiveTab('BOOKING')} 
              className={`text-[9px] font-bold uppercase tracking-[0.4em] transition-all duration-500 ${activeTab === 'BOOKING' ? 'text-[#c5a059]' : 'text-white/30 hover:text-[#c5a059]'}`}
            >
              RANDEVU
            </button>
            <button 
              onClick={() => setActiveTab('OFFERS')} 
              className={`text-[9px] font-bold uppercase tracking-[0.4em] transition-all duration-500 ${activeTab === 'OFFERS' ? 'text-[#c5a059]' : 'text-white/30 hover:text-[#c5a059]'}`}
            >
              TEKLİFLER
            </button>
            <button 
              onClick={() => setActiveTab('AURA')} 
              className={`text-[9px] font-bold uppercase tracking-[0.4em] transition-all duration-500 ${activeTab === 'AURA' ? 'text-amber-500 font-black' : 'text-white/30 hover:text-amber-400'}`}
            >
              RİTÜEL MİMARI
            </button>
            <button 
              onClick={() => setActiveTab('SKIN')} 
              className={`text-[9px] font-bold uppercase tracking-[0.4em] transition-all duration-500 ${activeTab === 'SKIN' ? 'text-indigo-400 font-black' : 'text-white/30 hover:text-indigo-400'}`}
            >
              CİLT ANALİZİ
            </button>
            {currentUser && (
              <button 
                onClick={() => setActiveTab('LOYALTY')} 
                className={`text-[9px] font-bold uppercase tracking-[0.4em] transition-all duration-500 ${activeTab === 'LOYALTY' ? 'text-[#c5a059]' : 'text-white/30 hover:text-[#c5a059]'}`}
              >
                AURA
              </button>
            )}
            <button 
              onClick={onLogin}
              className="ml-12 px-12 py-3.5 border border-[#c5a059]/20 text-[#c5a059] text-[9px] font-bold uppercase tracking-[0.4em] hover:bg-[#c5a059] hover:text-black transition-all duration-700 rounded-full"
            >
              Member Access
            </button>
          </div>

          <button className="lg:hidden text-[#c5a059] p-2" onClick={() => setMobileMenuOpen(true)}>
            <Menu size={20} strokeWidth={1.5} />
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <AnimatePresence mode="wait">
        {activeTab === 'HOME' ? (
          <motion.div
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
          >
            {/* Hero Section */}
            <section className="relative h-screen w-full flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-black/60 z-10 animate-fade-in" />
          <img 
            src={mediaSettings.activeCampaign?.imageUrl 
              ? mediaSettings.activeCampaign.imageUrl 
              : (mediaSettings.heroVideo.match(/\.(mp4|webm|ogg)(\?.*)?$/i) 
                  ? 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?auto=format&fit=crop&q=80&w=2000' 
                  : mediaSettings.heroVideo)} 
            className="w-full h-full object-cover transition-all duration-[1500ms]"
            alt="Hero Background"
            referrerPolicy="no-referrer"
          />
          {!mediaSettings.activeCampaign?.imageUrl && mediaSettings.heroVideo.match(/\.(mp4|webm|ogg)(\?.*)?$/i) && (
            <video 
              autoPlay 
              muted 
              loop 
              playsInline 
              className="absolute inset-0 w-full h-full object-cover opacity-60"
            >
              <source src={mediaSettings.heroVideo} type="video/mp4" />
            </video>
          )}
        </div>

        <div className="relative z-20 text-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 2, delay: 3.2, ease: [0.16, 1, 0.3, 1] }}
          >
            {mediaSettings.activeCampaign ? (
              <div className="mb-12 inline-flex flex-col items-center">
                <motion.div 
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 3.5, duration: 1 }}
                  className="px-6 py-2 rounded-full border border-white/20 backdrop-blur-md mb-6 flex items-center gap-3"
                  style={{ backgroundColor: `${mediaSettings.activeCampaign.primaryColor}30` }}
                >
                  <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: mediaSettings.activeCampaign.accentColor }}></span>
                  <span className="text-[10px] font-black uppercase tracking-[0.3em] text-white">
                    {mediaSettings.activeCampaign.specialDay} ÖZEL
                  </span>
                </motion.div>
                <h1 className="text-6xl md:text-[120px] font-serif-luxury font-light italic leading-[0.9] mb-6 tracking-tight text-white">
                  {mediaSettings.activeCampaign.title}
                </h1>
                <p className="text-xl md:text-3xl font-light text-white/80 max-w-3xl mx-auto mb-8 italic">
                  "{mediaSettings.activeCampaign.text}"
                </p>
                <div className="inline-block px-8 py-3 border border-white/30 rounded-full text-sm font-bold tracking-[0.2em] uppercase text-white backdrop-blur-sm">
                  %{mediaSettings.activeCampaign.discount} Ayrıcalık
                </div>
              </div>
            ) : (
              <>
                <span className="text-[#c5a059] text-[9px] font-bold tracking-[1.2em] uppercase mb-10 block opacity-70">{c['hero.badge']}</span>
                <h1 className="text-8xl md:text-[160px] font-serif-luxury font-light italic leading-[0.85] mb-16 tracking-tight">
                  {(() => {
                    const titleText = c['hero.title'] || "Beyond. Existence.";
                    const parts = titleText.split('.').map(p => p.trim()).filter(Boolean);
                    if (parts.length >= 2) {
                      return (
                        <>
                          {parts[0]} <br />
                          <span className="not-italic text-white font-display-luxury font-black">{parts[1]}.</span>
                        </>
                      );
                    }
                    const spaceParts = titleText.split(' ');
                    if (spaceParts.length >= 2) {
                      return (
                        <>
                          {spaceParts.slice(0, spaceParts.length - 1).join(" ")} <br />
                          <span className="not-italic text-white font-display-luxury font-black">{spaceParts[spaceParts.length - 1]}</span>
                        </>
                      );
                    }
                    return titleText;
                  })()}
                </h1>
              </>
            )}
            
            <div className="min-h-[80px] flex items-center justify-center mb-16">
              <AnimatePresence mode="wait">
                {isAiLoading ? (
                  <motion.div
                    key="loader"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex gap-2"
                  >
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        animate={{ opacity: [0.1, 0.5, 0.1], scale: [1, 1.2, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                        className="w-1 h-1 bg-[#c5a059] rounded-full"
                      />
                    ))}
                  </motion.div>
                ) : (
                  <motion.p
                    key="welcome"
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="max-w-3xl mx-auto text-[11px] font-light tracking-[0.3em] leading-relaxed text-[#c5a059]/80 uppercase italic"
                  >
                    {aiWelcome || c['hero.ai_fallback']}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
            <div className="flex flex-col md:flex-row justify-center items-center gap-10">
              <MagneticButton 
                onClick={() => setActiveTab('BOOKING')}
                className="px-16 py-6 bg-[#c5a059] text-black text-[10px] font-black uppercase tracking-[0.4em] hover:bg-white transition-all duration-700 shadow-2xl shadow-[#c5a059]/10"
              >
                RANDEVU AL
              </MagneticButton>
              <button 
                onClick={() => scrollToSection('elixir')}
                className="px-16 py-6 border border-white/10 text-white/60 text-[10px] font-black uppercase tracking-[0.4em] hover:border-white hover:text-white transition-all duration-700"
              >
                DENEYİMİ KEŞFET
              </button>
              <button 
                onClick={() => scrollToSection('aura-ritual')}
                className="px-12 py-6 bg-white/5 border border-[#c5a059]/20 text-[#c5a059] text-[10px] font-black uppercase tracking-[0.4em] hover:bg-[#c5a059]/10 rounded-full transition-all duration-700 backdrop-blur-md"
              >
                <Sparkles size={16} className="inline mr-2" /> AURA RİTÜELİ TASARLA
              </button>
            </div>
          </motion.div>
        </div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20"
        >
          <ChevronDown size={32} className="text-white/20" />
        </motion.div>
      </section>

      {/* The Formulation Section */}
      <section id="the-elixir" className="py-60 bg-[#080808] relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
        <div className="max-w-[1600px] mx-auto px-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-40 items-center">
            <div className="space-y-16">
              <motion.div
                initial={{ opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2 }}
              >
                <span className="text-[#c5a059] text-[9px] font-bold tracking-[0.6em] uppercase mb-8 block opacity-60">{c['formulation.badge']}</span>
                <h2 className="text-7xl md:text-9xl font-serif-luxury font-light leading-[0.9] mb-12">
                  {c['formulation.title']?.split('.')[0]} <br /> <span className="italic font-display-luxury">{c['formulation.title']?.split('.')[1]}</span>
                </h2>
                <p className="text-lg font-light text-white/40 leading-relaxed max-w-xl font-serif-luxury italic">
                  {c['formulation.description']}
                </p>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                {[
                  { icon: <FlaskConical size={20} strokeWidth={1} />, title: "Bespoke Care", desc: "Kişisel analizlerinize göre anlık hazırlanan bakım kürleri." },
                  { icon: <Droplets size={20} strokeWidth={1} />, title: "Rare Ingredients", desc: "Dünyanın en uzak köşelerinden getirilen saf bileşenler." }
                ].map((item, i) => (
                  <div key={i} className="space-y-6 group">
                    <div className="text-[#c5a059] w-12 h-12 rounded-full border border-[#c5a059]/20 flex items-center justify-center group-hover:bg-[#c5a059] group-hover:text-black transition-all duration-700">{item.icon}</div>
                    <h4 className="text-[10px] font-black uppercase tracking-[0.3em]">{item.title}</h4>
                    <p className="text-[11px] text-white/30 leading-relaxed font-light">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative group rounded-[4rem] overflow-hidden shadow-4xl border border-white/5">
              {mediaSettings.elixirImage.match(/\.(mp4|webm|ogg)(\?.*)?$/i) ? (
                <video 
                  ref={videoRef}
                  src={mediaSettings.elixirImage}
                  className="w-full aspect-[4/5] object-cover opacity-70 group-hover:opacity-100 transition-all duration-[2s] scale-105 group-hover:scale-100"
                  loop
                  muted
                />
              ) : (
                <img 
                  src={mediaSettings.elixirImage}
                  className="w-full aspect-[4/5] object-cover opacity-70 group-hover:opacity-100 transition-all duration-[2s] scale-105 group-hover:scale-100"
                  alt="Elixir"
                />
              )}
              <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-all duration-1000" />
              {mediaSettings.elixirImage.match(/\.(mp4|webm|ogg)(\?.*)?$/i) && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <button 
                    onClick={toggleVideo}
                    className="w-28 h-28 rounded-full bg-black/40 backdrop-blur-2xl border border-white/10 flex items-center justify-center text-white hover:bg-[#c5a059] hover:text-black transition-all duration-700 scale-90 group-hover:scale-100 opacity-0 group-hover:opacity-100"
                  >
                    {videoPlaying ? <Pause size={32} strokeWidth={1} /> : <Play size={32} strokeWidth={1} className="ml-2" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Evolution Section - Living Brand */}
      <section id="evolution" className="py-60 bg-[#050505] border-y border-white/5 relative">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.03] pointer-events-none" />
        <div className="max-w-[1400px] mx-auto px-12 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.5 }}
            className="space-y-16"
          >
            <span className="text-[#c5a059] text-[9px] font-bold tracking-[1em] uppercase block opacity-60">Living Evolution</span>
            <h2 className="text-7xl md:text-[140px] font-serif-luxury font-light italic leading-[0.8] mb-12">
              Sürekli <br /> <span className="not-italic text-white font-display-luxury">Gelişen Zeka.</span>
            </h2>
            <p className="text-xl font-light text-white/30 max-w-3xl mx-auto leading-relaxed font-serif-luxury italic">
              L'YSF VIP ekosistemi, her gün yeni bilimsel verilerle kendini güncelleyen yaşayan bir organizmadır. Yeni protokoller ve kişiselleştirilmiş analizler sisteme otomatik olarak entegre edilir.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-16 pt-32">
              {[
                { title: "Personalized Evolution", desc: "Bakım geçmişiniz üzerinden gelişim simülasyonları." },
                { title: "Real-time Sync", desc: "Analiz verilerinizin anlık protokol güncellemeleri." },
                { title: "Auto-Update", desc: "Yeni bakım tekniklerinin anında sisteme dahil edilmesi." }
              ].map((item, i) => (
                <div key={i} className="p-16 border border-white/5 rounded-[3rem] hover:border-[#c5a059]/40 transition-all duration-1000 group hover:bg-white/[0.02]">
                  <h4 className="text-[10px] font-black uppercase tracking-[0.5em] mb-8 text-[#c5a059] group-hover:tracking-[0.6em] transition-all duration-700">{item.title}</h4>
                  <p className="text-[12px] text-white/20 leading-relaxed font-light group-hover:text-white/40 transition-colors duration-700">{item.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Aura Ritual Architect Section */}
      <section id="aura-ritual" className="py-20 bg-[#050505] px-6 lg:px-12">
        <div className="max-w-[1400px] mx-auto text-center mb-20">
           <span className="text-[#c5a059] text-[9px] font-bold tracking-[1em] uppercase block opacity-60 mb-6">Generative Wellness</span>
           <h2 className="text-5xl md:text-8xl font-serif-luxury font-light italic leading-tight text-white mb-8">
             Kişiselleştirilmiş <br /> <span className="not-italic font-display-luxury text-[#c5a059]">Ritüel Mimarı.</span>
           </h2>
           <p className="text-[12px] text-white/30 tracking-[0.2em] uppercase font-bold max-w-2xl mx-auto">
             Aura Ritual Architect, ruh haliniz ve bedensel odak noktalarınızı analiz ederek size en uygun lüks bakım kombinasyonunu saniyeler içinde oluşturur.
           </p>
        </div>
        <div className="max-w-5xl mx-auto">
           <AuraConcierge />
        </div>
      </section>

      {/* AI Skin Analysis Section */}
      <section id="skin-analysis" className="py-40 bg-[#0a0a0a] px-6">
        <div className="max-w-[1400px] mx-auto text-center mb-20">
           <span className="text-[#c5a059] text-[9px] font-bold tracking-[1em] uppercase block opacity-60 mb-6">Molecular Precision</span>
           <h2 className="text-5xl md:text-8xl font-serif-luxury font-light italic leading-tight text-white mb-8">
             Digital <br /> <span className="not-italic font-display-luxury text-[#c5a059]">Skin Diagnostics.</span>
           </h2>
           <p className="text-[12px] text-white/30 tracking-[0.2em] uppercase font-bold max-w-2xl mx-auto">
             Cildinizi dijital olarak analiz edin, AI tabanlı lüks protokol önerilerinizi anında alın.
           </p>
        </div>
        <SkinAnalysis />
      </section>

      {/* Protocols Section */}
      <section id="protocols" className="py-60 bg-[#080808]">
        <div className="max-w-[1800px] mx-auto px-12">
          <div className="text-center mb-40">
            <span className="text-[#c5a059] text-[9px] font-bold tracking-[0.8em] uppercase block mb-8 opacity-60">Signature Protocols</span>
            <h2 className="text-7xl md:text-9xl font-serif-luxury font-light italic leading-none">The Art of <span className="not-italic font-display-luxury text-white">Transformation.</span></h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
            {[
              { title: "Signature Renewal", img: mediaSettings.protocolsImage, category: "Molecular" },
              { title: "Radiant Glow", img: mediaSettings.evolutionImage, category: "Cellular" },
              { title: "Mindful Balance", img: mediaSettings.sanctuaryImage, category: "Neural" }
            ].map((item, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 50 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.5, delay: i * 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="group relative h-[700px] overflow-hidden rounded-[4rem] cursor-pointer border border-white/5"
              >
                {item.img.match(/\.(mp4|webm|ogg)(\?.*)?$/i) ? (
                  <video src={item.img} className="absolute inset-0 w-full h-full object-cover transition-transform duration-[3s] group-hover:scale-110 group-hover:rotate-1" autoPlay muted loop playsInline />
                ) : (
                  <img src={item.img} className="absolute inset-0 w-full h-full object-cover transition-transform duration-[3s] group-hover:scale-110 group-hover:rotate-1" alt={item.title} />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-1000" />
                <div className="absolute inset-0 p-16 flex flex-col justify-end">
                  <span className="text-[#c5a059] text-[8px] font-black uppercase tracking-[0.5em] mb-4 opacity-0 group-hover:opacity-100 transition-all duration-700 translate-y-4 group-hover:translate-y-0">{item.category}</span>
                  <h4 className="text-4xl font-serif-luxury font-light mb-6 group-hover:text-[#c5a059] transition-colors duration-700">{item.title}</h4>
                  <div className="w-16 h-[1px] bg-white/20 group-hover:w-full group-hover:bg-[#c5a059] transition-all duration-1000" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Sanctuary Section */}
      <ParallaxSection src={mediaSettings.sanctuaryImage} opacity={0.5}>
        <div className="text-center max-w-5xl mx-auto px-12 py-40">
          <span className="text-[#c5a059] text-[9px] font-bold tracking-[1.5em] uppercase block mb-12 opacity-70">{c['sanctuary.badge']}</span>
          <h2 className="text-8xl md:text-[160px] font-serif-luxury font-light italic leading-[0.8] mb-16">
            {c['sanctuary.title']?.split('.')[0]} <br /> <span className="not-italic text-white font-display-luxury">{c['sanctuary.title']?.split('.')[1]}</span>
          </h2>
          <p className="text-xl font-light text-white/40 leading-relaxed mb-20 font-serif-luxury italic max-w-2xl mx-auto">
            {c['sanctuary.description']}
          </p>
          <div className="flex justify-center">
            <MagneticButton 
              onClick={onLogin}
              className="px-20 py-7 border border-[#c5a059] text-[#c5a059] text-[10px] font-black uppercase tracking-[0.5em] hover:bg-[#c5a059] hover:text-black transition-all duration-700 rounded-full shadow-4xl shadow-[#c5a059]/10"
            >
              Reserve Your Presence
            </MagneticButton>
          </div>
        </div>
      </ParallaxSection>

      {/* Feature 3: Aura Live Feed */}
      <section className="py-24 bg-black overflow-hidden relative">
        <div className="max-w-[1200px] mx-auto px-12 relative z-10">
          <AuraLiveFeed />
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[150%] h-[150%] pointer-events-none">
           <div className="w-full h-full bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.05)_0%,transparent_70%)]" />
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-40 bg-[#050505] border-t border-white/5">
        <div className="max-w-[1200px] mx-auto px-12">
          <div className="text-center mb-24">
            <span className="text-[#c5a059] text-[9px] font-bold tracking-[0.8em] uppercase block mb-6 opacity-60">Inquiries</span>
            <h2 className="text-5xl md:text-7xl font-serif-luxury font-light italic leading-none">Connect with <span className="not-italic font-display-luxury text-white">L'YSF.</span></h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
            <div className="space-y-12">
              <p className="text-lg font-light text-white/40 leading-relaxed font-serif-luxury italic">
                VIP üyelik, kişiselleştirilmiş protokoller veya özel talepleriniz için concierge ekibimizle iletişime geçin. Size özel bir deneyim tasarlamak için buradayız.
              </p>
              <div className="space-y-8">
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#c5a059] mb-2">Location</h4>
                  <p className="text-sm text-white/60 font-light">Zorlu Center, VIP Entrance, Istanbul</p>
                </div>
                <div>
                  <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#c5a059] mb-2">Concierge</h4>
                  <p className="text-sm text-white/60 font-light">+90 (212) 555 01 23</p>
                  <p className="text-sm text-white/60 font-light">concierge@lysfvip.com</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleContactSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <input 
                  type="text" 
                  placeholder="İsim Soyisim" 
                  required
                  value={contactForm.name}
                  onChange={e => setContactForm({...contactForm, name: e.target.value})}
                  className="w-full bg-transparent border-b border-white/10 pb-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#c5a059] transition-colors"
                />
                <input 
                  type="email" 
                  placeholder="E-posta" 
                  required
                  value={contactForm.email}
                  onChange={e => setContactForm({...contactForm, email: e.target.value})}
                  className="w-full bg-transparent border-b border-white/10 pb-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#c5a059] transition-colors"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <input 
                  type="tel" 
                  placeholder="Telefon" 
                  value={contactForm.phone}
                  onChange={e => setContactForm({...contactForm, phone: e.target.value})}
                  className="w-full bg-transparent border-b border-white/10 pb-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#c5a059] transition-colors"
                />
                <input 
                  type="text" 
                  placeholder="Konu" 
                  value={contactForm.subject}
                  onChange={e => setContactForm({...contactForm, subject: e.target.value})}
                  className="w-full bg-transparent border-b border-white/10 pb-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#c5a059] transition-colors"
                />
              </div>
              <textarea 
                placeholder="Mesajınız" 
                required
                rows={4}
                value={contactForm.message}
                onChange={e => setContactForm({...contactForm, message: e.target.value})}
                className="w-full bg-transparent border-b border-white/10 pb-4 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-[#c5a059] transition-colors resize-none"
              />
              <button 
                type="submit" 
                disabled={isSubmitting}
                className="w-full py-5 bg-[#c5a059] text-black text-[10px] font-black uppercase tracking-[0.4em] hover:bg-white transition-all duration-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Gönderiliyor...' : 'Talebi İlet'}
              </button>
            </form>
          </div>
        </div>
      </section>
      </motion.div>
      ) : activeTab === 'AURA' ? (
        <motion.div key="aura" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.6 }} className="pt-24 min-h-screen bg-black relative">
          <AuraConcierge />
          <button 
            onClick={() => setActiveTab('HOME')}
            className="fixed bottom-12 left-1/2 -translate-x-1/2 px-10 py-4 bg-white/10 hover:bg-[#c5a059] text-white hover:text-black rounded-full backdrop-blur-xl border border-white/10 font-black text-[10px] uppercase tracking-[0.4em] transition-all z-50"
          >
            Ana Sayfa'ya Dön
          </button>
        </motion.div>
      ) : activeTab === 'SKIN' ? (
        <motion.div key="skin" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.6 }} className="pt-24 min-h-screen bg-black relative">
          <SkinAnalysis />
          <button 
            onClick={() => setActiveTab('HOME')}
            className="fixed bottom-12 left-1/2 -translate-x-1/2 px-10 py-4 bg-white/10 hover:bg-[#c5a059] text-white hover:text-black rounded-full backdrop-blur-xl border border-white/10 font-black text-[10px] uppercase tracking-[0.4em] transition-all z-50"
          >
            Ana Sayfa'ya Dön
          </button>
        </motion.div>
      ) : activeTab === 'BOOKING' ? (
        <motion.div key="booking" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.6 }}>
          <BookingView />
        </motion.div>
      ) : activeTab === 'OFFERS' ? (
        <motion.div key="offers" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.6 }}>
          <PackageCampView />
        </motion.div>
      ) : (
        <motion.div key="loyalty" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -40 }} transition={{ duration: 0.6 }}>
          <LoyaltyDashboard />
        </motion.div>
      )}
      </AnimatePresence>

      <LegalFooter onLegal={(type) => setActiveLegalModal(type)} />

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black flex flex-col items-center justify-center p-12"
          >
            <button onClick={() => setMobileMenuOpen(false)} className="absolute top-12 right-12 text-[#c5a059]">
              <X size={32} />
            </button>
            {mediaSettings.logoUrl ? (
              <img src={mediaSettings.logoUrl} alt="L'YSF Logo" className="w-32 h-32 object-contain mb-16" />
            ) : (
              <ThinYLogo size={120} strokeWidth={1} className="mb-16" />
            )}
            <div className="flex flex-col gap-12 text-center">
              {['The Elixir', 'Protocols', 'Evolution', 'Sanctuary'].map((item) => (
                <a key={item} href="#" className="text-5xl font-['Cormorant_Garamond'] italic font-light" onClick={() => setMobileMenuOpen(false)}>{item}</a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Ambient Aura Senses Music Player */}
      <div className="fixed bottom-6 right-6 z-[4000] flex flex-col items-end gap-3 max-w-sm w-full sm:w-auto">
        <AnimatePresence>
          {!isPlayerMinimized && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              transition={{ type: 'spring', damping: 20, stiffness: 120 }}
              className="bg-black/80 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] p-6 shadow-2xl flex flex-col gap-4 w-80 text-white overflow-hidden relative"
            >
              {/* Gold gradient sheen */}
              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#c5a059]/40 to-transparent" />
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-full bg-[#c5a059]/10 text-[#c5a059] relative">
                    <Music size={20} className={musicPlaying ? "animate-spin" : ""} style={{ animationDuration: '6s' }} />
                    {musicPlaying && (
                      <span className="absolute -top-0.5 -right-0.5 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c5a059] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#c5a059]"></span>
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-['Cormorant_Garamond'] text-[15px] italic text-[#c5a059] tracking-wider truncate max-w-[150px]">{currentTrackName}</h4>
                    <p className="text-[9px] text-white/40 tracking-widest uppercase truncate max-w-[150px]">{currentTrackSub}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => setIsPlayerMinimized(true)} 
                    className="p-1.5 text-white/40 hover:text-white transition-colors"
                    title="Küçült"
                  >
                    <ChevronDown size={16} />
                  </button>
                </div>
              </div>

              {/* Equalizer animation wrapper */}
              <div className="h-8 flex items-end justify-center gap-[3px] bg-white/5 rounded-2xl px-4 py-2 border border-white/5 overflow-hidden">
                {musicPlaying ? (
                  [0, 1, 2, 3, 4, 5, 1, 2, 3, 4, 3, 2, 1, 0, 4, 3, 2, 1, 0, 5, 4, 3, 2, 1].map((val, idx) => {
                    const randomHeight = `${(val + 1) * 16}%`;
                    return (
                      <motion.div
                        key={idx}
                        animate={{ height: [`4px`, `24px`, `4px`] }}
                        transition={{
                          duration: 0.8 + (idx % 3) * 0.2,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                        style={{ height: randomHeight }}
                        className="w-[2px] bg-[#c5a059]"
                      />
                    );
                  })
                ) : (
                  <div className="text-[10px] text-white/30 tracking-widest uppercase flex items-center justify-center gap-1.5 font-['JetBrains_Mono']">
                    <span>Aura Ritm Pasif</span>
                  </div>
                )}
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between gap-4">
                <button
                  onClick={() => setMusicPlaying(!musicPlaying)}
                  className="flex items-center justify-center w-11 h-11 bg-[#c5a059] hover:bg-white text-black rounded-full transition-all flex-shrink-0 shadow-lg shadow-[#c5a059]/20"
                >
                  {musicPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" className="ml-0.5" />}
                </button>

                {/* Senses Volume Slider */}
                <div className="flex items-center gap-2 flex-grow">
                  <button onClick={() => setMusicVolume(musicVolume === 0 ? 0.45 : 0)} className="text-white/40 hover:text-white transition-colors">
                    {musicVolume === 0 ? <VolumeX size={14} /> : <Volume2 size={14} />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={musicVolume}
                    onChange={(e) => setMusicVolume(parseFloat(e.target.value))}
                    className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#c5a059]"
                  />
                </div>
              </div>

              {/* AI Senses Prompt Generator */}
              <div className="border-t border-white/5 pt-3.5 mt-1 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[8px] tracking-[0.2em] uppercase font-bold text-[#c5a059] flex items-center gap-1 relative">
                    <Wand2 size={10} className="text-[#c5a059]" />
                    <span>Aura Beste Motoru (Lyria)</span>
                  </span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    disabled={composing}
                    value={customPrompt}
                    onChange={(e) => setCustomPrompt(e.target.value)}
                    placeholder={composing ? "Beste yapılıyor..." : "Melodi tınısını tarif edin (örn: Yağmur)"}
                    className="flex-grow bg-white/5 border border-white/5 rounded-2xl px-4 py-2 text-[10px] text-white placeholder-white/30 focus:outline-none focus:border-[#c5a059]/30 transition-all font-light"
                    onKeyDown={(e) => e.key === 'Enter' && handleCustomCompose()}
                  />
                  <button
                    disabled={composing || !customPrompt.trim()}
                    onClick={handleCustomCompose}
                    className="p-2.5 rounded-2xl bg-white/5 border border-white/5 text-[#c5a059] hover:bg-[#c5a059] hover:text-black transition-all flex-shrink-0 disabled:opacity-30 disabled:hover:bg-white/5 disabled:hover:text-[#c5a059]"
                    title="AI ile Beste Tasarla"
                  >
                    <Sparkles size={12} className={composing ? "animate-pulse" : ""} />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {isPlayerMinimized && (
          <motion.button
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={() => setIsPlayerMinimized(false)}
            className="flex items-center justify-center p-4 bg-[#c5a059]/10 hover:bg-[#c5a059] text-[#c5a059] hover:text-black rounded-full backdrop-blur-xl border border-[#c5a059]/40 hover:border-transparent transition-all z-50 group pointer-events-auto relative shadow-xl shadow-black/40"
            title="Senses Player'ı Aç"
          >
            <Music size={20} className={musicPlaying ? "animate-spin" : ""} style={{ animationDuration: '6s' }} />
            {musicPlaying && (
              <span className="absolute -top-1 -right-1 flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#c5a059] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#c5a059]"></span>
              </span>
            )}
          </motion.button>
        )}
      </div>

    </div>
  );
};
