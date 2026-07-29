import React, { useState, useEffect, useRef, useMemo } from "react";
import { useSalon } from "../store/SalonContext";
import {
  analyzeSkinDetailedJSON,
  getAICustomerSuggestions,
  getPersonalizedRecommendations,
} from "../geminiService";
import {
  SignedDocument,
  Customer,
  Drink,
  MembershipTier,
  DietDay,
  WellnessMood,
  WellnessEntry,
} from "../types";
import {
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  PenTool,
  Fingerprint,
  Loader2,
  Scan,
  Heart,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  X,
  CheckCircle,
  Coffee,
  BookOpen,
  Award,
  LogOut,
  FileText,
  BadgeCheck,
  Clock,
  AlertCircle,
  Apple,
  Utensils,
  Scale,
  Eye,
  FileDown,
  Printer,
  Phone,
  UserX,
  Soup,
  Truck,
  Check,
  Camera,
  RefreshCw,
  Droplets,
  Zap,
  Shield,
  Info,
  AlertTriangle,
  Star,
  Flame,
  Wind,
  Moon,
  ChefHat,
  BellRing,
  Package,
  List,
  Plus,
  Minus,
  Send,
  ShoppingBag,
  Database,
  Trophy,
  Stamp,
  Diamond,
  Crown,
  UserCheck,
  Lightbulb,
  UserPlus,
  Lock,
  Unlock,
  Image as ImageIcon,
  MessageCircle,
  Filter,
  Video,
  MicOff,
  VideoOff,
  PhoneOff,
  Receipt,
  Activity,
  CalendarDays,
  CreditCard,
  Ticket,
  Brain,
  Smile,
  Calendar,
  Megaphone,
  Mail,
  Instagram,
  MapPin,
  Gift,
} from "lucide-react";

import Confetti from "react-confetti";
import { motion, AnimatePresence } from "motion/react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
  BarChart,
  Bar,
} from "recharts";

import { OnboardingWizard } from "../components/OnboardingWizard";
import { uploadMedia } from "../services/storageService";

interface SkinRegion {
  id: string;
  name: string;
  score: number;
  status: string;
  description: string;
  suggestion: string;
  x: number;
  y: number;
  metrics: {
    moisture: number;
    oiliness: number;
    elasticity: number;
  };
}

interface DetailedAnalysis {
  summary: string;
  overallScore: number;
  regions: SkinRegion[];
}

interface AIRecommendation {
  stylistNote: string;
  recommendedServices: { serviceId: string; reason: string }[];
  recommendedStaff: { staffId: string; reason: string };
}

const TIER_LEVELS = {
  [MembershipTier.BRONZE]: 1,
  [MembershipTier.SILVER]: 2,
  [MembershipTier.GOLD]: 3,
  [MembershipTier.PLATINUM]: 4,
  [MembershipTier.BLACK_VIP]: 5,
};

interface RoadmapStep {
  tier: MembershipTier;
  name: string;
  badgeTitle: string;
  points: string;
  visits: string;
  colorClass: string;
  borderClass: string;
  bgClass: string;
  accentClass: string;
  benefits: string[];
  description: string;
}

const ROADMAP_STEPS: RoadmapStep[] = [
  {
    tier: MembershipTier.BRONZE,
    name: "Bronze Üyelik",
    badgeTitle: "Keşif Kulübü",
    points: "0 - 999 Puan",
    visits: "Açılış",
    colorClass: "text-slate-400",
    borderClass: "border-slate-500/20",
    bgClass: "bg-slate-500/5",
    accentClass: "text-slate-400 bg-slate-500/10",
    benefits: [
      "Temel seans kaydı ve anlık portal takibi",
      "Girişte ücretsiz taze filtre kahve ve bitki çayı ikramları",
      "Kişiselleştirilmiş Skin & Body analizi yapabilme imkanı",
      "Mobil uyumlu bütünü kapsayan müşteri portalı erişimi"
    ],
    description: "L'YSF Life Center ailesine adım atan tüm misafirlerimiz bu seviyede başlar ve temel olanaklardan faydalanır."
  },
  {
    tier: MembershipTier.SILVER,
    name: "Silver Üyelik",
    badgeTitle: "Gümüş Ritüelist",
    points: "1,000+ Puan",
    visits: "3 Seans",
    colorClass: "text-[#8e9aaf]",
    borderClass: "border-slate-400/30",
    bgClass: "bg-slate-400/5",
    accentClass: "text-[#8e9aaf] bg-slate-400/15",
    benefits: [
      "Tüm münferit hizmetlerde ve ürünlerde %5 kalıcı indirim hakkı",
      "Doğum gününüzde seans sonrası özel yüz maskesi uygulaması ve şampanya ikramı",
      "Giriş ve rezervasyonlarda bekleme listesi yedek önceliği",
      "L'YSF Detox Bar içecek reçetelerinde %10 indirim"
    ],
    description: "Ziyaret sıklığı artan ve sağlıklı yaşam adımlarını sıklaştıran üyelerimiz için açılan ilk indirim katmanıdır."
  },
  {
    tier: MembershipTier.GOLD,
    name: "Gold Üyelik",
    badgeTitle: "Altın Aura Koruyucusu",
    points: "3,000+ Puan",
    visits: "8 Seans",
    colorClass: "text-amber-500",
    borderClass: "border-amber-500/20",
    bgClass: "bg-amber-500/5",
    accentClass: "text-amber-500 bg-amber-500/10",
    benefits: [
      "Tüm hizmet, ürün ve seanslarda %10 kalıcı indirim ayrıcalığı",
      "Müsaitlik durumunda seanslarda 'Gold VIP Özel Suite' tahsisi",
      "Detox Bar'dan her seans gelişinizde 1 adet taze sıkım premium detoks içeceği",
      "Yılda 1 seans profesyonel 3D Cilt Derinlik Analizi & Diyetisyen konsültasyonu",
      "L'YSF özel koleksiyon lansmanlarında yeni çıkan seansları ilk hafta ücretsiz deneme hakkı"
    ],
    description: "Dönemsel ritüelleri düzenli alışkanlığa dönüştüren misafirlerimizin konfor ve özel Suite ayrıcalıkları yaşadığı kulüptür."
  },
  {
    tier: MembershipTier.PLATINUM,
    name: "Platinum Üyelik",
    badgeTitle: "Platin Şifa Üstadı",
    points: "6,000+ Puan",
    visits: "15 Seans",
    colorClass: "text-indigo-400",
    borderClass: "border-indigo-500/20",
    bgClass: "bg-indigo-500/5",
    accentClass: "text-indigo-400 bg-indigo-500/10",
    benefits: [
      "Tüm hizmet, seans ve ürünlerde %15 kalıcı indirim avantajı",
      "Sıra beklemeden randevu garantisi ve cezasız son dakika iptal hakkı",
      "Size özel atanmış uzman Diyetisyen & Wellness Danışmanlığı desteği",
      "Seans bitişlerinde tamamlayıcı aromaterapik baş ve omuz masajı hediyesi",
      "L'YSF Sezon Gala Gecelerine ve Sağlıklı Yaşam Çalıştaylarına çift kişilik VIP davetiye"
    ],
    description: "Bütünsel şifalanmayı hayatının merkezine koyan misafirlerimiz için yoğun asistanlık desteği ve üst düzey konfor sunar."
  },
  {
    tier: MembershipTier.BLACK_VIP,
    name: "Black VIP Üyelik",
    badgeTitle: "Black Elite Patron",
    points: "12,000+ Puan",
    visits: "25 Seans",
    colorClass: "text-[#E0AA3E]",
    borderClass: "border-[#E0AA3E]/30",
    bgClass: "bg-[#E0AA3E]/5",
    accentClass: "text-[#E0AA3E] bg-[#E0AA3E]/10",
    benefits: [
      "Tüm hizmet, seans ve paket alımlarında net %25 kalıcı indirim!",
      "Acura Concierge: 7/24 kesintisiz randevu planlama, transfer ve asistanlık hizmeti",
      "Detox Bar'daki zengin kahve, yeşil karışımlar ve sağlıklı atıştırmalıklar tamamen sınırsız!",
      "Merkezde isminize özel nakışlı kişisel ipek bornoz ve havlu takımı muhafazası",
      "Yılda 2 defa dilediğiniz bir yakınınızla birlikte katılabileceğiniz tam günlük 'Aura Spa Şifa Ritüeli'",
      "Merkez kurucusu ve başhekimimiz ile direkt WhatsApp danışma hattı önceliği"
    ],
    description: "L'YSF Life Center lüksün, dinginliğin ve mutlak arınmanın zirvesidir. Sadece en seçkin sınırlı sayıda üyeye açıktır."
  }
];

export const CustomerPortal: React.FC = () => {
  const {
    customers,
    updateCustomer,
    addCustomer,
    kvkkText,
    addNotification,
    drinks,
    servicePackages,
    services,
    staff,
    importData,
    drinkOrders,
    addDrinkOrder,
    loyaltyRules,
    sendDietMessage,
    activeCall,
    answerCall,
    endCall,
    addWellnessEntry,
    showToast,
    campaigns,
    addAppointment,
    appointments,
    transactions,
    currentUser,
    logout,
  } = useSalon();

  const [loggedIn, setLoggedIn] = useState(false);
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);

  // Auto-login if Firebase user is present
  useEffect(() => {
    if (currentUser && customers.length > 0 && !loggedIn) {
      const authUser = currentUser as any;
      const found = customers.find(
        (c) =>
          c.id === authUser.uid ||
          (c as any).uid === authUser.uid ||
          (authUser.email && c.email === authUser.email),
      );
      if (found) {
        setActiveCustomer(found);
        setLoggedIn(true);
      }
    }
  }, [currentUser, customers, loggedIn]);

  // Keep activeCustomer synced live with global customers state
  useEffect(() => {
    if (activeCustomer) {
      const fresh = customers.find((c) => c.id === activeCustomer.id);
      if (fresh) {
        if (JSON.stringify(fresh) !== JSON.stringify(activeCustomer)) {
          setActiveCustomer(fresh);
        }
      }
    }
  }, [customers, activeCustomer]);

  // Login & Register States
  const [phoneInput, setPhoneInput] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerInstagram, setRegisterInstagram] = useState("");
  const [registerAddress, setRegisterAddress] = useState("");
  const [registerBirthDate, setRegisterBirthDate] = useState("");
  const [registerSuccess, setRegisterSuccess] = useState(false);
  const [kvkkAccepted, setKvkkAccepted] = useState(false);

  const [loginError, setLoginError] = useState<string | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const [showConsentModal, setShowConsentModal] = useState<{
    show: boolean;
    type: "KVKK" | "CONSENT" | "DIET_CONTRACT";
    title: string;
  }>({ show: false, type: "KVKK", title: "KVKK & Genel Onam" });
  const [showBirthdayModal, setShowBirthdayModal] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [detailedAnalysis, setDetailedAnalysis] =
    useState<DetailedAnalysis | null>(null);

  useEffect(() => {
    if (activeCustomer?.birthDate && activeCustomer.birthDate.includes("-")) {
      const today = new Date();
      const parts = activeCustomer.birthDate.split("-").map(Number);
      if (parts.length >= 3) {
        const [_, m, d] = parts;
        if (today.getMonth() + 1 === m && today.getDate() === d) {
          setShowBirthdayModal(true);
        }
      }
    }
  }, [activeCustomer]);
  const [selectedRegion, setSelectedRegion] = useState<SkinRegion | null>(null);
  const [activeLayer, setActiveLayer] = useState(0);
  const [currentTab, setCurrentTab] = useState<
    | "WELCOME"
    | "SCAN"
    | "DRINKS"
    | "PACKAGES"
    | "MENU"
    | "DIET"
    | "DOCS"
    | "STAMPS"
    | "SUGGESTIONS"
    | "WALLET"
    | "WELLNESS"
    | "BOOKING"
    | "CAMPAIGNS"
    | "REFERRAL"
    | "EXPERT"
    | "DIET_CALENDAR"
  >("WELCOME");
  const [apiError, setApiError] = useState<string | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);

  // Wellness Form State
  const [wellnessForm, setWellnessForm] = useState<
    Omit<WellnessEntry, "id" | "date">
  >({
    sleepHours: 7,
    stressLevel: 5,
    activityMinutes: 30,
    waterIntake: 2,
    mood: WellnessMood.NEUTRAL,
    notes: "",
  });

  // Service Menu Filtering State
  const [activeMenuCategory, setActiveMenuCategory] = useState<string>("ALL");

  // Booking Wizard State
  const [bookingStep, setBookingStep] = useState(1);
  const [bookingData, setBookingData] = useState<{
    category: string;
    serviceId: string;
    staffId: string;
    date: string;
    time: string;
  }>({ category: "", serviceId: "", staffId: "", date: "", time: "" });

  // DIET SECTION STATES
  const [dietUnlocked, setDietUnlocked] = useState(false);
  const [dietPasswordInput, setDietPasswordInput] = useState("");
  const [dietChatInput, setDietChatInput] = useState("");
  const dietChatScrollRef = useRef<HTMLDivElement>(null);

  // AI Recommendations State
  const [aiRecommendations, setAiRecommendations] =
    useState<AIRecommendation | null>(null);
  const [wellnessPlan, setWellnessPlan] = useState<any>(null);
  const [loadingRecommendations, setLoadingRecommendations] = useState(false);

  // Loyalty & Badges state
  const [selectedBadge, setSelectedBadge] = useState<any | null>(null);
  const [expandedTierRoadmap, setExpandedTierRoadmap] = useState<MembershipTier | null>(null);

  useEffect(() => {
    if (activeCustomer && !expandedTierRoadmap) {
      setExpandedTierRoadmap(activeCustomer.tier);
    }
  }, [activeCustomer]);

  // Sync activeCustomer with context updates to reflect messages immediately
  useEffect(() => {
    if (activeCustomer) {
      const freshData = customers.find((c) => c.id === activeCustomer.id);
      if (freshData) {
        setActiveCustomer(freshData);
      }
    }
  }, [customers]);

  // Real-time Order Tracking
  const activeOrder = useMemo(() => {
    if (!activeCustomer) return null;
    return drinkOrders.find(
      (o) => o.customerId === activeCustomer.id && o.status !== "DELIVERED",
    );
  }, [activeCustomer, drinkOrders]);

  const [showOrderToast, setShowOrderToast] = useState(false);

  useEffect(() => {
    if (activeOrder) {
      setShowOrderToast(true);
    } else {
      if (!activeOrder) setShowOrderToast(false);
    }
  }, [activeOrder]);

  // Scroll chat to bottom
  useEffect(() => {
    if (currentTab === "DIET" && dietUnlocked && dietChatScrollRef.current) {
      dietChatScrollRef.current.scrollTop =
        dietChatScrollRef.current.scrollHeight;
    }
  }, [currentTab, dietUnlocked, activeCustomer?.dietChatHistory]);

  const [requestList, setRequestList] = useState<
    { id: string; name: string; type: "SERVICE" | "PACKAGE"; price: number }[]
  >([]);

  // Camera States
  const [cameraActive, setCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const signatureCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // --- ULTRA-PREMIUM THEME ENGINE ---
  const tierTheme = useMemo(() => {
    const tier = activeCustomer?.tier || MembershipTier.BRONZE;

    switch (tier) {
      case MembershipTier.BLACK_VIP:
        return {
          bg: "bg-[#050505]",
          text: "text-white",
          subText: "text-slate-400",
          accent: "text-[#E0AA3E]",
          border: "border-white/10",
          cardBg:
            'bg-[#111] bg-[url("https://www.transparenttextures.com/patterns/carbon-fibre.png")]',
          gradient: "from-[#111] to-[#000]",
          button:
            "bg-gradient-to-r from-[#E0AA3E] to-[#B88A44] text-black shadow-[0_0_20px_rgba(224,170,62,0.3)]",
          tabActive: "bg-white/10 text-[#E0AA3E] border border-[#E0AA3E]/30",
          tabInactive: "text-slate-500 hover:text-white",
          headerBg: "bg-[#050505]/80",
          shadow: "shadow-[0_20px_50px_rgba(0,0,0,0.5)]",
          icon: Crown,
          texture:
            'opacity-20 bg-[url("https://www.transparenttextures.com/patterns/cubes.png")]',
        };
      case MembershipTier.PLATINUM:
        return {
          bg: "bg-[#eef2f6]",
          text: "text-slate-800",
          subText: "text-slate-500",
          accent: "text-indigo-600",
          border: "border-white/50",
          cardBg: "bg-white/80 backdrop-blur-xl",
          gradient: "from-white to-indigo-50",
          button: "bg-indigo-600 text-white shadow-xl shadow-indigo-500/30",
          tabActive: "bg-indigo-600 text-white",
          tabInactive: "text-slate-400 hover:text-indigo-600",
          headerBg: "bg-[#eef2f6]/80",
          shadow: "shadow-2xl shadow-indigo-200/50",
          icon: Diamond,
          texture:
            "opacity-50 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-200 via-transparent to-transparent",
        };
      case MembershipTier.GOLD:
        return {
          bg: "bg-[#FFFDFA]",
          text: "text-amber-950",
          subText: "text-amber-700/60",
          accent: "text-amber-600",
          border: "border-amber-100",
          cardBg: "bg-[#FFFBF2]",
          gradient: "from-[#FFFBF2] to-[#FFF5E0]",
          button:
            "bg-gradient-to-r from-amber-400 to-amber-600 text-white shadow-xl shadow-amber-500/30",
          tabActive: "bg-amber-500 text-white",
          tabInactive: "text-amber-800/40 hover:text-amber-600",
          headerBg: "bg-[#FFFDFA]/80",
          shadow: "shadow-2xl shadow-amber-200/50",
          icon: Star,
          texture:
            'opacity-10 bg-[url("https://www.transparenttextures.com/patterns/gold-scale.png")]',
        };
      case MembershipTier.SILVER:
        return {
          bg: "bg-[#f1f5f9]",
          text: "text-slate-800",
          subText: "text-slate-500",
          accent: "text-slate-700",
          border: "border-slate-200",
          cardBg: "bg-white/90 backdrop-blur-md",
          gradient: "from-slate-100 to-slate-200",
          button:
            "bg-gradient-to-r from-slate-600 to-slate-800 text-white shadow-xl shadow-slate-400/30",
          tabActive: "bg-slate-700 text-white",
          tabInactive: "text-slate-400 hover:text-slate-700",
          headerBg: "bg-[#f1f5f9]/80",
          shadow: "shadow-2xl shadow-slate-300/50",
          icon: Shield,
          texture:
            "opacity-20 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-300 via-transparent to-transparent",
        };
      default:
        return {
          bg: "bg-[#f8fafc]",
          text: "text-slate-900",
          subText: "text-slate-400",
          accent: "text-rose-500",
          border: "border-slate-200",
          cardBg: "bg-white",
          gradient: "from-white to-slate-50",
          button: "bg-slate-900 text-white shadow-xl",
          tabActive: "bg-slate-900 text-white",
          tabInactive: "text-slate-400 hover:text-slate-900",
          headerBg: "bg-[#f8fafc]/80",
          shadow: "shadow-xl shadow-slate-200/50",
          icon: Award,
          texture: "",
        };
    }
  }, [activeCustomer?.tier]);

  const handleWellnessSubmit = () => {
    if (!activeCustomer) return;

    addWellnessEntry(activeCustomer.id, {
      ...wellnessForm,
      date: new Date().toISOString(),
    });

    showToast("Wellness verisi eklendi!", "SUCCESS");
    setWellnessForm({
      sleepHours: 7,
      stressLevel: 5,
      activityMinutes: 30,
      waterIntake: 2,
      mood: WellnessMood.NEUTRAL,
      notes: "",
    });
  };

  const handleFetchRecommendations = async () => {
    if (!activeCustomer) return;
    setLoadingRecommendations(true);
    setApiError(null);
    try {
      const [recs, plan] = await Promise.all([
        getAICustomerSuggestions(activeCustomer, services, staff),
        getPersonalizedRecommendations(activeCustomer, services),
      ]);
      setAiRecommendations(recs);
      setWellnessPlan(plan);

      // Save to customer record
      const updatedCustomer = { ...activeCustomer, wellnessPlan: plan };
      updateCustomer(updatedCustomer);
      setActiveCustomer(updatedCustomer);
    } catch (error) {
      console.error(error);
      setApiError("Yapay zeka asistanına şu an ulaşılamıyor.");
    }
    setLoadingRecommendations(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsAuthenticating(true);
    const cleanPhone = phoneInput.replace(/\D/g, "");
    const found = customers.find(
      (c) => c.phone.replace(/\D/g, "") === cleanPhone,
    );
    await new Promise((r) => setTimeout(r, 1200));
    if (found) {
      setActiveCustomer(found);
      setLoggedIn(true);
      if (!found.onboardingCompleted) {
        setShowOnboarding(true);
      }
      addNotification({
        type: "SYSTEM",
        title: "Tablet Girişi",
        message: `${found.fullName} giriş yaptı.`,
      });
    } else {
      setLoginError("ERİŞİM REDDEDİLDİ: Kayıt bulunamadı. Lütfen kayıt olun.");
    }
    setIsAuthenticating(false);
  };

  const handleDemoLogin = () => {
    const demoCustomer = customers[0] || {
      id: "demo_guest",
      fullName: "Misafir Kullanıcı",
      phone: "5550000000",
      tcNo: "11111111111",
      branchId: "main",
      tier: MembershipTier.GOLD,
      dna: {
        loyaltyPuan: 1000,
        spendingPattern: 50,
        churnRisk: 10,
        packagePropensity: 80,
        luxuryTrendScore: 60,
        nextVisitPrediction: "Yarın",
        totalSpent: 5000,
      },
      preferences: { music: "Jazz", drink: "Latte", notes: "" },
      history: [],
      consentSigned: true,
      signedDocuments: [],
      bodyAnalysis: [],
      gallery: [],
      packages: [],
    };
    setActiveCustomer(demoCustomer as Customer);
    setLoggedIn(true);
    addNotification({
      type: "SYSTEM",
      title: "Demo Giriş",
      message: "Personel demo modunda giriş yaptı.",
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registerName || !phoneInput || !registerBirthDate || !kvkkAccepted) {
      showToast(
        "Lütfen tüm zorunlu alanları doldurun ve KVKK'yı onaylayın.",
        "WARNING",
      );
      return;
    }
    setIsAuthenticating(true);

    await addNotification({
      type: "REGISTRATION_REQUEST",
      title: "Yeni Üyelik Talebi",
      message: `${registerName} (${phoneInput}) sisteme kayıt olmak istiyor.`,
      data: {
        name: registerName,
        phone: phoneInput,
        email: registerEmail,
        instagram: registerInstagram,
        address: registerAddress,
        birthDate: registerBirthDate,
      },
    });

    await new Promise((r) => setTimeout(r, 1500));
    setRegisterSuccess(true);
    setIsAuthenticating(false);
  };

  const recommendedDrink = useMemo(() => {
    if (!activeCustomer || !drinks.length) return null;
    const pref = activeCustomer.preferences.drink?.toLowerCase();

    // AI LOGIC FOR DRINKS
    if (pref) {
      const matched = drinks.find(
        (d) =>
          d.name.toLowerCase().includes(pref) ||
          pref.includes(d.name.toLowerCase()),
      );
      if (matched)
        return {
          ...matched,
          reason: "FAVORİ TERCİHİNİZ",
          aiTag: "HISTORY MATCH",
        };
    }
    if (activeCustomer.dna.luxuryTrendScore > 70) {
      const luxuriousOption = drinks.find(
        (d) =>
          d.name.includes("Detoks") ||
          d.name.includes("Gold") ||
          d.id === "dr3",
      );
      if (luxuriousOption)
        return {
          ...luxuriousOption,
          reason: "LÜKS PROFİLİNİZE UYGUN",
          aiTag: "AI LIFESTYLE",
        };
    }
    return { ...drinks[0], reason: "GÜNÜN POPÜLER SEÇİMİ", aiTag: "TRENDING" };
  }, [activeCustomer, drinks]);

  const loyaltyProgress = useMemo(() => {
    if (!activeCustomer) return null;
    const currentPoints = activeCustomer.dna.loyaltyPuan || 0;
    const sortedRules = [...loyaltyRules].sort(
      (a, b) => a.minPoints - b.minPoints,
    );
    const nextReward = sortedRules.find((r) => r.minPoints > currentPoints);
    if (nextReward) {
      return {
        nextRewardName: nextReward.reward,
        target: nextReward.minPoints,
        current: currentPoints,
        percent: Math.min(100, (currentPoints / nextReward.minPoints) * 100),
        remaining: nextReward.minPoints - currentPoints,
      };
    } else {
      return {
        nextRewardName: "Maksimum Seviye - VIP Avantajları",
        target: currentPoints,
        current: currentPoints,
        percent: 100,
        remaining: 0,
      };
    }
  }, [activeCustomer, loyaltyRules]);

  const memberStatusProgress = useMemo(() => {
    if (!activeCustomer) return null;
    const currentSpent = activeCustomer.dna?.totalSpent || 0;
    const currentPoints = activeCustomer.dna?.loyaltyPuan || 0;
    
    // Visit Calculation (Appointments + Transaction History)
    const activeApps = appointments.filter(
      (a) => a.customerId === activeCustomer.id && a.status !== "CANCELLED"
    );
    const customerTxCount = transactions.filter((t) => t.customerId === activeCustomer.id).length;
    const visitLimit = Math.max(activeApps.length, activeCustomer.history?.length || 0, customerTxCount);

    const currentTier = activeCustomer.tier || MembershipTier.BRONZE;

    const tierRankings = {
      [MembershipTier.BRONZE]: {
        next: MembershipTier.SILVER,
        nextLabel: "Silver Seviyesi",
        reqAmount: 1000,
        reqPoints: 1000,
        reqVisits: 3,
        accentClass: "text-[#8e9aaf]",
        progressGradient: "from-slate-400 to-slate-600",
      },
      [MembershipTier.SILVER]: {
        next: MembershipTier.GOLD,
        nextLabel: "Gold Seviyesi",
        reqAmount: 3000,
        reqPoints: 3000,
        reqVisits: 8,
        accentClass: "text-amber-500",
        progressGradient: "from-amber-400 to-amber-600",
      },
      [MembershipTier.GOLD]: {
        next: MembershipTier.PLATINUM,
        nextLabel: "Platinum Seviyesi",
        reqAmount: 6000,
        reqPoints: 6000,
        reqVisits: 15,
        accentClass: "text-indigo-500",
        progressGradient: "from-indigo-400 to-indigo-600",
      },
      [MembershipTier.PLATINUM]: {
        next: MembershipTier.BLACK_VIP,
        nextLabel: "Black VIP Seviyesi",
        reqAmount: 12000,
        reqPoints: 12000,
        reqVisits: 25,
        accentClass: "text-[#E0AA3E]",
        progressGradient: "from-[#E0AA3E] to-[#B88A44]",
      },
      [MembershipTier.BLACK_VIP]: {
        next: null,
        nextLabel: "Maksimum VIP Seviyesi",
        reqAmount: 12000,
        reqPoints: 12000,
        reqVisits: 25,
        accentClass: "text-[#E0AA3E]",
        progressGradient: "from-[#E0AA3E] to-black",
      },
    };

    const target = tierRankings[currentTier] || tierRankings[MembershipTier.BRONZE];

    if (!target.next) {
      return {
        currentTier,
        nextTier: null,
        nextLabel: "Maksimum VIP Seviyesi",
        spentProgress: 100,
        pointProgress: 100,
        visitProgress: 100,
        overallProgress: 100,
        spentNeeded: 0,
        pointsNeeded: 0,
        visitsNeeded: 0,
        currentSpent,
        currentPoints,
        targetAmount: target.reqAmount,
        targetPoints: target.reqPoints,
        currentVisits: visitLimit,
        targetVisits: target.reqVisits,
        accentClass: target.accentClass,
        progressGradient: target.progressGradient,
        isMax: true,
      };
    }

    const spentProgress = Math.min(100, (currentSpent / target.reqAmount) * 100);
    const pointProgress = Math.min(100, (currentPoints / target.reqPoints) * 100);
    const visitProgress = Math.min(100, (visitLimit / target.reqVisits) * 100);
    
    const overallProgress = Math.max(spentProgress, pointProgress, visitProgress);

    return {
      currentTier,
      nextTier: target.next,
      nextLabel: target.nextLabel,
      spentProgress,
      pointProgress,
      visitProgress,
      overallProgress,
      spentNeeded: Math.max(0, target.reqAmount - currentSpent),
      pointsNeeded: Math.max(0, target.reqPoints - currentPoints),
      visitsNeeded: Math.max(0, target.reqVisits - visitLimit),
      currentSpent,
      currentPoints,
      targetAmount: target.reqAmount,
      targetPoints: target.reqPoints,
      currentVisits: visitLimit,
      targetVisits: target.reqVisits,
      accentClass: target.accentClass,
      progressGradient: target.progressGradient,
      isMax: false,
    };
  }, [activeCustomer, appointments, transactions]);

  const membershipBadges = useMemo(() => {
    if (!activeCustomer) return [];
    
    const currentPoints = activeCustomer.dna?.loyaltyPuan || 0;
    const activeApps = appointments.filter(
      (a) => a.customerId === activeCustomer.id && a.status !== "CANCELLED"
    );
    const totalVisits = activeApps.length;
    const currentTier = activeCustomer.tier || MembershipTier.BRONZE;
    const currentTierLevel = TIER_LEVELS[currentTier] || 1;

    return [
      {
        id: "bronze_explorer",
        title: "Wellness Keşifçisi",
        subtitle: "İlk Seviye Başarısı",
        description: "L'YSF Life Center ailesine katılarak sağlıklı ve bütünsel yaşam yolculuğunuza ilk adımınızı attınız.",
        unlocked: true,
        icon: Sparkles,
        color: "from-slate-500/20 to-slate-400/10 text-slate-400 border-slate-500/30",
        accent: "text-slate-400",
        glow: "shadow-[0_0_15px_rgba(148,163,184,0.15)]",
      },
      {
        id: "silver_enthusiast",
        title: "Gümüş Ritüelist",
        subtitle: "1000+ Puan Kulübü",
        description: "Biriktirdiğiniz 1,000 Loyalty Puanı veya Silver üyelik derecenizle bütünü kucaklamaya başladınız.",
        unlocked: currentPoints >= 1000 || currentTierLevel >= TIER_LEVELS[MembershipTier.SILVER],
        icon: Star,
        color: "from-slate-300/30 to-slate-400/25 text-slate-200 border-slate-400/30",
        accent: "text-slate-300",
        glow: "shadow-[0_0_20px_rgba(203,213,225,0.2)]",
      },
      {
        id: "gold_ritualist",
        title: "Altın Aura Koruyucusu",
        subtitle: "Ritüel Uzmanı",
        description: "Sistemde 3,000 Loyalty Puanı veya Gold üyelik derecenizle en popüler ritüellerin kapısını araladınız.",
        unlocked: currentPoints >= 3000 || currentTierLevel >= TIER_LEVELS[MembershipTier.GOLD],
        icon: Award,
        color: "from-amber-400/20 to-amber-600/15 text-amber-500 border-amber-500/30",
        accent: "text-amber-500",
        glow: "shadow-[0_0_25px_rgba(245,158,11,0.25)]",
      },
      {
        id: "platinum_master",
        title: "Platin Şifa Üstadı",
        subtitle: "VIP Wellness Öncüsü",
        description: "En az 6,000 Loyalty Puanı veya Platin statüsüyle wellness dünyasındaki ustalığınızı kanıtladınız.",
        unlocked: currentPoints >= 6000 || currentTierLevel >= TIER_LEVELS[MembershipTier.PLATINUM],
        icon: Diamond,
        color: "from-indigo-400/25 to-indigo-600/20 text-indigo-400 border-indigo-500/30",
        accent: "text-indigo-400",
        glow: "shadow-[0_0_30px_rgba(99,102,241,0.3)]",
      },
      {
        id: "black_vip_patron",
        title: "Black Elite Patron",
        subtitle: "Zirve Seviye",
        description: "Bütünsel şifalanmanın en üst zirvesindesiniz. Black VIP ayrıcalıklarına sahip en saygın üyelerimizdensiniz.",
        unlocked: currentPoints >= 12000 || currentTier === MembershipTier.BLACK_VIP,
        icon: Crown,
        color: "from-[#E0AA3E]/25 to-[#B88A44]/20 text-[#E0AA3E] border-[#E0AA3E]/45",
        accent: "text-[#E0AA3E]",
        glow: "shadow-[0_0_35px_rgba(224,170,62,0.4)]",
      },
      {
        id: "regular_patron",
        title: "Sağlık Müdavimi",
        subtitle: "5+ Seans Katılımı",
        description: "L'YSF Life Center'da 5 seans geride bırakarak sağlığı bir yaşam tarzı haline dönüştürdünüz.",
        unlocked: totalVisits >= 5,
        icon: Heart,
        color: "from-emerald-400/25 to-emerald-600/20 text-emerald-400 border-emerald-500/35",
        accent: "text-emerald-400",
        glow: "shadow-[0_0_20px_rgba(16,185,129,0.25)]",
      },
      {
        id: "elite_wellness_patron",
        title: "Elite Wellness Hamisi",
        subtitle: "10+ Seans Katılımı",
        description: "Merkezimize düzenli katılımınızla (10 seans üzeri) en kıymetli müdavim nişanına layık görüldünüz.",
        unlocked: totalVisits >= 10,
        icon: Trophy,
        color: "from-rose-400/25 to-rose-600/20 text-rose-400 border-rose-500/35",
        accent: "text-rose-400",
        glow: "shadow-[0_0_25px_rgba(244,63,94,0.3)]",
      }
    ];
  }, [activeCustomer, appointments]);

  const availablePackages = useMemo(() => {
    if (!activeCustomer) return [];
    const userLevel = TIER_LEVELS[activeCustomer.tier];
    return servicePackages.filter((pkg) => {
      const pkgLevel = TIER_LEVELS[pkg.minTier];
      return pkgLevel <= userLevel;
    });
  }, [activeCustomer, servicePackages]);

  const toggleRequestItem = (item: {
    id: string;
    name: string;
    type: "SERVICE" | "PACKAGE";
    price: number;
  }) => {
    setRequestList((prev) => {
      const exists = prev.find((i) => i.id === item.id && i.type === item.type);
      if (exists) {
        return prev.filter((i) => !(i.id === item.id && i.type === item.type));
      } else {
        return [...prev, item];
      }
    });
  };

  const submitRequests = () => {
    if (requestList.length === 0) return;
    const itemList = requestList
      .map((i) => `${i.type === "PACKAGE" ? "[PAKET]" : "[HİZMET]"} ${i.name}`)
      .join(", ");
    addNotification({
      type: "ORDER",
      title: "Tablet İstek Listesi",
      message: `${activeCustomer?.fullName} şu talepleri iletti: ${itemList}`,
    });
    setRequestList([]);
    alert("Talepleriniz uzmanlarımıza iletildi. Birazdan yanınızdayız.");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setIsImporting(true);
      const result = await importData(file);
      if (result.success) {
        alert("Veriler Başarıyla Yüklendi! Sistem güncellendi.");
        window.location.reload();
      } else {
        alert("Hata: " + result.message);
      }
      setIsImporting(false);
    }
  };

  const startCamera = async () => {
    setCameraActive(true);
    setCapturedImage(null);
    setDetailedAnalysis(null);
    setApiError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Kamera başlatılamadı:", err);
      setCameraActive(false);
    }
  };
  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
    }
    setCameraActive(false);
  };
  const captureFrame = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext("2d");
      ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
      const base64 = canvas.toDataURL("image/jpeg");
      setCapturedImage(base64);
      stopCamera();
    }
  };

  const handleDetailedScan = async () => {
    if (!capturedImage) return;
    setScanning(true);
    setDetailedAnalysis(null);
    setSelectedRegion(null);
    setApiError(null);

    try {
      const base64Data = capturedImage.split(",")[1];

      // UX OPTIMIZATION: Run Animation and API Call concurrently
      const animationTask = async () => {
        for (let i = 0; i < 6; i++) {
          setActiveLayer(i);
          await new Promise((r) => setTimeout(r, 400));
        }
      };

      const analysisTask = analyzeSkinDetailedJSON(base64Data, "image/jpeg");

      // Wait for both to finish (provides consistent experience)
      const [_, result] = await Promise.all([animationTask(), analysisTask]);

      // Map raw API response (with hydration, elasticity, sebum, sensitivity, notes) to DetailedAnalysis interface
      const score = Math.round(((result.hydration || 70) + (result.elasticity || 70) + (100 - (result.sebum || 50)) + (100 - (result.sensitivity || 20))) / 4);
      const mappedAnalysis: DetailedAnalysis = {
        summary: Array.isArray(result.notes) ? result.notes.join(" ") : (result.summary || "Cildinizin hücresel dengesi ve kollajen matriksi mükemmel uyum içerisinde."),
        overallScore: score,
        regions: [
          {
            id: "forehead",
            name: "Alın Bölgesi (T-Zone)",
            score: Math.round((result.elasticity || 75) * 0.95),
            status: (result.sebum || 40) > 60 ? "Yağlı / Hücresel Yoğunluk" : "Dengeli",
            description: "Alın bölgesindeki sebum dağılımı kontrol ediliyor.",
            suggestion: "Hafif asidik tonik ve gözenek arındırıcı ritüeller önerilir.",
            x: 50,
            y: 20,
            metrics: {
              moisture: result.hydration || 70,
              oiliness: result.sebum || 40,
              elasticity: result.elasticity || 75,
            }
          },
          {
            id: "cheeks",
            name: "Yanaklar (U-Zone)",
            score: result.elasticity || 75,
            status: (result.hydration || 70) < 50 ? "Dehidre" : "Nurlu & Canlı",
            description: "Bariyer koruması ve dermal elastikiyet dengesi yüksek seviyede.",
            suggestion: "Hiyalüronik asit ve peptit serum desteği devam etmeli.",
            x: 35,
            y: 45,
            metrics: {
              moisture: Math.round((result.hydration || 70) * 1.1),
              oiliness: Math.round((result.sebum || 40) * 0.8),
              elasticity: result.elasticity || 75,
            }
          },
          {
            id: "chin",
            name: "Çene & Çene Hattı",
            score: Math.round((result.elasticity || 75) * 1.02),
            status: (result.sensitivity || 15) > 40 ? "Hassas / Reaktif" : "Pürüzsüz",
            description: "Çene hattındaki lenfatik dolaşım hızı stabil.",
            suggestion: "Guasha taşı ile soğuk masaj ve yatıştırıcı papatya özleri.",
            x: 50,
            y: 80,
            metrics: {
              moisture: Math.round((result.hydration || 70) * 0.9),
              oiliness: result.sebum || 40,
              elasticity: result.elasticity || 75,
            }
          }
        ]
      };

      setDetailedAnalysis(mappedAnalysis);
    } catch (e: any) {
      console.error(e);
      if (e?.message?.includes("429")) {
        setApiError(
          "Sistem Yoğunluğu: Yapay zeka kotası doldu. Lütfen 60 saniye bekleyip tekrar deneyin.",
        );
      } else {
        setApiError(
          "Bir hata oluştu. Lütfen bağlantınızı kontrol edip tekrar deneyin.",
        );
      }
    }
    setScanning(false);
  };

  const handleOrderDrink = (name: string) => {
    if (!activeCustomer || activeOrder) return;
    addDrinkOrder({
      customerId: activeCustomer.id,
      customerName: activeCustomer.fullName,
      drinkName: name,
    });
  };

  const getCoordinates = (e: any) => {
    const canvas = signatureCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = (e.touches ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = (e.touches ? e.touches[0].clientY : e.clientY) - rect.top;
    return {
      x: x * (canvas.width / rect.width),
      y: y * (canvas.height / rect.height),
    };
  };
  const startDrawing = (e: any) => {
    setIsDrawing(true);
    const canvas = signatureCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0f172a";
    if (e.cancelable) e.preventDefault();
  };
  const draw = (e: any) => {
    if (!isDrawing || !signatureCanvasRef.current) return;
    const ctx = signatureCanvasRef.current.getContext("2d");
    if (!ctx) return;
    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (e.cancelable) e.preventDefault();
  };

  const saveSignature = () => {
    if (!activeCustomer || !signatureCanvasRef.current) return;
    const signatureBase64 = signatureCanvasRef.current.toDataURL("image/png");
    const newDoc: any = {
      id: Math.random().toString(36).substr(2, 9),
      title: showConsentModal.title,
      type: showConsentModal.type,
      content: kvkkText,
      signature: signatureBase64,
      timestamp: new Date().toLocaleString("tr-TR"),
    };

    const updatedDocs = [...(activeCustomer.signedDocuments || []), newDoc];
    const updatePayload: Partial<Customer> = { signedDocuments: updatedDocs };

    if (showConsentModal.type === "DIET_CONTRACT") {
      updatePayload.dietContractSigned = true;
      setDietUnlocked(true);
    } else if (showConsentModal.type === "KVKK") {
      updatePayload.consentSigned = true;
    }

    const updatedCustomer = { ...activeCustomer, ...updatePayload };
    updateCustomer(updatedCustomer);
    setActiveCustomer(updatedCustomer);
    setShowConsentModal({ show: false, type: "KVKK", title: "" });
  };

  const handleDietUnlock = async () => {
    if (!activeCustomer) return;
    if (dietPasswordInput === (activeCustomer.dietPassword || "123456")) {
      if (!activeCustomer.dietContractSigned) {
        setShowConsentModal({
          show: true,
          type: "DIET_CONTRACT",
          title: "Diyet & Sağlıklı Yaşam Sözleşmesi",
        });
      } else {
        setDietUnlocked(true);
      }
    } else {
      alert(
        "Hatalı Şifre! Lütfen diyetisyeninizden aldığınız şifreyi giriniz.",
      );
    }
  };

  const handleSendDietChat = () => {
    if (!activeCustomer || !dietChatInput.trim()) return;
    sendDietMessage(activeCustomer.id, {
      sender: "CUSTOMER",
      content: dietChatInput,
      type: "TEXT",
    });
    setDietChatInput("");
  };

  const handleDietImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    if (e.target.files && e.target.files[0] && activeCustomer) {
      const file = e.target.files[0];
      setIsUploading(true);
      try {
        const url = await uploadMedia(
          file,
          `customers/${activeCustomer.id}/dietChat`,
        );
        const isVideo =
          /\.(mp4|webm|ogg|mov)(?:\?|$)/i.test(url) || url.includes("video");
        sendDietMessage(activeCustomer.id, {
          sender: "CUSTOMER",
          content: url,
          type: isVideo ? ("VIDEO" as any) : "IMAGE",
        });
      } catch (error) {
        console.error("Error uploading media:", error);
        alert("Medya yüklenirken bir hata oluştu.");
      } finally {
        setIsUploading(false);
        e.target.value = "";
      }
    }
  };

  const filteredServices = useMemo(() => {
    return services.filter(
      (s) => activeMenuCategory === "ALL" || s.category === activeMenuCategory,
    );
  }, [services, activeMenuCategory]);

  const menuCategories = [
    { id: "ALL", label: "Tümü" },
    { id: "SKIN_CARE", label: "Cilt Bakımı" },
    { id: "NAIL", label: "Tırnak & El Ayak" },
    { id: "DIET", label: "Diyet & Zayıflama" },
    { id: "GENERAL", label: "Genel Hizmetler" },
  ];

  if (!loggedIn) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#0a0a0a] overflow-y-auto relative">
        <button
          onClick={() => {
            logout();
          }}
          className="absolute top-6 left-6 z-50 flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 border border-white/20 text-white hover:bg-rose-500 hover:border-rose-500 transition-all font-black text-xs uppercase tracking-widest backdrop-blur-xl shadow-2xl"
        >
          <LogOut size={16} /> Terminalden Çık
        </button>
        <div className="absolute inset-0 opacity-20 pointer-events-none bg-gradient-to-br from-rose-500/30 to-indigo-500/30 blur-[150px]"></div>
        <div className="max-w-xl w-full bg-white/5 backdrop-blur-3xl rounded-[2rem] md:rounded-[3rem] p-6 md:p-8 text-center border border-white/10 shadow-3xl relative z-10 animate-in zoom-in-95 duration-700 my-10">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-rose-500 rounded-[1.5rem] md:rounded-[2rem] flex items-center justify-center text-white mx-auto mb-4 md:mb-6 shadow-2xl rotate-6 animate-pulse">
            <ShieldCheck className="w-8 h-8 md:w-10 md:h-10" />
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-2 tracking-tighter uppercase italic">
            L'YSF ELITE
          </h2>
          <p className="text-slate-400 font-bold mb-6 md:mb-8 uppercase tracking-[0.4em] text-[8px] md:text-[10px]">
            Güvenli Erişim Terminali
          </p>

          {!isRegistering ? (
            <form onSubmit={handleLogin} className="space-y-4 md:space-y-6">
              <div className="relative group">
                <Phone className="absolute left-6 md:left-8 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-rose-500 transition-colors w-5 h-5 md:w-6 md:h-6" />
                <input
                  type="tel"
                  placeholder="Telefon Numaranız"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full pl-16 md:pl-20 pr-6 md:pr-8 py-6 md:py-10 bg-white/5 border-2 border-white/10 rounded-[2rem] md:rounded-[3rem] text-white text-xl md:text-3xl font-black outline-none focus:border-rose-500 focus:bg-white/10 transition-all placeholder:text-slate-700"
                />
              </div>
              {loginError && (
                <div className="p-4 md:p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl md:rounded-3xl text-rose-500 font-black text-xs md:text-sm italic animate-shake">
                  {loginError}
                </div>
              )}
              <button
                type="submit"
                disabled={isAuthenticating || !phoneInput}
                className="w-full py-6 md:py-10 bg-white text-black font-black rounded-[2rem] md:rounded-[3rem] text-xl md:text-3xl flex items-center justify-center gap-3 md:gap-4 shadow-3xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
              >
                {isAuthenticating ? (
                  <Loader2 className="animate-spin w-6 h-6 md:w-8 md:h-8" />
                ) : (
                  <>
                    Sistemi Başlat{" "}
                    <ArrowRight className="w-6 h-6 md:w-10 md:h-10" />
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsRegistering(true);
                  setLoginError(null);
                  setRegisterSuccess(false);
                }}
                className="text-slate-400 text-sm font-bold uppercase tracking-widest hover:text-white transition-colors flex items-center justify-center gap-2"
              >
                <UserPlus size={16} /> İlk Kez Geliyorum (Kayıt Ol)
              </button>
            </form>
          ) : (
            <>
              {registerSuccess ? (
                <div className="space-y-8 animate-in zoom-in-95">
                  <div className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center mx-auto text-white shadow-xl animate-bounce">
                    <Check size={40} />
                  </div>
                  <h3 className="text-3xl font-black text-white italic">
                    Talebiniz İletildi!
                  </h3>
                  <p className="text-slate-300 font-medium leading-relaxed">
                    Kayıt isteğiniz salon yönetimine başarıyla gönderilmiştir.
                    <br />
                    <br />
                    Lütfen danışmadaki personelimizden onay bekleyiniz.
                    Onaylandıktan sonra telefon numaranız ile giriş
                    yapabilirsiniz.
                  </p>
                  <div className="bg-white/5 border border-white/10 p-6 rounded-3xl">
                    <p className="text-xs font-black uppercase tracking-widest text-slate-500 mb-2">
                      Başvuru Bilgileri
                    </p>
                    <p className="text-white font-bold text-lg">
                      {registerName}
                    </p>
                    <p className="text-emerald-400 font-mono">{phoneInput}</p>
                  </div>
                  <button
                    onClick={() => {
                      setIsRegistering(false);
                      setRegisterSuccess(false);
                      setPhoneInput("");
                      setRegisterName("");
                    }}
                    className="w-full py-6 bg-white/10 text-white font-black rounded-[2rem] hover:bg-white/20 transition-all uppercase text-sm tracking-widest"
                  >
                    Ana Ekrana Dön
                  </button>
                </div>
              ) : (
                <form
                  onSubmit={handleRegister}
                  className="space-y-3 md:space-y-4 animate-in slide-in-from-right-10"
                >
                  <div className="relative group">
                    <UserPlus className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors w-4 h-4 md:w-5 md:h-5" />
                    <input
                      type="text"
                      placeholder="Adınız Soyadınız *"
                      value={registerName}
                      onChange={(e) => setRegisterName(e.target.value)}
                      required
                      className="w-full pl-12 md:pl-16 pr-4 md:pr-6 py-3 md:py-4 bg-white/5 border-2 border-white/10 rounded-[1.5rem] md:rounded-[2rem] text-white text-base md:text-lg font-bold outline-none focus:border-emerald-500 focus:bg-white/10 transition-all placeholder:text-slate-700"
                    />
                  </div>
                  <div className="relative group">
                    <Phone className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors w-4 h-4 md:w-5 md:h-5" />
                    <input
                      type="tel"
                      placeholder="Telefon Numaranız *"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      required
                      className="w-full pl-12 md:pl-16 pr-4 md:pr-6 py-3 md:py-4 bg-white/5 border-2 border-white/10 rounded-[1.5rem] md:rounded-[2rem] text-white text-base md:text-lg font-bold outline-none focus:border-emerald-500 focus:bg-white/10 transition-all placeholder:text-slate-700"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                    <div className="relative group">
                      <Mail className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors w-4 h-4 md:w-5 md:h-5" />
                      <input
                        type="email"
                        placeholder="E-posta Adresi"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        className="w-full pl-12 md:pl-14 pr-3 md:pr-4 py-3 md:py-4 bg-white/5 border-2 border-white/10 rounded-[1.5rem] md:rounded-[2rem] text-white text-xs md:text-sm font-bold outline-none focus:border-emerald-500 focus:bg-white/10 transition-all placeholder:text-slate-700"
                      />
                    </div>
                    <div className="relative group">
                      <Instagram className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors w-4 h-4 md:w-5 md:h-5" />
                      <input
                        type="text"
                        placeholder="Instagram (Opsiyonel)"
                        value={registerInstagram}
                        onChange={(e) => setRegisterInstagram(e.target.value)}
                        className="w-full pl-12 md:pl-14 pr-3 md:pr-4 py-3 md:py-4 bg-white/5 border-2 border-white/10 rounded-[1.5rem] md:rounded-[2rem] text-white text-xs md:text-sm font-bold outline-none focus:border-emerald-500 focus:bg-white/10 transition-all placeholder:text-slate-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
                    <div className="relative group">
                      <Calendar className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors w-4 h-4 md:w-5 md:h-5" />
                      <input
                        type="date"
                        placeholder="Doğum Tarihi *"
                        value={registerBirthDate}
                        onChange={(e) => setRegisterBirthDate(e.target.value)}
                        required
                        className="w-full pl-12 md:pl-14 pr-3 md:pr-4 py-3 md:py-4 bg-white/5 border-2 border-white/10 rounded-[1.5rem] md:rounded-[2rem] text-white text-xs md:text-sm font-bold outline-none focus:border-emerald-500 focus:bg-white/10 transition-all placeholder:text-slate-700"
                      />
                    </div>
                    <div className="relative group">
                      <MapPin className="absolute left-4 md:left-6 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-emerald-500 transition-colors w-4 h-4 md:w-5 md:h-5" />
                      <input
                        type="text"
                        placeholder="Adres / Semt"
                        value={registerAddress}
                        onChange={(e) => setRegisterAddress(e.target.value)}
                        className="w-full pl-12 md:pl-14 pr-3 md:pr-4 py-3 md:py-4 bg-white/5 border-2 border-white/10 rounded-[1.5rem] md:rounded-[2rem] text-white text-xs md:text-sm font-bold outline-none focus:border-emerald-500 focus:bg-white/10 transition-all placeholder:text-slate-700"
                      />
                    </div>
                  </div>
                  <div className="p-2 md:p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl md:rounded-2xl text-emerald-400 text-[9px] md:text-[10px] font-bold text-center">
                    Güvenlik nedeniyle kayıtlar yönetici onayı gerektirir.
                  </div>

                  <div className="flex items-start gap-2 md:gap-3 p-3 md:p-4 bg-white/5 rounded-xl md:rounded-2xl border border-white/10">
                    <input
                      type="checkbox"
                      id="kvkk-check"
                      checked={kvkkAccepted}
                      onChange={(e) => setKvkkAccepted(e.target.checked)}
                      className="mt-1 w-3 h-3 md:w-4 md:h-4 rounded border-white/20 bg-white/5 text-emerald-500 focus:ring-emerald-500 transition-all"
                    />
                    <label
                      htmlFor="kvkk-check"
                      className="text-[9px] md:text-[10px] text-slate-400 leading-relaxed font-medium text-left"
                    >
                      <span className="text-white">KVKK Aydınlatma Metni</span>
                      'ni okudum ve kişisel verilerimin işlenmesine dair{" "}
                      <span className="text-white">Açık Rıza Beyanı</span>'nı
                      onaylıyorum.
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      isAuthenticating ||
                      !phoneInput ||
                      !registerName ||
                      !kvkkAccepted
                    }
                    className="w-full py-4 md:py-6 bg-emerald-500 text-white font-black rounded-[1.5rem] md:rounded-[2rem] text-lg md:text-xl flex items-center justify-center gap-2 md:gap-3 shadow-3xl hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
                  >
                    {isAuthenticating ? (
                      <Loader2 className="animate-spin w-5 h-5 md:w-6 md:h-6" />
                    ) : (
                      <>
                        Kaydı Gönder{" "}
                        <CheckCircle className="w-5 h-5 md:w-6 md:h-6" />
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRegistering(false)}
                    className="text-slate-400 text-[10px] md:text-xs font-bold uppercase tracking-widest hover:text-white transition-colors"
                  >
                    Giriş Ekranına Dön
                  </button>
                </form>
              )}
            </>
          )}

          <div className="mt-12 pt-8 border-t border-white/10 hidden">
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={isImporting}
              className="w-full py-4 bg-white/5 text-slate-400 rounded-[2rem] font-bold text-xs uppercase tracking-widest hover:bg-white/10 hover:text-white transition-all flex items-center justify-center gap-3"
            >
              {isImporting ? (
                <Loader2 className="animate-spin" size={16} />
              ) : (
                <Database size={16} />
              )}
              {isImporting ? "Veriler Yükleniyor..." : "Veri Yükle / Eşitle"}
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              className="hidden"
              accept=".json"
            />
            <p className="text-[9px] text-slate-500 mt-3 font-medium uppercase tracking-widest">
              PC'den alınan yedek dosyasını seçerek tableti eşitleyin.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen ${tierTheme.bg} transition-colors duration-1000 flex flex-col font-['Plus_Jakarta_Sans'] select-none animate-in fade-in overflow-hidden relative`}
    >
      <div
        className={`absolute inset-0 pointer-events-none z-0 ${tierTheme.texture}`}
      ></div>

      {/* ONBOARDING WIZARD */}
      {showOnboarding && activeCustomer && (
        <OnboardingWizard
          customer={activeCustomer}
          onComplete={(updated) => {
            updateCustomer(updated);
            setActiveCustomer(updated);
            setShowOnboarding(false);
            showToast(
              "Onboarding başarıyla tamamlandı! Hoş geldiniz.",
              "SUCCESS",
            );
          }}
          onClose={() => setShowOnboarding(false)}
        />
      )}

      {/* --- INCOMING CALL OVERLAY --- */}
      {activeCall &&
        activeCustomer &&
        activeCall.customerId === activeCustomer.id && (
          <div className="fixed inset-0 z-[300] bg-slate-900/95 flex flex-col items-center justify-center text-white animate-in zoom-in-95 duration-500">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>

            <div className="relative z-10 flex flex-col items-center gap-8">
              <div className="w-40 h-40 rounded-full bg-slate-800 border-8 border-slate-700 flex items-center justify-center shadow-3xl overflow-hidden relative">
                <span className="text-5xl font-black">
                  {activeCustomer.fullName.charAt(0)}
                </span>
                {activeCall.status === "RINGING" && (
                  <div className="absolute inset-0 border-8 border-emerald-500 rounded-full animate-ping"></div>
                )}
              </div>

              <div className="text-center space-y-2">
                <h2 className="text-5xl font-black tracking-tighter">
                  {activeCall.hostName} Arıyor...
                </h2>
                <p className="text-emerald-400 font-bold uppercase tracking-widest text-xl animate-pulse">
                  {activeCall.type === "VIDEO"
                    ? "Görüntülü Arama"
                    : "Sesli Arama"}
                </p>
              </div>

              <div className="flex items-center gap-10 mt-10">
                {activeCall.status === "RINGING" && (
                  <button
                    onClick={answerCall}
                    className="p-8 rounded-full bg-emerald-500 hover:bg-emerald-600 transition-all shadow-2xl hover:scale-110 active:scale-95 animate-bounce"
                  >
                    <Video size={48} fill="white" />
                  </button>
                )}

                <button
                  onClick={endCall}
                  className="p-8 rounded-full bg-rose-500 hover:bg-rose-600 transition-all shadow-2xl hover:scale-110 active:scale-95"
                >
                  <PhoneOff size={48} fill="white" />
                </button>
              </div>
            </div>
          </div>
        )}

      {/* ... (Active Order Modal) ... */}
      {activeOrder && (
        <div
          className={`fixed inset-0 z-[200] flex items-center justify-center p-6 bg-slate-900/80 backdrop-blur-xl transition-all duration-700 ${showOrderToast ? "opacity-100" : "opacity-0 pointer-events-none"}`}
        >
          <div className="bg-white w-full max-w-3xl rounded-[2rem] md:rounded-[5rem] p-6 md:p-16 text-center shadow-3xl relative overflow-hidden animate-in zoom-in-95 duration-500 border border-white/20">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-rose-500 via-indigo-500 to-emerald-500"></div>
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-rose-500/10 rounded-full blur-3xl pointer-events-none"></div>

            <button
              onClick={() => setShowOrderToast(false)}
              className="absolute top-10 right-10 p-4 hover:bg-slate-100 rounded-full transition-all text-slate-400"
            >
              <X />
            </button>

            <div className="mb-12 relative">
              <div className="w-48 h-48 mx-auto bg-slate-50 rounded-full flex items-center justify-center text-slate-900 shadow-xl relative z-10 border-4 border-white">
                {activeOrder.status === "RECEIVED" && (
                  <BellRing
                    className="animate-swing text-amber-500"
                    size={64}
                  />
                )}
                {activeOrder.status === "PREPARING" && (
                  <div className="relative">
                    <ChefHat
                      className="text-rose-500 animate-bounce"
                      size={64}
                    />
                    <Loader2
                      className="absolute -bottom-4 -right-4 animate-spin text-slate-400"
                      size={32}
                    />
                  </div>
                )}
                {activeOrder.status === "ON_THE_WAY" && (
                  <Truck className="animate-bounce text-indigo-500" size={64} />
                )}
                {activeOrder.status === "DELIVERED" && (
                  <CheckCircle
                    className="text-emerald-500 animate-in zoom-in duration-500"
                    size={80}
                  />
                )}
              </div>

              <svg className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rotate-[-90deg] pointer-events-none">
                <circle
                  cx="128"
                  cy="128"
                  r="110"
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="6"
                />
                <circle
                  cx="128"
                  cy="128"
                  r="110"
                  fill="none"
                  stroke={
                    activeOrder.status === "RECEIVED"
                      ? "#f59e0b"
                      : activeOrder.status === "PREPARING"
                        ? "#f43f5e"
                        : activeOrder.status === "ON_THE_WAY"
                          ? "#6366f1"
                          : "#10b981"
                  }
                  strokeWidth="6"
                  strokeDasharray="691"
                  strokeDashoffset={
                    691 -
                    691 *
                      (activeOrder.status === "RECEIVED"
                        ? 0.25
                        : activeOrder.status === "PREPARING"
                          ? 0.5
                          : activeOrder.status === "ON_THE_WAY"
                            ? 0.75
                            : 1)
                  }
                  className="transition-all duration-1000 ease-in-out"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            <h3 className="text-5xl font-black text-slate-900 mb-4 tracking-tighter italic uppercase">
              {activeOrder.drinkName}
            </h3>
            <p className="text-slate-400 font-bold text-xl mb-16 uppercase tracking-[0.2em] flex items-center justify-center gap-3">
              {activeOrder.status === "RECEIVED" && (
                <>
                  <span className="w-3 h-3 bg-amber-500 rounded-full animate-pulse"></span>{" "}
                  Siparişiniz Alındı
                </>
              )}
              {activeOrder.status === "PREPARING" && (
                <>
                  <span className="w-3 h-3 bg-rose-500 rounded-full animate-pulse"></span>{" "}
                  Barista Hazırlıyor
                </>
              )}
              {activeOrder.status === "ON_THE_WAY" && (
                <>
                  <span className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse"></span>{" "}
                  Servis Ediliyor
                </>
              )}
              {activeOrder.status === "DELIVERED" && (
                <>
                  <span className="w-3 h-3 bg-emerald-500 rounded-full"></span>{" "}
                  Afiyet Olsun
                </>
              )}
            </p>

            <div className="max-w-md mx-auto relative flex justify-between items-center">
              <div className="absolute top-1/2 left-0 w-full h-2 bg-slate-100 -translate-y-1/2 -z-10 rounded-full"></div>
              <div
                className={`absolute top-1/2 left-0 h-2 -translate-y-1/2 -z-10 transition-all duration-1000 rounded-full ${activeOrder.status === "DELIVERED" ? "bg-emerald-500" : "bg-slate-900"}`}
                style={{
                  width:
                    activeOrder.status === "RECEIVED"
                      ? "15%"
                      : activeOrder.status === "PREPARING"
                        ? "50%"
                        : activeOrder.status === "ON_THE_WAY"
                          ? "85%"
                          : "100%",
                }}
              ></div>

              <StageDot
                label="Alındı"
                active={true}
                complete={activeOrder.status !== "RECEIVED"}
                icon={BellRing}
              />
              <StageDot
                label="Hazırlık"
                active={["PREPARING", "ON_THE_WAY", "DELIVERED"].includes(
                  activeOrder.status,
                )}
                complete={["ON_THE_WAY", "DELIVERED"].includes(
                  activeOrder.status,
                )}
                icon={ChefHat}
              />
              <StageDot
                label="Yolda"
                active={["ON_THE_WAY", "DELIVERED"].includes(
                  activeOrder.status,
                )}
                complete={activeOrder.status === "DELIVERED"}
                icon={Truck}
              />
              <StageDot
                label="Tamam"
                active={activeOrder.status === "DELIVERED"}
                complete={activeOrder.status === "DELIVERED"}
                icon={Check}
              />
            </div>
          </div>
        </div>
      )}

      {requestList.length > 0 && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[150] animate-in slide-in-from-bottom-20 zoom-in-95">
          <div
            className={`${tierTheme.button} text-white rounded-full p-4 pl-8 flex items-center gap-6 shadow-2xl shadow-indigo-500/30 border border-white/20`}
          >
            <div className="flex items-center gap-3">
              <ShoppingBag className="text-white" />
              <span className="font-black text-sm uppercase tracking-widest">
                {requestList.length} Seçim
              </span>
            </div>
            <div className="h-8 w-px bg-white/20"></div>
            <button
              onClick={submitRequests}
              className="flex items-center gap-3 bg-white text-slate-900 px-6 py-3 rounded-full font-black text-xs uppercase tracking-widest hover:scale-105 transition-transform"
            >
              Talebi İlet <Send size={16} />
            </button>
          </div>
        </div>
      )}

      {activeOrder && !showOrderToast && (
        <div
          onClick={() => setShowOrderToast(true)}
          className="fixed bottom-10 right-10 z-[140] animate-in slide-in-from-right-10 cursor-pointer"
        >
          <div className="bg-white/80 backdrop-blur-md border border-white/20 p-4 rounded-[2rem] shadow-2xl flex items-center gap-4 hover:scale-105 transition-transform">
            <div className="w-12 h-12 bg-rose-500 rounded-full flex items-center justify-center text-white animate-pulse">
              <Coffee size={24} />
            </div>
            <div>
              <p className="text-[9px] font-black uppercase text-slate-500 tracking-widest">
                Sipariş Durumu
              </p>
              <p className="font-black text-slate-900 italic">
                {activeOrder.status === "RECEIVED"
                  ? "Alındı"
                  : activeOrder.status === "PREPARING"
                    ? "Hazırlanıyor"
                    : activeOrder.status === "ON_THE_WAY"
                      ? "Yolda"
                      : "Afiyet Olsun"}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* HEADER */}
      <header
        className={`px-10 py-8 ${tierTheme.headerBg} backdrop-blur-xl border-b ${tierTheme.border} flex justify-between items-center sticky top-0 z-[60] transition-colors duration-700 relative`}
      >
        <div className="flex items-center gap-5">
          {currentTab !== "WELCOME" && (
            <button
              onClick={() => setCurrentTab("WELCOME")}
              className={`p-3 ${tierTheme.button} rounded-xl text-white hover:scale-110 transition-all shadow-lg flex items-center justify-center animate-in fade-in slide-in-from-left-4`}
              title="Ana Menüye Dön"
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div
            className={`w-14 h-14 ${tierTheme.button} rounded-2xl flex items-center justify-center text-white font-black text-3xl shadow-xl transition-colors`}
          >
            L
          </div>
          <div>
            <h1
              className={`text-2xl font-black ${tierTheme.text} tracking-tighter uppercase italic`}
            >
              L'YSF Life Center
            </h1>
            <p
              className={`text-[10px] font-black uppercase ${tierTheme.accent} tracking-[0.4em]`}
            >
              {activeCustomer?.tier || "Elite"} Member
            </p>
          </div>
        </div>
        <div className="flex bg-white/10 backdrop-blur-md p-2 rounded-[2.5rem] gap-1 overflow-x-auto no-scrollbar max-w-3xl border border-white/10">
          <NavTab
            active={currentTab === "WELCOME"}
            onClick={() => setCurrentTab("WELCOME")}
            icon={Heart}
            label="Karşılama"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "CAMPAIGNS"}
            onClick={() => setCurrentTab("CAMPAIGNS")}
            icon={Megaphone}
            label="Kampanyalar"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "BOOKING"}
            onClick={() => setCurrentTab("BOOKING")}
            icon={Calendar}
            label="Randevu"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "SUGGESTIONS"}
            onClick={() => setCurrentTab("SUGGESTIONS")}
            icon={Sparkles}
            label="Önerilenler"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "STAMPS"}
            onClick={() => setCurrentTab("STAMPS")}
            icon={Stamp}
            label="Sadakat Kartı"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "SCAN"}
            onClick={() => setCurrentTab("SCAN")}
            icon={Scan}
            label="Hücre Analiz"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "WALLET"}
            onClick={() => setCurrentTab("WALLET")}
            icon={CreditCard}
            label="Cüzdanım"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "PACKAGES"}
            onClick={() => setCurrentTab("PACKAGES")}
            icon={Package}
            label="VIP Paketler"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "MENU"}
            onClick={() => setCurrentTab("MENU")}
            icon={List}
            label="Hizmet Menüsü"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "DRINKS"}
            onClick={() => setCurrentTab("DRINKS")}
            icon={Coffee}
            label="Wellness Bar"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "DIET"}
            onClick={() => setCurrentTab("DIET")}
            icon={Apple}
            label="Nutri-Check"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "DIET_CALENDAR"}
            onClick={() => setCurrentTab("DIET_CALENDAR")}
            icon={CalendarDays}
            label="Beslenme Takvimi"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "WELLNESS"}
            onClick={() => setCurrentTab("WELLNESS")}
            icon={Activity}
            label="Wellness"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "REFERRAL"}
            onClick={() => setCurrentTab("REFERRAL")}
            icon={UserPlus}
            label="Referral Queen"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "EXPERT"}
            onClick={() => setCurrentTab("EXPERT")}
            icon={Video}
            label="Uzmana Sor"
            theme={tierTheme}
          />
          <NavTab
            active={currentTab === "DOCS"}
            onClick={() => setCurrentTab("DOCS")}
            icon={FileText}
            label="Arşivim"
            theme={tierTheme}
          />
        </div>
        <button
          onClick={() => {
            setLoggedIn(false);
            setActiveCustomer(null);
            if (currentUser) logout();
          }}
          className={`p-5 ${tierTheme.cardBg} ${tierTheme.accent} rounded-2xl hover:bg-rose-500 hover:text-white transition-all shadow-sm`}
        >
          <LogOut size={24} />
        </button>
      </header>

      <main className="flex-1 p-4 md:p-10 max-w-[1500px] mx-auto w-full pb-32 overflow-y-auto no-scrollbar relative z-10">
        {/* REFERRAL TAB */}
        {currentTab === "REFERRAL" && activeCustomer && (
          <div className="animate-in fade-in slide-in-from-bottom-10 space-y-10">
            <div className="text-center max-w-2xl mx-auto">
              <div className="w-24 h-24 bg-amber-500/10 rounded-full flex items-center justify-center mx-auto mb-6 text-amber-500">
                <Crown size={48} />
              </div>
              <h2
                className={`text-5xl font-black italic mb-4 ${tierTheme.text}`}
              >
                Referral Queen Programı
              </h2>
              <p className={`text-lg font-medium ${tierTheme.subText}`}>
                Arkadaşlarınızı L'YSF dünyasına davet edin, birlikte parlayın.
                Her başarılı referans için özel ödüller kazanın.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div
                className={`${tierTheme.cardBg} border ${tierTheme.border} p-10 rounded-[3rem] text-center`}
              >
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6 text-amber-500">
                  <UserPlus size={32} />
                </div>
                <h3
                  className={`text-2xl font-black italic mb-2 ${tierTheme.text}`}
                >
                  Davet Et
                </h3>
                <p
                  className={`text-xs font-bold uppercase tracking-widest ${tierTheme.subText}`}
                >
                  Özel linkinizi paylaşın
                </p>
              </div>
              <div
                className={`${tierTheme.cardBg} border ${tierTheme.border} p-10 rounded-[3rem] text-center`}
              >
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6 text-emerald-500">
                  <Sparkles size={32} />
                </div>
                <h3
                  className={`text-2xl font-black italic mb-2 ${tierTheme.text}`}
                >
                  Kayıt Olsunlar
                </h3>
                <p
                  className={`text-xs font-bold uppercase tracking-widest ${tierTheme.subText}`}
                >
                  İlk randevularını alsınlar
                </p>
              </div>
              <div
                className={`${tierTheme.cardBg} border ${tierTheme.border} p-10 rounded-[3rem] text-center`}
              >
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-6 text-rose-500">
                  <Gift size={32} />
                </div>
                <h3
                  className={`text-2xl font-black italic mb-2 ${tierTheme.text}`}
                >
                  Ödül Kazanın
                </h3>
                <p
                  className={`text-xs font-bold uppercase tracking-widest ${tierTheme.subText}`}
                >
                  Hizmet veya ürün kazanın
                </p>
              </div>
            </div>

            <div
              className={`${tierTheme.cardBg} border ${tierTheme.border} p-12 rounded-[4rem] text-center relative overflow-hidden`}
            >
              <div className="relative z-10">
                <p
                  className={`text-xs font-black uppercase tracking-[0.3em] mb-4 ${tierTheme.subText}`}
                >
                  SİZE ÖZEL REFERANS KODUNUZ
                </p>
                <div className="bg-black/20 border border-white/10 p-8 rounded-3xl inline-block mb-8">
                  <p
                    className={`text-5xl font-black tracking-[0.2em] ${tierTheme.accent}`}
                  >
                    LYSF-{activeCustomer.id.substring(0, 6).toUpperCase()}
                  </p>
                </div>
                <div className="flex justify-center gap-4">
                  <button
                    className={`${tierTheme.button} px-12 py-6 rounded-2xl font-black uppercase text-xs tracking-widest flex items-center gap-3`}
                  >
                    <Send size={16} /> Linki Kopyala
                  </button>
                  <button className="bg-white/5 border border-white/10 text-white px-12 py-6 rounded-2xl font-black uppercase text-xs tracking-widest flex items-center gap-3 hover:bg-white/10 transition-all">
                    <Instagram size={16} /> Instagram'da Paylaş
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* EXPERT TAB */}
        {currentTab === "EXPERT" && (
          <div className="animate-in fade-in slide-in-from-bottom-10 space-y-10">
            <div className="text-center max-w-2xl mx-auto">
              <div className="w-24 h-24 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-500">
                <Video size={48} />
              </div>
              <h2
                className={`text-5xl font-black italic mb-4 ${tierTheme.text}`}
              >
                Uzmana Sor
              </h2>
              <p className={`text-lg font-medium ${tierTheme.subText}`}>
                Güzellik ve wellness uzmanlarımızla anlık görüntülü veya sesli
                mesaj yoluyla iletişime geçin.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div
                className={`${tierTheme.cardBg} border ${tierTheme.border} p-12 rounded-[4rem] space-y-8`}
              >
                <h3 className={`text-3xl font-black italic ${tierTheme.text}`}>
                  Video Konsültasyon
                </h3>
                <p
                  className={`text-sm font-medium leading-relaxed ${tierTheme.subText}`}
                >
                  Cilt analizi sonuçlarınız veya bakım programınız hakkında
                  detaylı bilgi almak için uzmanlarımızla 15 dakikalık ücretsiz
                  video görüşme başlatın.
                </p>
                <div className="p-6 bg-indigo-500/5 border border-indigo-500/10 rounded-3xl">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white animate-pulse">
                      <Video size={24} />
                    </div>
                    <div>
                      <p className={`text-sm font-black ${tierTheme.text}`}>
                        Uzman Şu An Müsait
                      </p>
                      <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">
                        Bekleme Süresi: ~2 Dakika
                      </p>
                    </div>
                  </div>
                  <button className="w-full py-6 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/20">
                    Görüşmeyi Başlat
                  </button>
                </div>
              </div>

              <div
                className={`${tierTheme.cardBg} border ${tierTheme.border} p-12 rounded-[4rem] space-y-8`}
              >
                <h3 className={`text-3xl font-black italic ${tierTheme.text}`}>
                  Sesli/Yazılı Mesaj
                </h3>
                <p
                  className={`text-sm font-medium leading-relaxed ${tierTheme.subText}`}
                >
                  Sorularınızı sesli veya yazılı olarak iletin, uzmanlarımız en
                  kısa sürede size özel yanıtlarını göndersinler.
                </p>
                <div className="space-y-4">
                  <div className="h-40 bg-black/20 border border-white/10 rounded-3xl p-6 flex flex-col justify-between">
                    <p className="text-slate-500 text-xs italic">
                      Mesajınızı buraya yazın veya ses kaydı başlatın...
                    </p>
                    <div className="flex justify-between items-center">
                      <button className="p-4 bg-white/5 rounded-full text-white hover:bg-white/10 transition-all">
                        <MicOff size={20} />
                      </button>
                      <button className="px-8 py-3 bg-white text-black rounded-xl font-black uppercase text-[10px] tracking-widest">
                        Gönder
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* DIET CALENDAR TAB */}
        {currentTab === "DIET_CALENDAR" && (
          <div className="animate-in fade-in slide-in-from-bottom-10 space-y-10">
            <div className="flex justify-between items-end">
              <div>
                <h2
                  className={`text-5xl font-black italic mb-4 ${tierTheme.text}`}
                >
                  Beslenme Takvimi
                </h2>
                <p className={`text-lg font-medium ${tierTheme.subText}`}>
                  Diyetisyeniniz tarafından hazırlanan haftalık programınız.
                </p>
              </div>
              <div className="flex gap-2">
                <button className="p-4 bg-white/5 border border-white/10 rounded-2xl text-white hover:bg-white/10 transition-all">
                  <ChevronRight size={24} className="rotate-180" />
                </button>
                <button className="p-4 bg-white/5 border border-white/10 rounded-2xl text-white hover:bg-white/10 transition-all">
                  <ChevronRight size={24} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
              {[
                "Pazartesi",
                "Salı",
                "Çarşamba",
                "Perşembe",
                "Cuma",
                "Cumartesi",
                "Pazar",
              ].map((day, idx) => (
                <div
                  key={day}
                  className={`${tierTheme.cardBg} border ${tierTheme.border} p-6 rounded-[2.5rem] ${idx === 0 ? "ring-2 ring-amber-500/50" : ""}`}
                >
                  <p
                    className={`text-[10px] font-black uppercase tracking-widest mb-4 ${idx === 0 ? tierTheme.accent : tierTheme.subText}`}
                  >
                    {day}
                  </p>
                  <div className="space-y-4">
                    <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                      <p className="text-[9px] font-black text-slate-500 uppercase mb-1">
                        Kahvaltı
                      </p>
                      <p
                        className={`text-xs font-bold leading-tight ${tierTheme.text}`}
                      >
                        Yulaf Ezmesi & Orman Meyveleri
                      </p>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                      <p className="text-[9px] font-black text-slate-500 uppercase mb-1">
                        Öğle
                      </p>
                      <p
                        className={`text-xs font-bold leading-tight ${tierTheme.text}`}
                      >
                        Izgara Tavuklu Kinoa Salatası
                      </p>
                    </div>
                    <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                      <p className="text-[9px] font-black text-slate-500 uppercase mb-1">
                        Akşam
                      </p>
                      <p
                        className={`text-xs font-bold leading-tight ${tierTheme.text}`}
                      >
                        Fırın Somon & Kuşkonmaz
                      </p>
                    </div>
                  </div>
                  {idx === 0 && (
                    <div className="mt-6 pt-6 border-t border-white/5">
                      <div className="flex items-center gap-2 text-emerald-500 mb-2">
                        <Droplets size={14} />
                        <span className="text-[10px] font-black uppercase tracking-widest">
                          Su Hedefi
                        </span>
                      </div>
                      <div className="h-1.5 w-full bg-black/20 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500 w-3/4"></div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div
              className={`${tierTheme.cardBg} border ${tierTheme.border} p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0`}
            >
              <div className="flex flex-col md:flex-row items-center text-center md:text-left gap-4 md:gap-6">
                <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500">
                  <ChefHat size={32} />
                </div>
                <div>
                  <h4
                    className={`text-xl md:text-2xl font-black italic ${tierTheme.text}`}
                  >
                    Günün Özel Tarifi
                  </h4>
                  <p
                    className={`text-xs md:text-sm font-medium ${tierTheme.subText}`}
                  >
                    Detoks Etkili Yeşil Smoothie
                  </p>
                </div>
              </div>
              <button
                className={`${tierTheme.button} w-full md:w-auto px-6 md:px-10 py-4 rounded-xl font-black uppercase text-[10px] md:text-xs tracking-widest`}
              >
                Tarifi Görüntüle
              </button>
            </div>
          </div>
        )}
        {currentTab === "WELCOME" && activeCustomer && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in fade-in duration-1000">
            <div className="lg:col-span-8 space-y-10">
              <div
                className={`bg-gradient-to-br ${tierTheme.gradient} ${tierTheme.cardBg} border ${tierTheme.border} p-20 rounded-[5rem] relative overflow-hidden group ${tierTheme.shadow}`}
              >
                <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:rotate-12 transition-transform duration-1000">
                  <tierTheme.icon size={250} className={tierTheme.text} />
                </div>
                <h2
                  className={`text-7xl font-black tracking-tighter mb-10 italic ${tierTheme.text}`}
                >
                  Hoş Geldiniz, {activeCustomer.fullName}
                </h2>
                <div className="flex flex-wrap gap-6 md:gap-10 mb-8">
                  <div
                    className={`bg-white/5 border border-white/10 p-8 md:p-10 rounded-[2.5rem] backdrop-blur-md`}
                  >
                    <p
                      className={`text-[10px] font-black uppercase mb-2 tracking-widest ${tierTheme.subText}`}
                    >
                      TOPLAM HARCAMA
                    </p>
                    <p className={`text-4xl md:text-5xl font-black ${tierTheme.accent}`}>
                      ₺{(activeCustomer.dna?.totalSpent || 0).toLocaleString('tr-TR')}
                    </p>
                  </div>
                  <div
                    className={`bg-white/5 border border-white/10 p-8 md:p-10 rounded-[2.5rem] backdrop-blur-md`}
                  >
                    <p
                      className={`text-[10px] font-black uppercase mb-2 tracking-widest ${tierTheme.subText}`}
                    >
                      SADAKAT PUANI
                    </p>
                    <p className={`text-4xl md:text-5xl font-black ${tierTheme.accent}`}>
                      {(activeCustomer.dna?.loyaltyPuan || 0).toLocaleString('tr-TR')}
                    </p>
                  </div>
                  <div
                    className={`${tierTheme.button} p-8 md:p-10 rounded-[2.5rem] flex items-center gap-6`}
                  >
                    <tierTheme.icon size={56} className="text-white" />
                    <div>
                      <p className="text-[10px] font-black uppercase text-white/60 tracking-widest">
                        MEMBERSHIP STATÜSÜ
                      </p>
                      <p className="text-3xl md:text-4xl font-black uppercase tracking-tighter italic text-white">
                        {activeCustomer.tier}
                      </p>
                    </div>
                  </div>
                </div>

                {/* MEMBER STATUS PROGRESS DASHBOARD */}
                {memberStatusProgress && (
                  <div className="bg-white/5 border border-white/15 p-8 md:p-10 rounded-[3rem] backdrop-blur-md relative overflow-hidden space-y-8">
                    {/* Header with next status details */}
                    <div className="flex justify-between items-start relative z-10">
                      <div>
                        <p className={`text-[10px] font-black uppercase tracking-[0.2em] mb-1.5 flex items-center gap-2 ${tierTheme.subText}`}>
                          <Award size={14} className={memberStatusProgress.isMax ? "text-amber-400 animate-spin-slow" : tierTheme.accent} />
                          {memberStatusProgress.isMax ? "ÜSTÜN STATÜ ELİT ÜYE" : "SIRADAKİ ÜYELİK STATÜSÜ"}
                        </p>
                        <h4 className={`text-2xl md:text-3xl font-black italic tracking-tight ${tierTheme.text}`}>
                          {memberStatusProgress.nextLabel}
                        </h4>
                      </div>
                      <div className="text-right">
                        <span className={`text-4xl md:text-5xl font-black italic ${tierTheme.accent}`}>
                          %{memberStatusProgress.overallProgress.toFixed(0)}
                        </span>
                        <p className={`text-[9px] font-black uppercase text-slate-500 tracking-widest mt-1`}>
                          Genel Tamamlanma
                        </p>
                      </div>
                    </div>

                    {/* Overall Progress Bar Track */}
                    <div className="h-4 w-full bg-slate-900/40 rounded-full overflow-hidden border border-white/15 relative z-10">
                      <div
                        className={`h-full bg-gradient-to-r ${memberStatusProgress.progressGradient} transition-all duration-[1500ms] ease-out-quint relative`}
                        style={{ width: `${memberStatusProgress.overallProgress}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                    </div>

                    {/* Triple Matrix Tracks: Spent vs Points vs Visits */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2 relative z-10 border-t border-white/5">
                      {/* Metric 1: Total Spent */}
                      <div className="space-y-3 bg-black/10 border border-white/5 p-5 rounded-2xl">
                        <div className="flex justify-between items-center">
                          <span className={`text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 ${tierTheme.subText}`}>
                            <CreditCard size={13} className="text-emerald-400" />
                            Toplam Harcama
                          </span>
                          <span className={`text-xs font-black font-mono ${tierTheme.text}`}>
                            {memberStatusProgress.currentSpent.toLocaleString('tr-TR')} / {memberStatusProgress.targetAmount.toLocaleString('tr-TR')} ₺
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-slate-900/60 rounded-full overflow-hidden border border-white/5">
                          <div
                            className={`h-full bg-gradient-to-r from-emerald-400 to-emerald-500 transition-all duration-1000`}
                            style={{ width: `${memberStatusProgress.spentProgress}%` }}
                          />
                        </div>
                        {!memberStatusProgress.isMax ? (
                          <p className="text-[10px] font-medium text-emerald-400/80 italic text-left">
                            Hedefe {memberStatusProgress.spentNeeded.toLocaleString('tr-TR')} ₺ Kaldı
                          </p>
                        ) : (
                          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest text-left">
                            MAKSİMUM HARCAMA DÜZEYİ
                          </p>
                        )}
                      </div>

                      {/* Metric 2: Loyalty Points */}
                      <div className="space-y-3 bg-black/10 border border-white/5 p-5 rounded-2xl">
                        <div className="flex justify-between items-center">
                          <span className={`text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 ${tierTheme.subText}`}>
                            <Trophy size={13} className="text-amber-500" />
                            Loyalty Puanı
                          </span>
                          <span className={`text-xs font-black font-mono ${tierTheme.text}`}>
                            {memberStatusProgress.currentPoints.toLocaleString()} / {memberStatusProgress.targetPoints.toLocaleString()}
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-slate-900/60 rounded-full overflow-hidden border border-white/5">
                          <div
                            className={`h-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-1000`}
                            style={{ width: `${memberStatusProgress.pointProgress}%` }}
                          />
                        </div>
                        {!memberStatusProgress.isMax ? (
                          <p className="text-[10px] font-medium text-amber-500/80 italic text-left">
                            Hedefe {memberStatusProgress.pointsNeeded.toLocaleString()} Puan Kaldı
                          </p>
                        ) : (
                          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest text-left">
                            MAKSİMUM PUAN DÜZEYİ
                          </p>
                        )}
                      </div>

                      {/* Metric 3: Appointment & Seans Frequency */}
                      <div className="space-y-3 bg-black/10 border border-white/5 p-5 rounded-2xl">
                        <div className="flex justify-between items-center">
                          <span className={`text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 ${tierTheme.subText}`}>
                            <Calendar size={13} className="text-indigo-400" />
                            Seans Katılım Sıklığı
                          </span>
                          <span className={`text-xs font-black font-mono ${tierTheme.text}`}>
                            {memberStatusProgress.currentVisits} / {memberStatusProgress.targetVisits} Seans
                          </span>
                        </div>
                        <div className="h-2.5 w-full bg-slate-900/60 rounded-full overflow-hidden border border-white/5">
                          <div
                            className={`h-full bg-gradient-to-r from-indigo-400 to-indigo-500 transition-all duration-1000`}
                            style={{ width: `${memberStatusProgress.visitProgress}%` }}
                          />
                        </div>
                        {!memberStatusProgress.isMax ? (
                          <p className="text-[10px] font-medium text-indigo-400/80 italic text-left">
                            Hedefe {memberStatusProgress.visitsNeeded} Seans Kaldı
                          </p>
                        ) : (
                          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest text-left">
                            HEDEF SEANS SAYISINA ULAŞILDI
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Step guidance explanation */}
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/10 relative z-10 flex items-start gap-3">
                      <Info size={16} className={`shrink-0 mt-0.5 ${memberStatusProgress.accentClass}`} />
                      <div className="text-left">
                        <p className={`text-xs font-bold leading-normal ${tierTheme.text}`}>
                          {memberStatusProgress.isMax ? (
                            "Tebrikler! L'YSF ELITE dünyasının zirvesindesiniz. En üst düzey Black VIP ayrıcalıklarının ve size özel concierge hizmetlerinin keyfini çıkarın!"
                          ) : (
                            <span>
                              Bir sonraki elit seviye olan <strong className={memberStatusProgress.accentClass}>{memberStatusProgress.nextLabel}</strong> statüsüne yükselmek için;{" "}
                              <strong>{memberStatusProgress.spentNeeded.toLocaleString('tr-TR')} ₺ Harcama</strong>, <strong>{memberStatusProgress.pointsNeeded.toLocaleString()} Puan</strong> veya <strong>{memberStatusProgress.visitsNeeded} Seans</strong> katılımı kriterlerinden birini tamamlamanız yeterlidir.
                            </span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* MEMBERSHIP BADGES SYSTEM */}
              <div className={`${tierTheme.cardBg} border ${tierTheme.border} p-8 md:p-10 rounded-[3rem] shadow-xl relative overflow-hidden space-y-6`}>
                <div className="flex justify-between items-center border-b border-white/5 pb-4">
                  <div className="text-left">
                    <h3 className={`text-xl md:text-2xl font-black italic tracking-tight ${tierTheme.text} flex items-center gap-2`}>
                      <Award className={`w-6 h-6 ${tierTheme.accent}`} /> Üyelik Nişanları
                    </h3>
                    <p className={`text-xs ${tierTheme.subText} mt-1`}>
                      Sıfat ve katılım başarılarınıza göre açılan size özel kilitli/açık nişanlar kümesi.
                    </p>
                  </div>
                </div>

                {/* Badges Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {membershipBadges.map((badge, idx) => {
                    const Icon = badge.icon;
                    return (
                      <motion.div
                        key={badge.id}
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4, delay: idx * 0.08 }}
                        whileHover={{ y: -5, scale: 1.03 }}
                        onClick={() => setSelectedBadge(selectedBadge?.id === badge.id ? null : badge)}
                        className={`cursor-pointer group relative p-4 rounded-3xl border text-center transition-all flex flex-col items-center justify-center gap-3 ${
                          badge.unlocked
                            ? `bg-gradient-to-br ${badge.color} ${badge.glow} border-white/10`
                            : "bg-slate-950/20 border-white/5 opacity-40 grayscale"
                        }`}
                      >
                        {/* Badge Icon circle */}
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 ${badge.accent} ${badge.unlocked ? "bg-white/10" : "bg-slate-800/20"}`}>
                          <Icon size={24} />
                        </div>

                        {/* Title & unlocked status */}
                        <div className="space-y-1">
                          <p className={`text-xs font-black tracking-tight ${tierTheme.text} line-clamp-1`}>
                            {badge.title}
                          </p>
                          <p className={`text-[9px] font-bold uppercase tracking-widest ${badge.unlocked ? "text-emerald-400" : "text-slate-500 flex items-center justify-center gap-1"}`}>
                            {badge.unlocked ? (
                              "KAZANILDI"
                            ) : (
                              <>
                                <Lock size={8} /> KİLİTLİ
                              </>
                            )}
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Badge Details Modal / Panel inside */}
                <AnimatePresence>
                  {selectedBadge && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, margin: 0 }}
                      animate={{ opacity: 1, height: "auto", marginTop: 16 }}
                      exit={{ opacity: 0, height: 0, margin: 0 }}
                      className="bg-black/25 border border-white/10 p-5 rounded-2xl flex items-start gap-4 relative overflow-hidden"
                    >
                      <div className="absolute top-3 right-3 animate-fade-in">
                        <button
                          onClick={() => setSelectedBadge(null)}
                          className="text-slate-400 hover:text-white transition-colors"
                        >
                          <X size={16} />
                        </button>
                      </div>
                      <div className={`p-3 rounded-2xl bg-white/5 shrink-0 ${selectedBadge.accent}`}>
                        <selectedBadge.icon size={24} />
                      </div>
                      <div className="text-left space-y-1.5 pr-6">
                        <h5 className={`text-sm font-black ${tierTheme.text}`}>
                          {selectedBadge.title} <span className="text-xs font-normal text-slate-500 font-mono">({selectedBadge.subtitle})</span>
                        </h5>
                        <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                          {selectedBadge.description}
                        </p>
                        <div className="flex items-center gap-1.5 pt-1">
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${selectedBadge.unlocked ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-slate-700/20 text-slate-500 border border-[#777]/30"}`}>
                            {selectedBadge.unlocked ? "Nişan Kilidi Açık" : "Kilit Koşulu Bekleniyor"}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* BENEFITS ROADMAP COMPONENT */}
              <div className={`${tierTheme.cardBg} border ${tierTheme.border} p-8 md:p-10 rounded-[3rem] shadow-xl relative overflow-hidden space-y-6`}>
                <div className="flex justify-between items-center border-b border-white/5 pb-4">
                  <div className="text-left">
                    <h3 className={`text-xl md:text-2xl font-black italic tracking-tight ${tierTheme.text} flex items-center gap-2`}>
                      <MapPin className={`w-6 h-6 ${tierTheme.accent}`} /> Ayrıcalıklar Yol Haritası
                    </h3>
                    <p className={`text-xs ${tierTheme.subText} mt-1`}>
                      Tüm üyelik seviyelerinin gereksinimlerini ve sağladığı benzersiz hakları keşfedin.
                    </p>
                  </div>
                </div>

                {/* Vertical Interactive Timeline */}
                <div className="space-y-4 pt-2">
                  {ROADMAP_STEPS.map((step, idx) => {
                    const stepLevel = TIER_LEVELS[step.tier];
                    const activeLevel = TIER_LEVELS[activeCustomer.tier] || 1;
                    const isUnlocked = activeLevel >= stepLevel;
                    const isActive = activeCustomer.tier === step.tier;
                    const isExpanded = expandedTierRoadmap === step.tier;

                    return (
                      <div
                        key={step.tier}
                        className={`border rounded-2xl transition-all ${
                          isExpanded
                            ? `${step.borderClass} ${step.bgClass} shadow-lg shadow-black/10`
                            : "border-white/5 bg-black/10 hover:bg-black/20"
                        }`}
                      >
                        {/* Header click area */}
                        <div
                          onClick={() => setExpandedTierRoadmap(isExpanded ? null : step.tier)}
                          className="p-5 flex items-center justify-between cursor-pointer select-none"
                        >
                          <div className="flex items-center gap-4 text-left">
                            <div className={`w-8 h-8 rounded-full border flex items-center justify-center font-black text-xs ${
                              isActive
                                ? `bg-white/10 ${step.colorClass} border-amber-500 animate-pulse`
                                : isUnlocked
                                  ? `bg-emerald-500/10 text-emerald-400 border-emerald-500/30`
                                  : "bg-slate-900/40 text-slate-500 border-white/5"
                            }`}>
                              {idx + 1}
                            </div>
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className={`text-sm font-black tracking-tight ${tierTheme.text}`}>
                                  {step.name}
                                </span>
                                {isActive && (
                                  <span className="text-[8px] font-black uppercase bg-[#E0AA3E]/20 text-[#E0AA3E] px-2 py-0.5 rounded-full border border-[#E0AA3E]/30 animate-pulse-subtle">
                                    Aktif Statünüz
                                  </span>
                                )}
                                {!isActive && isUnlocked && (
                                  <span className="text-[8px] font-black uppercase bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                    Açık
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] font-bold text-slate-400 flex items-center gap-2 mt-0.5">
                                <span>{step.points}</span>
                                <span className="opacity-30">•</span>
                                <span>{step.visits} Gerekli</span>
                              </span>
                            </div>
                          </div>
                          
                          <div className={`transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}>
                            <ChevronDown className="w-5 h-5 text-slate-400" />
                          </div>
                        </div>

                        {/* Collapsible details list */}
                        <AnimatePresence initial={false}>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: "easeInOut" }}
                              className="overflow-hidden"
                            >
                              <div className="px-5 pb-6 border-t border-white/5 pt-4 space-y-4 text-left">
                                <p className="text-xs text-slate-300 font-semibold leading-relaxed">
                                  {step.description}
                                </p>
                                
                                <div className="space-y-2">
                                  <h4 className="text-[10px] font-black uppercase tracking-widest text-[#E0AA3E]">
                                    Kazanılan Ayrıcalıklar:
                                  </h4>
                                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {step.benefits.map((benefit, bIdx) => (
                                      <li
                                        key={bIdx}
                                        className="flex items-start gap-2 bg-white/5 p-2.5 rounded-xl border border-white/5 text-xs text-slate-100 font-medium leading-relaxed"
                                      >
                                        <CheckCircle className={`w-4 h-4 mt-0.5 text-emerald-400 shrink-0`} />
                                        <span>{benefit}</span>
                                      </li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            <div className="lg:col-span-4">
              <div
                className={`p-8 md:p-16 rounded-[3rem] md:rounded-[5rem] border shadow-2xl text-center transition-all duration-700 ${activeCustomer.consentSigned ? `${tierTheme.cardBg} ${tierTheme.border}` : "bg-rose-50 border-rose-200 ring-4 md:ring-8 ring-rose-500/5"}`}
              >
                <div
                  className={`w-20 h-20 md:w-28 md:h-28 rounded-[2rem] md:rounded-[3rem] flex items-center justify-center mx-auto mb-8 md:mb-12 shadow-inner transition-all duration-500 ${activeCustomer.consentSigned ? "bg-emerald-50 text-emerald-500" : "bg-white text-rose-500"}`}
                >
                  {activeCustomer.consentSigned ? (
                    <BadgeCheck className="w-10 h-10 md:w-16 md:h-16" />
                  ) : (
                    <AlertCircle className="w-10 h-10 md:w-16 md:h-16" />
                  )}
                </div>
                <h4
                  className={`text-2xl md:text-4xl font-black mb-4 md:mb-6 italic uppercase tracking-tighter ${activeCustomer.consentSigned ? tierTheme.text : "text-rose-900"}`}
                >
                  Hukuki Durum
                </h4>
                <p
                  className={`${activeCustomer.consentSigned ? tierTheme.subText : "text-rose-700"} font-bold text-sm md:text-lg mb-8 md:mb-16 leading-relaxed italic`}
                >
                  {activeCustomer.consentSigned
                    ? "Onaylarınız güncel."
                    : "Hizmetlere erişim için KVKK metnini onaylayın."}
                </p>
                {!activeCustomer.consentSigned && (
                  <button
                    onClick={() =>
                      setShowConsentModal({
                        show: true,
                        type: "KVKK",
                        title: "KVKK Aydınlatma Metni",
                      })
                    }
                    className={`w-full py-6 md:py-10 ${tierTheme.button} text-white rounded-[2rem] md:rounded-[2.5rem] font-black uppercase text-xs md:text-sm tracking-[0.2em] md:tracking-[0.4em] shadow-3xl transition-all flex items-center justify-center gap-3 md:gap-4 active:scale-95`}
                  >
                    <Scale className="w-5 h-5 md:w-6 md:h-6" /> ŞİMDİ İMZALA
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* BOOKING TAB */}
        {currentTab === "BOOKING" && (
          <div className="animate-in slide-in-from-bottom-10 space-y-6 md:space-y-10">
            <div>
              <h2
                className={`text-3xl md:text-5xl font-black italic mb-2 md:mb-4 ${tierTheme.text}`}
              >
                Online Randevu
              </h2>
              <p
                className={`text-sm md:text-lg font-medium ${tierTheme.subText}`}
              >
                Size en uygun zamanı ve uzmanı seçerek randevunuzu oluşturun.
              </p>
            </div>

            <div className="bg-white rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-xl p-6 md:p-10 relative overflow-hidden">
              {/* Progress Bar */}
              <div className="flex justify-between items-center mb-8 md:mb-10 relative z-10">
                {[1, 2, 3, 4, 5].map((step) => (
                  <div
                    key={step}
                    className={`flex flex-col items-center gap-2 ${bookingStep >= step ? "opacity-100" : "opacity-30"}`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm border-2 transition-all ${bookingStep >= step ? "bg-slate-900 border-slate-900 text-white" : "bg-white border-slate-200 text-slate-300"}`}
                    >
                      {step}
                    </div>
                    <span className="text-[9px] font-black uppercase tracking-widest hidden md:block">
                      {step === 1
                        ? "Kategori"
                        : step === 2
                          ? "Hizmet"
                          : step === 3
                            ? "Uzman"
                            : step === 4
                              ? "Tarih"
                              : "Onay"}
                    </span>
                  </div>
                ))}
              </div>

              {/* Step 1: Category */}
              {bookingStep === 1 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-right-8">
                  {menuCategories
                    .filter((c) => c.id !== "ALL")
                    .map((cat) => (
                      <button
                        key={cat.id}
                        onClick={() => {
                          setBookingData({ ...bookingData, category: cat.id });
                          setBookingStep(2);
                        }}
                        className="p-8 rounded-[2rem] border border-slate-100 hover:border-slate-900 hover:bg-slate-50 transition-all text-left group"
                      >
                        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-slate-900 shadow-sm mb-6 group-hover:scale-110 transition-transform">
                          {cat.id === "SKIN_CARE" ? (
                            <Sparkles size={32} />
                          ) : cat.id === "NAIL" ? (
                            <PenTool size={32} />
                          ) : cat.id === "DIET" ? (
                            <Apple size={32} />
                          ) : (
                            <Star size={32} />
                          )}
                        </div>
                        <h3 className="text-2xl font-black italic text-slate-900">
                          {cat.label}
                        </h3>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">
                          Seçmek için tıklayın
                        </p>
                      </button>
                    ))}
                </div>
              )}

              {/* Step 2: Service */}
              {bookingStep === 2 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-8">
                  <button
                    onClick={() => setBookingStep(1)}
                    className="text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-900 flex items-center gap-2 mb-4"
                  >
                    <ArrowRight className="rotate-180" size={14} /> Geri Dön
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    {services
                      .filter((s) => s.category === bookingData.category)
                      .map((service) => (
                        <button
                          key={service.id}
                          onClick={() => {
                            setBookingData({
                              ...bookingData,
                              serviceId: service.id,
                            });
                            setBookingStep(3);
                          }}
                          className="p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 hover:border-slate-900 hover:bg-slate-50 transition-all text-left flex justify-between items-center group"
                        >
                          <div className="pr-4 flex-1">
                            <h4 className="text-lg md:text-xl font-black italic text-slate-900 leading-tight mb-1">
                              {service.name}
                            </h4>
                            {service.description && (
                              <p className="text-xs md:text-sm text-slate-500 mb-2 line-clamp-2">
                                {service.description}
                              </p>
                            )}
                            <p className="text-[10px] md:text-sm font-bold text-slate-400">
                              {service.duration} Dakika • {service.price} ₺
                            </p>
                          </div>
                          <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-white flex items-center justify-center text-slate-300 group-hover:bg-slate-900 group-hover:text-white transition-all shrink-0">
                            <ChevronRight className="w-4 h-4 md:w-5 md:h-5" />
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {/* Step 3: Staff */}
              {bookingStep === 3 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-8">
                  <button
                    onClick={() => setBookingStep(2)}
                    className="text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-900 flex items-center gap-2 mb-4"
                  >
                    <ArrowRight className="rotate-180" size={14} /> Geri Dön
                  </button>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {staff.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => {
                          setBookingData({ ...bookingData, staffId: s.id });
                          setBookingStep(4);
                        }}
                        className="p-6 rounded-[2rem] border border-slate-100 hover:border-slate-900 hover:bg-slate-50 transition-all text-center group"
                      >
                        <div className="w-20 h-20 bg-slate-100 rounded-full mx-auto mb-4 overflow-hidden">
                          {/* Placeholder Avatar */}
                          <div className="w-full h-full flex items-center justify-center text-slate-400 font-black text-2xl">
                            {s.name.charAt(0)}
                          </div>
                        </div>
                        <h4 className="text-lg font-black italic text-slate-900">
                          {s.name}
                        </h4>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                          {s.role}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Step 4: Date & Time */}
              {bookingStep === 4 && (
                <div className="space-y-6 animate-in fade-in slide-in-from-right-8 max-w-md mx-auto">
                  <button
                    onClick={() => setBookingStep(3)}
                    className="text-slate-400 font-bold text-xs uppercase tracking-widest hover:text-slate-900 flex items-center gap-2 mb-4"
                  >
                    <ArrowRight className="rotate-180" size={14} /> Geri Dön
                  </button>
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2 block">
                        Tarih Seçin
                      </label>
                      <input
                        type="date"
                        className="w-full p-4 bg-slate-50 rounded-2xl font-black text-lg outline-none focus:ring-2 focus:ring-slate-900"
                        onChange={(e) =>
                          setBookingData({
                            ...bookingData,
                            date: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2 block">
                        Saat Seçin
                      </label>
                      <select
                        className="w-full p-4 bg-slate-50 rounded-2xl font-black text-lg outline-none focus:ring-2 focus:ring-slate-900"
                        onChange={(e) =>
                          setBookingData({
                            ...bookingData,
                            time: e.target.value,
                          })
                        }
                      >
                        <option value="">Saat Seçiniz</option>
                        {[
                          "09:00",
                          "10:00",
                          "11:00",
                          "13:00",
                          "14:00",
                          "15:00",
                          "16:00",
                          "17:00",
                        ]
                          .filter(
                            (t) =>
                              !appointments.some(
                                (a) =>
                                  a.staffId === bookingData.staffId &&
                                  a.date === bookingData.date &&
                                  a.time === t &&
                                  a.status !== "CANCELLED",
                              ),
                          )
                          .map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                      </select>
                    </div>
                    <button
                      disabled={!bookingData.date || !bookingData.time}
                      onClick={() => setBookingStep(5)}
                      className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:scale-105 transition-transform disabled:opacity-50 disabled:hover:scale-100"
                    >
                      Devam Et
                    </button>
                  </div>
                </div>
              )}

              {/* Step 5: Confirm */}
              {bookingStep === 5 && (
                <div className="space-y-6 md:space-y-8 animate-in fade-in slide-in-from-right-8 max-w-lg mx-auto text-center">
                  <h3 className="text-2xl md:text-3xl font-black italic text-slate-900">
                    Randevuyu Onayla
                  </h3>
                  <div className="bg-slate-50 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] text-left space-y-3 md:space-y-4">
                    <div className="flex flex-col md:flex-row md:justify-between gap-1 md:gap-0">
                      <span className="text-[10px] md:text-xs font-bold text-slate-400 uppercase">
                        Hizmet
                      </span>
                      <span className="font-black text-sm md:text-base text-slate-900">
                        {
                          services.find((s) => s.id === bookingData.serviceId)
                            ?.name
                        }
                      </span>
                    </div>
                    <div className="flex flex-col md:flex-row md:justify-between gap-1 md:gap-0">
                      <span className="text-[10px] md:text-xs font-bold text-slate-400 uppercase">
                        Uzman
                      </span>
                      <span className="font-black text-sm md:text-base text-slate-900">
                        {staff.find((s) => s.id === bookingData.staffId)?.name}
                      </span>
                    </div>
                    <div className="flex flex-col md:flex-row md:justify-between gap-1 md:gap-0">
                      <span className="text-[10px] md:text-xs font-bold text-slate-400 uppercase">
                        Tarih & Saat
                      </span>
                      <span className="font-black text-sm md:text-base text-slate-900">
                        {new Date(bookingData.date).toLocaleDateString("tr-TR")}{" "}
                        - {bookingData.time}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3 md:gap-4">
                    <button
                      onClick={() => setBookingStep(4)}
                      className="w-full sm:flex-1 py-4 bg-slate-100 text-slate-500 rounded-2xl font-black text-xs md:text-sm uppercase tracking-widest hover:bg-slate-200 transition-colors"
                    >
                      Düzenle
                    </button>
                    <button
                      onClick={() => {
                        if (!activeCustomer) return;
                        addAppointment({
                          id:
                            Date.now().toString() +
                            Math.random().toString(36).substr(2, 5),
                          customerId: activeCustomer.id,
                          serviceId: bookingData.serviceId,
                          staffId: bookingData.staffId,
                          date: bookingData.date,
                          time: bookingData.time,
                          status: "PENDING",
                          depositAmount: 0,
                          depositPaid: false,
                          reminderSent: false,
                        });
                        showToast("Randevu talebiniz alındı!", "SUCCESS");
                        setBookingStep(6);
                      }}
                      className="flex-1 py-4 bg-emerald-500 text-white rounded-2xl font-black uppercase tracking-widest hover:scale-105 transition-transform shadow-xl shadow-emerald-500/30"
                    >
                      Onayla
                    </button>
                  </div>
                </div>
              )}

              {/* Step 6: Success & Add to Calendar */}
              {bookingStep === 6 && (
                <div className="space-y-6 md:space-y-8 animate-in zoom-in max-w-lg mx-auto text-center py-10">
                  <div className="w-20 h-20 md:w-28 md:h-28 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 md:mb-6">
                    <CheckCircle className="w-10 h-10 md:w-14 md:h-14" />
                  </div>
                  <h3 className="text-2xl md:text-4xl font-black italic text-slate-900">
                    Harika!
                  </h3>
                  <p className="text-sm md:text-lg text-slate-500 font-medium">
                    Randevunuz başarıyla oluşturuldu. Sizi ağırlamak için
                    sabırsızlanıyoruz.
                  </p>

                  <div className="flex flex-col sm:flex-row justify-center gap-4 mt-8">
                    <a
                      href={`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(services.find((s) => s.id === bookingData.serviceId)?.name || "LYSF Randevu")}&dates=${new Date(bookingData.date + "T" + bookingData.time).toISOString().replace(/-|:|\.\d\d\d/g, "")}/${new Date(new Date(bookingData.date + "T" + bookingData.time).getTime() + 60 * 60 * 1000).toISOString().replace(/-|:|\.\d\d\d/g, "")}&details=${encodeURIComponent("Randevunuz Müşteri Portalından oluşturulmuştur.")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-4 bg-[#4285F4] text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-[#3367D6] flex items-center justify-center gap-2"
                    >
                      <CalendarDays size={18} />
                      Google Calendar
                    </a>
                    <button
                      onClick={() => {
                        setBookingStep(1);
                        setBookingData({
                          category: "",
                          serviceId: "",
                          staffId: "",
                          date: "",
                          time: "",
                        });
                        setCurrentTab("WELCOME");
                      }}
                      className="px-6 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-slate-800"
                    >
                      Ana Ekrana Dön
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CAMPAIGNS TAB */}
        {currentTab === "CAMPAIGNS" && (
          <div className="animate-in slide-in-from-bottom-10 space-y-6 md:space-y-10">
            <div>
              <h2
                className={`text-3xl md:text-5xl font-black italic mb-2 md:mb-4 ${tierTheme.text}`}
              >
                Özel Fırsatlar
              </h2>
              <p
                className={`text-sm md:text-lg font-medium ${tierTheme.subText}`}
              >
                Sizin için hazırladığımız güncel kampanyalar ve indirimler.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
              {campaigns && campaigns.length > 0 ? (
                campaigns.map((cmp) => (
                  <div
                    key={cmp.id}
                    className="bg-white rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden relative group hover:scale-[1.02] transition-transform"
                  >
                    <div
                      className={`absolute top-0 left-0 w-full h-full bg-gradient-to-br ${cmp.type === "SPECIAL_DAY" ? "from-rose-500/10 to-rose-500/5" : "from-indigo-500/10 to-indigo-500/5"} z-0`}
                    ></div>
                    <div className="absolute top-0 right-0 p-6 md:p-10 opacity-10 rotate-12 group-hover:rotate-0 transition-transform duration-700">
                      <Megaphone
                        className={`w-24 h-24 md:w-36 md:h-36 ${cmp.type === "SPECIAL_DAY" ? "text-rose-500" : "text-indigo-500"}`}
                      />
                    </div>

                    <div className="p-6 md:p-10 relative z-10">
                      <div className="flex justify-between items-start mb-4 md:mb-6">
                        <div
                          className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest border ${cmp.type === "SPECIAL_DAY" ? "bg-rose-100 text-rose-600 border-rose-200" : "bg-indigo-100 text-indigo-600 border-indigo-200"}`}
                        >
                          {cmp.type === "SPECIAL_DAY" ? "Özel Gün" : "Sezonluk"}
                        </div>
                        <div
                          className={`text-3xl md:text-4xl font-black italic ${cmp.type === "SPECIAL_DAY" ? "text-rose-500" : "text-indigo-500"}`}
                        >
                          %{cmp.discountRate}
                        </div>
                      </div>

                      <h3 className="text-xl md:text-3xl font-black text-slate-900 italic mb-2 md:mb-4 leading-tight">
                        {cmp.title}
                      </h3>
                      <p className="text-sm md:text-lg text-slate-500 font-medium mb-6 md:mb-8 leading-relaxed">
                        {cmp.description}
                      </p>

                      <div className="flex items-center gap-2 text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest">
                        <Clock size={14} /> Son Geçerlilik:{" "}
                        {new Date(cmp.validUntil).toLocaleDateString("tr-TR")}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-20 text-center opacity-40">
                  <Megaphone size={64} className="mx-auto mb-4" />
                  <p className="font-black text-xl italic">
                    Şu an aktif kampanya bulunmuyor.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* WALLET TAB */}
        {currentTab === "WALLET" && activeCustomer && (
          <div className="animate-in slide-in-from-bottom-10 space-y-6 md:space-y-10">
            <div>
              <h2
                className={`text-3xl md:text-5xl font-black italic mb-2 md:mb-4 ${tierTheme.text}`}
              >
                Cüzdanım
              </h2>
              <p
                className={`text-sm md:text-lg font-medium ${tierTheme.subText}`}
              >
                Satın aldığınız paketler ve kalan haklarınız.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {!activeCustomer.packages ||
              activeCustomer.packages.length === 0 ? (
                <div className="col-span-full py-10 md:py-20 text-center opacity-40">
                  <Ticket className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4" />
                  <p className="font-black text-lg md:text-xl italic">
                    Henüz aktif paketiniz bulunmuyor.
                  </p>
                </div>
              ) : (
                activeCustomer.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="bg-white rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-xl overflow-hidden relative group"
                  >
                    <div
                      className={`absolute top-0 left-0 w-full h-2 md:h-3 bg-gradient-to-r ${pkg.remainingSessions > 0 ? "from-emerald-400 to-emerald-600" : "from-slate-300 to-slate-400"}`}
                    ></div>

                    <div className="p-6 md:p-10">
                      <div className="flex justify-between items-start mb-4 md:mb-6">
                        <div className="w-12 h-12 md:w-16 md:h-16 bg-slate-50 text-slate-900 rounded-xl md:rounded-2xl flex items-center justify-center shadow-sm">
                          <Ticket className="w-6 h-6 md:w-8 md:h-8" />
                        </div>
                        {pkg.remainingSessions > 0 ? (
                          <span className="bg-emerald-100 text-emerald-700 px-3 md:px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest border border-emerald-200">
                            Aktif
                          </span>
                        ) : (
                          <span className="bg-slate-100 text-slate-500 px-3 md:px-4 py-1.5 md:py-2 rounded-lg md:rounded-xl text-[9px] md:text-[10px] font-black uppercase tracking-widest">
                            Tamamlandı
                          </span>
                        )}
                      </div>

                      <h3 className="text-xl md:text-2xl font-black text-slate-900 italic mb-1 md:mb-2">
                        {pkg.name}
                      </h3>
                      <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 md:mb-8">
                        Satın Alma:{" "}
                        {new Date(pkg.purchaseDate).toLocaleDateString("tr-TR")}
                      </p>

                      <div className="bg-slate-50 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100">
                        <div className="flex justify-between items-end mb-2">
                          <p className="text-[10px] font-black uppercase text-slate-400">
                            Kullanım Durumu
                          </p>
                          <p className="font-black text-slate-900 text-lg">
                            {pkg.remainingSessions} / {pkg.totalSessions}
                          </p>
                        </div>
                        <div className="h-4 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-1000 ${pkg.remainingSessions > 0 ? "bg-emerald-500" : "bg-slate-400"}`}
                            style={{
                              width: `${(pkg.remainingSessions / pkg.totalSessions) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* SCAN / CİLT ANALİZİ TAB */}
        {currentTab === "SCAN" && (
          <div className="animate-in slide-in-from-bottom-10 space-y-8 md:space-y-12">
            <div>
              <span className="text-[#c5a059] text-[9px] font-bold tracking-[0.5em] uppercase mb-2 block">
                MOLEKÜLER DERMATOLOJİ
              </span>
              <h2 className={`text-4xl md:text-5xl lg:text-6xl font-serif-luxury italic mb-4 ${tierTheme.text}`}>
                Aura Skin Diagnostics
              </h2>
              <p className={`text-sm md:text-md text-white/50 tracking-wide font-light max-w-xl`}>
                Gelişmiş yapay zeka algoritmaları ve hücresel görüntüleme teknikleriyle cildinizin biyolojik yaşını ve elastikiyet indeksini anlık olarak analiz edin.
              </p>
            </div>

            {apiError && (
              <div className="p-4 bg-red-950/40 border border-red-500/20 text-red-400 text-xs tracking-wider rounded-2xl flex items-center gap-3">
                <AlertTriangle size={16} />
                <span>{apiError}</span>
              </div>
            )}

            {!scanning && !detailedAnalysis && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* 1. Live Camera Scan Terminal */}
                <div className="bg-black/40 border border-white/5 rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden backdrop-blur-xl">
                  <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#c5a059]/30 to-transparent" />
                  
                  {cameraActive ? (
                    <div className="relative w-full aspect-video md:aspect-[4/3] rounded-[2rem] overflow-hidden border border-white/10 bg-black flex items-center justify-center transition-all">
                      <video 
                        ref={videoRef} 
                        autoPlay 
                        playsInline 
                        className="w-full h-full object-cover scale-x-[-1]"
                      />
                      <div className="absolute inset-0 border-[2px] border-amber-500/30 rounded-[2rem] pointer-events-none animate-pulse" />
                      
                      {/* Scanning frame corner indicators */}
                      <div className="absolute top-6 left-6 w-8 h-8 border-t-2 border-l-2 border-[#c5a059]" />
                      <div className="absolute top-6 right-6 w-8 h-8 border-t-2 border-r-2 border-[#c5a059]" />
                      <div className="absolute bottom-6 left-6 w-8 h-8 border-b-2 border-l-2 border-[#c5a059]" />
                      <div className="absolute bottom-6 right-6 w-8 h-8 border-b-2 border-r-2 border-[#c5a059]" />
                    </div>
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-[#c5a059]/5 border border-[#c5a059]/20 flex items-center justify-center text-[#c5a059] shadow-2xl shadow-[#c5a059]/5">
                      <Camera size={36} strokeWidth={1} />
                    </div>
                  )}

                  <div className="space-y-2">
                    <h4 className="font-serif-luxury text-xl italic text-white">Canlı Kamera Analizi</h4>
                    <p className="text-[11px] text-white/40 uppercase tracking-widest max-w-sm leading-relaxed">
                      Kameranızı açarak yüz simetrinizi hizalayın ve derin epidermal tırpanlama sistemini çalıştırın.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4 w-full">
                    {cameraActive ? (
                      <>
                        <button
                          onClick={captureFrame}
                          className="flex-1 py-4 bg-[#c5a059] text-black text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white transition-all rounded-full"
                        >
                          Görüntüyü Yakala
                        </button>
                        <button
                          onClick={stopCamera}
                          className="flex-1 py-4 bg-white/5 border border-white/10 text-white/60 text-[10px] font-black uppercase tracking-[0.3em] hover:text-white hover:bg-white/10 transition-all rounded-full"
                        >
                          Kamerayı Kapat
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={startCamera}
                        className="w-full py-4 bg-gradient-to-r from-amber-500/10 to-[#c5a059]/10 border border-[#c5a059]/30 text-[#c5a059] text-[10px] font-black uppercase tracking-[0.3em] hover:from-[#c5a059] hover:to-[#c5a059] hover:text-black transition-all rounded-full"
                      >
                        Kamerayı Başlat
                      </button>
                    )}
                  </div>
                </div>

                {/* 2. File Upload / Photo Select Terminal (Usability Pattern) */}
                <div 
                  className="bg-black/40 border border-white/5 rounded-[2.5rem] p-8 flex flex-col items-center justify-center text-center space-y-6 relative overflow-hidden backdrop-blur-xl group cursor-pointer"
                  onDragOver={(e) => { e.preventDefault(); }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const file = e.dataTransfer.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setCapturedImage(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                >
                  <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#c5a059]/30 to-transparent" />
                  
                  {capturedImage ? (
                    <div className="relative w-full aspect-video md:aspect-[4/3] rounded-[2rem] overflow-hidden border border-white/10 bg-black flex items-center justify-center transition-all">
                      <img 
                        src={capturedImage} 
                        alt="Yüklenen Görsel" 
                        className="w-full h-full object-cover" 
                      />
                      <button
                        onClick={() => setCapturedImage(null)}
                        className="absolute bottom-4 right-4 p-3 bg-black/80 hover:bg-red-950 hover:text-red-400 border border-white/10 text-white/60 rounded-full transition-all"
                        title="Görseli Sil"
                      >
                        <RefreshCw size={14} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="w-24 h-24 rounded-full bg-[#c5a059]/5 border border-[#c5a059]/20 flex items-center justify-center text-[#c5a059] shadow-2xl shadow-[#c5a059]/5 group-hover:scale-105 group-hover:border-[#c5a059]/50 transition-all duration-700">
                        <ImageIcon size={36} strokeWidth={1} />
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-serif-luxury text-xl italic text-white">Yüksek Çözünürlüklü Fotoğraf</h4>
                        <p className="text-[11px] text-white/40 uppercase tracking-widest max-w-sm leading-relaxed">
                          Sürükle-bırak yapın veya tıklayarak bir dosya seçin. Sistemimiz görüntüyü anında okuyacaktır.
                        </p>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*" 
                        id="skin-upload-input"
                        className="hidden" 
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onloadend = () => {
                              setCapturedImage(reader.result as string);
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      <label 
                        htmlFor="skin-upload-input"
                        className="py-4 px-12 bg-white/5 border border-white/10 text-white/80 text-[10px] font-black uppercase tracking-[0.3em] hover:bg-white hover:text-black rounded-full cursor-pointer transition-all duration-700"
                      >
                        Dosya Gözat
                      </label>
                    </>
                  )}
                </div>
              </div>
            )}

            {/* Scan Activation Button */}
            {capturedImage && !scanning && !detailedAnalysis && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-center pt-4"
              >
                <button
                  onClick={handleDetailedScan}
                  className="px-20 py-5 bg-gradient-to-r from-amber-500 to-[#c5a059] text-black text-[11px] font-black uppercase tracking-[0.4em] hover:scale-105 transition-all rounded-full shadow-2xl shadow-amber-500/10 flex items-center gap-3"
                >
                  <Activity size={16} /> Analizi Başlat
                </button>
              </motion.div>
            )}

            {/* SCANNING PROGRESS HUD PANEL (Interactive AI feedback) */}
            {scanning && (
              <div className="bg-[#080808] border border-white/5 rounded-[3rem] p-12 flex flex-col items-center justify-center min-h-[500px] relative overflow-hidden">
                <div className="absolute inset-0 bg-radial-glow opacity-20" />
                
                {/* Rolling molecular matrix animation */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5">
                  <div className="w-[500px] h-[500px] border border-dashed border-[#c5a059] rounded-full animate-spin" style={{ animationDuration: '40s' }} />
                  <div className="w-[300px] h-[300px] border border-dashed border-cyan-500 rounded-full animate-spin" style={{ animationDuration: '20s', animationDirection: 'reverse' }} />
                </div>

                <div className="relative z-10 flex flex-col items-center space-y-8 max-w-md text-center">
                  {/* Cyber Scan HUD Circle and Capture display */}
                  <div className="relative w-48 h-48 rounded-full border border-[#c5a059]/20 flex items-center justify-center bg-black/40 overflow-hidden shadow-3xl shadow-amber-500/5">
                    {capturedImage && (
                      <img src={capturedImage} alt="Scan visual" className="absolute inset-0 w-full h-full object-cover filter brightness-50 contrast-125" />
                    )}
                    {/* Laser scanning bar */}
                    <div className="absolute left-0 w-full h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent shadow-[0_0_15px_#c5a059] animate-bounce pointer-events-none" style={{ animationDuration: '3s' }} />
                    <div className="absolute inset-0 flex flex-col justify-center items-center backdrop-blur-[1px] bg-black/10">
                      <span className="text-3xl font-mono-luxury font-bold tracking-widest text-[#c5a059]">
                        {activeLayer === 0 ? "HYDR" : activeLayer === 1 ? "ELAS" : activeLayer === 2 ? "SEB" : activeLayer === 3 ? "SENS" : "CELL"}
                      </span>
                      <span className="text-[9px] font-mono tracking-[0.2em] text-white/40 mt-1 uppercase">Aura Layer {activeLayer + 1}/6</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="font-serif-luxury text-3xl italic text-[#c5a059] animate-pulse">Epidermal Matris Taranıyor...</h3>
                    <p className="text-[10px] text-white/30 uppercase tracking-[0.25em] font-light max-w-sm leading-relaxed">
                      {activeLayer === 0 ? "Moisture and cellular hydration layers are matching..." : 
                       activeLayer === 1 ? "Collagen fibers and deep dermal elasticity scanning..." : 
                       activeLayer === 2 ? "Sebaceous activity and lipid molecular level reading..." : 
                       activeLayer === 3 ? "Micro-vascular sensitivity & reactive areas analysis..." : 
                       "Compiling high-fidelity diagnostic reports..."}
                    </p>
                  </div>

                  {/* Micro Progress bar */}
                  <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5 p-[1px]">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-[#c5a059] rounded-full transition-all duration-300"
                      style={{ width: `${(activeLayer + 1) * 16.6}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* DIAGNOSTIC DETAILED REPORTS CANVAS (Interactive Silhouette hotspot map) */}
            {detailedAnalysis && !scanning && (
              <div className="animate-in fade-in zoom-in-95 duration-1000 space-y-12">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left: Overall score summary block */}
                  <div className="bg-black/40 border border-white/5 rounded-[3rem] p-8 md:p-10 flex flex-col justify-between relative overflow-hidden backdrop-blur-xl">
                    <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#c5a059]/40 to-transparent" />
                    
                    <div className="space-y-6">
                      <span className="text-white/40 text-[9px] font-bold tracking-[0.4em] uppercase">Epidermal Endeksi</span>
                      <div className="flex items-baseline gap-2">
                        <span className="text-7xl md:text-8xl font-black font-serif-luxury text-[#c5a059]">
                          {detailedAnalysis.overallScore}
                        </span>
                        <span className="text-xl text-white/30 font-medium">/100</span>
                      </div>
                      
                      <div className="space-y-2">
                        <h4 className="font-serif-luxury text-2xl italic text-white">Moleküler Denge Özeti</h4>
                        <p className="text-[12px] text-white/50 leading-relaxed font-light">
                          {detailedAnalysis.summary}
                        </p>
                      </div>
                    </div>

                    <div className="pt-8 border-t border-white/5 space-y-4">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-white/40 uppercase tracking-widest font-mono text-[9px]">Sistem Durumu</span>
                        <span className="text-emerald-400 font-bold tracking-widest text-[9px] flex items-center gap-1.5">
                          <Check size={10} /> ONAYLANDI / AKTİF
                        </span>
                      </div>
                      <button
                        onClick={() => {
                          setDetailedAnalysis(null);
                          setCapturedImage(null);
                        }}
                        className="w-full py-4 bg-white/5 border border-white/10 text-white/80 text-[9px] font-black uppercase tracking-[0.3em] hover:bg-white hover:text-black transition-all rounded-full"
                      >
                        Yeni Analiz Başlat
                      </button>
                    </div>
                  </div>

                  {/* Center: Face Silhouette hotspot scanner */}
                  <div className="bg-black/40 border border-white/5 rounded-[3rem] p-8 relative overflow-hidden backdrop-blur-xl flex flex-col items-center justify-center min-h-[450px]">
                    <span className="absolute top-8 left-8 text-white/30 text-[9px] font-bold tracking-[0.3em] uppercase">Semptom Haritası (İnteraktif)</span>
                    
                    {/* Glowing circular target background */}
                    <div className="absolute w-[300px] h-[300px] rounded-full bg-[#c5a059]/3 border border-dashed border-[#c5a059]/10 animate-spin" style={{ animationDuration: '60s' }} />
                    
                    {/* Dynamic silhouette placeholder with interactive overlays */}
                    <div className="relative w-72 h-80 flex items-center justify-center">
                      <svg width="200" height="280" viewBox="0 0 100 140" fill="none" className="text-white/10 drop-shadow-2xl">
                        {/* Elegant minimalist path representation of head outline */}
                        <path d="M50 10 C20 10, 20 70, 25 90 C30 110, 40 125, 50 125 C60 125, 70 110, 75 90 C80 70, 80 10, 50 10 Z" stroke="currentColor" strokeWidth="0.75" />
                        <path d="M50 10 V125" stroke="currentColor" strokeWidth="0.2" strokeDasharray="2 2" />
                        <path d="M25 60 H75" stroke="currentColor" strokeWidth="0.2" strokeDasharray="2 2" />
                      </svg>

                      {/* Hotspots matching SkinRegion points */}
                      {detailedAnalysis.regions.map((region) => {
                        const isSelected = selectedRegion?.id === region.id;
                        return (
                          <button
                            key={region.id}
                            onClick={() => setSelectedRegion(region)}
                            className="absolute -translate-x-1/2 -translate-y-1/2 group z-20"
                            style={{ left: `${region.x}%`, top: `${region.y}%` }}
                          >
                            <span className="relative flex h-8 w-8 items-center justify-center">
                              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 duration-1000 ${isSelected ? "bg-[#c5a059]" : "bg-white/20"}`} />
                              <span className={`relative inline-flex rounded-full h-4 w-4 items-center justify-center text-[8px] font-bold shadow-md transition-all ${isSelected ? "bg-[#c5a059] text-black scale-125" : "bg-black border border-[#c5a059]/40 text-[#c5a059] group-hover:bg-[#c5a059] group-hover:text-black"}`}>
                                {region.score}
                              </span>
                            </span>
                            {/* Hover sign helper */}
                            <span className="absolute left-1/2 -translate-x-1/2 top-10 bg-black/90 text-white border border-white/10 text-[8px] font-black uppercase tracking-wider py-1 px-3 rounded-full opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              {region.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[10px] text-white/30 uppercase tracking-[0.2em] mt-4 font-black">
                      Hotspot noktalarına tıklayarak lokal raporu inceleyin.
                    </p>
                  </div>

                  {/* Right: Selected region profile detailed card */}
                  <div className="bg-black/40 border border-white/5 rounded-[3rem] p-8 md:p-10 flex flex-col justify-between relative overflow-hidden backdrop-blur-xl">
                    <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#c5a059]/40 to-transparent" />
                    
                    {selectedRegion ? (
                      <div className="space-y-8 animate-in fade-in duration-500">
                        <div className="space-y-2">
                          <span className="text-[#c5a059] text-[9px] font-bold tracking-[0.4em] uppercase">Bölgesel Teşhis</span>
                          <h4 className="font-serif-luxury text-3xl italic text-white">{selectedRegion.name}</h4>
                          <span className="inline-block px-4 py-1.5 bg-white/5 border border-white/10 rounded-full text-[9px] font-bold uppercase tracking-wider text-white/60">
                            {selectedRegion.status}
                          </span>
                        </div>

                        {/* Visual bar values */}
                        <div className="space-y-4 pt-2">
                          {[
                            { name: "Nem (Hydration)", val: selectedRegion.metrics.moisture, col: "from-blue-500 to-cyan-400" },
                            { name: "Esneklik (Elasticity)", val: selectedRegion.metrics.elasticity, col: "from-amber-500 to-emerald-400" },
                            { name: "Sebum (Lipids)", val: selectedRegion.metrics.oiliness, col: "from-yellow-500 to-orange-400" }
                          ].map((bar, i) => (
                            <div key={i} className="space-y-1.5">
                              <div className="flex justify-between items-center text-[10px] font-bold text-white/50 tracking-wider">
                                <span>{bar.name}</span>
                                <span className="font-mono text-white font-black">{bar.val}%</span>
                              </div>
                              <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full bg-gradient-to-r ${bar.col} rounded-full`}
                                  style={{ width: `${bar.val}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>

                        <div className="space-y-4 pt-4 border-t border-white/5 text-[12px] font-light leading-relaxed">
                          <div className="space-y-1.5">
                            <p className="text-white/40 uppercase tracking-widest font-mono text-[9px]">Semptom Bulguları</p>
                            <p className="text-white/70 italic">{selectedRegion.description}</p>
                          </div>
                          <div className="space-y-1.5">
                            <p className="text-[#c5a059] uppercase tracking-widest font-mono text-[9px]">Moleküler Koruma Reçetesi</p>
                            <p className="text-white/80 font-serif-luxury font-light">{selectedRegion.suggestion}</p>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                        <div className="w-16 h-16 rounded-full bg-[#c5a059]/5 border border-[#c5a059]/20 flex items-center justify-center text-[#c5a059]">
                          <Info size={24} strokeWidth={1} />
                        </div>
                        <p className="text-[11px] text-white/40 uppercase tracking-widest max-w-xs leading-relaxed">
                          Teşhis verilerini, hücresel nem ve esneklik grafiklerini görüntülemek için haritadan bir bölge seçin.
                        </p>
                      </div>
                    )}

                    <div className="pt-6 border-t border-white/5 flex gap-4 text-[10px] uppercase font-black tracking-widest text-[#c5a059]">
                      <Sparkles size={14} /> L'YSF Longevity Signature
                    </div>
                  </div>
                </div>

                {/* Bottom: Holistic protocol recommendation */}
                <div className="bg-[#080808] border border-white/5 rounded-[3rem] p-10 flex flex-col md:flex-row gap-10 items-center justify-between relative overflow-hidden">
                  <div className="absolute right-0 top-0 w-96 h-96 bg-[#c5a059]/3 rounded-full filter blur-[100px] pointer-events-none" />
                  
                  <div className="space-y-4 flex-1">
                    <span className="text-[#c5a059] text-[9px] font-bold tracking-[0.4em] uppercase">AKADEMİ PROTOKOLÜ</span>
                    <h3 className="font-serif-luxury text-3xl italic text-white md:max-w-2xl">
                      Cildinizin hücresel döngüsünü hızlandıracak ve auranızı parlatacak özel yaşlanma karşıtı protokolü şimdi ayırtın.
                    </h3>
                    <p className="text-sm font-light text-white/40 leading-relaxed max-w-xl">
                      Yapay zeka analiz raporunuz doğrultusunda, uzmanlarımız tarafından size özel uyarlanacak lüks moleküler bakımlarımız için öncelikli rezervasyon yapın.
                    </p>
                  </div>

                  <button
                    onClick={() => setCurrentTab("BOOKING")}
                    className="px-12 py-5 bg-[#c5a059] text-black text-[11.5px] font-black uppercase tracking-[0.4em] hover:bg-white transition-all duration-700 whitespace-nowrap shrink-0 rounded-full shadow-xl"
                  >
                    Kişiye Özel Randevu Al
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ... (Other Tabs remains same) ... */}
        {/* DRINKS TAB */}
        {currentTab === "DRINKS" && (
          <div className="animate-in slide-in-from-bottom-10 space-y-6 md:space-y-10">
            <div className="flex flex-col lg:flex-row lg:justify-between lg:items-end gap-6 lg:gap-0">
              <div>
                <h2
                  className={`text-3xl md:text-5xl lg:text-6xl font-black italic mb-2 md:mb-4 ${tierTheme.text}`}
                >
                  Wellness Bar
                </h2>
                <p
                  className={`text-sm md:text-lg font-medium ${tierTheme.subText}`}
                >
                  Sizin için özel hazırlanan detoks ve tazeleme içecekleri.
                </p>
              </div>
              {recommendedDrink && (
                <div
                  className="bg-gradient-to-r from-amber-100 to-orange-100 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] flex items-center gap-4 md:gap-6 border border-amber-200 shadow-lg relative overflow-hidden group cursor-pointer hover:scale-[1.02] transition-transform w-full lg:w-auto"
                  onClick={() => handleOrderDrink(recommendedDrink.name)}
                >
                  <div className="absolute -right-4 -bottom-4 opacity-10">
                    <Coffee className="w-16 h-16 md:w-24 md:h-24" />
                  </div>
                  <div className="text-3xl md:text-4xl shrink-0">
                    {recommendedDrink.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-[9px] font-black uppercase text-amber-600 tracking-widest mb-1 flex items-center gap-1">
                      <Sparkles size={10} />{" "}
                      {recommendedDrink.aiTag || "ÖNERİLEN"}
                    </p>
                    <p className="font-black text-slate-900 text-lg md:text-xl italic leading-tight">
                      {recommendedDrink.name}
                    </p>
                  </div>
                  <div className="bg-white p-2 md:p-3 rounded-full shadow-md shrink-0">
                    <Plus className="w-4 h-4 md:w-5 md:h-5 text-amber-600" />
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {drinks.map((drink) => (
                <button
                  key={drink.id}
                  onClick={() => handleOrderDrink(drink.name)}
                  className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all group relative overflow-hidden text-left"
                >
                  <div className="absolute top-0 left-0 w-full h-1.5 md:h-2 bg-gradient-to-r from-slate-100 to-slate-200 group-hover:from-emerald-400 group-hover:to-emerald-600 transition-all"></div>
                  <div className="text-4xl md:text-6xl mb-4 md:mb-6 group-hover:scale-110 transition-transform duration-500 origin-left">
                    {drink.icon}
                  </div>
                  <h4 className="text-xl md:text-2xl font-black text-slate-900 italic mb-1 md:mb-2">
                    {drink.name}
                  </h4>
                  <p className="text-sm font-medium text-slate-500 leading-snug">
                    {drink.description}
                  </p>
                  <div className="absolute bottom-6 right-6 w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-slate-400 group-hover:bg-slate-900 group-hover:text-white transition-all shadow-md">
                    <Plus size={24} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* PACKAGES TAB (UPDATED VISUALS) */}
        {currentTab === "PACKAGES" && (
          <div className="animate-in slide-in-from-bottom-10 space-y-6 md:space-y-10">
            <div>
              <h2
                className={`text-3xl md:text-5xl font-black italic mb-2 md:mb-4 ${tierTheme.text}`}
              >
                Bakım Protokolleri
              </h2>
              <p
                className={`text-sm md:text-lg font-medium ${tierTheme.subText}`}
              >
                Sürekli yenilenme için size özel avantajlı yıllık ve dönemlik
                programlar.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
              {availablePackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-white rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-lg overflow-hidden flex flex-col group hover:shadow-2xl hover:-translate-y-2 transition-all relative"
                >
                  {/* Decorative Header */}
                  <div className="absolute top-0 left-0 w-full h-2 md:h-3 bg-gradient-to-r from-rose-400 via-indigo-500 to-emerald-500"></div>

                  <div className="absolute top-0 right-0 bg-slate-900 text-white px-4 md:px-6 py-3 md:py-4 rounded-bl-[2rem] md:rounded-bl-[2.5rem] font-black text-[9px] md:text-[10px] uppercase tracking-widest z-10 shadow-lg">
                    {pkg.minTier}+ Üyelere Özel
                  </div>

                  <div className="p-6 md:p-10 flex-1 flex flex-col">
                    <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
                      <div className="w-12 h-12 md:w-16 md:h-16 bg-indigo-50 text-indigo-600 rounded-xl md:rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                        <Package className="w-6 h-6 md:w-8 md:h-8" />
                      </div>
                      <div className="bg-amber-100 text-amber-700 px-2 md:px-3 py-1 rounded-full text-[8px] md:text-[9px] font-black uppercase tracking-widest border border-amber-200">
                        Popüler Seçim
                      </div>
                    </div>

                    <h3 className="text-2xl md:text-3xl font-black text-slate-900 italic mb-2 md:mb-3 leading-tight">
                      {pkg.name}
                    </h3>
                    <p className="text-sm md:text-base text-slate-500 font-medium mb-6 md:mb-8 leading-relaxed">
                      {pkg.description}
                    </p>

                    <div className="space-y-3 md:space-y-4 mb-6 md:mb-8 bg-slate-50 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100">
                      {pkg.features.map((feat, i) => (
                        <div
                          key={i}
                          className="flex items-start gap-2 md:gap-3 text-xs md:text-sm font-bold text-slate-700"
                        >
                          <div className="w-4 h-4 md:w-5 md:h-5 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0 mt-0.5">
                            <Check size={12} />
                          </div>
                          {feat}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-8 bg-slate-900 text-white flex items-center justify-between relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-white/60 tracking-widest mb-1">
                        PROGRAM DETAYI
                      </p>
                      <p className="text-2xl font-black tracking-tighter italic uppercase">
                        Üyelere Özel
                      </p>
                    </div>
                    <button
                      onClick={() =>
                        toggleRequestItem({
                          id: pkg.id,
                          name: pkg.name,
                          type: "PACKAGE",
                          price: pkg.price,
                        })
                      }
                      className={`px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all hover:scale-105 active:scale-95 shadow-xl ${requestList.some((i) => i.id === pkg.id) ? "bg-emerald-500 text-white" : "bg-white text-slate-900 hover:bg-indigo-50"}`}
                    >
                      {requestList.some((i) => i.id === pkg.id) ? (
                        <span className="flex items-center gap-2">
                          <Check size={16} /> Eklendi
                        </span>
                      ) : (
                        "Talep Et"
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MENU TAB */}
        {currentTab === "MENU" && (
          <div className="animate-in slide-in-from-bottom-10 space-y-6 md:space-y-10">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 md:gap-6">
              <div>
                <h2
                  className={`text-3xl md:text-5xl font-black italic mb-2 md:mb-4 ${tierTheme.text}`}
                >
                  Bakım Menüsü
                </h2>
                <p
                  className={`text-sm md:text-lg font-medium ${tierTheme.subText}`}
                >
                  L'YSF uzmanlığıyla sunulan premium yenilenme protokolleri.
                </p>
              </div>
              <div className="flex gap-2 bg-white p-1.5 md:p-2 rounded-[1.5rem] md:rounded-[2rem] shadow-sm border border-slate-100 overflow-x-auto no-scrollbar max-w-full w-full md:w-auto">
                {menuCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveMenuCategory(cat.id)}
                    className={`px-4 md:px-6 py-2 md:py-3 rounded-xl md:rounded-2xl text-[9px] md:text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeMenuCategory === cat.id ? "bg-slate-900 text-white shadow-lg" : "text-slate-400 hover:bg-slate-50"}`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              {filteredServices.map((service) => (
                <div
                  key={service.id}
                  className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm flex justify-between items-center group hover:border-slate-300 transition-all cursor-pointer"
                  onClick={() =>
                    toggleRequestItem({
                      id: service.id,
                      name: service.name,
                      type: "SERVICE",
                      price: service.price,
                    })
                  }
                >
                  <div className="flex-1 pr-4">
                    <p className="text-[8px] md:text-[9px] font-black uppercase text-indigo-500 tracking-widest mb-1">
                      {service.category}
                    </p>
                    <h4 className="text-lg md:text-xl font-black text-slate-900 italic mb-1">
                      {service.name}
                    </h4>
                    {service.description && (
                      <p className="text-xs md:text-sm text-slate-500 mb-2 line-clamp-2">
                        {service.description}
                      </p>
                    )}
                    <p className="text-xs md:text-sm font-bold text-slate-400 flex items-center gap-1.5 md:gap-2">
                      <Clock className="w-3 h-3 md:w-4 md:h-4" />{" "}
                      {service.duration} Dakika
                    </p>
                  </div>
                  <div className="text-right flex flex-col items-end justify-between h-full">
                    <p className="text-lg md:text-xl font-black text-slate-900 mb-3">
                      {service.price} ₺
                    </p>
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${requestList.some((i) => i.id === service.id) ? "bg-emerald-500 text-white" : "bg-slate-100 text-slate-400 group-hover:bg-slate-900 group-hover:text-white"}`}
                    >
                      {requestList.some((i) => i.id === service.id) ? (
                        <Check size={20} />
                      ) : (
                        <Plus size={20} />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* WELLNESS TAB */}
        {currentTab === "WELLNESS" && activeCustomer && (
          <div className="animate-in slide-in-from-bottom-10 space-y-6 md:space-y-10">
            <div>
              <h2
                className={`text-3xl md:text-5xl font-black italic mb-2 md:mb-4 ${tierTheme.text}`}
              >
                Wellness Günlüğüm
              </h2>
              <p
                className={`text-sm md:text-lg font-medium ${tierTheme.subText}`}
              >
                Günlük sağlık verilerinizi takip edin ve analiz edin.
              </p>
            </div>

            {/* INPUT FORM */}
            <div
              className={`${tierTheme.cardBg} p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border ${tierTheme.border} shadow-xl`}
            >
              <h3
                className={`text-xl md:text-2xl font-black italic mb-6 md:mb-8 ${tierTheme.text} flex items-center gap-2 md:gap-3`}
              >
                <Plus className="w-5 h-5 md:w-6 md:h-6" /> Bugün Nasıl
                Hissediyorsunuz?
              </h3>

              <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-8 mb-6 md:mb-8">
                <div className="space-y-2 md:space-y-3">
                  <label
                    className={`text-[10px] md:text-xs font-black uppercase tracking-widest ${tierTheme.subText} flex items-center gap-1.5 md:gap-2`}
                  >
                    <Moon className="w-3 h-3 md:w-4 md:h-4" /> Uyku (Saat)
                  </label>
                  <input
                    type="number"
                    value={wellnessForm.sleepHours}
                    onChange={(e) =>
                      setWellnessForm({
                        ...wellnessForm,
                        sleepHours: Number(e.target.value),
                      })
                    }
                    className="w-full bg-white/50 border border-slate-200 rounded-xl md:rounded-2xl p-3 md:p-4 font-black text-lg md:text-xl outline-none focus:border-indigo-500 transition-all"
                  />
                </div>
                <div className="space-y-2 md:space-y-3">
                  <label
                    className={`text-[10px] md:text-xs font-black uppercase tracking-widest ${tierTheme.subText} flex items-center gap-1.5 md:gap-2`}
                  >
                    <Brain className="w-3 h-3 md:w-4 md:h-4" /> Stres (1-10)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={wellnessForm.stressLevel}
                    onChange={(e) =>
                      setWellnessForm({
                        ...wellnessForm,
                        stressLevel: Number(e.target.value),
                      })
                    }
                    className="w-full bg-white/50 border border-slate-200 rounded-xl md:rounded-2xl p-3 md:p-4 font-black text-lg md:text-xl outline-none focus:border-rose-500 transition-all"
                  />
                </div>
                <div className="space-y-2 md:space-y-3">
                  <label
                    className={`text-[10px] md:text-xs font-black uppercase tracking-widest ${tierTheme.subText} flex items-center gap-1.5 md:gap-2`}
                  >
                    <Activity className="w-3 h-3 md:w-4 md:h-4" /> Aktivite (Dk)
                  </label>
                  <input
                    type="number"
                    value={wellnessForm.activityMinutes}
                    onChange={(e) =>
                      setWellnessForm({
                        ...wellnessForm,
                        activityMinutes: Number(e.target.value),
                      })
                    }
                    className="w-full bg-white/50 border border-slate-200 rounded-xl md:rounded-2xl p-3 md:p-4 font-black text-lg md:text-xl outline-none focus:border-emerald-500 transition-all"
                  />
                </div>
                <div className="space-y-2 md:space-y-3">
                  <label
                    className={`text-[10px] md:text-xs font-black uppercase tracking-widest ${tierTheme.subText} flex items-center gap-1.5 md:gap-2`}
                  >
                    <Droplets className="w-3 h-3 md:w-4 md:h-4" /> Su (Lt)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={wellnessForm.waterIntake}
                    onChange={(e) =>
                      setWellnessForm({
                        ...wellnessForm,
                        waterIntake: Number(e.target.value),
                      })
                    }
                    className="w-full bg-white/50 border border-slate-200 rounded-xl md:rounded-2xl p-3 md:p-4 font-black text-lg md:text-xl outline-none focus:border-blue-500 transition-all"
                  />
                </div>
                <div className="space-y-2 md:space-y-3 col-span-2 md:col-span-1">
                  <label
                    className={`text-[10px] md:text-xs font-black uppercase tracking-widest ${tierTheme.subText} flex items-center gap-1.5 md:gap-2`}
                  >
                    <Smile className="w-3 h-3 md:w-4 md:h-4" /> Ruh Hali
                  </label>
                  <select
                    value={wellnessForm.mood}
                    onChange={(e) =>
                      setWellnessForm({
                        ...wellnessForm,
                        mood: e.target.value as WellnessMood,
                      })
                    }
                    className="w-full bg-white/50 border border-slate-200 rounded-xl md:rounded-2xl p-3 md:p-4 font-black text-base md:text-lg outline-none focus:border-amber-500 transition-all appearance-none"
                  >
                    {Object.values(WellnessMood).map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                onClick={handleWellnessSubmit}
                className={`w-full py-4 md:py-6 ${tierTheme.button} rounded-[1.5rem] md:rounded-[2rem] font-black uppercase text-xs md:text-sm tracking-[0.2em] hover:scale-[1.01] active:scale-95 transition-all shadow-2xl`}
              >
                Veriyi Kaydet
              </button>
            </div>

            {/* CHARTS */}
            {activeCustomer.wellnessLog &&
            activeCustomer.wellnessLog.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10">
                <div
                  className={`${tierTheme.cardBg} p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border ${tierTheme.border} shadow-xl h-[300px] md:h-[400px]`}
                >
                  <h4
                    className={`text-xs md:text-sm font-black uppercase tracking-widest ${tierTheme.subText} mb-4 md:mb-8 flex items-center gap-1.5 md:gap-2`}
                  >
                    <Moon className="w-4 h-4 md:w-5 md:h-5" /> Uyku & Stres
                    Analizi
                  </h4>
                  <ResponsiveContainer width="100%" height="85%">
                    <AreaChart
                      data={[...activeCustomer.wellnessLog].sort(
                        (a, b) =>
                          new Date(a.date).getTime() -
                          new Date(b.date).getTime(),
                      )}
                    >
                      <defs>
                        <linearGradient
                          id="colorSleepPortal"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#6366f1"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#6366f1"
                            stopOpacity={0}
                          />
                        </linearGradient>
                        <linearGradient
                          id="colorStressPortal"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="5%"
                            stopColor="#f43f5e"
                            stopOpacity={0.3}
                          />
                          <stop
                            offset="95%"
                            stopColor="#f43f5e"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#e2e8f0"
                      />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(t) =>
                          new Date(t).toLocaleDateString("tr-TR", {
                            day: "numeric",
                            month: "short",
                          })
                        }
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: "#94a3b8" }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: "1rem",
                          border: "none",
                          boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                          fontWeight: "bold",
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="sleepHours"
                        name="Uyku (Saat)"
                        stroke="#6366f1"
                        fillOpacity={1}
                        fill="url(#colorSleepPortal)"
                        strokeWidth={4}
                      />
                      <Area
                        type="monotone"
                        dataKey="stressLevel"
                        name="Stres (1-10)"
                        stroke="#f43f5e"
                        fillOpacity={1}
                        fill="url(#colorStressPortal)"
                        strokeWidth={4}
                      />
                      <Legend wrapperStyle={{ fontSize: "10px" }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div
                  className={`${tierTheme.cardBg} p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border ${tierTheme.border} shadow-xl h-[300px] md:h-[400px]`}
                >
                  <h4
                    className={`text-xs md:text-sm font-black uppercase tracking-widest ${tierTheme.subText} mb-4 md:mb-8 flex items-center gap-1.5 md:gap-2`}
                  >
                    <Activity className="w-4 h-4 md:w-5 md:h-5" /> Aktivite
                    Düzeyi (Dk)
                  </h4>
                  <ResponsiveContainer width="100%" height="85%">
                    <BarChart
                      data={[...activeCustomer.wellnessLog].sort(
                        (a, b) =>
                          new Date(a.date).getTime() -
                          new Date(b.date).getTime(),
                      )}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        vertical={false}
                        stroke="#e2e8f0"
                      />
                      <XAxis
                        dataKey="date"
                        tickFormatter={(t) =>
                          new Date(t).toLocaleDateString("tr-TR", {
                            day: "numeric",
                            month: "short",
                          })
                        }
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 10, fill: "#94a3b8" }}
                      />
                      <Tooltip
                        cursor={{ fill: "#f8fafc" }}
                        contentStyle={{
                          borderRadius: "1rem",
                          border: "none",
                          boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                          fontWeight: "bold",
                        }}
                      />
                      <Bar
                        dataKey="activityMinutes"
                        name="Aktivite (Dk)"
                        fill="#10b981"
                        radius={[10, 10, 0, 0]}
                        barSize={20}
                      />
                      <Legend wrapperStyle={{ fontSize: "10px" }} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            ) : (
              <div className="py-10 md:py-20 text-center opacity-50">
                <Activity className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4" />
                <p className="font-black text-lg md:text-xl italic">
                  Henüz veri girişi yapılmadı.
                </p>
              </div>
            )}
          </div>
        )}

        {/* DOCS TAB */}
        {currentTab === "DOCS" && (
          <div className="animate-in slide-in-from-bottom-10 space-y-6 md:space-y-10">
            <h2
              className={`text-3xl md:text-5xl font-black italic mb-2 md:mb-4 ${tierTheme.text}`}
            >
              Dijital Arşiv
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {(activeCustomer.signedDocuments || []).map((doc) => (
                <div
                  key={doc.id}
                  className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-xl transition-all"
                >
                  <div className="absolute top-0 right-0 p-4 md:p-6 opacity-5">
                    <FileText className="w-20 h-20 md:w-[100px] md:h-[100px]" />
                  </div>
                  <div className="relative z-10">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-100 text-slate-500 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6">
                      <FileText className="w-5 h-5 md:w-6 md:h-6" />
                    </div>
                    <h4 className="text-base md:text-lg font-black text-slate-900 italic mb-1 md:mb-2">
                      {doc.title}
                    </h4>
                    <p className="text-[10px] md:text-xs font-bold text-slate-400 mb-4 md:mb-6">
                      {doc.timestamp}
                    </p>
                    <button className="w-full py-2.5 md:py-3 bg-slate-50 text-slate-600 rounded-lg md:rounded-xl font-black text-[10px] md:text-xs uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all">
                      Görüntüle
                    </button>
                  </div>
                </div>
              ))}
              {(activeCustomer.signedDocuments || []).length === 0 && (
                <div className="col-span-full py-10 md:py-20 text-center opacity-40">
                  <FileText className="w-12 h-12 md:w-16 md:h-16 mx-auto mb-4" />
                  <p className="font-black text-lg md:text-xl italic">
                    Henüz imzalanmış belge yok.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STAMPS TAB */}
        {currentTab === "STAMPS" && (
          <div className="animate-in slide-in-from-bottom-10 space-y-6 md:space-y-10">
            <h2
              className={`text-3xl md:text-5xl font-black italic mb-4 md:mb-8 ${tierTheme.text}`}
            >
              Sadakat Programı
            </h2>

            {/* PROGRAM RULES EXPLANATION */}
            <div className="bg-slate-50 border border-slate-200 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] shadow-sm relative overflow-hidden">
              <div className="relative z-10 space-y-4">
                <div className="flex items-center gap-3 mb-4 text-emerald-600">
                  <Info size={24} />
                  <h3 className="text-xl font-black italic text-slate-800">
                    Nasıl Çalışır?
                  </h3>
                </div>
                <p className="text-slate-600 font-medium text-sm md:text-base leading-relaxed">
                  L'YSF VIP Life Center'da aldığınız her hizmet size{" "}
                  <span className="font-black text-amber-500">Puan</span>{" "}
                  kazandırır. Yaptığınız her 100 ₺ harcama karşılığında 10 Puan
                  hanenize eklenir. Ayrıca, Protez Tırnak gibi tekrarlayan
                  işlemleriniz için dijital{" "}
                  <span className="font-black text-indigo-500">
                    Damga Kartı
                  </span>{" "}
                  sistemiyle her işleminizde bir damga biriktirir, 6.
                  işleminizde ücretsiz hizmet kazanırsınız! Puanlarınızı alt
                  kısımdaki ödül basamaklarını aşarak birbirinden özel
                  servislerle takas edebilirsiniz.
                </p>
              </div>
            </div>

            {/* POINTS SUMMARY */}
            <div className="bg-slate-900 text-white p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden mb-6 md:mb-10">
              <div className="absolute top-0 right-0 p-6 md:p-10 opacity-10">
                <Trophy className="w-32 h-32 md:w-[200px] md:h-[200px]" />
              </div>
              <div className="relative z-10">
                <h3 className="text-lg md:text-2xl font-black italic mb-1 md:mb-2 text-slate-400">
                  Toplam Puanınız
                </h3>
                <div className="text-6xl md:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-200 mb-3 md:mb-4">
                  {activeCustomer.dna.loyaltyPuan}
                </div>

                {(() => {
                  const nextRule = loyaltyRules.find(
                    (r) =>
                      r.type === "POINTS" &&
                      (r.minPoints || 0) > activeCustomer.dna.loyaltyPuan,
                  );
                  const progress = nextRule
                    ? (activeCustomer.dna.loyaltyPuan /
                        (nextRule.minPoints || 1)) *
                      100
                    : 100;

                  return (
                    <div>
                      {nextRule ? (
                        <p className="text-white font-bold text-sm md:text-lg mb-4 md:mb-6">
                          <span className="text-amber-400">
                            {nextRule.reward}
                          </span>{" "}
                          kazanmak için{" "}
                          <span className="text-amber-400">
                            {(nextRule.minPoints || 0) -
                              activeCustomer.dna.loyaltyPuan}
                          </span>{" "}
                          puan kaldı.
                        </p>
                      ) : (
                        <p className="text-emerald-400 font-bold text-sm md:text-lg mb-4 md:mb-6">
                          Tebrikler! Tüm puan ödüllerini kazandınız.
                        </p>
                      )}

                      <div className="h-4 md:h-6 bg-white/10 rounded-full overflow-hidden border border-white/5">
                        <div
                          className="h-full bg-gradient-to-r from-amber-400 to-yellow-500 transition-all duration-1000"
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between mt-2 text-[10px] md:text-xs font-black uppercase tracking-widest text-slate-500">
                        <span>0 Puan</span>
                        <span>
                          {nextRule ? nextRule.minPoints : "MAX"} Puan
                        </span>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>

            {/* TABS FOR POINTS VS STAMPS */}
            <h3 className="text-2xl font-black italic text-slate-800 px-2 mt-10">
              Kazanılan Ödüller & Puan Hedefleri
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mt-4">
              {loyaltyRules
                .filter((r) => r.type === "POINTS")
                .map((rule) => (
                  <div
                    key={rule.id}
                    className={`p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border transition-all ${activeCustomer.dna.loyaltyPuan >= (rule.minPoints || 0) ? "bg-emerald-50 border-emerald-200 shadow-lg" : "bg-white border-slate-100 opacity-60"}`}
                  >
                    <div className="flex justify-between items-center mb-3 md:mb-4">
                      <span
                        className={`text-[10px] md:text-xs font-black uppercase tracking-widest px-2 md:px-3 py-1 rounded-lg ${activeCustomer.dna.loyaltyPuan >= (rule.minPoints || 0) ? "bg-emerald-200 text-emerald-800" : "bg-slate-100 text-slate-400"}`}
                      >
                        {rule.minPoints} Puan
                      </span>
                      {activeCustomer.dna.loyaltyPuan >=
                        (rule.minPoints || 0) && (
                        <CheckCircle className="text-emerald-500 w-5 h-5 md:w-6 md:h-6" />
                      )}
                    </div>
                    <h4
                      className={`text-xl font-black italic ${activeCustomer.dna.loyaltyPuan >= (rule.minPoints || 0) ? "text-slate-900" : "text-slate-400"}`}
                    >
                      {rule.reward}
                    </h4>
                  </div>
                ))}
            </div>

            {/* STAMPS SECTION */}
            <h3 className="text-2xl font-black italic text-slate-800 px-2 mt-10">
              Dijital Damga Kartlarınız
            </h3>
            <div className="grid grid-cols-1 gap-4 md:gap-6 mt-4">
              {loyaltyRules
                .filter((r) => r.type === "STAMPS")
                .map((rule) => {
                  const stampCount =
                    rule.category === "NAIL"
                      ? activeCustomer.loyaltyStamps?.nail || 0
                      : activeCustomer.loyaltyStamps?.skinCare || 0;
                  const requiredStamps = rule.minStamps || 5;
                  const isComplete = stampCount >= requiredStamps;

                  return (
                    <div
                      key={rule.id}
                      className="bg-white border border-slate-100 p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] shadow-xl relative overflow-hidden group"
                    >
                      <div className="absolute top-0 right-0 p-6 opacity-5">
                        <Stamp className="w-32 h-32 text-indigo-500" />
                      </div>
                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <h4 className="text-xl md:text-2xl font-black italic text-slate-900">
                              {rule.category === "NAIL"
                                ? "Nail Art & Protez"
                                : "Cilt Bakımı"}{" "}
                              Dijital Kartı
                            </h4>
                            <p className="text-xs md:text-sm font-bold text-slate-400 uppercase tracking-widest mt-1">
                              {rule.reward}
                            </p>
                          </div>
                          <div
                            className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest ${isComplete ? "bg-emerald-100 text-emerald-600" : "bg-indigo-50 text-indigo-500"}`}
                          >
                            {isComplete
                              ? "TAMAMLANDI"
                              : `${stampCount}/${requiredStamps}`}
                          </div>
                        </div>
                        <div className="flex gap-2 w-full mt-4">
                          {Array.from({ length: requiredStamps }).map(
                            (_, i) => (
                              <div
                                key={i}
                                className={`flex-1 h-12 md:h-16 rounded-xl flex items-center justify-center border-2 transition-all ${i < stampCount ? "bg-indigo-50 border-indigo-200" : "bg-slate-50 border-slate-100 border-dashed"}`}
                              >
                                {i < stampCount && (
                                  <Stamp className="text-indigo-500 w-6 h-6 md:w-8 md:h-8 animate-in zoom-in-50" />
                                )}
                                {i === stampCount && !isComplete && (
                                  <span className="text-slate-300 font-black text-xs uppercase tracking-widest">
                                    ?
                                  </span>
                                )}
                              </div>
                            ),
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* ... (SUGGESTIONS, WELCOME, DIET tabs - Already implemented above) ... */}
        {currentTab === "SUGGESTIONS" && activeCustomer && (
          <div className="animate-in slide-in-from-bottom-10 duration-700 space-y-8 md:space-y-12">
            <div>
              <h2
                className={`text-4xl md:text-7xl font-black ${tierTheme.text} tracking-tighter italic`}
              >
                Yapay Zeka Stilistiniz
              </h2>
              <p
                className={`${tierTheme.subText} font-bold text-sm md:text-xl italic mt-2`}
              >
                Geçmiş tercihleriniz ve yaşam stilinize göre yapay zeka destekli
                size özel öneriler.
              </p>
            </div>

            {!aiRecommendations && !loadingRecommendations ? (
              <div
                className={`${tierTheme.cardBg} border ${tierTheme.border} p-8 md:p-20 rounded-[3rem] md:rounded-[5rem] text-center shadow-2xl relative overflow-hidden group`}
              >
                <div className="absolute top-0 right-0 p-6 md:p-12 opacity-10">
                  <Sparkles className="w-24 h-24 md:w-[200px] md:h-[200px]" />
                </div>
                <div className="relative z-10 flex flex-col items-center gap-6 md:gap-8">
                  <div
                    className={`w-20 h-20 md:w-32 md:h-32 ${tierTheme.button} rounded-[2rem] md:rounded-[3rem] flex items-center justify-center shadow-2xl animate-pulse-subtle`}
                  >
                    <Lightbulb className="w-10 h-10 md:w-16 md:h-16 text-white" />
                  </div>
                  <div>
                    <h3
                      className={`text-2xl md:text-4xl font-black italic ${tierTheme.text}`}
                    >
                      Analizi Başlat
                    </h3>
                    <p
                      className={`text-sm md:text-lg font-medium mt-3 md:mt-4 max-w-xl mx-auto ${tierTheme.subText}`}
                    >
                      L'YSF AI motoru, cilt tipiniz, geçmiş işlemleriniz ve
                      mevsimsel ihtiyaçlarınıza göre en uygun protokolleri
                      belirlemek için hazır.
                    </p>
                  </div>
                  <button
                    onClick={handleFetchRecommendations}
                    className={`px-8 md:px-16 py-4 md:py-8 ${tierTheme.button} text-white rounded-[2rem] md:rounded-[3rem] font-black text-sm md:text-2xl uppercase tracking-widest shadow-3xl hover:scale-105 transition-transform flex items-center gap-3 md:gap-4`}
                  >
                    <Sparkles className="w-5 h-5 md:w-6 md:h-6" /> Şimdi Keşfet
                  </button>
                </div>
              </div>
            ) : loadingRecommendations ? (
              <div className="flex flex-col items-center justify-center py-20 md:py-40 gap-6 md:gap-8 text-center">
                <Loader2
                  className={`w-12 h-12 md:w-20 md:h-20 animate-spin ${tierTheme.accent}`}
                />
                <div>
                  <h3
                    className={`text-xl md:text-3xl font-black italic ${tierTheme.text}`}
                  >
                    Neural Engine Çalışıyor...
                  </h3>
                  <p
                    className={`${tierTheme.subText} text-xs md:text-sm font-bold uppercase tracking-widest mt-2`}
                  >
                    Verileriniz analiz ediliyor
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-6 md:space-y-10 animate-in fade-in slide-in-from-bottom-8">
                <div
                  className={`${tierTheme.cardBg} border ${tierTheme.border} p-8 md:p-12 rounded-[2.5rem] md:rounded-[4rem] shadow-xl relative overflow-hidden`}
                >
                  <div className="absolute -left-6 md:-left-10 top-0 text-[100px] md:text-[200px] opacity-5 font-serif leading-none select-none">
                    "
                  </div>
                  <div className="relative z-10">
                    <p className="text-[9px] md:text-[10px] font-black uppercase tracking-widest mb-3 md:mb-4 flex items-center gap-1.5 md:gap-2">
                      <Sparkles
                        className={`w-3 h-3 md:w-4 md:h-4 ${tierTheme.accent}`}
                      />{" "}
                      Stil Notunuz
                    </p>
                    <p
                      className={`text-xl md:text-3xl font-medium italic leading-relaxed ${tierTheme.text}`}
                    >
                      {aiRecommendations?.stylistNote}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-10">
                  {aiRecommendations?.recommendedServices.map((rec, i) => (
                    <div
                      key={i}
                      className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-lg flex items-center gap-4 md:gap-6"
                    >
                      <div
                        className={`w-12 h-12 md:w-16 md:h-16 ${tierTheme.button} rounded-xl md:rounded-2xl flex items-center justify-center text-white shrink-0`}
                      >
                        <Star className="w-5 h-5 md:w-6 md:h-6" />
                      </div>
                      <div>
                        <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                          {rec.reason}
                        </p>
                        <h4 className="text-lg md:text-xl font-black text-slate-900 italic">
                          {services.find((s) => s.id === rec.serviceId)?.name ||
                            "Özel Bakım"}
                        </h4>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* DIET TAB FULL CONTENT (RESTORED) */}
        {currentTab === "DIET" && activeCustomer && (
          <div className="h-full flex flex-col animate-in fade-in duration-700">
            {!dietUnlocked ? (
              <div className="flex-1 flex flex-col items-center justify-center space-y-6 md:space-y-8 p-6 md:p-10">
                <div className="w-24 h-24 md:w-32 md:h-32 bg-slate-900 text-rose-500 rounded-[2rem] md:rounded-[3rem] flex items-center justify-center shadow-2xl mb-2 md:mb-4 border-4 border-white">
                  <Lock className="w-12 h-12 md:w-16 md:h-16" />
                </div>
                <div className="text-center">
                  <h2
                    className={`text-2xl md:text-4xl font-black italic ${tierTheme.text} mb-1 md:mb-2`}
                  >
                    Nutri-Check Koruması
                  </h2>
                  <p className={`text-slate-500 font-bold text-sm md:text-lg`}>
                    Kişisel diyet programınıza erişmek için şifrenizi girin.
                  </p>
                </div>
                <div className="relative w-full max-w-xs">
                  <input
                    type="password"
                    placeholder="Şifreniz"
                    value={dietPasswordInput}
                    onChange={(e) => setDietPasswordInput(e.target.value)}
                    className="w-full py-4 md:py-5 px-6 md:px-8 rounded-full bg-white border-2 border-slate-200 outline-none font-black text-center text-xl md:text-2xl tracking-widest focus:border-rose-500 transition-all shadow-inner"
                  />
                  <button
                    onClick={handleDietUnlock}
                    className="absolute right-2 top-2 bottom-2 aspect-square bg-rose-500 text-white rounded-full flex items-center justify-center hover:bg-rose-600 transition-all shadow-lg"
                  >
                    <ArrowRight className="w-5 h-5 md:w-6 md:h-6" />
                  </button>
                </div>
                <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest text-center">
                  Şifrenizi diyetisyeninizden alabilirsiniz.
                </p>
              </div>
            ) : (
              <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 p-2 md:p-4 overflow-hidden h-full">
                {/* PLAN COLUMN */}
                <div className="lg:col-span-8 flex flex-col h-full overflow-hidden space-y-4 md:space-y-6">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center shrink-0 gap-4">
                    <h2
                      className={`text-2xl md:text-4xl font-black italic ${tierTheme.text} flex items-center gap-2 md:gap-3`}
                    >
                      <Apple className="text-emerald-500 w-6 h-6 md:w-8 md:h-8" />{" "}
                      Haftalık Program
                    </h2>
                    <div className="flex gap-1.5 md:gap-2 bg-white p-1 rounded-xl shadow-sm border border-slate-100 overflow-x-auto no-scrollbar w-full md:w-auto">
                      {["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].map(
                        (day, i) => (
                          <div
                            key={i}
                            className="w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center text-[9px] md:text-[10px] font-black text-slate-400 bg-slate-50 uppercase shrink-0"
                          >
                            {day}
                          </div>
                        ),
                      )}
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 md:space-y-6 pr-1 md:pr-2 pb-20 md:pb-0">
                    {(activeCustomer.dietPlan || []).map((day, idx) => (
                      <div
                        key={idx}
                        className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-slate-100 shadow-sm relative overflow-hidden group"
                      >
                        <div className="absolute top-0 right-0 w-24 h-24 md:w-32 md:h-32 bg-slate-50 rounded-bl-[100%] z-0 group-hover:bg-emerald-50 transition-colors"></div>
                        <div className="relative z-10">
                          <div className="flex justify-between items-center mb-4 md:mb-6">
                            <h3 className="text-xl md:text-2xl font-black italic text-slate-800">
                              {day.dayName}
                            </h3>
                            <div className="flex items-center gap-1.5 md:gap-2 bg-white/50 px-2 md:px-3 py-1 rounded-full border border-slate-100 backdrop-blur-sm">
                              <Droplets className="w-3 h-3 md:w-4 md:h-4 text-indigo-500" />
                              <span className="text-xs md:text-sm font-black text-indigo-900">
                                {day.waterTarget} LT Su
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4">
                            {["breakfast", "lunch", "dinner"].map((mealKey) => {
                              const meal = (day.meals as any)[mealKey];
                              return (
                                <div
                                  key={mealKey}
                                  className={`p-4 md:p-5 rounded-2xl md:rounded-3xl border transition-all ${meal.isCheat ? "bg-rose-50 border-rose-100" : "bg-slate-50 border-slate-100"}`}
                                >
                                  <div className="flex justify-between items-center mb-1 md:mb-2">
                                    <p
                                      className={`text-[9px] md:text-[10px] font-black uppercase tracking-widest ${meal.isCheat ? "text-rose-500" : "text-slate-400"}`}
                                    >
                                      {mealKey === "breakfast"
                                        ? "Kahvaltı"
                                        : mealKey === "lunch"
                                          ? "Öğle"
                                          : "Akşam"}{" "}
                                      {meal.isCheat && "🔥"}
                                    </p>
                                    <span className="text-[9px] md:text-[10px] font-bold text-slate-400">
                                      {meal.calories || 0} kcal
                                    </span>
                                  </div>
                                  <p className="text-xs md:text-sm font-medium text-slate-700 leading-snug">
                                    {meal.content || "-"}
                                  </p>
                                </div>
                              );
                            })}
                          </div>
                          {day.meals.snacks.length > 0 && (
                            <div className="mt-3 md:mt-4 pt-3 md:pt-4 border-t border-dashed border-slate-100">
                              <p className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1.5 md:mb-2">
                                Ara Öğünler
                              </p>
                              <div className="flex flex-wrap gap-1.5 md:gap-2">
                                {day.meals.snacks.map((s, si) => (
                                  <span
                                    key={si}
                                    className="px-2 md:px-3 py-1 bg-amber-50 text-amber-800 rounded-lg text-[10px] md:text-xs font-bold border border-amber-100"
                                  >
                                    {s.content}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* CHAT COLUMN */}
                <div className="lg:col-span-4 bg-[#e5ddd5] rounded-[2rem] md:rounded-[3rem] shadow-xl overflow-hidden flex flex-col relative border border-slate-200 h-[500px] md:h-full max-h-[800px]">
                  <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/subtle-white-feathers.png')] opacity-50 pointer-events-none"></div>

                  <div className="bg-[#f0f2f5] p-4 md:p-6 border-b border-slate-200 flex items-center gap-3 md:gap-4 relative z-10 shrink-0">
                    <div className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-full flex items-center justify-center shadow-sm shrink-0">
                      <Apple className="w-5 h-5 md:w-6 md:h-6 text-emerald-500" />
                    </div>
                    <div>
                      <h4 className="text-sm md:text-base font-black text-slate-800">
                        Diyetisyen Hattı
                      </h4>
                      <p className="text-[10px] md:text-xs text-emerald-600 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 md:w-2 md:h-2 bg-emerald-500 rounded-full animate-pulse"></span>{" "}
                        Çevrimiçi
                      </p>
                    </div>
                  </div>

                  <div
                    className="flex-1 overflow-y-auto p-3 md:p-4 space-y-2 md:space-y-3 relative z-10 no-scrollbar"
                    ref={dietChatScrollRef}
                  >
                    {(activeCustomer.dietChatHistory || []).map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${msg.sender === "CUSTOMER" ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[85%] md:max-w-[80%] p-2.5 md:p-3 rounded-2xl shadow-sm text-xs md:text-sm ${msg.sender === "CUSTOMER" ? "bg-[#d9fdd3] text-slate-900 rounded-tr-none" : "bg-white text-slate-800 rounded-tl-none"}`}
                        >
                          {msg.type === "IMAGE" ? (
                            <img
                              src={msg.content}
                              className="rounded-lg max-w-full"
                              alt="Chat attachment"
                            />
                          ) : msg.type === "VIDEO" ? (
                            <video
                              src={msg.content}
                              className="rounded-lg max-w-full"
                              controls
                              playsInline
                            />
                          ) : (
                            <p>{msg.content}</p>
                          )}
                          <span className="text-[8px] md:text-[9px] text-slate-400 block text-right mt-1 font-bold">
                            {new Date(msg.timestamp).toLocaleTimeString(
                              "tr-TR",
                              { hour: "2-digit", minute: "2-digit" },
                            )}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-3 md:p-4 bg-[#f0f2f5] relative z-10 flex items-center gap-2 shrink-0">
                    <label
                      className={`p-2 md:p-3 rounded-full transition-colors shrink-0 ${isUploading ? "opacity-50 cursor-not-allowed text-slate-400" : "hover:bg-slate-200 cursor-pointer text-slate-500"}`}
                    >
                      {isUploading ? (
                        <Loader2 className="w-4 h-4 md:w-5 md:h-5 animate-spin" />
                      ) : (
                        <ImageIcon className="w-4 h-4 md:w-5 md:h-5" />
                      )}
                      <input
                        type="file"
                        accept="image/*,video/*"
                        className="hidden"
                        onChange={handleDietImageUpload}
                        disabled={isUploading}
                      />
                    </label>
                    <input
                      value={dietChatInput}
                      onChange={(e) => setDietChatInput(e.target.value)}
                      onKeyDown={(e) =>
                        e.key === "Enter" && handleSendDietChat()
                      }
                      placeholder="Mesaj..."
                      className="flex-1 py-2 md:py-3 px-3 md:px-4 rounded-full border-none outline-none text-xs md:text-sm font-medium min-w-0"
                    />
                    <button
                      onClick={handleSendDietChat}
                      className="p-2 md:p-3 bg-emerald-500 text-white rounded-full hover:bg-emerald-600 shadow-md transition-all active:scale-95 shrink-0"
                    >
                      <Send className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* SIGNATURE MODAL */}
      {showConsentModal.show && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/95 backdrop-blur-2xl p-4 md:p-8">
          <div className="bg-white w-full max-w-6xl max-h-[95vh] rounded-[2rem] md:rounded-[5rem] shadow-3xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-500">
            <div className="p-4 md:p-16 border-b border-slate-100 flex justify-between items-center shrink-0">
              <h3 className="text-xl md:text-5xl font-black italic tracking-tighter pr-4">
                {showConsentModal.type === "DIET_CONTRACT"
                  ? "Beslenme & Yaşam Sözleşmesi"
                  : "Onay Protokolü"}
              </h3>
              <button
                onClick={() =>
                  setShowConsentModal({ ...showConsentModal, show: false })
                }
                className="p-2 md:p-6 hover:bg-slate-200 rounded-full transition-all text-slate-400 shrink-0"
              >
                <X className="w-6 h-6 md:w-10 md:h-10" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 md:p-16 space-y-6 md:space-y-16 no-scrollbar">
              <div className="prose prose-sm md:prose-2xl max-w-none text-slate-700 bg-[#f9f9f9] p-4 md:p-16 rounded-[1.5rem] md:rounded-[4rem] border border-slate-100 h-48 md:h-96 overflow-y-auto">
                {showConsentModal.type === "DIET_CONTRACT"
                  ? "İşbu sözleşme, danışan ile diyetisyen arasında sağlıklı beslenme programının uygulanması..."
                  : kvkkText}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-10">
                <div className="space-y-2 md:space-y-6">
                  <p className="text-sm md:text-xl font-medium text-slate-600 italic">
                    Yukarıdaki metni okudum ve onaylıyorum.
                  </p>
                </div>
                <div className="space-y-3 md:space-y-6">
                  <p className="text-[10px] md:text-xs font-black uppercase text-slate-400 tracking-[0.2em] md:tracking-[0.5em] flex items-center gap-2 md:gap-3">
                    <Fingerprint className="w-4 h-4 md:w-5 md:h-5 text-rose-500" />{" "}
                    ISLAK İMZA
                  </p>
                  <div className="bg-white border-2 md:border-4 border-dashed border-slate-200 rounded-[1.5rem] md:rounded-[4rem] h-32 md:h-80 relative overflow-hidden">
                    <canvas
                      ref={signatureCanvasRef}
                      width={1200}
                      height={600}
                      onMouseDown={startDrawing}
                      onMouseMove={draw}
                      onMouseUp={() => setIsDrawing(false)}
                      onTouchStart={startDrawing}
                      onTouchMove={draw}
                      onTouchEnd={() => setIsDrawing(false)}
                      className="w-full h-full touch-none"
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="p-4 md:p-16 bg-slate-900 flex flex-col items-center shrink-0">
              <button
                onClick={saveSignature}
                className="w-full max-w-2xl py-4 md:py-12 bg-white text-slate-900 rounded-[1.5rem] md:rounded-[3.5rem] font-black text-lg md:text-4xl shadow-3xl hover:bg-rose-500 hover:text-white transition-all"
              >
                ONAYLA VE KAYDET
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BIRTHDAY MODAL */}
      {showBirthdayModal && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4 md:p-6 animate-in fade-in duration-1000">
          <Confetti width={window.innerWidth} height={window.innerHeight} recycle={false} numberOfPieces={800} gravity={0.15} colors={['#fbbf24', '#f59e0b', '#d97706', '#ef4444', '#f43f5e']} />
          <div className="w-full max-w-3xl rounded-[2rem] md:rounded-[4rem] text-center relative overflow-hidden shadow-2xl animate-in zoom-in-95 duration-700 aspect-[4/5] md:aspect-video flex items-center justify-center">
            {/* Background High-End Celebration Image */}
            <div className="absolute inset-0">
                <video 
                   src="https://cdn.pixabay.com/vimeo/317978252/stars-21615.mp4?width=1280&hash=123"
                   autoPlay 
                   muted 
                   loop 
                   playsInline
                   className="w-full h-full object-cover opacity-60 mix-blend-screen"
                />
                <img 
                   src="https://images.unsplash.com/photo-1543791857-46eed2e21021?auto=format&fit=crop&q=80&w=1600" 
                   alt="Birthday Celebration" 
                   className="w-full h-full object-cover opacity-80 scale-105 animate-[pulse-subtle_10s_ease-in-out_infinite] mix-blend-lighten"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/90 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-br from-rose-900/40 via-transparent to-amber-900/40"></div>
            </div>
            
            <button
              onClick={() => setShowBirthdayModal(false)}
              className="absolute top-4 md:top-8 right-4 md:right-8 p-3 md:p-4 bg-white/10 backdrop-blur-md rounded-full text-white hover:bg-white/20 hover:scale-110 transition-all z-20 border border-white/20"
            >
              <X className="w-5 h-5 md:w-6 md:h-6" />
            </button>

            <div className="relative z-10 p-6 md:p-12 w-full max-w-xl mx-auto flex flex-col items-center justify-end h-full pt-32">
              <div className="flex gap-2 mb-4 animate-bounce">
                 <Sparkles className="w-6 h-6 text-amber-300" />
                 <Gift className="w-6 h-6 text-amber-400" />
                 <Sparkles className="w-6 h-6 text-amber-300" />
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-200 mb-2 md:mb-4 tracking-tighter italic filter drop-shadow-lg">
                İyi ki Doğdun!
              </h2>
              <p className="text-xl md:text-3xl font-light text-white mb-6 md:mb-10 drop-shadow-md">
                Sevgili{" "}
                <span className="font-black text-amber-400">
                  {activeCustomer?.fullName}
                </span>
                ,<br />
                <span className="text-sm md:text-lg font-medium text-slate-300 mt-2 block w-full max-w-sm mx-auto">
                    Yeni yaşın sana sağlık, mutluluk ve eşsiz güzellikler getirsin.
                </span>
              </p>
              
              <div className="bg-black/40 backdrop-blur-xl border border-amber-500/30 p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] w-full mb-6 md:mb-8 shadow-[0_0_30px_rgba(251,191,36,0.15)] relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-500/10 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]"></div>
                <p className="text-amber-400 font-bold text-xs md:text-sm uppercase tracking-[0.3em] mb-2">
                  {activeCustomer?.tier} Özel Doğum Günü Ayrıcalığı
                </p>
                <p className="text-3xl md:text-5xl font-black text-white italic tracking-tight">
                  {activeCustomer?.tier === 'BLACK_VIP' ? 'ÜCRETSİZ LÜKS BAKIM' : 
                   activeCustomer?.tier === 'PLATINUM' ? '%50 İNDİRİM' : 
                   activeCustomer?.tier === 'GOLD' ? '%30 İNDİRİM' : '%20 İNDİRİM'}
                </p>
                <p className="text-xs md:text-sm text-slate-300 font-medium mt-3">
                  En özel gününüzde bu ayrıcalık L'YSF Ailesinden size hediye.
                </p>
              </div>
              
              <button
                onClick={() => setShowBirthdayModal(false)}
                className="w-full py-4 md:py-5 bg-gradient-to-r from-amber-500 to-yellow-600 text-black rounded-xl md:rounded-[2rem] font-black text-lg md:text-xl hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(251,191,36,0.4)]"
              >
                Hediyemi İste & Kutlamaya Başla
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes scan-line {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        @keyframes scan-line-loop {
          0% { transform: translateY(-500px); }
          100% { transform: translateY(500px); }
        }
        @keyframes pulse-subtle {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
        @keyframes shimmer {
          100% { transform: translateX(100%); }
        }
        @keyframes swing {
          0% { transform: rotate(0deg); }
          20% { transform: rotate(15deg); }
          40% { transform: rotate(-10deg); }
          60% { transform: rotate(5deg); }
          80% { transform: rotate(-5deg); }
          100% { transform: rotate(0deg); }
        }
        .perspective-1000 { perspective: 1000px; }
        .rotate-y-12 { transform: rotateY(12deg); }
        .rotate-x-12 { transform: rotateX(12deg); }
        .animate-swing {
           animation: swing 2s ease-in-out infinite;
        }
        .animate-scan-line {
          animation: scan-line 4s infinite linear;
        }
        .animate-scan-line-loop {
          animation: scan-line-loop 2s infinite ease-in-out;
        }
        .animate-pulse-subtle {
          animation: pulse-subtle 2s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
};

const StageDot = ({ label, active, complete, icon: Icon }: any) => (
  <div
    className={`relative z-10 flex flex-col items-center gap-3 transition-all duration-500 ${active ? "opacity-100 scale-110" : "opacity-50 scale-90"}`}
  >
    <div
      className={`w-12 h-12 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${complete ? "bg-emerald-500 border-emerald-500 text-white" : active ? "bg-white border-slate-900 text-slate-900" : "bg-slate-100 border-slate-200 text-slate-300"}`}
    >
      {complete ? <CheckCircle size={20} /> : <Icon size={20} />}
    </div>
    <span
      className={`text-[10px] font-black uppercase tracking-widest ${active ? "text-slate-900" : "text-slate-300"}`}
    >
      {label}
    </span>
  </div>
);

const NavTab = ({ active, onClick, icon: Icon, label, theme }: any) => (
  <button
    onClick={onClick}
    className={`px-6 py-3 rounded-[2rem] flex items-center gap-2 text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${active ? theme.tabActive : theme.tabInactive}`}
  >
    <Icon size={14} className={active ? "" : "opacity-50"} />
    {label}
  </button>
);

const MetricHUD = ({ label, val, icon: Icon }: any) => (
  <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex flex-col items-center gap-2">
    <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
      <Icon size={14} />
    </div>
    <p className="text-[9px] font-black uppercase text-slate-400">{label}</p>
    <div className="relative w-16 h-16 flex items-center justify-center">
      <svg className="absolute inset-0 w-full h-full -rotate-90">
        <circle
          cx="32"
          cy="32"
          r="28"
          stroke="#f1f5f9"
          strokeWidth="4"
          fill="none"
        />
        <circle
          cx="32"
          cy="32"
          r="28"
          stroke={val > 80 ? "#10b981" : val > 50 ? "#f59e0b" : "#f43f5e"}
          strokeWidth="4"
          fill="none"
          strokeDasharray="175"
          strokeDashoffset={175 - (175 * val) / 100}
          strokeLinecap="round"
        />
      </svg>
      <span className="text-xs font-black text-slate-700">{val}</span>
    </div>
  </div>
);

const Badge = ({ label, icon: Icon, color }: any) => {
  const colors: any = {
    indigo: "bg-indigo-50 text-indigo-600",
    emerald: "bg-emerald-50 text-emerald-600",
    rose: "bg-rose-50 text-rose-600",
    amber: "bg-amber-50 text-amber-600",
  };
  return (
    <span
      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${colors[color] || colors.indigo}`}
    >
      <Icon size={12} /> {label}
    </span>
  );
};

const DietMealCard = ({ title, content, color }: any) => {
  const colors: any = {
    amber: "bg-amber-50 border-amber-100 text-amber-900",
    emerald: "bg-emerald-50 border-emerald-100 text-emerald-900",
    indigo: "bg-indigo-50 border-indigo-100 text-indigo-900",
  };
  return (
    <div className={`p-4 rounded-3xl border ${colors[color]} h-full`}>
      <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-2">
        {title}
      </p>
      <p className="text-sm font-medium leading-relaxed italic">
        {content || "Belirtilmemiş"}
      </p>
    </div>
  );
};
