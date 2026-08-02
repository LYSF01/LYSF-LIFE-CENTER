import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSalon } from '../store/SalonContext';
import { useLanguage } from '../store/LanguageContext';
import { db, auth, isDemoMode } from '../firebaseConfig';
import { UserRole } from '../types';
import { GuidedTour } from './GuidedTour';
import { OnboardingFlow } from './OnboardingFlow';
import { 
  LayoutDashboard, 
  LayoutGrid,
  Users, 
  Package, 
  UserCircle,
  ShoppingBag,
  Zap,
  CalendarDays,
  Download,
  Sliders,
  Settings as SettingsIcon,
  RefreshCw,
  Maximize,
  Minimize,
  Wifi,
  WifiOff,
  Share,
  PlusSquare,
  Smartphone,
  Monitor,
  X,
  LogOut,
  ShieldCheck,
  Apple,
  Tablet,
  HelpCircle,
  Bell,
  Sparkles,
  HeartPulse,
  CloudLightning,
  Scan,
  Eye,
  MessageCircle,
  BookOpen,
  Globe,
  Menu,
  Image,
  ArrowLeft
} from 'lucide-react';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { 
    currentRole, 
    exportData, 
    logout, 
    isOnline, 
    notifications, 
    markNotifRead, 
    currentUser, 
    systemHealth, 
    atmosphere, 
    toggleAtmosphere, 
    venueStatus,
    inquiries,
    appointments,
    products
  } = useSalon();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const currentTab = location.pathname.substring(1) || 'dashboard';
  const setTab = (t: string) => navigate(`/${t}`);
  
  const isCloudMode = !isDemoMode;
  
  const isDark = atmosphere === 'luxury-dark';

  const themeClasses = isDark 
    ? 'bg-[#050505] text-white selection:bg-amber-500/30' 
    : 'bg-[#fcfdfe] text-slate-900 selection:bg-slate-200';

  const accentColor = isDark ? 'text-amber-500' : 'text-slate-400';
  const accentBg = isDark ? 'bg-amber-500' : 'bg-slate-400';
  const accentBorder = isDark ? 'border-amber-500/20' : 'border-slate-200';
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showInstallHelp, setShowInstallHelp] = useState(false);
  const [showTour, setShowTour] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const unreadCount = notifications ? notifications.filter(n => !n.isRead).length : 0;

  // SYSTEM NOTIFICATIONS BADGE LOGIC
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrowStr = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  })();

  const dashboardBadgeCount = (currentRole === UserRole.MANAGER || currentRole === UserRole.ADMIN) 
    ? (
        (inquiries ? inquiries.filter((i: any) => i.status === 'NEW').length : 0) +
        (products ? products.filter((p: any) => p.stock <= p.lowStockThreshold).length : 0) +
        (appointments ? appointments.filter((a: any) => (a.date === todayStr || a.date === tomorrowStr) && a.status === 'PENDING').length : 0) +
        (notifications ? notifications.filter((n: any) => !n.isRead).length : 0)
      )
    : 0;

  const getNavBadge = (itemId: string) => {
    if (itemId === 'dashboard') {
      return dashboardBadgeCount;
    }
    if (itemId === 'appointments') {
      return appointments ? appointments.filter((a: any) => a.status === 'PENDING').length : 0;
    }
    if (itemId === 'inventory') {
      return products ? products.filter((p: any) => p.stock <= p.lowStockThreshold).length : 0;
    }
    return 0;
  };

  // KEEP-ALIVE HEARTBEAT (Prevents container sleep while tab is open)
  useEffect(() => {
    const heartbeat = setInterval(() => {
      fetch('/api/health').catch(() => {});
    }, 30000); // Every 30 seconds
    return () => clearInterval(heartbeat);
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  // Check for first time user
  useEffect(() => {
    const hasCompletedOnboarding = localStorage.getItem('hasCompletedOnboarding');
    if (!hasCompletedOnboarding && currentRole !== UserRole.KIOSK) {
        setShowOnboarding(true);
    }
  }, [currentRole]);

  const handleOnboardingComplete = () => {
      setShowOnboarding(false);
      setShowTour(true);
  };

  const handleTourComplete = () => {
      localStorage.setItem('hasCompletedOnboarding', 'true');
      setShowTour(false);
  };

  const tourSteps = [
      {
          targetId: 'center',
          title: "L'YSF Life Center'a Hoş Geldiniz",
          content: "Yeni nesil wellness yönetim sisteminiz hazır. Size kısa bir tur attıralım mı?",
          position: 'center' as const
      },
      {
          targetId: 'nav-dashboard',
          title: "Yönetim Üssü",
          content: "İşletmenizin finansal durumu, randevu özetleri ve kritik metrikleri buradan takip edin. Yeni 'Alman Disiplini' finansal denetim modülü de burada!",
          position: 'right' as const
      },
      {
          targetId: 'nav-appointments',
          title: "Randevu Takvimi",
          content: "Yapay zeka destekli akıllı takvim ile randevuları yönetin, personel programlarını optimize edin.",
          position: 'right' as const
      },
      {
          targetId: 'nav-customers',
          title: "VIP CRM",
          content: "Müşterilerinizin tüm geçmişini, sadakat durumunu ve yapay zeka destekli önerileri buradan görüntüleyin.",
          position: 'right' as const
      },
      {
          targetId: 'nav-ai-advice',
          title: "Büyüme Merkezi",
          content: "Gemini AI motoru ile işletmeniz için büyüme stratejileri ve pazar analizleri alın.",
          position: 'right' as const
      },
      {
          targetId: 'nav-customer-portal',
          title: "Tablet Modu",
          content: "Müşterileriniz için özel tablet arayüzü. Randevu alma, sadakat takibi ve wellness planları burada.",
          position: 'right' as const
      }
  ];

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Tam ekran hatası: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Yönetim Üssü', icon: LayoutDashboard, roles: [UserRole.MANAGER, UserRole.ADMIN] },
    { id: 'financial-audit', label: 'Finansal Denetim', icon: ShieldCheck, roles: [UserRole.MANAGER, UserRole.ADMIN] },
    { id: 'appointments', label: t('nav.appointments'), icon: CalendarDays, roles: [UserRole.MANAGER, UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.EXPERT] },
    { id: 'customers', label: 'VIP Müşteri CRM', icon: Users, roles: [UserRole.MANAGER, UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.EXPERT] },
    { id: 'inventory', label: 'Stok & Envanter', icon: Package, roles: [UserRole.MANAGER, UserRole.ADMIN, UserRole.RECEPTIONIST] },
    { id: 'sales', label: 'Hizmet Girişi', icon: ShoppingBag, roles: [UserRole.RECEPTIONIST, UserRole.MANAGER, UserRole.ADMIN, UserRole.EXPERT] },
    { id: 'dietitian-cockpit', label: 'Diyet Kokpiti', icon: Apple, roles: [UserRole.MANAGER, UserRole.ADMIN, UserRole.EXPERT, UserRole.RECEPTIONIST] }, 
    { id: 'smart-cabin', label: 'Akıllı Kabin', icon: Wifi, roles: [UserRole.MANAGER, UserRole.ADMIN, UserRole.EXPERT] },
    { id: 'wellness-center', label: 'Wellness Merkezi', icon: HeartPulse, roles: [UserRole.MANAGER, UserRole.ADMIN, UserRole.EXPERT, UserRole.RECEPTIONIST, UserRole.STAFF] },
    { id: 'cloud-engine', label: 'Cloud Engine', icon: CloudLightning, roles: [UserRole.MANAGER, UserRole.ADMIN] },
    { id: 'ai-advice', label: 'Büyüme Merkezi', icon: Zap, roles: [UserRole.MANAGER, UserRole.ADMIN] },
    { id: 'content-studio', label: "L'YSF M.A.I.A", icon: Image, roles: [UserRole.MANAGER, UserRole.ADMIN] },
    { id: 'system-management', label: 'Sistem Ayarları', icon: Sliders, roles: [UserRole.MANAGER, UserRole.ADMIN] },
    { id: 'settings', label: 'Kişisel Ayarlar', icon: SettingsIcon, roles: [UserRole.MANAGER, UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.EXPERT] },
    { id: 'customer-portal', label: "L'YSF Tablet", icon: Tablet, roles: [UserRole.MANAGER, UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.EXPERT, UserRole.KIOSK] },
  ];

  // --- KIOSK / TABLET MODE ---
  // Eğer Tablet Modu aktifse, Sidebar ve Header'ı gizle, tam ekran içerik göster.
  if (currentTab === 'customer-portal') {
    return (
      <div className="h-screen w-screen bg-[#fcfdfe] overflow-hidden relative">
        {/* Güvenli Çıkış Butonu (Görünür) - Personel/Yönetici Dönüşü */}
        <button 
          onClick={() => currentRole === UserRole.KIOSK ? logout() : setTab('dashboard')} 
          className="fixed bottom-6 right-6 z-[100] px-6 py-4 bg-slate-900/10 backdrop-blur-md text-slate-400 rounded-full hover:bg-rose-500 hover:text-white transition-all flex items-center gap-3 shadow-lg border border-white/20 group"
          title={currentRole === UserRole.KIOSK ? "Güvenli Çıkış" : "Yönetim Paneline Dön"}
        >
          {currentRole === UserRole.KIOSK ? <LogOut size={18} className="group-hover:scale-110 transition-transform"/> : <ShieldCheck size={18} className="group-hover:scale-110 transition-transform"/>}
          <span className="text-[10px] font-black uppercase tracking-widest">{currentRole === UserRole.KIOSK ? 'Çıkış Yap' : 'Yönetici Paneli'}</span>
        </button>
        
        <div className="h-full w-full overflow-y-auto no-scrollbar">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className={`flex h-screen overflow-hidden transition-colors duration-700 ${themeClasses}`}>
      {/* Mobile Overlay */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 border-r flex flex-col shadow-2xl transition-all duration-300 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 ${isDark ? 'bg-[#0a0a0a] border-white/5 shadow-black' : 'bg-white border-slate-100 shadow-slate-200/50'}`}>
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className={`p-10 border-b transition-colors flex justify-between items-center ${isDark ? 'border-white/5' : 'border-slate-50'}`}
        >
          <div>
            <h1 className={`text-3xl font-black tracking-tighter flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
              L'YSF <span className={`w-2 h-2 rounded-full ${isOnline ? (isDark ? 'bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]' : 'bg-emerald-500') : 'bg-rose-500'} ${isOnline ? 'animate-pulse' : ''}`}></span>
            </h1>
            <p className={`text-[10px] font-black uppercase tracking-[0.4em] mt-1 ${isDark ? 'text-amber-500/60' : 'text-slate-400'}`}>Life Center Elite</p>
          </div>
          <button onClick={() => setIsMobileMenuOpen(false)} className="lg:hidden p-2 rounded-xl bg-slate-100 text-slate-500">
            <X size={20} />
          </button>
        </motion.div>

        <nav className="flex-1 p-6 space-y-2 overflow-y-auto no-scrollbar">
          {navItems.filter(item => item.roles.includes(currentRole) && item.id !== 'customer-portal').map((item, idx) => {
            const badgeCount = getNavBadge(item.id);
            return (
              <motion.button
                key={item.id}
                id={`nav-${item.id}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                onClick={() => {
                  setTab(item.id);
                  setIsMobileMenuOpen(false);
                }}
                className={`w-full flex items-center justify-between px-6 py-4 rounded-[1.5rem] text-sm font-black transition-all duration-300 ${
                  currentTab === item.id 
                    ? (isDark ? 'bg-amber-500 text-black shadow-[0_10px_30px_rgba(245,158,11,0.3)] translate-x-1' : 'bg-slate-900 text-white shadow-xl translate-x-1')
                    : (isDark ? 'text-slate-500 hover:bg-white/5 hover:text-amber-500' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900')
                }`}
              >
                <div className="flex items-center gap-4">
                  <item.icon size={20} strokeWidth={2.5} />
                  <span>{item.label}</span>
                </div>
                {badgeCount > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-tighter shrink-0 ml-2 ${
                    currentTab === item.id
                      ? (isDark ? 'bg-black/20 text-black' : 'bg-white/20 text-white')
                      : (isDark 
                          ? (item.id === 'dashboard' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20' : 'bg-rose-500/15 text-rose-400 border border-rose-500/20')
                          : 'bg-rose-500 text-white'
                        )
                  }`}>
                    {badgeCount}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>

        {/* Dedicated Fixed Tablet Mode Trigger */}
        {navItems.find(item => item.id === 'customer-portal')?.roles.includes(currentRole) && (
          <div className="px-6 pb-2">
            <motion.button
              id="nav-customer-portal"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              onClick={() => {
                setTab('customer-portal');
                setIsMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-6 py-4.5 rounded-[1.5rem] border font-black transition-all duration-300 shadow-xl ${
                currentTab === 'customer-portal'
                  ? 'bg-amber-500 text-black border-amber-500 shadow-[0_10px_30px_rgba(245,158,11,0.3)]'
                  : 'bg-gradient-to-r from-slate-900 to-indigo-950 text-white border-white/5 hover:border-indigo-500/30'
              }`}
            >
              <div className="flex items-center gap-4">
                <Tablet size={18} className="text-amber-400" />
                <span className="text-xs font-black tracking-wider uppercase">L'YSF Tablet</span>
              </div>
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
            </motion.button>
          </div>
        )}

        <div className="p-6 border-t border-slate-50 space-y-4">
           <div className="flex gap-2">
            <button onClick={exportData} title="Yedekle" className="flex-1 flex items-center justify-center p-4 bg-slate-50 text-slate-400 hover:text-indigo-600 rounded-2xl transition-all"><Download size={20} /></button>
            <button onClick={() => setShowTour(true)} title="Tur Başlat" className="flex-1 flex items-center justify-center p-4 bg-amber-50 text-amber-500 hover:bg-amber-500 hover:text-white rounded-2xl transition-all"><HelpCircle size={20} /></button>
            <button onClick={() => setShowInstallHelp(true)} title="Uygulamayı Kur" className="flex-1 flex items-center justify-center p-4 bg-emerald-50 text-emerald-500 hover:bg-emerald-500 hover:text-white rounded-2xl transition-all"><Smartphone size={20} /></button>
            <button onClick={logout} title="Sistem Değiştir / Çıkış" className="flex-1 flex items-center justify-center p-4 bg-rose-50 text-rose-400 hover:bg-rose-500 hover:text-white rounded-2xl transition-all"><LogOut size={20} /></button>
          </div>
          
          <div className={`${isDark ? 'bg-amber-500/10 border-amber-500/20' : 'bg-slate-900'} p-5 rounded-[2rem] border shadow-xl`}>
            <p className={`text-[10px] uppercase tracking-widest ${isDark ? 'text-amber-500/50' : 'text-slate-500'} font-black mb-2`}>Aktif Yetki</p>
            <div className={`text-sm font-black uppercase italic ${isDark ? 'text-amber-500' : 'text-white'}`}>
              {currentRole === UserRole.ADMIN ? 'Master Admin' : currentRole === UserRole.MANAGER ? 'Manager' : currentRole === UserRole.RECEPTIONIST ? 'Receptionist' : 'Expert'}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 overflow-y-auto relative no-scrollbar transition-colors duration-700 ${isDark ? 'bg-[#050505]' : 'bg-[#fcfdfe]'}`}>
        <header className={`sticky top-0 z-20 backdrop-blur-3xl px-3 sm:px-6 md:px-12 py-3 md:py-8 flex justify-between items-center transition-colors duration-700 ${isDark ? 'bg-[#050505]/80 border-b border-white/5' : 'bg-[#fcfdfe]/80 border-b border-slate-100'}`}>
          <div className="flex items-center gap-2 sm:gap-4">
            <button 
              onClick={() => setIsMobileMenuOpen(true)}
              className={`lg:hidden p-2 rounded-xl transition-colors ${isDark ? 'bg-white/5 text-white hover:bg-white/10' : 'bg-slate-100 text-slate-900 hover:bg-slate-200'}`}
              aria-label="Menü"
            >
              <Menu size={22} />
            </button>
            {currentTab !== 'dashboard' && (
              <button 
                onClick={() => navigate(-1)}
                className={`p-2 rounded-xl transition-all flex items-center gap-1 sm:gap-2 ${isDark ? 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white' : 'bg-slate-100 text-slate-400 hover:bg-slate-200 hover:text-slate-900'}`}
                title="Geri Dön"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <h2 className={`text-base sm:text-xl md:text-2xl font-black tracking-tight capitalize truncate max-w-[140px] sm:max-w-xs md:max-w-none ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {navItems.find(i => i.id === currentTab)?.label || (currentTab === 'customer-portal' ? 'Tablet Modu' : 'Elite Yönetim')}
            </h2>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-3 md:gap-6">
            {/* Cloud Status */}
            <div className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest border ${isCloudMode ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'bg-amber-500/10 text-amber-500 border-amber-500/20'}`}>
              <div className={`w-1.5 h-1.5 rounded-full ${isCloudMode ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`}></div>
              {isCloudMode ? '7/24 BULUT SENKRONİZASYONU AKTİF' : 'DEMO MODU (YEREL KAYIT)'}
            </div>

            {/* AI Engine Status */}
            <div className={`hidden lg:flex items-center gap-3 px-4 py-2 rounded-full border transition-colors ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-900/5 border-slate-100'}`}>
              <div className="relative">
                <RefreshCw size={14} className="text-indigo-600 animate-spin-slow" />
                <div className="absolute inset-0 bg-indigo-400 blur-sm opacity-20 animate-pulse"></div>
              </div>
              <span className={`text-[9px] font-black uppercase tracking-widest ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>AI Engine: {systemHealth}% Health</span>
            </div>

            {/* Language Switcher */}
            <div className={`flex items-center gap-0.5 p-0.5 sm:p-1 rounded-xl sm:rounded-2xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'}`}>
              {(['TR', 'EN', 'AR'] as const).map(lang => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`px-2 sm:px-3 py-1 sm:py-2 rounded-lg sm:rounded-xl text-[9px] sm:text-[10px] font-black transition-all ${language === lang ? (isDark ? 'bg-amber-500 text-black' : 'bg-slate-900 text-white') : 'text-slate-400 hover:text-slate-900'}`}
                >
                  {lang}
                </button>
              ))}
            </div>

            {/* Atmosphere Toggle */}
            <button 
              onClick={toggleAtmosphere}
              className={`p-2.5 sm:p-4 rounded-xl sm:rounded-2xl border transition-all flex items-center gap-2 ${isDark ? 'bg-white/5 border-white/10 text-amber-400 hover:bg-white/10' : 'bg-white border-slate-100 text-slate-400 hover:text-slate-900 hover:shadow-lg'}`}
              title="Atmosfer Değiştir"
            >
              <Sparkles size={18} className={isDark ? 'animate-pulse' : ''} />
              <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">
                {isDark ? 'FERAH MOD' : 'LÜKS MOD'}
              </span>
            </button>

            {/* Venue Status */}
            <div className={`hidden xl:flex items-center gap-4 px-5 py-2 rounded-2xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-100'}`}>
              <div className="flex flex-col items-end">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${venueStatus.status === 'CALM' ? 'bg-emerald-500' : venueStatus.status === 'BUSY' ? 'bg-amber-500' : 'bg-rose-500'} animate-pulse`}></div>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {venueStatus.status === 'CALM' ? 'Sakin' : venueStatus.status === 'BUSY' ? 'Yoğun' : 'Dolu'}
                  </span>
                </div>
                <p className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Mekan Durumu</p>
              </div>
              <div className="h-8 w-px bg-white/10"></div>
              <div className="flex flex-col items-start">
                <span className={`text-[10px] font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>%{venueStatus.occupancy}</span>
                <p className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Doluluk</p>
              </div>
            </div>

            {/* Notification Center */}
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)} 
                className={`p-2.5 sm:p-4 border rounded-xl sm:rounded-2xl transition-all relative ${isDark ? 'bg-white/5 border-white/10 text-slate-400 hover:text-white' : 'bg-white border-slate-100 text-slate-400 hover:text-slate-900 hover:shadow-lg'}`}
              >
                <Bell size={18} />
                {unreadCount > 0 && <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full animate-pulse"></span>}
              </button>
              
              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-4 w-72 sm:w-80 bg-white rounded-[2rem] shadow-2xl border border-slate-100 p-5 sm:p-6 z-50 max-w-[calc(100vw-1.5rem)]"
                  >
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="font-black text-slate-900">Bildirimler</h3>
                        <span className="text-xs font-bold text-slate-400">{unreadCount} Okunmamış</span>
                    </div>
                    <div className="space-y-4 max-h-[350px] overflow-y-auto no-scrollbar">
                        {notifications.length === 0 ? (
                           <p className="text-center text-slate-400 text-xs py-4">Bildirim yok.</p>
                        ) : (
                           notifications.filter(Boolean).map(n => (
                              <div 
                                key={n.id} 
                                onClick={() => markNotifRead(n.id)} 
                                className={`p-4 rounded-2xl border transition-all cursor-pointer ${n.isRead ? 'bg-slate-50 border-transparent opacity-60' : 'bg-white border-slate-100 shadow-sm hover:shadow-md'}`}
                              >
                                 <div className="flex justify-between items-start mb-1">
                                    <span className={`text-[10px] font-black uppercase tracking-widest ${n.type === 'ORDER' ? 'text-rose-500' : 'text-indigo-500'}`}>{n.type}</span>
                                    <span className="text-[10px] text-slate-400">{n.timestamp}</span>
                                 </div>
                                 <h4 className="font-bold text-slate-900 text-sm mb-1">{n.title}</h4>
                                 <p className="text-xs text-slate-500">{n.message}</p>
                              </div>
                           ))
                        )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button 
              onClick={toggleFullscreen}
              className={`hidden sm:flex p-4 border rounded-2xl transition-all items-center gap-2 ${isDark ? 'bg-white/5 border-white/10 text-slate-400 hover:text-white' : 'bg-white border-slate-100 text-slate-400 hover:text-slate-900 hover:shadow-lg'}`}
              title={isFullscreen ? 'Tam Ekrandan Çık' : 'Tam Ekran Modu'}
            >
              {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
              <span className="text-[10px] font-black uppercase tracking-widest hidden sm:inline">
                {isFullscreen ? 'KÜÇÜLT' : 'TAM EKRAN'}
              </span>
            </button>
            <button 
              onClick={() => setTab('profile')}
              className={`flex items-center gap-2 sm:gap-4 pl-2 sm:pl-6 border-l group transition-colors ${isDark ? 'border-white/10' : 'border-slate-100'}`}
            >
              <div className="text-right hidden sm:block">
                <p className={`text-sm font-black group-hover:text-indigo-600 transition-colors ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {currentUser?.displayName || 'Elite OS'}
                </p>
                <div className={`text-[10px] font-bold uppercase tracking-widest flex items-center justify-end gap-1 ${isOnline ? 'text-emerald-500' : 'text-rose-500'}`}>
                   {isOnline ? 'Online' : 'Offline'}
                   {isOnline ? <Wifi size={12}/> : <WifiOff size={12}/>}
                </div>
              </div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-slate-200 to-slate-300 border-2 border-white shadow-md overflow-hidden group-hover:ring-2 group-hover:ring-indigo-500 transition-all">
                {currentUser?.photoURL ? (
                  <img src={currentUser.photoURL} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-500">
                    <UserCircle size={20} />
                  </div>
                )}
              </div>
            </button>
          </div>
        </header>
        <div className="px-3 sm:px-6 md:px-12 pb-24 md:pb-20">
          {children}
        </div>
      </main>

      {/* Mobile Smartphone Bottom Navigation Bar */}
      <nav className={`lg:hidden fixed bottom-0 inset-x-0 z-40 border-t backdrop-blur-2xl px-2 py-2 flex items-center justify-around shadow-2xl transition-colors ${
        isDark ? 'bg-[#0a0a0c]/90 border-white/10 text-slate-400' : 'bg-white/90 border-slate-200 text-slate-500'
      }`}>
        <button
          onClick={() => setTab('dashboard')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            currentTab === 'dashboard'
              ? (isDark ? 'text-amber-400 font-bold' : 'text-slate-900 font-bold')
              : 'hover:text-slate-300'
          }`}
        >
          <LayoutDashboard size={20} />
          <span className="text-[9px] font-black tracking-tight">Yönetim</span>
        </button>

        <button
          onClick={() => setTab('appointments')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            currentTab === 'appointments'
              ? (isDark ? 'text-amber-400 font-bold' : 'text-slate-900 font-bold')
              : 'hover:text-slate-300'
          }`}
        >
          <CalendarDays size={20} />
          <span className="text-[9px] font-black tracking-tight">Takvim</span>
        </button>

        <button
          onClick={() => setTab('customers')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            currentTab === 'customers'
              ? (isDark ? 'text-amber-400 font-bold' : 'text-slate-900 font-bold')
              : 'hover:text-slate-300'
          }`}
        >
          <Users size={20} />
          <span className="text-[9px] font-black tracking-tight">CRM</span>
        </button>

        <button
          onClick={() => setTab('customer-portal')}
          className={`flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all ${
            currentTab === 'customer-portal'
              ? (isDark ? 'text-amber-400 font-bold' : 'text-slate-900 font-bold')
              : 'hover:text-slate-300'
          }`}
        >
          <Tablet size={20} className="text-amber-500" />
          <span className="text-[9px] font-black tracking-tight text-amber-500">Tablet</span>
        </button>

        <button
          onClick={() => setIsMobileMenuOpen(true)}
          className="flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all text-slate-400 hover:text-white"
        >
          <Menu size={20} />
          <span className="text-[9px] font-black tracking-tight">Menü</span>
        </button>
      </nav>

      {/* Yükleme Rehberi Modalı (İçeriden Erişim İçin) */}
      {showInstallHelp && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-md p-6 animate-in fade-in">
           <div className="bg-slate-900 border border-white/10 w-full max-w-2xl rounded-[3rem] p-10 relative overflow-hidden">
              <button onClick={() => setShowInstallHelp(false)} className="absolute top-6 right-6 p-4 bg-white/10 rounded-full text-white hover:bg-rose-500 transition-all"><X size={24}/></button>
              
              <h3 className="text-3xl font-black text-white italic tracking-tighter mb-8 text-center">Kurulum Rehberi</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 {/* iPad / iPhone */}
                 <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5 text-center group hover:bg-white/10 transition-all">
                    <div className="w-16 h-16 bg-white text-black rounded-2xl flex items-center justify-center mx-auto mb-6"><Smartphone size={32}/></div>
                    <h4 className="text-white font-black text-xl mb-4">iPad / iPhone</h4>
                    <ol className="text-slate-400 text-sm font-medium space-y-4 text-left list-decimal list-inside">
                       <li>Tarayıcının üst veya alt kısmındaki <Share className="inline mx-1 text-rose-500" size={16}/> <strong>Paylaş</strong> butonuna basın.</li>
                       <li>Açılan menüden aşağı inip <PlusSquare className="inline mx-1 text-white" size={16}/> <strong>Ana Ekrana Ekle</strong> seçeneğine dokunun.</li>
                       <li>Sağ üstteki <strong>Ekle</strong> butonuna basın.</li>
                    </ol>
                 </div>

                 {/* PC / Android */}
                 <div className="bg-white/5 p-8 rounded-[2rem] border border-white/5 text-center group hover:bg-white/10 transition-all">
                    <div className="w-16 h-16 bg-slate-800 text-white rounded-2xl flex items-center justify-center mx-auto mb-6"><Monitor size={32}/></div>
                    <h4 className="text-white font-black text-xl mb-4">PC / Android</h4>
                    <ol className="text-slate-400 text-sm font-medium space-y-4 text-left list-decimal list-inside">
                       <li>Tarayıcının sağ üst köşesindeki <strong>Üç Nokta</strong> veya adres çubuğundaki <Download className="inline mx-1 text-emerald-500" size={16}/> <strong>Yükle</strong> ikonuna basın.</li>
                       <li><strong>"L'YSF Life Center Yükle"</strong> seçeneğini onaylayın.</li>
                       <li>Masaüstünüze uygulama ikonu gelecektir.</li>
                    </ol>
                 </div>
              </div>
              
              <div className="mt-8 text-center">
                 <p className="text-rose-500 text-xs font-black uppercase tracking-widest animate-pulse">Kurulum yapıldığında adres çubuğu gizlenir ve tam ekran çalışır.</p>
              </div>
           </div>
        </div>
      )}

      {/* Floating AI Konsiyerj Button */}
      <motion.button
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setTab('ai-studio')}
        className={`fixed bottom-20 right-4 sm:bottom-8 sm:right-8 z-[100] w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 ${isDark ? 'bg-amber-500 text-black shadow-amber-500/20' : 'bg-slate-900 text-white shadow-slate-900/20'}`}
      >
        <div className="absolute inset-0 rounded-full bg-inherit animate-ping opacity-20"></div>
        <MessageCircle size={28} strokeWidth={2.5} />
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-rose-500 rounded-full border-2 border-white flex items-center justify-center">
          <span className="text-[8px] font-black text-white">AI</span>
        </div>
      </motion.button>

      <OnboardingFlow 
        isOpen={showOnboarding} 
        onComplete={handleOnboardingComplete} 
      />

      <GuidedTour 
        isOpen={showTour} 
        onClose={() => setShowTour(false)} 
        steps={tourSteps}
        onComplete={handleTourComplete}
      />
    </div>
  );
};
