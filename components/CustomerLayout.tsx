
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSalon } from '../store/SalonContext';
import { useLanguage } from '../store/LanguageContext';
import { 
  LayoutGrid, 
  ShoppingBag, 
  CalendarDays, 
  UserCircle, 
  Sparkles, 
  Scan, 
  Eye, 
  MessageCircle, 
  BookOpen, 
  LogOut,
  Bell,
  Moon,
  Wind,
  Wifi,
  WifiOff,
  HeartPulse,
  User
} from 'lucide-react';
import { LegalFooter } from './LegalFooter';

export const CustomerLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { logout, isOnline, notifications, markNotifRead, currentUser, atmosphere, toggleAtmosphere, venueStatus } = useSalon();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const currentTab = location.pathname.substring(1) || 'personal-dashboard';
  const setTab = (t: string) => navigate(`/${t}`);
  
  const isDark = atmosphere === 'luxury-dark';
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const navItems = [
    { id: 'personal-dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'appointments', label: 'Randevularım', icon: CalendarDays },
    { id: 'store', label: 'Mağaza', icon: ShoppingBag },
    { id: 'journal', label: 'Journal', icon: BookOpen },
    { id: 'wellness-center', label: 'Wellness', icon: HeartPulse },
    { id: 'ai-analysis', label: 'AI Analiz', icon: Scan },
    { id: 'perfume-test', label: 'Parfüm Testi', icon: Sparkles },
    { id: 'ai-studio', label: 'AI Konsiyerj', icon: MessageCircle },
  ];

  return (
    <div className={`min-h-screen transition-colors duration-700 ${isDark ? 'bg-[#050505] text-white selection:bg-amber-500/30' : 'bg-[#fcfdfe] text-slate-900 selection:bg-slate-200'}`}>
      {/* Top Navigation */}
      <header className={`sticky top-0 z-50 backdrop-blur-3xl px-6 md:px-12 py-6 flex justify-between items-center border-b transition-colors duration-700 ${isDark ? 'bg-[#050505]/60 border-white/5' : 'bg-[#fcfdfe]/60 border-slate-100'}`}>
        <div className="flex items-center gap-12">
          <div className="flex flex-col">
            <h1 className="text-3xl font-black tracking-tighter italic leading-none">L'YSF</h1>
            <span className="text-[8px] font-black uppercase tracking-[0.3em] text-amber-500 mt-1">Member Access</span>
          </div>
          
          <nav className="hidden xl:flex items-center gap-2">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`px-6 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all relative group ${currentTab === item.id ? (isDark ? 'text-amber-500' : 'text-slate-900') : 'text-slate-400 hover:text-slate-600'}`}
              >
                {item.label}
                {currentTab === item.id && (
                  <motion.div 
                    layoutId="activeTab"
                    className={`absolute -bottom-6 left-0 right-0 h-1 ${isDark ? 'bg-amber-500' : 'bg-slate-900'}`}
                  />
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-6">
          {/* Venue Status */}
          <div className={`hidden sm:flex items-center gap-4 px-5 py-2.5 rounded-2xl border ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-100 shadow-sm'}`}>
            <div className="flex flex-col items-end">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${venueStatus.status === 'CALM' ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`}></div>
                <span className="text-[10px] font-black uppercase tracking-widest">{venueStatus.status === 'CALM' ? 'Sakin' : 'Yoğun'}</span>
              </div>
              <p className="text-[8px] font-bold text-slate-500 uppercase tracking-tighter">Salon Durumu</p>
            </div>
          </div>

          {/* Atmosphere Toggle */}
          <button 
            onClick={toggleAtmosphere}
            className={`p-4 rounded-2xl border transition-all hover:scale-105 ${isDark ? 'bg-white/5 border-white/10 text-amber-400' : 'bg-white border-slate-100 text-slate-400 shadow-sm'}`}
          >
            {isDark ? <Moon size={20} /> : <Wind size={20} />}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-4 rounded-2xl border transition-all relative hover:scale-105 ${isDark ? 'bg-white/5 border-white/10 text-slate-400' : 'bg-white border-slate-100 text-slate-400 shadow-sm'}`}
            >
              <Bell size={20} />
              {unreadCount > 0 && <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-rose-500 rounded-full border-2 border-white animate-pulse"></span>}
            </button>
            
            <AnimatePresence>
              {showNotifications && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className={`absolute top-full right-0 mt-4 w-80 rounded-[2.5rem] shadow-2xl border p-8 z-50 ${isDark ? 'bg-[#0a0a0a] border-white/10 text-white' : 'bg-white border-slate-100 text-slate-900'}`}
                >
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-xl font-black italic">Bildirimler</h3>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{unreadCount} Yeni</span>
                  </div>
                  <div className="space-y-4 max-h-80 overflow-y-auto no-scrollbar">
                    {notifications.length === 0 ? (
                      <div className="text-center py-12">
                        <Bell size={40} className="mx-auto text-slate-200 mb-4" />
                        <p className="text-xs text-slate-400 font-bold">Her şey yolunda, yeni bildirim yok.</p>
                      </div>
                    ) : (
                      notifications.filter(Boolean).map(n => (
                        <div key={n.id} className={`p-5 rounded-3xl border transition-all ${isDark ? 'bg-white/5 border-white/5 hover:border-white/20' : 'bg-slate-50 border-transparent hover:border-slate-200'}`}>
                          <div className="flex justify-between items-start mb-2">
                            <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">{n.type}</span>
                            <span className="text-[9px] text-slate-500 font-bold">{n.timestamp}</span>
                          </div>
                          <p className="text-sm font-black mb-1">{n.title}</p>
                          <p className="text-xs text-slate-500 leading-relaxed">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Profile & Logout */}
          <div className="flex items-center gap-4 pl-6 border-l border-white/10">
            <div className="text-right hidden sm:block">
              <p className={`text-sm font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>{currentUser?.displayName || 'Elite Member'}</p>
              <div className="flex items-center justify-end gap-1.5 mt-0.5">
                <div className={`w-1.5 h-1.5 rounded-full ${isOnline ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                <p className="text-[9px] font-black text-amber-500 uppercase tracking-[0.2em]">Platinum Tier</p>
              </div>
            </div>
            <button 
              onClick={() => navigate('/profile')}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-200 to-slate-300 border-2 border-white shadow-md overflow-hidden hover:ring-2 hover:ring-amber-500 transition-all"
            >
              {currentUser?.photoURL ? (
                <img src={currentUser.photoURL} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500">
                  <User size={24} />
                </div>
              )}
            </button>
            <button 
              onClick={logout}
              className="p-4 rounded-2xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all shadow-sm"
              title="Güvenli Çıkış"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation */}
      <nav className={`lg:hidden fixed bottom-0 left-0 right-0 z-50 px-6 py-5 border-t backdrop-blur-3xl flex justify-between items-center transition-colors duration-700 ${isDark ? 'bg-[#050505]/90 border-white/5' : 'bg-[#fcfdfe]/90 border-slate-100 shadow-[0_-10px_30px_rgba(0,0,0,0.05)]'}`}>
        {navItems.slice(0, 5).map(item => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`flex flex-col items-center gap-1.5 transition-all ${currentTab === item.id ? (isDark ? 'text-amber-500' : 'text-slate-900') : 'text-slate-400'}`}
          >
            <item.icon size={22} strokeWidth={currentTab === item.id ? 3 : 2} />
            <span className="text-[9px] font-black uppercase tracking-tighter">{item.label}</span>
            {currentTab === item.id && (
              <motion.div layoutId="mobileActive" className="w-1 h-1 rounded-full bg-current mt-1" />
            )}
          </button>
        ))}
      </nav>

      {/* Main Content */}
      <main className="px-6 md:px-12 py-12 pb-32 max-w-[1400px] mx-auto">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </main>

      <footer className="px-6 md:px-12 pb-16 border-t border-white/5 mt-12 pt-12">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center gap-8 opacity-50">
          <div className="flex flex-col items-center md:items-start">
            <h2 className="text-xl font-black italic">L'YSF</h2>
            <p className="text-[10px] font-bold uppercase tracking-widest mt-1">Elite Life Center Experience</p>
          </div>
          <LegalFooter />
        </div>
      </footer>

      {/* Floating AI Studio Button */}
      <motion.button
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setTab('ai-studio')}
        className={`fixed bottom-28 right-6 lg:bottom-12 lg:right-12 z-50 w-16 h-16 rounded-full flex items-center justify-center shadow-2xl transition-all duration-500 ${isDark ? 'bg-amber-500 text-black shadow-amber-500/20' : 'bg-slate-900 text-white shadow-slate-900/20'}`}
      >
        <div className="absolute inset-0 rounded-full bg-inherit animate-ping opacity-20"></div>
        <MessageCircle size={28} />
        <div className="absolute -top-1 -right-1 w-6 h-6 bg-rose-500 rounded-full border-2 border-white flex items-center justify-center">
          <span className="text-[9px] font-black text-white">AI</span>
        </div>
      </motion.button>
    </div>
  );
};
