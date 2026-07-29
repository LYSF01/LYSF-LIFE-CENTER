import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Routes,
  Route,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import { SalonProvider, useSalon } from "./store/SalonContext";
import { LanguageProvider, useLanguage } from "./store/LanguageContext";
import { Layout } from "./components/Layout";
import { CustomerLayout } from "./components/CustomerLayout";
import { ManagerDashboard } from "./views/ManagerDashboard";
import { StaffTerminal } from "./views/StaffTerminal";
import { CustomerPortal } from "./views/CustomerPortal";
import { Inventory } from "./views/Inventory";
import { AIAdvice } from "./views/AIAdvice";
import { CustomerCRM } from "./views/CustomerCRM";
import { Appointments } from "./views/Appointments";
import { LoginView } from "./views/LoginView";
import { SystemManagement } from "./views/SystemManagement";
import { AIChatBot } from "./components/AIChatBot";
import { DietitianCockpit } from "./views/DietitianCockpit";
import { FinancialAudit } from "./views/FinancialAudit";
import { SmartCabin } from "./views/SmartCabin";
import { UserProfile } from "./views/UserProfile";
import { LandingPage } from "./views/LandingPage";
import { LinkBioPage } from "./views/LinkBioPage";
import { AIStudio } from "./views/AIStudio";
import { WellnessCenter } from "./views/WellnessCenter";
import { CloudEngine } from "./views/CloudEngine";
import { Settings } from "./views/Settings";
import { PersonalDashboard } from "./views/PersonalDashboard";
import { PerfumeTest } from "./views/PerfumeTest";
import { AIAnalysis } from "./views/AIAnalysis";
import { VirtualTour } from "./views/VirtualTour";
import { LegalView } from "./views/LegalView";
import { PreArrivalForm } from "./views/PreArrivalForm";
import { Store } from "./views/Store";
import { Journal } from "./views/Journal";
import { AdminLoginView } from "./views/AdminLoginView";
import { ContentStudio } from "./views/ContentStudio";
import { SkinAnalysisManager } from "./views/SkinAnalysisManager";
import { AIMarketing } from "./views/AIMarketing";
import { MessageSquarePlus, RefreshCw, Sun, Moon } from "lucide-react";
import { UserRole } from "./types";
import { ProtectedRoute } from "./components/ProtectedRoute";

import { SystemAutoUpdater } from "./components/SystemAutoUpdater";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { AICommandCenter } from "./components/AICommandCenter";
import { CookieConsent } from "./components/CookieConsent";

const FeedbackButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState("");
  const { addInquiry } = useSalon();

  const [isSubmitted, setIsSubmitted] = useState(false);

  const [theme, setTheme] = useState<'dark' | 'clinical'>(() => {
    const saved = localStorage.getItem('LYSF_THEME');
    return (saved === 'clinical') ? 'clinical' : 'dark';
  });

  useEffect(() => {
    const rootEl = document.documentElement;
    if (theme === 'clinical') {
      rootEl.classList.add('clinical');
    } else {
      rootEl.classList.remove('clinical');
    }
    localStorage.setItem('LYSF_THEME', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'clinical' ? 'dark' : 'clinical');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addInquiry({
        type: 'FEEDBACK',
        name: 'Geri Bildirim Misafiri',
        phone: 'Belirtilmedi',
        email: 'Belirtilmedi',
        subject: 'Müşteri Geri Bildirimi / Öneri',
        message: text,
        status: 'NEW'
      });
      setIsSubmitted(true);
      setTimeout(() => {
        setIsOpen(false);
        setIsSubmitted(false);
        setText("");
      }, 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <div className="fixed bottom-24 left-6 z-50 flex flex-col gap-3 items-center">
        {/* Theme Fast Toggle */}
        <button
          onClick={toggleTheme}
          className="bg-black/80 backdrop-blur-md text-[#c5a059] p-3.5 rounded-full shadow-[0_10px_30px_rgba(197,160,89,0.15)] hover:scale-110 active:scale-95 transition-transform border border-[#c5a059]/25 group flex items-center justify-center cursor-pointer"
          title={theme === 'clinical' ? "Luxury Dark Moduna Geç" : "Clinical Light Moduna Geç"}
        >
          {theme === 'clinical' ? (
            <Moon size={20} className="group-hover:text-white transition-colors text-amber-500" />
          ) : (
            <Sun size={20} className="group-hover:text-amber-405 transition-colors" />
          )}
        </button>

        {/* Feedback Button */}
        <button
          onClick={() => setIsOpen(true)}
          className="bg-black/80 backdrop-blur-md text-[#c5a059] p-4 rounded-full shadow-[0_10px_30px_rgba(197,160,89,0.15)] hover:scale-110 active:scale-95 transition-transform border border-[#c5a059]/25 group flex items-center justify-center cursor-pointer"
          title="Geri Bildirim / Öneri"
        >
          <MessageSquarePlus
            size={24}
            className="group-hover:text-white transition-colors"
          />
        </button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-lg p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-[#080808] rounded-[2.5rem] p-8 w-full max-w-lg shadow-[0_25px_60px_-15px_rgba(197,160,89,0.12)] border border-[#c5a059]/15 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5 text-[#c5a059] pointer-events-none">
                <MessageSquarePlus size={100} />
              </div>

              <h3 className="text-3xl font-light font-bodoni italic text-[#c5a059] mb-2 text-left">
                Geri Bildirim & Öneriler
              </h3>
              <p className="text-white/45 mb-6 text-sm font-light text-left">
                Sistemi geliştirmemiz ve AI motorunu beslememiz için asil fikirlerinizi bizimle paylaşın.
              </p>

              {/* Tema Seçim Bloğu */}
              <div className="mb-6 p-5 rounded-2xl bg-white/[0.02] border border-white/5 relative overflow-hidden text-left">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-[#c5a059]">
                      Sistem Tema Yönetimi
                    </h4>
                    <p className="text-[10px] text-white/40 mt-1 font-light">
                      Staff &amp; Guest çalışma ortamına göre aydınlatma modunu eşitleyin.
                    </p>
                  </div>
                  <span className="text-[9px] font-mono font-black uppercase tracking-widest bg-[#c5a059]/10 text-[#c5a059] px-2.5 py-1 rounded-md border border-[#c5a059]/20">
                    {theme === 'clinical' ? 'CLINICAL LIGHT' : 'LUXURY DARK'}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      theme === 'dark'
                        ? 'border-[#c5a059]/40 bg-[#c5a059]/5 text-white'
                        : 'border-white/5 bg-transparent text-slate-400 hover:border-white/10'
                    }`}
                  >
                    <Moon size={16} className={theme === 'dark' ? 'text-[#c5a059]' : 'text-slate-500'} />
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold leading-none">Luxury Dark</p>
                      <p className="text-[9px] text-white/30 font-light">Asil Gece Görünümü</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTheme('clinical')}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      theme === 'clinical'
                        ? 'border-amber-600/40 bg-slate-100 text-slate-900 shadow-sm'
                        : 'border-white/5 bg-transparent text-slate-400 hover:border-white/10'
                    }`}
                  >
                    <Sun size={16} className={theme === 'clinical' ? 'text-amber-600' : 'text-slate-500'} />
                    <div className="space-y-0.5">
                      <p className="text-xs font-bold leading-none">Clinical Mode</p>
                      <p className="text-[9px] text-white/30 font-light">Canlı Klinik Işığı</p>
                    </div>
                  </button>
                </div>
              </div>

              {isSubmitted ? (
                <div className="py-12 text-center animate-in fade-in zoom-in">
                  <div className="w-20 h-20 bg-[#c5a059]/10 text-[#c5a059] rounded-full flex items-center justify-center mx-auto mb-6 border border-[#c5a059]/20">
                    <RefreshCw size={40} className="animate-spin" style={{ animationDuration: '3s' }} />
                  </div>
                  <h4 className="text-xl font-bodoni italic text-slate-100 mb-2">
                    Teşekkür Ederiz
                  </h4>
                  <p className="text-[#c5a059]/70 text-sm font-light">
                    Geri bildiriminiz AI motoruna iletildi ve otonom sisteme işlendi.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <textarea
                    className="w-full p-5 bg-white/[0.02] border border-white/5 rounded-2xl h-36 resize-none outline-none focus:border-[#c5a059]/40 font-light text-slate-100 transition-all text-sm"
                    placeholder="Önerinizi veya geliştirmek istediğiniz alanı buraya yazın..."
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    required
                  />
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="px-6 py-3 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl text-xs font-black uppercase tracking-widest transition-all"
                    >
                      Vazgeç
                    </button>
                    <button
                      type="submit"
                      className="px-8 py-3 bg-[#c5a059] hover:bg-white text-black rounded-xl text-xs font-black uppercase tracking-widest transition-all shadow-[0_10px_20px_rgba(197,160,89,0.15)]"
                    >
                      Gönder
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

const AppContent: React.FC = () => {
  const { isAuthenticated, currentRole, isRoleSynced, showToast } = useSalon();
  const navigate = useNavigate();
  const location = useLocation();
  const [showLogin, setShowLogin] = useState(false);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [legalView, setLegalView] = useState<"privacy" | "terms" | null>(null);

  const queryParams = new URLSearchParams(location.search);
  const kioskQuery = queryParams.get("kiosk");
  // If kiosk=false is explicitly in URL, we MUST NOT be in kiosk mode.
  const isKioskMode = kioskQuery === "true" || (localStorage.getItem("LYSF_KIOSK") === "true" && kioskQuery !== "false");

  const exitKiosk = () => {
    localStorage.removeItem("LYSF_KIOSK");
    window.location.href = window.location.origin + "/?kiosk=false";
  };

  React.useEffect(() => {
    if (kioskQuery === "true") {
      localStorage.setItem("LYSF_KIOSK", "true");
    } else if (kioskQuery === "false") {
      localStorage.removeItem("LYSF_KIOSK");
      // If we are resetting kiosk mode, also clear auth to be safe
      localStorage.removeItem("LYSF_AUTH");
      localStorage.removeItem("LYSF_ROLE");
    }
  }, [kioskQuery]);

  if (isKioskMode) {
    return (
      <div className="h-screen w-screen overflow-hidden bg-slate-900 relative">
        <CustomerPortal />
        <AIChatBot />
        <FeedbackButton />
        
        {/* Back to Website Button for Kiosk */}
        <button 
          onClick={exitKiosk}
          className="fixed top-6 left-6 z-[100] bg-white/10 hover:bg-white/20 backdrop-blur-md text-white px-6 py-3 rounded-full border border-white/10 font-black text-xs uppercase tracking-widest transition-all shadow-2xl flex items-center gap-2"
        >
          <RefreshCw size={16} /> Web Siteye Dön
        </button>
      </div>
    );
  }

  React.useEffect(() => {
    if (!localStorage.getItem("SYS_UPDATE_2026_03_25")) {
      setTimeout(() => {
        showToast(
          "Sistem başarıyla güncellendi! Yeni AI özellikleri eklendi.",
          "SUCCESS",
        );
        localStorage.setItem("SYS_UPDATE_2026_03_25", "true");
      }, 2000);
    }
  }, []);

  React.useEffect(() => {
    if (isRoleSynced && currentRole && location.pathname === "/") {
      if (
        currentRole === "KIOSK" ||
        currentRole === "CUSTOMER" ||
        currentRole === "CUSTOMER_VIP"
      ) {
        navigate("/customer-portal");
      } else if (currentRole === "ADMIN" || currentRole === "MANAGER") {
        navigate("/dashboard");
      } else {
        navigate("/sales");
      }
    }
  }, [isRoleSynced, currentRole, location.pathname, navigate]);

  if (legalView) {
    return <LegalView type={legalView} onBack={() => setLegalView(null)} />;
  }

  if (!isAuthenticated) {
    if (showAdminLogin)
      return <AdminLoginView onBack={() => setShowAdminLogin(false)} />;
    if (showLogin)
      return (
        <LoginView
          onBack={() => setShowLogin(false)}
          onAdminAccess={() => setShowAdminLogin(true)}
        />
      );

    // Link Bio Page is available at /links for social media
    if (location.pathname === "/links") {
      return <LinkBioPage onLogin={() => setShowLogin(true)} />;
    }

    // Default to the high-end Landing Page
    return (
      <LandingPage
        onLogin={() => setShowLogin(true)}
        onLegal={(type) => setLegalView(type as "privacy" | "terms")}
      />
    );
  }

  if (!isRoleSynced)
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-900 text-white">
        <div className="text-center max-w-sm px-6">
          <div className="relative mb-8">
             <div className="animate-spin rounded-full h-24 w-24 border-b-2 border-amber-500 mx-auto"></div>
             <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center">
                   <RefreshCw size={24} className="text-amber-500 animate-pulse" />
                </div>
             </div>
          </div>
          <h2 className="text-3xl font-black italic tracking-tighter mb-4 uppercase">Oturum Doğrulanıyor</h2>
          <p className="text-slate-400 font-medium mb-8">Kimlik bilgileriniz güvenli bir şekilde kontrol ediliyor. Lütfen bekleyin.</p>
          
          <button 
            onClick={() => {
                localStorage.clear();
                window.location.href = window.location.origin + window.location.pathname + '#/';
                window.location.reload();
            }}
            className="px-8 py-4 bg-white/10 hover:bg-rose-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all border border-white/10"
          >
            Bağlantıyı Yenile
          </button>
        </div>
      </div>
    );

  const isCustomer =
    currentRole === UserRole.CUSTOMER ||
    currentRole === UserRole.CUSTOMER_VIP ||
    currentRole === "KIOSK";

  if (isCustomer) {
    return (
      <div className="h-screen w-screen overflow-hidden bg-slate-900">
        <CustomerPortal />
        <AIChatBot />
        <FeedbackButton />
      </div>
    );
  }

  return (
    <Layout>
      <div className="max-w-[1600px] mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: "easeInOut" }}
          >
            <Routes location={location}>
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.MANAGER]}>
                    <ManagerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="/sales" element={<StaffTerminal />} />
              <Route path="/customer-portal" element={<CustomerPortal />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/ai-advice" element={<AIAdvice />} />
              <Route path="/customers" element={<CustomerCRM />} />
              <Route path="/appointments" element={<Appointments />} />
              <Route
                path="/system-management"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.MANAGER]}>
                    <SystemManagement />
                  </ProtectedRoute>
                }
              />
              <Route path="/dietitian-cockpit" element={<DietitianCockpit />} />
              <Route path="/smart-cabin" element={<SmartCabin />} />
              <Route
                path="/financial-audit"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.MANAGER]}>
                    <FinancialAudit />
                  </ProtectedRoute>
                }
              />
              <Route path="/profile" element={<UserProfile />} />
              <Route path="/personal-dashboard" element={<PersonalDashboard />} />
              <Route path="/perfume-test" element={<PerfumeTest />} />
              <Route path="/ai-analysis" element={<AIAnalysis />} />
              <Route path="/virtual-tour" element={<VirtualTour />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/wellness-center" element={<WellnessCenter />} />
              <Route path="/ai-studio" element={<AIStudio />} />
              <Route
                path="/cloud-engine"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN]}>
                    <CloudEngine />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/content-studio"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.MANAGER]}>
                    <ContentStudio />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/skin-analyses"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.MANAGER]}>
                    <SkinAnalysisManager />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ai-marketing"
                element={
                  <ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.MANAGER]}>
                    <AIMarketing />
                  </ProtectedRoute>
                }
              />
              <Route path="/pre-arrival" element={<PreArrivalForm />} />
              <Route path="/store" element={<Store />} />
              <Route path="/journal" element={<Journal />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </div>
      <AIChatBot />
      <FeedbackButton />
      <SystemAutoUpdater />
      <AICommandCenter />
      <CookieConsent />
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <SalonProvider>
          <AppContent />
        </SalonProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
};

export default App;
