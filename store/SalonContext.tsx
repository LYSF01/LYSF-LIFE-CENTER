import React, { createContext, useContext, useState, useEffect, useRef, useMemo } from "react";
import { GoogleGenAI } from "@google/genai";
import { generateSystemEvolution } from "../services/geminiService";
import { generateEvolutionProposals } from "../services/evolutionService";
import {
  Product,
  Service,
  Customer,
  Staff,
  Transaction,
  UserRole,
  MembershipTier,
  Branch,
  Device,
  Appointment,
  Expense,
  BodyAnalysis,
  AppNotification,
  Drink,
  LoyaltyRule,
  SiteConfiguration,
  CookiePreferences,
  UserPreferences,
  LegalSettings,
  Inquiry,
  ServicePackage,
  ChatMessage,
  WellnessPlan,
  WellnessMood,
  WellnessEntry,
  CustomerDNA,
  SessionPackage,
  PendingCheckout,
  TransactionItem,
  SystemError,
  ActiveCall,
  AuditLog,
  DrinkOrder,
  DietDay,
  Campaign,
  SkinAnalysisReport,
  QuickResponse,
} from "../types";
import { Toast, ToastType } from "../components/Toast";
import {
  db,
  auth,
  isDemoMode,
  handleFirestoreError,
  OperationType,
} from "../firebaseConfig";
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  setDoc,
  writeBatch,
  query,
  orderBy,
  limit,
  where,
  startAfter,
  getDocs,
  getDoc,
  getDocFromServer,
} from "firebase/firestore";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  User,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";

interface SalonState {
  branches: Branch[];
  devices: Device[];
  products: Product[];
  services: Service[];
  customers: Customer[];
  staff: Staff[];
  transactions: Transaction[];
  expenses: Expense[];
  appointments: Appointment[];
  notifications: AppNotification[];
  auditLogs: AuditLog[];
  systemErrors: SystemError[];
  drinks: Drink[];
  loyaltyRules: LoyaltyRule[];
  campaigns: Campaign[];
  addCampaign: (campaign: Campaign) => void;
  deleteCampaign: (id: string) => void;
  loyaltyRate: number;
  tierLimits: Record<string, number>;
  servicePackages: ServicePackage[];
  drinkOrders: DrinkOrder[];
  adminKey: string;
  receptionistKey: string;
  staffKey: string;
  kioskKey: string;
  kvkkText: string;
  venueStatus: {
    occupancy: number;
    vipRooms: number;
    status: "CALM" | "BUSY" | "FULL";
  };
  updateVenueStatus: (status: SalonState["venueStatus"]) => void;
  currentRole: UserRole | null;
  isRoleSynced: boolean;
  activeCall: ActiveCall | null;
  setRole: (role: UserRole) => void;
  isAuthenticated: boolean;
  isOnline: boolean;
  login: (key: string) => boolean;
  logout: () => void;
  updateSystemKeys: (
    admin: string,
    receptionist: string,
    staff: string,
  ) => void;
  updateKvkkText: (text: string) => void;
  updateLoyaltySettings: (
    rate: number,
    rules: LoyaltyRule[],
    limits: Record<string, number>,
  ) => void;
  completeSale: (
    customerId: string,
    staffId: string,
    items: any[],
    paymentType: any,
    rating?: number,
  ) => void;
  checkServicePerformance: () => void;
  exportData: () => void;
  importData: (file: File) => Promise<{ success: boolean; message: string }>;
  addAppointment: (app: Appointment) => void;
  updateAppointmentStatus: (
    id: string,
    status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED",
  ) => void;
  updateAppointment: (app: Appointment) => void;
  deleteData: (id: string, type: string) => void;
  addProduct: (product: Product) => void;
  updateProduct: (product: Product) => void;
  addService: (service: Service) => void;
  updateService: (service: Service) => void;
  addStaff: (staff: Staff) => void;
  updateStaff: (staff: Staff) => void;
  addCustomer: (customer: Customer) => void;
  updateCustomer: (customer: Customer) => void;
  addExpense: (expense: Expense) => void;
  addTransaction: (tx: any) => Promise<void>;
  addDevice: (device: Device) => void;
  updateDevice: (device: Device) => void;
  addBodyAnalysis: (customerId: string, analysis: BodyAnalysis) => void;
  useSession: (customerId: string, packageId: string) => void;
  systemVersion: string;
  appliedEvolutions: any[];
  autoEvolutionEnabled: boolean;
  setAutoEvolutionEnabled: (enabled: boolean) => void;
  applySystemEvolution: (evolution?: any) => Promise<void>;
  triggerEvolution: () => Promise<void>;
  addNotification: (
    notif: Omit<AppNotification, "id" | "timestamp" | "isRead">,
  ) => void;
  addAuditLog: (log: Omit<AuditLog, "id" | "timestamp">) => void;
  markNotifRead: (id: string) => void;
  pendingCheckouts: PendingCheckout[];
  createPendingCheckout: (
    customerId: string,
    staffId: string,
    items: TransactionItem[],
  ) => Promise<string>;
  getPendingCheckout: (code: string) => PendingCheckout | undefined;
  removePendingCheckout: (id: string) => void;
  analyzeProductLabel: (base64Image: string) => Promise<any>;
  addDrink: (drink: Drink) => void;
  updateDrink: (drink: Drink) => void;
  addPackage: (pkg: ServicePackage) => void;
  updatePackage: (pkg: ServicePackage) => void;
  addDrinkOrder: (
    order: Omit<DrinkOrder, "id" | "timestamp" | "status">,
  ) => void;
  updateDrinkOrderStatus: (id: string, status: DrinkOrder["status"]) => void;
  updateDietPlan: (customerId: string, plan: DietDay[]) => void;
  sendDietMessage: (
    customerId: string,
    message: Omit<ChatMessage, "id" | "timestamp" | "isRead">,
  ) => void;
  initiateCall: (customerId: string, type: "VIDEO" | "AUDIO") => void;
  answerCall: () => void;
  endCall: () => void;
  generateHealthReport: (customerId: string) => Promise<boolean>;
  addWellnessEntry: (
    customerId: string,
    entry: Omit<WellnessEntry, "id">,
  ) => void;
  searchCustomers: (queryStr: string) => Promise<void>;
  loadMoreCustomers: () => Promise<void>;
  hasMoreCustomers: boolean;
  isLoadingCustomers: boolean;
  showToast: (message: string, type: ToastType) => void;
  firebaseLogin: (email: string, pass: string) => Promise<boolean>;
  firebaseGoogleLogin: () => Promise<boolean>;
  firebaseRegister: (email: string, pass: string, additionalData?: any) => Promise<boolean>;
  firebaseResetPassword: (email: string) => Promise<boolean>;
  firebaseSendEmailVerification: () => Promise<boolean>;
  currentUser: User | null;
  updateUserProfile: (data: {
    displayName?: string;
    photoURL?: string;
  }) => Promise<boolean>;
  generateAIResponse: (
    prompt: string,
    systemInstruction?: string,
  ) => Promise<string>;
  systemHealth: number;
  systemHealthHistory: { score: number; timestamp: string }[];
  systemEvolutions: any[];
  userSettings: any;
  updateUserSettings: (newSettings: any) => void;
  atmosphere: "luxury-dark" | "fresh-light";
  toggleAtmosphere: () => void;
  getSmartUpsell: (
    customerId: string,
    currentServiceId?: string,
  ) => Promise<{ serviceId: string; reason: string; pitch: string } | null>;
  features: Record<string, boolean>;
  toggleFeature: (featureId: string, enabled: boolean) => void;
  mediaSettings: {
    heroVideo: string;
    elixirImage: string;
    protocolsImage: string;
    evolutionImage: string;
    sanctuaryImage: string;
    logoUrl: string;
    activeCampaign?: {
      title: string;
      text: string;
      discount: number;
      specialDay: string;
      primaryColor: string;
      accentColor: string;
      imageUrl?: string;
    } | null;
  };
  updateMediaSettings: (settings: Partial<SalonState["mediaSettings"]>) => void;
  legalSettings: {
    kvkkUrl: string;
    cookiePolicyUrl: string;
    termsUrl: string;
    consentUrl: string;
  };
  updateLegalSettings: (settings: Partial<SalonState["legalSettings"]>) => void;
  inquiries: any[];
  addInquiry: (inquiry: any) => Promise<void>;
  updateInquiryStatus: (id: string, status: string) => Promise<void>;
  updateInquiryReplyDraft: (id: string, replyDraft: string) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;
  quickResponses: QuickResponse[];
  addQuickResponse: (response: Omit<QuickResponse, 'id' | 'createdAt'>) => Promise<void>;
  updateQuickResponse: (id: string, updates: Partial<QuickResponse>) => Promise<void>;
  deleteQuickResponse: (id: string) => Promise<void>;
  skinAnalyses: SkinAnalysisReport[];
  addSkinAnalysis: (analysis: Omit<SkinAnalysisReport, 'id'>) => Promise<void>;
  updateSkinAnalysisStatus: (id: string, status: SkinAnalysisReport['status']) => Promise<void>;
  siteConfig: SiteConfiguration;
  updateSiteConfig: (config: Partial<SiteConfiguration>) => Promise<void>;
  cookiePreferences: CookiePreferences | null;
  updateCookiePreferences: (prefs: CookiePreferences) => void;
  generateAiCustomizationProposal: (type: 'CONTENT' | 'UI' | 'LEGAL' | 'SECURITY') => Promise<string>;
  playLuxuryChime: () => void;
  triggerDesktopNotification: (title: string, body: string) => void;
  notifPermission: NotificationPermission;
  requestNotifPermission: () => Promise<void>;
}

const SalonContext = createContext<SalonState | undefined>(undefined);

const DEFAULT_KVKK = `Değerli Misafirimiz, L'YSF Life Center olarak kişisel verilerinizin güvenliği hususuna azami hassasiyet göstermekteyiz...`;

const DEFAULT_SITE_CONFIG: SiteConfiguration = {
  id: 'GLOBAL_CONFIG',
  typography: {
    fontFamily: "'Montserrat', sans-serif",
    fontSizeBase: 16,
    headingsFont: "'Unbounded', sans-serif",
    fontWeight: '400',
    letterSpacing: '0.05em',
    lineHeight: '1.6'
  },
  content: {
    'brand.name': "L'YSF VIP",
    'brand.slogan': "Longevity Sanctuary",
    'hero.badge': 'The Art of Longevity',
    'hero.title': 'Beyond Existence.',
    'hero.ai_fallback': 'Kendi laboratuvarlarımızda size özel üretilen moleküler formüllerle zamanı yeniden tanımlayın.',
    'formulation.badge': 'The Formulation',
    'formulation.title': 'Kendi Özel İksirlerimiz.',
    'formulation.description': "L'YSF VIP'de kullanılan her ürün, kendi uzmanlarımız tarafından en nadir bileşenlerle, butik bakım anlayışıyla hazırlanır. Piyasada bulunmayan, sadece size özel bu formüllerle derinlemesine yenilenmeyi başlatın.",
    'sanctuary.badge': 'The Sanctuary',
    'sanctuary.title': 'Huzurun Mimari Hali.',
    'sanctuary.description': 'Şehrin gürültüsünden tamamen arındırılmış, her duyunuza hitap eden bir sığınak. VIP suitlerimizde zaman durur, sadece siz ve yenilenme kalır.',
    'site.map': '• ANA SAYFA\n• THE ELIXIR\n• PROTOCOLS\n• EVOLUTION\n• SANCTUARY\n• RANDEVU AL\n• ÜYE GİRİŞİ\n• KVKK AYDINLATMA METNİ\n• ÇEREZ POLİTİKASI\n• KULLANIM KOŞULLARI'
  },
  colors: {
    primary: '#c5a059',
    secondary: '#080808',
    accent: '#ffffff',
    background: '#050505',
    text: '#f5f2ed',
    muted: '#333333'
  },
  ui: {
    borderRadius: '1.5rem',
    buttonStyle: 'GLASS',
    shadowIntensity: 'SOFT',
    glassmorphism: true,
    pageTransitions: true
  },
  legal: {
    kvkkText: DEFAULT_KVKK,
    privacyPolicy: 'Gizlilik politikamız tüm verilerinizi end-to-end şifreleme ile korur.',
    termsText: 'Hizmet kullanım şartları lüks standartlarımızı yansıtmaktadır.',
    explicitConsentText: 'Verilerimin işlenmesine ve tarafıma ticari ileti gönderilmesine açık rıza veriyorum.',
    lastAuditDate: new Date().toISOString(),
    isSecurityHardened: true,
    corporate: {
      officialTitle: "L'YSF Güzellik ve Sağlık Hizmetleri Ltd. Şti.",
      mersisNo: "0160099887700001",
      taxNo: "6090998877",
      taxOffice: "VIP V.D.",
      kepAddress: "lysf@hs03.kep.tr",
      address: "Demirtaş Cumhuriyet, Müjdat Köstendil Cd. No:1 Kat:2 Daire:4, 16000, Bursa",
      phone: "0551 504 99 02",
      regulatoryNotice: '"Sitemizde yer alan bilgiler wellness ve kişisel bakım önerileri niteliğindedir. Sağlık Bakanlığı mevzuatı gereği tedavi edici sağlık hizmeti reklamı yapılmamaktadır."'
    }
  },
  cookies: {
    title: "Veri & Çerez İzni",
    message: "LYSF Life Center deneyimine devam edebilmek için çerez kullanımını ve KVKK kapsamındaki veri işleme süreçlerini kabul etmeniz zorunludur.",
    showBanner: true,
    lastUpdated: new Date().toISOString(),
    categories: {
      essential: 'Sitenin çalışması için teknik olarak zorunludur.',
      analytics: 'Site performansını ölçmek ve iyileştirmek için kullanılır.',
      marketing: 'Size özel teklifler sunabilmemize olanak tanır.',
      functional: 'Tercihlerinizi ve oturumunuzu hatırlar.'
    }
  },
  aiSuggestions: {},
  lastUpdated: new Date().toISOString()
};

const DEFAULT_SERVICES: Service[] = [
  // Cilt Bakımı (Skin Care)
  { id: "srv_skin_1", name: "Hydrafacial MD Elite", description: "Vakumlu vortex teknolojisiyle 6 aşamalı derinlemesine temizlik, peeling ve serum infüzyonu.", category: "SKIN_CARE", duration: 60, price: 2200, pointsToEarn: 110, active: true },
  { id: "srv_skin_2", name: "Altın İğne Radyofrekans", description: "Cilt sıkılaştırma, gözenek küçültme ve kolajen tetikleyici mikro iğneleme tedavisi.", category: "SKIN_CARE", duration: 45, price: 4500, pointsToEarn: 225, active: true },
  { id: "srv_skin_3", name: "Dermapen 4 Pro", description: "Leke tedavisi ve skar onarımı için yüksek hassasiyetli mikro kanallama seansı.", category: "SKIN_CARE", duration: 60, price: 2800, pointsToEarn: 140, active: true },
  
  // Protez Tırnak (Nail)
  { id: "srv_nail_1", name: "Jel Protez Tırnak (Şablon)", description: "İnce ve doğal görünümlü, darbelere dayanıklı VIP jel protez uygulaması.", category: "NAIL", duration: 120, price: 1200, pointsToEarn: 60, active: true },
  { id: "srv_nail_2", name: "Nail Art Custom Design", description: "Kişiye özel çizimler ve dekoratif taşlar ile tırnak tasarımı.", category: "NAIL", duration: 45, price: 500, pointsToEarn: 25, active: true },
  
  // Diyetisyen (Diet)
  { id: "srv_diet_1", name: "VIP Metabolik Analiz", description: "Tanita DC-430 ile hücre içi sıvı ve visceral yağ analizi + uzman görüşmesi.", category: "DIET", duration: 45, price: 800, pointsToEarn: 40, active: true },
  { id: "srv_diet_2", name: "Genetik Beslenme Danışmanlığı", description: "Kan tahlili sonuçlarına göre hazırlanan 1 aylık takip ve liste programı.", category: "DIET", duration: 30, price: 3500, pointsToEarn: 175, active: true },
];

const DEFAULT_STAFF: Staff[] = [
  { 
    id: "stf_1", 
    name: "Esra Yılmaz", 
    role: "Medikal Estetisyen", 
    specialty: "SKIN_CARE",
    active: true,
    availability: [
      { day: 1, slots: ["09:00", "10:30", "13:00", "14:30", "16:00"] },
      { day: 2, slots: ["10:00", "11:30", "14:00", "15:30", "17:00"] },
      { day: 3, slots: ["09:00", "10:30", "13:00", "14:30", "16:00"] },
      { day: 4, slots: ["10:00", "11:30", "14:00", "15:30", "17:00"] },
      { day: 5, slots: ["09:00", "10:30", "13:00", "14:30", "16:00"] },
    ]
  },
  { 
    id: "stf_2", 
    name: "Sinem Kaya", 
    role: "Nail Artist Pro", 
    specialty: "NAIL",
    active: true,
    availability: [
       { day: 1, slots: ["09:30", "12:00", "14:30", "17:00"] },
       { day: 2, slots: ["10:00", "12:30", "15:00", "17:30"] },
       { day: 4, slots: ["09:30", "12:00", "14:30", "17:00"] },
       { day: 6, slots: ["10:00", "13:00", "16:00"] },
    ]
  },
  { 
    id: "stf_3", 
    name: "Dr. Elif Aydın", 
    role: "Klinik Diyetisyen", 
    specialty: "DIET",
    active: true,
    availability: [
       { day: 2, slots: ["09:00", "09:45", "10:30", "11:15", "14:00"] },
       { day: 4, slots: ["09:00", "09:45", "10:30", "11:15", "14:00"] },
    ]
  }
];

const DEFAULT_PACKAGES: ServicePackage[] = [
  {
    id: "pkg_1",
    name: "Gelin Ritüeli (Bridal Glow)",
    description: "En özel gününüz için tam kapsamlı yenilenme paketi.",
    price: 4500,
    features: ["Hydrafacial Cilt Bakımı", "Jel Protez Tırnak", "El-Ayak Spa Maskesi", "Diyetisyen Check-up"],
    minTier: MembershipTier.SILVER,
    imageUrl: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80",
    active: true,
    sessionCount: 4
  },
  {
    id: "pkg_2",
    name: "Business Detox",
    description: "Yoğun iş tempasına kısa bir mola, hızlı bir tazelik.",
    price: 2100,
    features: ["Hızlı Cilt Bakımı (30 dk)", "Medikal Manikür", "Detox İçecek İkramı"],
    minTier: MembershipTier.BRONZE,
    imageUrl: "https://images.unsplash.com/photo-1531299204174-831e32717698?auto=format&fit=crop&q=80",
    active: true,
    sessionCount: 2
  }
];

const DEFAULT_LOYALTY_RULES: LoyaltyRule[] = [
  { id: "rule_1", title: "Aura Welcome Puan", description: "L'YSF dünyasına adım atan her üyeye 100 Puan hediye.", points: 100, requirementType: 'SPEND', requirementValue: 0, active: true },
  { id: "rule_2", title: "Sadakat Avantajı", description: "Harcadığınız her 100₺ için 5 Aura Puan kazanırsınız.", points: 5, requirementType: 'SPEND', requirementValue: 100, active: true },
];

const isEvent = (obj: any) => {
  return (
    obj &&
    typeof obj === "object" &&
    ("nativeEvent" in obj ||
      "preventDefault" in obj ||
      "stopPropagation" in obj)
  );
};

export const safeStringify = (obj: any) => {
  const cache = new Set();
  return JSON.stringify(obj, (key, value) => {
    if (typeof value === "object" && value !== null) {
      // React internal objects often cause circular references or are huge
      if (
        key.startsWith("_") ||
        key === "src" ||
        key === "target" ||
        key === "view" ||
        key === "nativeEvent" ||
        key === "firestore" ||
        key === "auth" ||
        key === "app" ||
        key === "proactiveRefresh"
      ) {
        return undefined;
      }
      if (cache.has(value)) {
        return "[Circular]";
      }
      cache.add(value);
    }
    return value;
  });
};

const saveLocal = (key: string, data: any) => {
  try {
    localStorage.setItem(`LYSF_DEMO_${key}`, safeStringify(data));
  } catch (e) {
    console.error("Error saving to local storage", e);
  }
};

const getLocal = (key: string) => {
  try {
    const d = localStorage.getItem(`LYSF_DEMO_${key}`);
    return d ? JSON.parse(d) : [];
  } catch (e) {
    console.error("Error reading from local storage", e);
    return [];
  }
};

const playLuxuryChime = () => {
  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    const ctx = new AudioContextClass();
    const now = ctx.currentTime;
    
    // Note 1 (E5)
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.type = "sine";
    osc1.frequency.setValueAtTime(659.25, now);
    gain1.gain.setValueAtTime(0, now);
    gain1.gain.linearRampToValueAtTime(0.12, now + 0.05);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 1.2);

    // Note 2 (A5)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(880.00, now + 0.12);
    gain2.gain.setValueAtTime(0, now + 0.12);
    gain2.gain.linearRampToValueAtTime(0.08, now + 0.17);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.start(now + 0.12);
    osc2.stop(now + 1.5);

    // Note 3 (C#6)
    const osc3 = ctx.createOscillator();
    const gain3 = ctx.createGain();
    osc3.type = "sine";
    osc3.frequency.setValueAtTime(1109.73, now + 0.24);
    gain3.gain.setValueAtTime(0, now + 0.24);
    gain3.gain.linearRampToValueAtTime(0.06, now + 0.29);
    gain3.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    osc3.connect(gain3);
    gain3.connect(ctx.destination);
    osc3.start(now + 0.24);
    osc3.stop(now + 1.8);
  } catch (err) {
    console.warn("Audio chime failed to play:", err);
  }
};

const triggerDesktopNotification = (title: string, body: string) => {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission === "granted") {
    try {
      new Notification(title, { body });
    } catch (e) {
      console.warn("Desktop notification constructor failed:", e);
    }
  }
};

const DEFAULT_QUICK_RESPONSES: QuickResponse[] = [
  {
    id: "qr_1",
    topic: "Şikayet / Memnuniyetsizlik",
    title: "Zarif Özür ve Telafi Teklifi",
    text: "Sayın [İsim] Hanım/Bey,\n\nL'YSF Wellness & Life Center olarak misafirlerimizin salonumuzdan kusursuz bir memnuniyetle ayrılması bizim en büyük önceliğimizdir. Yaşadığınız olumsuz deneyim için içtenlikle özür dileriz.\n\nSizleri en yakın zamanda salonumuzda VIP olarak ağırlayarak bu durumu telafi etmek ve L'YSF imza seanslarımızdan birini hediye etmek isteriz. İletişim numaranız üzerinden ekibimiz sizinle iletişime geçecektir.\n\nSaygılarımızla,\nL'YSF Wellness Ailesi",
    createdAt: "2026-06-09T12:00:00Z"
  },
  {
    id: "qr_2",
    topic: "Genel Teşekkür",
    title: "Olumlu Geri Bildirim Teşekkürü",
    text: "Sayın [İsim] Hanım/Bey,\n\nİletmiş olduğunuz harika geri bildirim için tüm L'YSF Wellness & Life Center ailesi adına içtenlikle teşekkür ederiz. \n\nSizlerin memnuniyeti, bütünsel ve lüks hizmet anlayışımızı her gün daha ileriye taşımamız için en büyük ilham kaynağımızdır. Yenileyici ritüellerimizde sizi tekrar ağırlamak için sabırsızlanıyoruz.\n\nZarif enerjiniz ve ışıltınız eksik olmasın.\n\nSevgilerimizle,\nL'YSF Ekibi",
    createdAt: "2026-06-09T12:00:00Z"
  }
];

// Using imported handleFirestoreError from firebaseConfig

export const SalonProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const syncUserRole = async (user: User) => {
    if (!db || isDemoMode) {
      setIsRoleSynced(true);
      return;
    }

    const userRef = doc(db, "users", user.uid);
    try {
      // Set a timeout to prevent infinite hang
      const rolePromise = (async () => {
        const userSnap = await getDoc(userRef);
        let role = UserRole.CUSTOMER; // Default role

        if (!userSnap.exists()) {
          if (user.email === "onlynail.co@gmail.com") {
            role = UserRole.ADMIN;
          } else if (user.email) {
            // Check if user is in staff collection
            const staffRef = collection(db, "staff");
            const q = query(staffRef, where("email", "==", user.email));
            const querySnapshot = await getDocs(q);
            if (!querySnapshot.empty) {
              const staffData = querySnapshot.docs[0].data();
              role = (staffData.role as UserRole) || UserRole.STAFF;
            }
          }

          await setDoc(userRef, {
            email: user.email,
            role: role,
            displayName: user.displayName || "User",
            active: true,
            createdAt: new Date().toISOString(),
          });
        } else {
          const data = userSnap.data();
          if (data && data.role) {
            role = data.role as UserRole;
          } else if (user.email === "onlynail.co@gmail.com") {
            role = UserRole.ADMIN;
            // Fix missing role in existing doc
            await updateDoc(userRef, { role: UserRole.ADMIN });
          }
        }

        setRole(role);
        localStorage.setItem("LYSF_ROLE", role);
      })();

      // Wait at most 2 seconds for role sync
      await Promise.race([
        rolePromise,
        new Promise((_, reject) => setTimeout(() => reject(new Error("Role sync timeout")), 2000))
      ]);

    } catch (error) {
      console.error("Role sync error:", error);
      // Fallback to local role if possible, or stay at default
      const localRole = localStorage.getItem("LYSF_ROLE") as UserRole;
      setRole(localRole || UserRole.CUSTOMER);
    } finally {
      setIsRoleSynced(true);
    }
  };

  useEffect(() => {
    if (isDemoMode || !auth) {
      setIsRoleSynced(true);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user) {
        setIsAuthenticated(true);
        localStorage.setItem("LYSF_AUTH", "true");
        syncUserRole(user);
      } else {
        setIsAuthenticated(false);
        setRole(null);
        setIsRoleSynced(true); // Set to true so login view shows up
        localStorage.removeItem("LYSF_AUTH");
        localStorage.removeItem("LYSF_ROLE");
      }
    });
    return () => unsubscribe();
  }, [auth, isDemoMode]);

  useEffect(() => {
    if (!db) return;

    const testConnection = async () => {
      try {
        await getDocFromServer(doc(db, "systemConfig", "connection-test"));
      } catch (error) {
        if (
          error instanceof Error &&
          error.message.includes("the client is offline")
        ) {
          console.warn("⚠️ Firebase Configuration: Client is operating in offline mode. Local cache active.");
        }
      }
    };

    testConnection();
  }, [db]);

  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    typeof Notification !== "undefined" ? Notification.permission : "default"
  );

  const requestNotifPermission = async () => {
    if (typeof Notification === "undefined") return;
    try {
      const permission = await Notification.requestPermission();
      setNotifPermission(permission);
      if (permission === 'granted') {
        playLuxuryChime();
        showToast("Masaüstü bildirimleri ve sesli uyarılar başarıyla etkinleştirildi.", "SUCCESS");
      }
    } catch (e) {
      console.error("Failed to request permission:", e);
    }
  };

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    localStorage.getItem("LYSF_AUTH") === "true",
  );
  const [currentRole, setRole] = useState<UserRole | null>(null);
  const [isRoleSynced, setIsRoleSynced] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);

  const [branches, setBranches] = useState<Branch[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [devices, setDevices] = useState<Device[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [systemErrors, setSystemErrors] = useState<SystemError[]>([]);
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [servicePackages, setServicePackages] = useState<ServicePackage[]>([]);
  const [drinkOrders, setDrinkOrders] = useState<DrinkOrder[]>([]);
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [skinAnalyses, setSkinAnalyses] = useState<SkinAnalysisReport[]>([]);
  const [quickResponses, setQuickResponses] = useState<QuickResponse[]>([]);

  // Audio chime and push notifications on new notification
  const prevNotifsLengthRef = useRef<number>(0);
  useEffect(() => {
    if (notifications.length > prevNotifsLengthRef.current && prevNotifsLengthRef.current > 0) {
      const newest = notifications[0];
      if (newest && !newest.isRead) {
        playLuxuryChime();
        triggerDesktopNotification(newest.title, newest.message);
      }
    }
    prevNotifsLengthRef.current = notifications.length;
  }, [notifications]);

  // Cross-tab real-time state sync for demo mode
  useEffect(() => {
    if (isDemoMode) {
      const handleStorageChange = (e: StorageEvent) => {
        if (!e.newValue) return;
        try {
          const data = JSON.parse(e.newValue);
          const keyName = e.key || "";
          if (keyName.includes("LYSF_DEMO_appointments")) {
            setAppointments(data);
          } else if (keyName.includes("LYSF_DEMO_notifications")) {
            setNotifications(data);
          } else if (keyName.includes("LYSF_DEMO_skin_analyses")) {
            setSkinAnalyses(data);
          } else if (keyName.includes("LYSF_DEMO_inquiries")) {
            setInquiries(data);
          } else if (keyName.includes("LYSF_DEMO_drinkOrders")) {
            setDrinkOrders(data);
          } else if (keyName.includes("LYSF_DEMO_quick_responses")) {
            setQuickResponses(data);
          }
        } catch (err) {
          // ignore
        }
      };
      window.addEventListener("storage", handleStorageChange);
      return () => window.removeEventListener("storage", handleStorageChange);
    }
  }, [isDemoMode]);

  const [siteConfig, setSiteConfig] = useState<SiteConfiguration>(DEFAULT_SITE_CONFIG);
  const [cookiePreferences, setCookiePreferences] = useState<CookiePreferences | null>(() => {
    const saved = localStorage.getItem("LYSF_COOKIE_PREFS");
    return saved ? JSON.parse(saved) : null;
  });

  const updateCookiePreferences = (prefs: CookiePreferences) => {
    setCookiePreferences(prefs);
    localStorage.setItem("LYSF_COOKIE_PREFS", JSON.stringify(prefs));
  };

  useEffect(() => {
    if (!db) return;
    const unsub = onSnapshot(doc(db, "system", "UI_CONFIG"), (snap) => {
      if (snap.exists()) {
        const data = snap.data() as SiteConfiguration;
        // Merge with defaults to ensure new fields (like corporate) aren't lost if DB has old version
        setSiteConfig({
          ...DEFAULT_SITE_CONFIG,
          ...data,
          legal: { ...DEFAULT_SITE_CONFIG.legal, ...data.legal },
          content: { ...DEFAULT_SITE_CONFIG.content, ...data.content },
          typography: { ...DEFAULT_SITE_CONFIG.typography, ...data.typography },
          ui: { ...DEFAULT_SITE_CONFIG.ui, ...data.ui },
          cookies: { ...DEFAULT_SITE_CONFIG.cookies, ...data.cookies }
        });
      } else {
        setDoc(doc(db, "system", "UI_CONFIG"), DEFAULT_SITE_CONFIG);
      }
    });
    return () => unsub();
  }, [db]);

  // Apply Typography and Theme Dynamically
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--font-family', siteConfig.typography.fontFamily);
    root.style.setProperty('--font-headings', siteConfig.typography.headingsFont);
    root.style.setProperty('--font-size-base', `${siteConfig.typography.fontSizeBase}px`);
    root.style.setProperty('--font-weight-base', siteConfig.typography.fontWeight);
    
    // Also inject font imports if they change
    // This is simplified, in a real app might need a dynamic link tag
  }, [siteConfig]);

  const updateSiteConfig = async (config: Partial<SiteConfiguration>) => {
    const newConfig = { ...siteConfig, ...config, lastUpdated: new Date().toISOString() };
    setSiteConfig(newConfig);
    if (!isDemoMode && db) {
      // Use setDoc for full overwrite to ensure structure is maintained
      await setDoc(doc(db, "system", "UI_CONFIG"), newConfig);
    }
  };

  const generateAiCustomizationProposal = async (type: 'CONTENT' | 'UI' | 'LEGAL' | 'SECURITY') => {
    let context = "";
    switch(type) {
      case 'CONTENT': context = `Şu anki site içerikleri: ${JSON.stringify(siteConfig.content)}. Daha profesyonel, lüks ve dönüşüm odaklı yeni başlıklar öner.`; break;
      case 'UI': context = `Şu anki fontlar ve temel ayarlar: ${JSON.stringify(siteConfig.typography)}. Lüks salon deneyimi için Google Fonts eşleşmeleri öner.`; break;
      case 'LEGAL': context = `KVKK ve Çerez politikalarımız: ${JSON.stringify(siteConfig.cookies.categories)}. Türkiye ve AB yasalarına (GDPR) tam uyum için iyileştirmeler öner.`; break;
      case 'SECURITY': context = `Sistem güvenlik durumu: ${JSON.stringify(siteConfig.legal)}. Veri güvenliği ve şifreleme standartları için kritik tavsiyeler ver.`; break;
    }

    try {
      const response = await generateAIResponse(context, "Sen lüks marka tasarımcısı ve hukuk/güvenlik uyum uzmanısın.");
      return response;
    } catch (e) {
      return "AI şu an öneri oluşturamıyor.";
    }
  };

  const [pendingCheckouts, setPendingCheckouts] = useState<PendingCheckout[]>(
    getLocal("pending_checkouts"),
  );

  const [activeCall, setActiveCall] = useState<ActiveCall | null>(null);
  const [venueStatus, setVenueStatus] = useState<SalonState["venueStatus"]>({
    occupancy: 45,
    vipRooms: 2,
    status: "CALM",
  });

  const updateVenueStatus = (status: SalonState["venueStatus"]) => {
    setVenueStatus(status);
  };

  const [lastCustomerDoc, setLastCustomerDoc] = useState<any>(null);
  const [hasMoreCustomers, setHasMoreCustomers] = useState(true);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);

  const [atmosphere, setAtmosphere] = useState<"luxury-dark" | "fresh-light">(
    () => {
      const saved = localStorage.getItem("LYSF_ATMOSPHERE");
      return (saved as any) || "luxury-dark";
    },
  );

  const toggleAtmosphere = () => {
    const newAtm = atmosphere === "luxury-dark" ? "fresh-light" : "luxury-dark";
    setAtmosphere(newAtm);
    localStorage.setItem("LYSF_ATMOSPHERE", newAtm);
    showToast(
      `Atmosfer Değiştirildi: ${newAtm === "luxury-dark" ? "Lüks Karanlık" : "Ferah Aydınlık"}`,
      "INFO",
    );
  };

  const getSmartUpsell = async (
    customerId: string,
    currentServiceId?: string,
  ) => {
    const customer = customers.find((c) => c.id === customerId);
    if (!customer) return null;

    const currentService = services.find((s) => s.id === currentServiceId);

    const prompt = `
      Müşteri: ${customer.fullName}
      Mevcut Hizmet: ${currentService?.name || "Yok"}
      Müşteri DNA: ${JSON.stringify(customer.dna)}
      Tüm Hizmetler: ${services.map((s) => `${s.name} (${s.category})`).join(", ")}
      
      GÖREV: Bu müşteriye şu anki randevusuyla veya geçmişiyle uyumlu, lüks bir çapraz satış (upsell) önerisi yap.
      Örneğin: Tırnak bakımı alana el masajı veya G5 incelme alana lenf drenaj.
      
      YANIT FORMATI (JSON):
      {
        "serviceId": "önerilen_hizmet_id",
        "reason": "neden bu hizmet?",
        "pitch": "müşteriye söylenecek etkileyici cümle"
      }
    `;

    try {
      const response = await generateAIResponse(
        prompt,
        "Sen lüks bir wellness merkezinin satış ve deneyim uzmanısın.",
      );
      const cleaned = response.replace(/```json|```/g, "").trim();
      return JSON.parse(cleaned);
    } catch (error) {
      console.error("Upsell Error:", error);
      return null;
    }
  };
  const [systemHealth, setSystemHealth] = useState(94);
  const [systemHealthHistory, setSystemHealthHistory] = useState<
    { score: number; timestamp: string }[]
  >([]);
  const [systemEvolutions, setSystemEvolutions] = useState<any[]>(() => {
    return [
      {
        id: 'evo_premium_1',
        domain: 'CustomerExperience',
        title: 'Premium AI Wellness Asistanı',
        description: 'Müşterilerinize özel sesli wellness koçluğu ve kişiselleştirilmiş rutinler sunan yeni nesil yapay zeka modülü.',
        impact: 'HIGH',
        category: 'CUSTOMER_EXPERIENCE',
        estimatedImprovement: '%40 Müşteri Memnuniyeti',
        actionLabel: 'Sistemi Yükselt',
        status: 'PENDING',
        timestamp: new Date().toISOString()
      },
      {
        id: 'evo_premium_2',
        domain: 'Financial',
        title: 'Akıllı Gelir Optimizasyonu v2',
        description: 'Piyasa verilerini ve rakip analizlerini kullanarak fiyatlarınızı anlık olarak optimize eden gelişmiş finansal motor.',
        impact: 'HIGH',
        category: 'REVENUE',
        estimatedImprovement: '%25 Gelir Artışı',
        actionLabel: 'Modülü Aktif Et',
        status: 'PENDING',
        timestamp: new Date().toISOString()
      },
      {
        id: 'evo_premium_3',
        domain: 'Inventory',
        title: 'Otonom Stok Yönetimi',
        description: 'Ürünlerin tükenme süresini tahmin eden ve otomatik olarak tedarikçi siparişi oluşturan akıllı envanter sistemi.',
        impact: 'MEDIUM',
        category: 'EFFICIENCY',
        estimatedImprovement: '%15 Maliyet Tasarrufu',
        actionLabel: 'Kurulumu Başlat',
        status: 'PENDING',
        timestamp: new Date().toISOString()
      }
    ];
  });
  const [systemVersion, setSystemVersion] = useState(() => {
    const saved = localStorage.getItem("LYSF_SYS_VER");
    if (saved && !saved.includes("NaN")) {
      const clean = saved.replace(/[^0-9.]/g, "");
      if (clean) return clean;
    }
    return "3.4.2";
  });
  const [appliedEvolutions, setAppliedEvolutions] = useState<any[]>(() => {
    const saved = localStorage.getItem("LYSF_APPLIED_EVO");
    return saved ? JSON.parse(saved) : [];
  });
  const [autoEvolutionEnabled, setAutoEvolutionEnabled] = useState<boolean>(
    () => {
      const saved = localStorage.getItem("LYSF_AUTO_EVO");
      return saved !== null ? saved === "true" : true; // Default to true
    },
  );
  const [features, setFeatures] = useState<Record<string, boolean>>(() => {
    const saved = localStorage.getItem("LYSF_FEATURES");
    return saved
      ? JSON.parse(saved)
      : {
          smartPricing: false,
          staffScheduler: false,
          advancedDna: true,
          autoMarketing: false,
          conciergeVip: true,
          smartInventory: false,
          aiCabin: true,
          loyaltyEngine: false,
          financialAudit: false,
        };
  });

  const toggleFeature = (featureId: string, enabled: boolean) => {
    setFeatures((prev) => {
      const next = { ...prev, [featureId]: enabled };
      localStorage.setItem("LYSF_FEATURES", JSON.stringify(next));
      return next;
    });
  };

  const addInquiry = async (inquiry: any) => {
    try {
      const isDemo = isDemoMode;
      const title = "Yeni İrtibat/Bilgi Talebi";
      const message = `${inquiry.name || 'Bir misafir'} (${inquiry.phone || 'Telefon yok'}) yeni bir irtibat talebi iletti.`;

      if (isDemo) {
        setInquiries((prev) => {
          const newList = [
            ...prev,
            {
              id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
              ...inquiry,
              status: "NEW",
              createdAt: new Date().toISOString(),
            },
          ];
          saveLocal("inquiries", newList);
          return newList;
        });
        addNotification({
          type: "REGISTRATION_REQUEST",
          title,
          message,
        });
        showToast("Talebiniz başarıyla alındı (Demo Modu).", "SUCCESS");
        return;
      }
      await addDoc(collection(db, "inquiries"), {
        ...inquiry,
        status: "NEW",
        createdAt: new Date().toISOString(),
      });
      addNotification({
        type: "REGISTRATION_REQUEST",
        title,
        message,
      });
      showToast(
        "Talebiniz başarıyla alındı. Sizinle en kısa sürede iletişime geçeceğiz.",
        "SUCCESS",
      );
    } catch (error) {
      console.error("Inquiry Error:", error);
      showToast("Talep gönderilirken bir hata oluştu.", "ERROR");
    }
  };

  const updateInquiryStatus = async (id: string, status: string) => {
    try {
      if (isDemoMode) {
        setInquiries((prev) => {
          const newList = prev.map((item) =>
            item.id === id ? { ...item, status } : item
          );
          saveLocal("inquiries", newList);
          return newList;
        });
        showToast("Başvuru durumu güncellendi (Demo Modu).", "SUCCESS");
        return;
      }
      await updateDoc(doc(db, "inquiries", id), { status });
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
      showToast("Başvuru durumu güncellendi.", "SUCCESS");
    } catch (error) {
      console.error("updateInquiryStatus error:", error);
      showToast("Durum güncellenirken bir hata oluştu.", "ERROR");
    }
  };

  const updateInquiryReplyDraft = async (id: string, replyDraft: string) => {
    try {
      if (isDemoMode) {
        setInquiries((prev) => {
          const newList = prev.map((item) =>
            item.id === id ? { ...item, replyDraft } : item
          );
          saveLocal("inquiries", newList);
          return newList;
        });
        showToast("AI yanıt taslağı kaydedildi (Demo Modu).", "SUCCESS");
        return;
      }
      await updateDoc(doc(db, "inquiries", id), { replyDraft });
      setInquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, replyDraft } : item))
      );
      showToast("AI yanıt taslağı kaydedildi.", "SUCCESS");
    } catch (error) {
      console.error("updateInquiryReplyDraft error:", error);
      showToast("Taslak kaydedilirken bir hata oluştu.", "ERROR");
    }
  };

  const deleteInquiry = async (id: string) => {
    try {
      if (isDemoMode) {
        setInquiries((prev) => {
          const newList = prev.filter((item) => item.id !== id);
          saveLocal("inquiries", newList);
          return newList;
        });
        showToast("Başvuru silindi (Demo Modu).", "SUCCESS");
        return;
      }
      await deleteDoc(doc(db, "inquiries", id));
      setInquiries((prev) => prev.filter((item) => item.id !== id));
      showToast("Başvuru başarıyla silindi.", "SUCCESS");
    } catch (error) {
      console.error("deleteInquiry error:", error);
      showToast("Silme işlemi başarısız oldu.", "ERROR");
    }
  };

  const addQuickResponse = async (response: Omit<QuickResponse, "id" | "createdAt">) => {
    try {
      const newResponse: QuickResponse = {
        ...response,
        id: "qr_" + Date.now(),
        createdAt: new Date().toISOString()
      };
      if (isDemoMode) {
        setQuickResponses((prev) => {
          const newList = [newResponse, ...prev];
          saveLocal("quick_responses", newList);
          return newList;
        });
        showToast("Hızlı yanıt şablonu kaydedildi (Demo Modu).", "SUCCESS");
        return;
      }
      const docRef = await addDoc(collection(db, "quick_responses"), {
        topic: response.topic,
        title: response.title,
        text: response.text,
        createdAt: new Date().toISOString()
      });
      setQuickResponses((prev) => [
        { ...newResponse, id: docRef.id },
        ...prev
      ]);
      showToast("Hızlı yanıt şablonu kaydedildi.", "SUCCESS");
    } catch (error) {
      console.error("addQuickResponse error:", error);
      showToast("Şablon kaydedilirken hata oluştu.", "ERROR");
    }
  };

  const updateQuickResponse = async (id: string, updates: Partial<QuickResponse>) => {
    try {
      if (isDemoMode) {
        setQuickResponses((prev) => {
          const newList = prev.map((item) =>
            item.id === id ? { ...item, ...updates } : item
          );
          saveLocal("quick_responses", newList);
          return newList;
        });
        showToast("Hızlı yanıt şablonu güncellendi (Demo Modu).", "SUCCESS");
        return;
      }
      await updateDoc(doc(db, "quick_responses", id), updates);
      setQuickResponses((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
      );
      showToast("Hızlı yanıt şablonu güncellendi.", "SUCCESS");
    } catch (error) {
      console.error("updateQuickResponse error:", error);
      showToast("Şablon güncellenirken hata oluştu.", "ERROR");
    }
  };

  const deleteQuickResponse = async (id: string) => {
    try {
      if (isDemoMode) {
        setQuickResponses((prev) => {
          const newList = prev.filter((item) => item.id !== id);
          saveLocal("quick_responses", newList);
          return newList;
        });
        showToast("Hızlı yanıt şablonu silindi (Demo Modu).", "SUCCESS");
        return;
      }
      await deleteDoc(doc(db, "quick_responses", id));
      setQuickResponses((prev) => prev.filter((item) => item.id !== id));
      showToast("Hızlı yanıt şablonu silindi.", "SUCCESS");
    } catch (error) {
      console.error("deleteQuickResponse error:", error);
      showToast("Şablon silinirken hata oluştu.", "ERROR");
    }
  };

  const addSkinAnalysis = async (analysis: Omit<SkinAnalysisReport, 'id'>) => {
    try {
      const title = "Yeni Cilt Analizi";
      const message = `${analysis.customerName} yeni bir AI cilt analizi tamamladı. Cilt Tipi: ${analysis.skinType}`;

      if (isDemoMode) {
        setSkinAnalyses(prev => {
          const newList = [...prev, { id: 'demo-' + Date.now(), ...analysis, status: 'PENDING' } as SkinAnalysisReport];
          saveLocal("skin_analyses", newList);
          return newList;
        });
        addNotification({
          type: "AUTOMATION",
          title,
          message,
        });
        showToast("Demoda kaydedildi (AI aktif olmayabilir).", "INFO");
        return;
      }
      await addDoc(collection(db, "skin_analyses"), {
        ...analysis,
        timestamp: new Date().toISOString(),
        status: 'PENDING'
      });
      addNotification({
        type: "AUTOMATION",
        title,
        message,
      });
      showToast("Analiziniz başarıyla kaydedildi.", "SUCCESS");
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, "skin_analyses");
    }
  };

  const updateSkinAnalysisStatus = async (id: string, status: SkinAnalysisReport['status']) => {
    try {
      if (isDemoMode) {
        setSkinAnalyses(prev => {
          const newList = prev.map(a => a.id === id ? { ...a, status } : a);
          saveLocal("skin_analyses", newList);
          return newList;
        });
        return;
      }
      await updateDoc(doc(db, "skin_analyses", id), { status });
      showToast("Analiz durumu güncellendi.", "SUCCESS");
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, "skin_analyses");
    }
  };

  const addNotification = async (
    notif: Omit<AppNotification, "id" | "timestamp" | "isRead">,
  ) => {
    // Robust check to prevent passing React events
    if (
      notif &&
      typeof notif === "object" &&
      ("nativeEvent" in notif || "preventDefault" in notif)
    ) {
      console.warn(
        "addNotification received an event object instead of a notification object.",
      );
      return;
    }

    // Prevent duplicate notifications for the same event in a short period
    const isDuplicate = notifications.some(
      (n) => {
        if (!n || !notif) return false;
        const timeDiff = n.timestamp ? (new Date().getTime() - new Date(n.timestamp).getTime()) : Infinity;
        return (
          n.title === notif.title &&
          n.message === notif.message &&
          !n.isRead &&
          timeDiff < 3600000
        );
      }
    );
    if (isDuplicate) return;

    const newNotif = {
      ...notif,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      timestamp: new Date().toISOString(),
      isRead: false,
      active: true,
    };

    if (!isDemoMode && db) {
      try {
        await setDoc(doc(db, "notifications", newNotif.id), newNotif);
      } catch (error) {
        console.error("Failed to save notification to Firestore", error);
        setNotifications((prev) => [newNotif, ...prev]);
      }
    } else {
      setNotifications((prev) => {
        const updated = [newNotif, ...prev];
        saveLocal("notifications", updated);
        return updated;
      });
    }
  };

  const addAuditLog = async (log: Omit<AuditLog, "id" | "timestamp">) => {
    const newLog: AuditLog = {
      ...log,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      timestamp: new Date().toISOString(),
    };

    if (!isDemoMode && db) {
      await setDoc(doc(db, "auditLogs", newLog.id), newLog);
    } else {
      setAuditLogs((prev) => {
        const n = [newLog, ...prev];
        saveLocal("auditLogs", n);
        return n;
      });
    }
  };

  const [toast, setToast] = useState<{
    message: string;
    type: ToastType;
    visible: boolean;
  }>({ message: "", type: "INFO", visible: false });
  const showToast = (message: string, type: ToastType = "INFO") => {
    setToast({ message, type, visible: true });
    setTimeout(() => setToast((prev) => ({ ...prev, visible: false })), 3000);
  };

  // AUTONOMOUS STOCK MANAGEMENT
  useEffect(() => {
    if (
      isAuthenticated &&
      (currentRole === UserRole.MANAGER || currentRole === UserRole.ADMIN)
    ) {
      const checkStock = () => {
        const lowStockItems = products.filter(
          (p) => p.stock <= (p.lowStockThreshold || 5),
        );
        if (lowStockItems.length > 0) {
          lowStockItems.forEach((item) => {
            // Check if we already notified about this
            const alreadyNotified = notifications.some(
              (n) =>
                n.title === "Düşük Stok Uyarısı" &&
                n.message.includes(item.name),
            );
            if (!alreadyNotified) {
              addNotification({
                type: "LOW_STOCK",
                title: "Düşük Stok Uyarısı",
                message: `${item.name} stoğu kritik seviyede (${item.stock} adet). AI otomatik sipariş listesi oluşturdu.`,
                action: "Siparişi Onayla",
              });
            }
          });
        }
      };

      const interval = setInterval(checkStock, 300000); // Every 5 minutes
      return () => clearInterval(interval);
    }
  }, [products, isAuthenticated, currentRole]);

  // SYSTEM EVOLUTION & PROACTIVE HEALTH ENGINE
  useEffect(() => {
    const checkSystemHealth = () => {
      const unreadNotifs = notifications.filter((n) => !n.isRead);
      const pendingRegs = unreadNotifs.filter(
        (n) => n.type === "REGISTRATION_REQUEST",
      );
      const lowStock = products.filter(
        (p) => p.stock <= (p.lowStockThreshold || 5),
      );
      const maintenanceDevices = devices.filter(
        (d) => d.currentHours >= d.maxHoursBeforeMaintenance,
      );

      if (pendingRegs.length > 0) {
        addNotification({
          type: "SYSTEM",
          title: "Bekleyen Kayıt Talepleri",
          message: `Şu an onay bekleyen ${pendingRegs.length} yeni müşteri kaydı bulunmaktadır. Lütfen CRM üzerinden inceleyin.`,
          action: "CRM'e Git",
        });
      }

      if (maintenanceDevices.length > 0) {
        addNotification({
          type: "SYSTEM",
          title: "Cihaz Bakım Uyarısı",
          message: `${maintenanceDevices.length} cihazın bakım saati gelmiştir. Lütfen teknik servis kaydı oluşturun.`,
          action: "Cihazları İncele",
        });
      }
    };

    const evolutionInterval = setInterval(() => {
      const chance = Math.random();

      // 15% chance to "evolve" every 15 minutes
      if (chance < 0.15) {
        // Safe version increment
        let newVersion = "3.4.2";
        try {
          const cleanVersion = systemVersion.replace(/[^0-9.]/g, "");
          const parts = cleanVersion.split(".").map(Number);
          if (parts.length >= 3 && !isNaN(parts[2])) {
            parts[2] += 1;
            newVersion = parts.join(".");
          } else if (!isNaN(parseFloat(cleanVersion))) {
            newVersion = (parseFloat(cleanVersion) + 0.01).toFixed(2);
          }
        } catch (e) {
          newVersion = "3.4.3";
        }

        setSystemVersion(newVersion);
        localStorage.setItem("LYSF_SYS_VER", newVersion);

        const possibleFeatures = [
          { id: "smartPricing", name: "Akıllı Dinamik Fiyatlandırma" },
          { id: "autoMarketing", name: "AI Otomatik Pazarlama Motoru" },
          { id: "loyaltyEngine", name: "Gelişmiş Sadakat Algoritması" },
          { id: "financialAudit", name: "Gerçek Zamanlı Finansal Denetim" },
          { id: "staffScheduler", name: "AI Personel Vardiya Optimizasyonu" },
          { id: "smartInventory", name: "Kestirimci Stok Yönetimi" },
        ];

        const inactiveFeatures = possibleFeatures.filter(
          (f) => !features[f.id as keyof typeof features],
        );

        if (inactiveFeatures.length > 0) {
          const feature =
            inactiveFeatures[
              Math.floor(Math.random() * inactiveFeatures.length)
            ];
          toggleFeature(feature.id, true);

          addNotification({
            type: "AUTOMATION",
            title: "Sistem Evrimi: v" + newVersion,
            message: `L'YSF AI sistemi "${feature.name}" modülünü otomatik olarak optimize etti ve devreye aldı.`,
            action: "Özelliği İncele",
          });
        }
      }

      checkSystemHealth();

      // Daily Performance Summary (Simulated)
      const now = new Date();
      if (now.getHours() === 0 && now.getMinutes() < 15) {
        // Midnight window
        const dailyRevenue = transactions
          .filter(
            (t) => new Date(t.timestamp).toDateString() === now.toDateString(),
          )
          .reduce((sum, t) => sum + t.grossRevenue, 0);

        addNotification({
          type: "SYSTEM",
          title: "Günlük Performans Özeti",
          message: `Bugün toplam ${dailyRevenue.toLocaleString("tr-TR")} TL ciro elde edildi. AI verimlilik analizi hazır.`,
          action: "Raporu Gör",
        });
      }

      // Proactive Customer Re-engagement
      const inactiveCustomers = customers.filter((c) => {
        const lastVisit =
          c.history && c.history.length > 0
            ? new Date(c.history[c.history.length - 1])
            : null;
        return lastVisit && now.getTime() - lastVisit.getTime() > 2592000000; // 30 days
      });
      if (inactiveCustomers.length > 0) {
        addNotification({
          type: "AUTOMATION",
          title: "Müşteri Geri Kazanım",
          message: `${inactiveCustomers.length} müşteri 30 gündür salonu ziyaret etmedi. AI onlar için özel indirim kuponları hazırladı.`,
          action: "Kampanyayı Başlat",
        });
      }

      // Inventory Optimization
      const lowStockItems = products.filter(
        (p) => p.stock <= (p.lowStockThreshold || 5),
      );
      if (lowStockItems.length > 0) {
        addNotification({
          type: "AUTOMATION",
          title: "Stok Optimizasyonu",
          message: `${lowStockItems.length} ürün kritik seviyenin altında. AI tedarikçiler için sipariş listesi oluşturdu.`,
          action: "Siparişi Onayla",
        });
      }
    }, 900000); // Every 15 minutes

    return () => clearInterval(evolutionInterval);
  }, [systemVersion, features, notifications, products, devices]);
  // REAL-TIME SYSTEM MONITORING
  useEffect(() => {
    const monitorSystem = async () => {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 8000);
        const res = await fetch("/api/health", { signal: controller.signal });
        clearTimeout(timeoutId);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const memoryUsage = data.memory?.rss / (1024 * 1024) || 50;
        const baseHealth = 95;
        const fluctuation = Math.sin(Date.now() / 10000) * 2;
        const finalHealth = Math.min(
          100,
          Math.max(90, baseHealth + fluctuation),
        );
        setSystemHealth(Math.round(finalHealth));
      } catch (e: any) {
        if (e.name === 'AbortError') {
          console.warn("System monitor request was aborted (timeout)");
        } else {
          console.warn("System monitor backend health-check offline/idle:", e.message || e);
        }
      }
    };
    monitorSystem();
    const interval = setInterval(monitorSystem, 60000);
    return () => clearInterval(interval);
  }, []);

  // SELF-EVOLVING AI BACKGROUND PROCESS
  useEffect(() => {
    if (
      isAuthenticated &&
      (currentRole === UserRole.MANAGER || currentRole === UserRole.ADMIN)
    ) {
      const runEvolution = async () => {
        try {
          const result = await generateSystemEvolution({
            servicesCount: services.length,
            staffCount: staff.length,
            health: systemHealth,
            lastUpdate: new Date().toISOString(),
            activeFeatures: Object.keys(features).filter(
              (k) => (features as any)[k],
            ),
          });

          if (result.evolutions && result.evolutions.length > 0) {
            setSystemEvolutions(result.evolutions);

            if (result.systemHealthScore) {
              setSystemHealth(result.systemHealthScore);
              setSystemHealthHistory((prev) => {
                const newEntry = {
                  timestamp: new Date().toLocaleTimeString("tr-TR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                  score: result.systemHealthScore,
                };
                const updated = [...prev, newEntry];
                return updated.slice(-20); // Keep last 20 entries
              });
            }

            if (autoEvolutionEnabled) {
              // Automatically apply the first evolution if enabled
              const bestEvolution = result.evolutions[0];
              await applySystemEvolution(bestEvolution);

              // Feature Discovery Logic
              const disabledFeatures = Object.keys(features).filter(
                (k) => !(features as any)[k],
              );
              if (disabledFeatures.length > 0 && Math.random() > 0.7) {
                const featureToEnable =
                  disabledFeatures[
                    Math.floor(Math.random() * disabledFeatures.length)
                  ];
                toggleFeature(featureToEnable, true);
                addNotification({
                  type: "AUTOMATION",
                  title: "Yeni Özellik Keşfedildi",
                  message: `AI sistem analizi sonucunda "${featureToEnable}" özelliği otomatik olarak aktif edildi.`,
                });
              }
            } else {
              // Auto-increment version slightly on each evolution generation
              let newVersion = "3.4.2";
              try {
                const cleanVersion = systemVersion.replace(/[^0-9.]/g, "");
                const currentParts = cleanVersion.split(".").map(Number);
                if (currentParts.length >= 3 && !isNaN(currentParts[2])) {
                  currentParts[2] += 1;
                  newVersion = currentParts.join(".");
                }
              } catch (e) {
                newVersion = "3.4.3";
              }
              setSystemVersion(newVersion);
              localStorage.setItem("LYSF_SYS_VER", newVersion);

              // Notify manager about new evolution possibilities
              addNotification({
                type: "SYSTEM",
                title: "Sistem Evrimi Hazır",
                message: `Yapay zeka ${result.evolutions.length} yeni sistem iyileştirmesi öneriyor. Yönetim panelinden inceleyebilirsiniz.`,
              });
            }

            addAuditLog({
              action: "UPDATE",
              entityType: "SYSTEM",
              details: autoEvolutionEnabled
                ? "AI Otomatik Sistem Evrimi Uygulandı"
                : "AI Sistem Evrimi Önerileri Oluşturuldu",
              performedBy: "AI Engine",
            });
          }

          // Daily Summary Logic (Run once a day)
          const today = new Date().toISOString().split("T")[0];
          const lastSummary = localStorage.getItem("LYSF_LAST_SUMMARY");
          if (lastSummary !== today) {
            const todayTransactions = transactions.filter((t) =>
              t.timestamp.startsWith(today),
            );
            const totalRevenue = todayTransactions.reduce(
              (acc, t) => acc + t.grossRevenue,
              0,
            );

            addNotification({
              type: "SYSTEM",
              title: "Günlük Performans Özeti",
              message: `Bugün toplam ${todayTransactions.length} işlem yapıldı. Ciro: ${totalRevenue.toLocaleString("tr-TR")} TL. AI yarın için %15 daha fazla yoğunluk öngörüyor.`,
            });
            localStorage.setItem("LYSF_LAST_SUMMARY", today);
          }
        } catch (error) {
          console.error("AI Evolution Error:", error);
        }
      };

      // Run once on login/mount
      runEvolution();

      // Then run every 30 minutes for a more "active" feel
      const interval = setInterval(runEvolution, 30 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [isAuthenticated, currentRole, autoEvolutionEnabled]);

  // SELF-HEALING & SMART ALERTS PROCESS
  useEffect(() => {
    if (
      isAuthenticated &&
      (currentRole === UserRole.MANAGER || currentRole === UserRole.ADMIN)
    ) {
      const checkSystemHealth = () => {
        // 1. Check for low stock
        products.forEach((p) => {
          if (p.active && p.stock <= p.lowStockThreshold) {
            const alreadyNotified = notifications.some(
              (n) =>
                n.type === "LOW_STOCK" &&
                n.data?.productId === p.id &&
                !n.isRead,
            );
            if (!alreadyNotified) {
              addNotification({
                type: "LOW_STOCK",
                title: "Kritik Stok Uyarısı",
                message: `${p.name} stoğu kritik seviyede (${p.stock} ${p.unit}). AI otomatik sipariş önerisi oluşturdu.`,
                data: { productId: p.id },
              });
            }
          }
        });

        // 2. Check for device maintenance
        devices.forEach((d) => {
          if (d.active && d.currentHours >= d.maxHoursBeforeMaintenance * 0.9) {
            const alreadyNotified = notifications.some(
              (n) =>
                n.type === "SYSTEM" && n.data?.deviceId === d.id && !n.isRead,
            );
            if (!alreadyNotified) {
              addNotification({
                type: "SYSTEM",
                title: "Cihaz Bakım Zamanı",
                message: `${d.name} bakımı yaklaşıyor. AI teknik servis randevusu planladı.`,
                data: { deviceId: d.id },
              });
            }
          }
        });

        // 3. Check for underperforming staff
        staff.forEach((s) => {
          if (s.active && s.performanceScore < 70) {
            const alreadyNotified = notifications.some(
              (n) =>
                n.type === "PERFORMANCE_ALERT" &&
                n.data?.staffId === s.id &&
                !n.isRead,
            );
            if (!alreadyNotified) {
              addNotification({
                type: "PERFORMANCE_ALERT",
                title: "Personel Performans Uyarısı",
                message: `${s.name} performansı düştü. AI eğitim modülü öneriyor.`,
                data: { staffId: s.id },
              });
            }
          }
        });
      };

      const runSmartAutomation = () => {
        const now = new Date();
        const todayStr = now.toISOString().split("T")[0];

        // 1. Automated Appointment Management (Mark as No-Show)
        appointments.forEach((app) => {
          if (app.active && app.status === "PENDING" && app.date <= todayStr) {
            const [hour, minute] = app.time.split(":").map(Number);
            const appTime = new Date(app.date);
            appTime.setHours(hour, minute);

            // If 30 minutes passed since appointment time
            if (now.getTime() - appTime.getTime() > 30 * 60 * 1000) {
              updateAppointmentStatus(app.id, "CANCELLED"); // Or add a NO_SHOW status if available
              addNotification({
                type: "AUTOMATION",
                title: "Otomatik Randevu Güncellemesi",
                message: `${app.time} randevusu gerçekleşmediği için sistem tarafından otomatik olarak iptal edildi.`,
                data: { appointmentId: app.id },
              });
            }
          }
        });

        // 2. Customer Re-engagement
        customers.forEach((c) => {
          if (c.active && c.history && c.history.length > 0) {
            const lastVisit = new Date(c.history[c.history.length - 1]);
            const daysSinceLastVisit =
              (now.getTime() - lastVisit.getTime()) / (1000 * 60 * 60 * 24);

            if (daysSinceLastVisit > 30) {
              const alreadyNotified = notifications.some(
                (n) =>
                  n.type === "AUTOMATION" &&
                  n.data?.customerId === c.id &&
                  !n.isRead,
              );
              if (!alreadyNotified) {
                addNotification({
                  type: "AUTOMATION",
                  title: "Müşteri Geri Kazanım",
                  message: `${c.fullName} 30 gündür ziyaret etmedi. AI özel bir kampanya mesajı hazırladı.`,
                  data: { customerId: c.id },
                });
              }
            }
          }
        });

        // 3. System Evolution & Feature Discovery
        if (Math.random() > 0.95) {
          // 5% chance every check
          const disabledFeatures = Object.keys(features).filter(
            (f) => !features[f],
          );
          if (disabledFeatures.length > 0) {
            const featureToEnable =
              disabledFeatures[
                Math.floor(Math.random() * disabledFeatures.length)
              ];
            toggleFeature(featureToEnable, true);

            addNotification({
              type: "SYSTEM",
              title: "Yeni Özellik Keşfedildi!",
              message: `AI sistem analizi sonucunda "${featureToEnable}" özelliği otomatik olarak optimize edildi ve aktif hale getirildi.`,
            });
            showToast(
              `Sistem Evrimi: ${featureToEnable} aktif edildi!`,
              "SUCCESS",
            );
          } else {
            // If all features are enabled, trigger a general evolution
            triggerEvolution();
          }
        }

        // 4. System Versioning & Auto-Update Simulation
        if (now.getHours() === 0 && now.getMinutes() < 10) {
          // Run once at midnight
          let newVersion = "3.4.2";
          try {
            const cleanVersion = systemVersion.replace(/[^0-9.]/g, "");
            const currentParts = cleanVersion.split(".").map(Number);
            if (currentParts.length >= 3 && !isNaN(currentParts[2])) {
              currentParts[2] += 1;
              newVersion = currentParts.join(".");
            }
          } catch (e) {
            newVersion = "3.4.3";
          }
          setSystemVersion(newVersion);
          localStorage.setItem("LYSF_SYS_VER", newVersion);

          addNotification({
            type: "SYSTEM",
            title: "Sistem Otomatik Güncellendi",
            message: `L'YSF Life Center v${newVersion} sürümüne yükseltildi. Yeni AI optimizasyonları devrede.`,
          });
        }
      };

      const interval = setInterval(
        () => {
          checkSystemHealth();
          runSmartAutomation();
        },
        10 * 60 * 1000,
      ); // Every 10 minutes

      checkSystemHealth();
      runSmartAutomation();

      return () => clearInterval(interval);
    }
  }, [
    isAuthenticated,
    currentRole,
    products,
    devices,
    staff,
    appointments,
    customers,
    systemVersion,
  ]);

  const [mediaSettings, setMediaSettings] = useState<
    SalonState["mediaSettings"]
  >(() => {
    const saved = localStorage.getItem("LYSF_MEDIA_SETTINGS");

    // Check for special days
    const today = new Date();
    const month = today.getMonth() + 1; // 1-12
    const day = today.getDate();

    let defaultHeroVideo =
      "https://cdn.pixabay.com/video/2023/10/20/185813-876343510_large.mp4";

    // Valentine's Day (Feb 14)
    if (month === 2 && day === 14) {
      defaultHeroVideo =
        "https://cdn.pixabay.com/video/2020/01/29/31693-388220022_large.mp4"; // Romantic theme
    }
    // New Year (Dec 31 - Jan 1)
    else if ((month === 12 && day === 31) || (month === 1 && day === 1)) {
      defaultHeroVideo =
        "https://cdn.pixabay.com/video/2022/12/10/142385-780186937_large.mp4"; // Fireworks/Celebration
    }
    // Women's Day (March 8)
    else if (month === 3 && day === 8) {
      defaultHeroVideo =
        "https://cdn.pixabay.com/video/2021/02/26/66324-518206822_large.mp4"; // Elegant/Empowering
    }

    return saved
      ? JSON.parse(saved)
      : {
          heroVideo: defaultHeroVideo,
          elixirImage:
            "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=1200",
          protocolsImage:
            "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&q=80&w=1200",
          evolutionImage:
            "https://images.unsplash.com/photo-1512295767273-ac109ac3acfa?auto=format&fit=crop&q=80&w=1200",
          sanctuaryImage:
            "https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&q=80&w=1200",
          logoUrl: "",
        };
  });

  // Clean up old default logo URL if it exists
  useEffect(() => {
    if (
      mediaSettings.logoUrl ===
      "https://images.unsplash.com/photo-1614850523296-d8c1af93d400?auto=format&fit=crop&q=80&w=200"
    ) {
      updateMediaSettings({ logoUrl: "" });
    }
  }, []);

  const updateMediaSettings = (
    newSettings: Partial<SalonState["mediaSettings"]>,
  ) => {
    setMediaSettings((prev) => {
      const next = { ...prev, ...newSettings };
      localStorage.setItem("LYSF_MEDIA_SETTINGS", JSON.stringify(next));

      // If in cloud mode, also save to Firestore
      if (!isDemoMode && db) {
        setDoc(doc(db, "systemConfig", "media"), next, { merge: true }).catch(
          (e) => console.error("Failed to save media settings to cloud:", e),
        );
      }

      return next;
    });
    showToast("Medya ayarları güncellendi.", "SUCCESS");
  };

  // Load media settings from Firestore if in cloud mode
  useEffect(() => {
    if (!isDemoMode && db && isAuthenticated) {
      const loadMedia = async () => {
        try {
          const snap = await getDoc(doc(db, "systemConfig", "media"));
          if (snap.exists()) {
            setMediaSettings(snap.data() as SalonState["mediaSettings"]);
          }
        } catch (e) {
          console.error("Failed to load media settings:", e);
        }
      };
      loadMedia();
    }
  }, [db, isDemoMode, isAuthenticated]);

  const [legalSettings, setLegalSettings] = useState<
    SalonState["legalSettings"]
  >(() => {
    const saved = localStorage.getItem("LYSF_LEGAL_SETTINGS");
    return saved
      ? JSON.parse(saved)
      : {
          kvkkUrl: "",
          cookiePolicyUrl: "",
          termsUrl: "",
          consentUrl: "",
        };
  });

  const updateLegalSettings = (
    newSettings: Partial<SalonState["legalSettings"]>,
  ) => {
    setLegalSettings((prev) => {
      const next = { ...prev, ...newSettings };
      localStorage.setItem("LYSF_LEGAL_SETTINGS", JSON.stringify(next));

      if (!isDemoMode && db) {
        setDoc(doc(db, "systemConfig", "legal"), next, { merge: true }).catch(
          (e) => console.error("Failed to save legal settings to cloud:", e),
        );
      }

      return next;
    });
    showToast("Yasal belgeler güncellendi.", "SUCCESS");
  };

  useEffect(() => {
    if (!isDemoMode && db && isAuthenticated) {
      const loadLegal = async () => {
        try {
          const snap = await getDoc(doc(db, "systemConfig", "legal"));
          if (snap.exists()) {
            setLegalSettings(snap.data() as SalonState["legalSettings"]);
          }
        } catch (e) {
          console.error("Failed to load legal settings:", e);
        }
      };
      loadLegal();
    }
  }, [db, isDemoMode, isAuthenticated]);

  // SESSION TIMEOUT CHECK (12 HOURS)
  useEffect(() => {
    const checkSession = () => {
      const loginTime = localStorage.getItem("LYSF_LOGIN_TIME");
      if (loginTime && isAuthenticated) {
        const twelveHours = 12 * 60 * 60 * 1000;
        const now = Date.now();
        if (now - parseInt(loginTime) > twelveHours) {
          showToast(
            "Oturum süreniz doldu. Güvenlik için tekrar giriş yapın.",
            "WARNING",
          );
          logout();
        }
      }
    };

    const interval = setInterval(checkSession, 60000); // Check every minute
    checkSession(); // Initial check
    return () => clearInterval(interval);
  }, [isAuthenticated]);

  // BIRTHDAY CHECKER
  useEffect(() => {
    if (customers.length > 0) {
      const today = new Date();
      const month = today.getMonth() + 1;
      const day = today.getDate();
      const checkedKey = `LYSF_BDAY_CHECK_${today.getFullYear()}_${month}_${day}`;

      if (sessionStorage.getItem(checkedKey)) return;

      let birthdayCount = 0;
      customers.forEach((c) => {
        if (c.birthDate) {
          const [bYear, bMonth, bDay] = c.birthDate.split("-").map(Number);
          if (bMonth === month && bDay === day) {
            addNotification({
              type: "REWARD_ALERT",
              title: "Doğum Günü Alarmı",
              message: `Bugün ${c.fullName} müşterisinin doğum günü! %20 İndirim veya hediye paketi tanımlayabilirsiniz.`,
            });
            birthdayCount++;
          }
        }
      });

      if (birthdayCount > 0) {
        showToast(`${birthdayCount} müşterinin bugün doğum günü!`, "SUCCESS");
      }
      sessionStorage.setItem(checkedKey, "true");
    }
  }, [customers]);

  const [campaigns, setCampaigns] = useState<Campaign[]>([
    {
      id: "cmp1",
      title: "Sevgililer Günü Özel Cilt Bakımı",
      description:
        "Çiftlere özel cilt bakımında %50 indirim! Sevdiğinizle birlikte yenilenin.",
      validUntil: "2027-02-15",
      discountRate: 50,
      type: "SPECIAL_DAY",
      active: true,
    },
    {
      id: "cmp2",
      title: "Yaza Hazırlık Haftası",
      description: "Tüm selülit ve sıkılaşma paketlerinde %20 indirim fırsatı.",
      validUntil: "2027-06-01",
      discountRate: 20,
      type: "SEASONAL",
      active: true,
    },
    {
      id: "cmp3",
      title: "Anneler Günü Güzelliği",
      description:
        "Annenize en güzel hediye: L'YSF Gold Bakım Paketi şimdi %30 indirimli.",
      validUntil: "2027-05-12",
      discountRate: 30,
      type: "SPECIAL_DAY",
      active: true,
    },
    {
      id: "cmp4",
      title: "Tüm Vücut Yenileme Lansmanı",
      description:
        "Yeni Tüm Vücut Yenileme Paketi lansmanına özel ilk 10 kişiye ekstra %20 indirim!",
      validUntil: "2026-12-31",
      discountRate: 20,
      type: "SEASONAL",
      active: true,
    },
  ]);

  const [loyaltyRules, setLoyaltyRules] = useState<LoyaltyRule[]>([
    {
      id: "lr1",
      type: "POINTS",
      minPoints: 1000,
      reward: "%10 İndirim Kuponu",
    },
    { id: "lr2", type: "POINTS", minPoints: 2500, reward: "Ücretsiz Manikür" },
    {
      id: "lr3",
      type: "POINTS",
      minPoints: 5000,
      reward: "Ücretsiz Cilt Bakımı (Temel)",
    },
    {
      id: "lr4",
      type: "STAMPS",
      minStamps: 5,
      category: "NAIL",
      reward: "6. Tırnak İşlemi Bizden!",
    },
    {
      id: "lr5",
      type: "POINTS",
      minPoints: 10000,
      reward: "VIP Spa Günü Hediyesi",
    },
  ]);

  const addCampaign = (campaign: any) => {
    if (isEvent(campaign)) return;
    setCampaigns((prev) => [
      ...prev,
      {
        ...campaign,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      },
    ]);
  };

  const deleteCampaign = (id: string) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
  };
  const [loyaltyRate, setLoyaltyRate] = useState<number>(5);
  const [tierLimits, setTierLimits] = useState<Record<string, number>>({
    BRONZE: 0,
    SILVER: 5000,
    GOLD: 15000,
    PLATINUM: 30000,
    BLACK_VIP: 50000,
  });
  const [adminKey, setAdminKey] = useState<string>("LYSFADMIN123");
  const [receptionistKey, setReceptionistKey] =
    useState<string>("LYSFRECEP456");
  const [staffKey, setStaffKey] = useState<string>("LYSFSTAFF789");
  const [kioskKey, setKioskKey] = useState<string>("KIOSK_LYSF");
  const [kvkkText, setKvkkText] = useState<string>(DEFAULT_KVKK);

  useEffect(() => {
    const filterActive = (list: any[]) =>
      list.filter((item: any) => item.active !== false);

    if (isDemoMode) {
      setProducts(filterActive(getLocal("products")));
      const localServices = getLocal("services");
      if (localServices.length > 0) {
        setServices(filterActive(localServices));
      } else {
        setServices(DEFAULT_SERVICES);
        saveLocal("services", DEFAULT_SERVICES);
      }
      setCustomers(filterActive(getLocal("customers")));
      setStaff(filterActive(getLocal("staff")));
      setExpenses(filterActive(getLocal("expenses")));
      setAppointments(filterActive(getLocal("appointments")));
      setBranches(filterActive(getLocal("branches")));
      setDevices(filterActive(getLocal("devices")));
      setDrinks(filterActive(getLocal("drinks")));

      const localPackages = getLocal("servicePackages");
      if (localPackages.length > 0) {
        setServicePackages(filterActive(localPackages));
      } else {
        setServicePackages(DEFAULT_PACKAGES);
        saveLocal("servicePackages", DEFAULT_PACKAGES);
      }

      setTransactions(
        filterActive(getLocal("transactions")).sort(
          (a: any, b: any) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        ),
      );
      setNotifications(
        filterActive(getLocal("notifications")).sort(
          (a: any, b: any) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        ),
      );
      setAuditLogs(
        getLocal("auditLogs").sort(
          (a: any, b: any) =>
            new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        ),
      );
      setDrinkOrders(filterActive(getLocal("drinkOrders")));

      const sys = getLocal("system_config");
      if (sys && !Array.isArray(sys)) {
        setAdminKey(sys.adminKey || "LYSFADMIN123");
        setReceptionistKey(sys.receptionistKey || "LYSFRECEP456");
        setStaffKey(sys.staffKey || "LYSFSTAFF789");
        setKvkkText(sys.kvkkText || DEFAULT_KVKK);
        setLoyaltyRate(sys.loyaltyRate || 5);
        setTierLimits(
          sys.tierLimits || {
            BRONZE: 0,
            SILVER: 5000,
            GOLD: 15000,
            PLATINUM: 30000,
            BLACK_VIP: 50000,
          },
        );
        setLoyaltyRules(
          (sys.loyaltyRules || []).filter((r: any) => r.active !== false),
        );
      }
      setInquiries(getLocal("inquiries"));
      setSkinAnalyses(getLocal("skin_analyses"));
      const localQrs = getLocal("quick_responses");
      if (!localQrs || localQrs.length === 0) {
        setQuickResponses(DEFAULT_QUICK_RESPONSES);
        saveLocal("quick_responses", DEFAULT_QUICK_RESPONSES);
      } else {
        setQuickResponses(localQrs);
      }
    } else if (db && isAuthenticated && isRoleSynced && currentRole) {
      // --- REALTIME LISTENERS (CLOUD MODE) ---
      // Only attach when authenticated AND role is synced to avoid permission-denied errors
      const qActive = (col: string) =>
        query(collection(db, col), where("active", "!=", false));

      const handleError = (err: any, col: string) => {
        // Only report if it's not a permission error or if we expect to have permission
        if (err?.code === "permission-denied") {
          console.warn(
            `Permission denied for collection: ${col}. This might be expected for role: ${currentRole}`,
          );
          return;
        }
        handleFirestoreError(err, OperationType.LIST, col);
      };

      const isStaffRole = [
        UserRole.ADMIN,
        UserRole.MANAGER,
        UserRole.FINANCE_MANAGER,
        UserRole.OPS_MANAGER,
        UserRole.EXPERT,
        UserRole.RECEPTIONIST,
        UserRole.STAFF,
      ].includes(currentRole);

      const isManagerRole = [
        UserRole.ADMIN,
        UserRole.MANAGER,
        UserRole.FINANCE_MANAGER,
        UserRole.OPS_MANAGER,
      ].includes(currentRole);

      // Listeners based on role
      let unsubCustomers = () => {};
      if (isStaffRole) {
        unsubCustomers = onSnapshot(
          qActive("customers"),
          (snap) =>
            setCustomers(
              snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Customer),
            ),
          (err) => handleError(err, "customers"),
        );
      } else if (currentUser) {
        unsubCustomers = onSnapshot(
          query(
            collection(db, "customers"),
            where("uid", "==", currentUser.uid),
            where("active", "!=", false),
          ),
          (snap) =>
            setCustomers(
              snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Customer),
            ),
          (err) => handleError(err, "customers"),
        );
      }

      const unsubServices = onSnapshot(
        qActive("services"),
        (snap) =>
          setServices(
            snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Service),
          ),
        (err) => handleError(err, "services"),
      );

      const unsubProducts = onSnapshot(
        qActive("products"),
        (snap) =>
          setProducts(
            snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Product),
          ),
        (err) => handleError(err, "products"),
      );

      let unsubStaff = () => {};
      if (isStaffRole) {
        unsubStaff = onSnapshot(
          qActive("staff"),
          (snap) =>
            setStaff(
              snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Staff),
            ),
          (err) => handleError(err, "staff"),
        );
      }

      let unsubTransactions = () => {};
      if (isManagerRole) {
        unsubTransactions = onSnapshot(
          qActive("transactions"),
          (snap) =>
            setTransactions(
              snap.docs
                .map((d) => ({ id: d.id, ...d.data() }) as Transaction)
                .sort(
                  (a, b) =>
                    new Date(b.timestamp).getTime() -
                    new Date(a.timestamp).getTime(),
                ),
            ),
          (err) => handleError(err, "transactions"),
        );
      }

      let unsubAppointments = () => {};
      if (isStaffRole) {
        unsubAppointments = onSnapshot(
          qActive("appointments"),
          (snap) =>
            setAppointments(
              snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Appointment),
            ),
          (err) => handleError(err, "appointments"),
        );
      } else if (currentUser) {
        unsubAppointments = onSnapshot(
          query(
            collection(db, "appointments"),
            where("customerId", "==", currentUser.uid),
            where("active", "!=", false),
          ),
          (snap) =>
            setAppointments(
              snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Appointment),
            ),
          (err) => handleError(err, "appointments"),
        );
      }

      let unsubDevices = () => {};
      unsubDevices = onSnapshot(
        qActive("devices"),
        (snap) =>
          setDevices(
            snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Device),
          ),
        (err) => handleError(err, "devices"),
      );

      let unsubExpenses = () => {};
      if (isManagerRole) {
        unsubExpenses = onSnapshot(
          qActive("expenses"),
          (snap) =>
            setExpenses(
              snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Expense),
            ),
          (err) => handleError(err, "expenses"),
        );
      }

      const unsubDrinks = onSnapshot(
        qActive("drinks"),
        (snap) =>
          setDrinks(snap.docs.map((d) => ({ id: d.id, ...d.data() }) as Drink)),
        (err) => handleError(err, "drinks"),
      );

      const unsubPackages = onSnapshot(
        qActive("servicePackages"),
        (snap) =>
          setServicePackages(
            snap.docs.map((d) => ({ id: d.id, ...d.data() }) as ServicePackage),
          ),
        (err) => handleError(err, "servicePackages"),
      );

      const unsubOrders = onSnapshot(
        qActive("drinkOrders"),
        (snap) =>
          setDrinkOrders(
            snap.docs.map((d) => ({ id: d.id, ...d.data() }) as DrinkOrder),
          ),
        (err) => handleError(err, "drinkOrders"),
      );

      const unsubNotifs = onSnapshot(
        qActive("notifications"),
        (snap) =>
          setNotifications(
            snap.docs
              .map((d) => ({ id: d.id, ...d.data() }) as AppNotification)
              .sort(
                (a, b) =>
                  new Date(b.timestamp).getTime() -
                  new Date(a.timestamp).getTime(),
              ),
          ),
        (err) => handleError(err, "notifications"),
      );

      let unsubAudit = () => {};
      if (isManagerRole) {
        unsubAudit = onSnapshot(
          collection(db, "auditLogs"),
          (snap) =>
            setAuditLogs(
              snap.docs
                .map((d) => ({ id: d.id, ...d.data() }) as AuditLog)
                .sort(
                  (a, b) =>
                    new Date(b.timestamp).getTime() -
                    new Date(a.timestamp).getTime(),
                ),
            ),
          (err) => handleError(err, "auditLogs"),
        );
      }

      let unsubErrors = () => {};
      if (currentRole === UserRole.ADMIN) {
        unsubErrors = onSnapshot(
          collection(db, "systemErrors"),
          (snap) =>
            setSystemErrors(
              snap.docs
                .map((d) => ({ id: d.id, ...d.data() }) as SystemError)
                .sort(
                  (a, b) =>
                    new Date(b.timestamp).getTime() -
                    new Date(a.timestamp).getTime(),
                ),
            ),
          (err) => handleError(err, "systemErrors"),
        );
      }

      let unsubUsers = () => {};
      if (isStaffRole) {
        unsubUsers = onSnapshot(
          collection(db, "users"),
          (snap) => setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
          (err) => handleError(err, "users"),
        );
      }

      let unsubEvolutions = () => {};
      if (isManagerRole) {
        unsubEvolutions = onSnapshot(
          collection(db, "appliedEvolutions"),
          (snap) =>
            setAppliedEvolutions(
              snap.docs
                .map((d) => ({ id: d.id, ...d.data() }) as any)
                .sort(
                  (a, b) =>
                    new Date(b.timestamp).getTime() -
                    new Date(a.timestamp).getTime(),
                ),
            ),
          (err) => handleError(err, "appliedEvolutions"),
        );
      }

      let unsubInquiries = () => {};
      let unsubSkinAnalyses = () => {};
      let unsubQuickResponses = () => {};
      if (isStaffRole) {
        unsubInquiries = onSnapshot(
          collection(db, "inquiries"),
          (snap) =>
            setInquiries(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
          (err) => handleError(err, "inquiries"),
        );
        unsubSkinAnalyses = onSnapshot(
          collection(db, "skin_analyses"),
          (snap) => setSkinAnalyses(snap.docs.map(d => ({ id: d.id, ...d.data() })) as SkinAnalysisReport[]),
          (err) => handleError(err, "skin_analyses"),
        );
        unsubQuickResponses = onSnapshot(
          collection(db, "quick_responses"),
          (snap) => {
            if (snap.empty) {
              setQuickResponses(DEFAULT_QUICK_RESPONSES);
            } else {
              setQuickResponses(snap.docs.map((d) => ({ id: d.id, ...d.data() })) as QuickResponse[]);
            }
          },
          (err) => handleError(err, "quick_responses"),
        );
      }

      return () => {
        unsubCustomers();
        unsubServices();
        unsubProducts();
        unsubStaff();
        unsubTransactions();
        unsubAppointments();
        unsubExpenses();
        unsubDrinks();
        unsubPackages();
        unsubOrders();
        unsubNotifs();
        unsubAudit();
        unsubErrors();
        unsubUsers();
        unsubEvolutions();
        unsubDevices();
        unsubInquiries();
        unsubSkinAnalyses();
        unsubQuickResponses();
      };
    }
    if (!isDemoMode && db && isAuthenticated) {
      onSnapshot(doc(db, "system", "config"), (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.adminKey) setAdminKey(data.adminKey);
          if (data.receptionistKey) setReceptionistKey(data.receptionistKey);
          if (data.staffKey) setStaffKey(data.staffKey);
          if (data.kvkkText) setKvkkText(data.kvkkText);
          if (data.loyaltyRate !== undefined) setLoyaltyRate(data.loyaltyRate);
          if (data.tierLimits) setTierLimits(data.tierLimits);
          if (data.loyaltyRules) setLoyaltyRules(data.loyaltyRules);
        }
      });
    }

    if (!isDemoMode && db && isAuthenticated && auth.currentUser) {
      onSnapshot(doc(db, "users", auth.currentUser.uid), (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.settings) setUserSettings(data.settings);
        }
      });
    }
  }, [isAuthenticated, isRoleSynced, currentRole, isDemoMode, currentUser]);

  const initiateCall = (customerId: string, type: "VIDEO" | "AUDIO") => {
    const call: ActiveCall = {
      customerId,
      hostName: "L'YSF Yönetim",
      type,
      status: "RINGING",
      timestamp: new Date().toISOString(),
    };
    setActiveCall(call);
  };

  const answerCall = () => {
    if (activeCall) {
      setActiveCall({ ...activeCall, status: "CONNECTED" });
    }
  };

  const endCall = () => {
    setActiveCall(null);
  };

  const generateHealthReport = async (customerId: string): Promise<boolean> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(true);
      }, 3000);
    });
  };

  const searchCustomers = async (queryStr: string) => {};

  const loadMoreCustomers = async () => {};

  const saveAutoEvo = (enabled: boolean) => {
    setAutoEvolutionEnabled(enabled);
    localStorage.setItem("LYSF_AUTO_EVO", enabled ? "true" : "false");
  };
  const [userSettings, setUserSettings] = useState<any>(() => {
    const saved = localStorage.getItem("LYSF_USER_SETTINGS");
    return saved
      ? JSON.parse(saved)
      : {
          appearance: {
            theme: "dark",
            accentColor: "indigo",
            sidebarStyle: "full",
            density: "comfortable",
          },
          notifications: {
            email: { appointments: true, marketing: false, system: true },
            push: { appointments: true, chat: true, reminders: true },
            sms: { urgent: true, promotions: false },
          },
          privacy: {
            profileVisibility: "staff-only",
            dataSharing: false,
            twoFactor: false,
            sessionTimeout: "30m",
          },
          experience: {
            language: "tr",
            timezone: "Europe/Istanbul",
            defaultView: "dashboard",
          },
          system: {
            autoUpdate: true,
            autoEvolution: true,
            aiAdviceLevel: "high",
          },
        };
  });

  const updateUserSettings = (newSettings: any) => {
    setUserSettings(newSettings);
    localStorage.setItem("LYSF_USER_SETTINGS", JSON.stringify(newSettings));

    if (!isDemoMode && db && auth?.currentUser) {
      setDoc(
        doc(db, "users", auth.currentUser.uid),
        { settings: newSettings },
        { merge: true },
      ).catch((err) => console.error("Settings save error:", err));
    }
  };

  // AUTO-EVOLUTION ENGINE
  useEffect(() => {
    if (
      !isAuthenticated ||
      !isRoleSynced ||
      (currentRole !== UserRole.ADMIN && currentRole !== UserRole.MANAGER)
    )
      return;

    const checkEvolutions = async () => {
      // If no evolutions are pending, generate one
      if (systemEvolutions.length === 0 && userSettings.system?.autoEvolution) {
        try {
          const result = await generateSystemEvolution({
            servicesCount: services.length,
            staffCount: staff.length,
            health: systemHealth,
            lastUpdate: new Date().toISOString(),
          });

          if (result && result.evolutions && result.evolutions.length > 0) {
            setSystemEvolutions(result.evolutions);
          }
        } catch (error) {
          console.error("Auto-evolution failed:", error);
        }
      }
    };

    const timer = setTimeout(checkEvolutions, 15000); // Check 15s after startup
    return () => clearTimeout(timer);
  }, [
    isAuthenticated,
    isRoleSynced,
    systemEvolutions,
    userSettings.system?.autoEvolution,
  ]);

  const triggerEvolution = async () => {
    try {
      showToast("AI Sistem Analizi Başlatıldı...", "INFO");
      const result = await generateSystemEvolution({
        servicesCount: services.length,
        staffCount: staff.length,
        health: systemHealth,
        lastUpdate: new Date().toISOString(),
        activeFeatures: Object.keys(features).filter(
          (k) => (features as any)[k],
        ),
        recentTransactions: transactions.slice(0, 10),
        appointments: appointments.slice(0, 10),
      });

      if (result.evolutions && result.evolutions.length > 0) {
        setSystemEvolutions(result.evolutions);
        setSystemHealth(result.systemHealthScore || 95);

        addNotification({
          type: "SYSTEM",
          title: "AI Evrim Analizi Tamamlandı",
          message: `Sistem için ${result.evolutions.length} yeni optimizasyon fırsatı bulundu.`,
        });

        addAuditLog({
          action: "UPDATE",
          entityType: "SYSTEM",
          details: "AI Sistem Evrimi Önerileri Manuel Olarak Oluşturuldu",
          performedBy: currentRole || "MANAGER",
        });

        showToast("AI Analizi Tamamlandı. Yeni öneriler hazır.", "SUCCESS");
      }
    } catch (error) {
      console.error("AI Evolution Error:", error);
      showToast("Sistem evrimi şu an gerçekleştirilemiyor.", "ERROR");
    }
  };

  const applySystemEvolution = async (evolution?: any) => {
    let targetEvolution = evolution;

    if (!targetEvolution) {
      try {
        const result = await generateSystemEvolution({
          servicesCount: services.length,
          staffCount: staff.length,
          health: systemHealth,
          lastUpdate: new Date().toISOString(),
        });
        if (result.evolutions && result.evolutions.length > 0) {
          targetEvolution = result.evolutions[0];
        } else {
          showToast("Sistem şu an en optimize durumda.", "INFO");
          return;
        }
      } catch (error) {
        console.error("Evolution generation failed:", error);
        showToast("Sistem evrimi şu an gerçekleştirilemiyor.", "ERROR");
        return;
      }
    }

    // Always generate a unique ID to prevent duplicate keys if Gemini returns the same ID
    targetEvolution.id = `applied_evo_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    // Always generate a unique ID to prevent duplicate keys if Gemini returns the same ID
    targetEvolution.id = `applied_evo_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;

    setAppliedEvolutions((prev) => {
      const n = [
        ...prev,
        { ...targetEvolution, timestamp: new Date().toISOString() },
      ];
      saveLocal("appliedEvolutions", n);
      return n;
    });

    if (!isDemoMode && db) {
      try {
        await addDoc(collection(db, "appliedEvolutions"), {
          ...targetEvolution,
          timestamp: new Date().toISOString(),
          appliedBy: currentUser?.uid || "system",
        });
      } catch (error) {
        console.error("Failed to save evolution to Firestore:", error);
      }
    }

    let nextVer = "3.4.2";
    if (targetEvolution.version) {
      nextVer = targetEvolution.version;
    } else {
      try {
        const cleanVersion = systemVersion.replace(/[^0-9.]/g, "");
        const parts = cleanVersion.split(".").map(Number);
        if (parts.length >= 3 && !isNaN(parts[2])) {
          parts[2] += 1;
          nextVer = `v${parts.join(".")}`;
        } else {
          nextVer = `v${systemVersion}.1`;
        }
      } catch (e) {
        nextVer = "v3.4.3";
      }
    }
    setSystemVersion(nextVer);
    localStorage.setItem("LYSF_SYS_VER", nextVer);

    // AI Feature Unlocking Logic
    const title = (targetEvolution?.title || "").toLowerCase();
    const desc = (targetEvolution?.description || "").toLowerCase();

    if (title.includes("fiyat") || desc.includes("pricing")) {
      toggleFeature("smartPricing", true);
    }
    if (
      title.includes("personel") ||
      desc.includes("staff") ||
      desc.includes("planlama")
    ) {
      toggleFeature("staffScheduler", true);
    }
    if (title.includes("pazarlama") || desc.includes("marketing")) {
      toggleFeature("autoMarketing", true);
    }
    if (title.includes("dna") || desc.includes("dna")) {
      toggleFeature("advancedDna", true);
    }
    if (title.includes("vip") || desc.includes("concierge")) {
      toggleFeature("conciergeVip", true);
    }
    if (
      title.includes("stok") ||
      desc.includes("inventory") ||
      desc.includes("ürün")
    ) {
      toggleFeature("smartInventory", true);
    }
    if (
      title.includes("kabin") ||
      desc.includes("cabin") ||
      desc.includes("analiz")
    ) {
      toggleFeature("aiCabin", true);
    }
    if (
      title.includes("sadakat") ||
      desc.includes("loyalty") ||
      desc.includes("puan")
    ) {
      toggleFeature("loyaltyEngine", true);
    }
    if (
      title.includes("denetim") ||
      desc.includes("audit") ||
      desc.includes("finans")
    ) {
      toggleFeature("financialAudit", true);
    }

    const evoTitle = targetEvolution?.title || "Bilinmeyen Sistem Gelişimi";
    const evoImprovement = targetEvolution?.estimatedImprovement || "%0 Optimizasyon";

    addAuditLog({
      action: "SYSTEM_UPDATE",
      entityType: "SYSTEM",
      details: `${evoTitle} (${nextVer}) başarıyla uygulandı. Etki: ${evoImprovement}`,
      performedBy: currentRole || "AI Engine",
    });

    showToast(
      `Sistem Evrimleşti: ${evoTitle} (v${nextVer})`,
      "SUCCESS",
    );
  };

  const markNotifRead = async (id: string) => {
    if (!isDemoMode && db) {
      await updateDoc(doc(db, "notifications", id), { isRead: true });
    } else {
      const updated = notifications.map((n) =>
        n.id === id ? { ...n, isRead: true } : n,
      );
      setNotifications(updated);
      saveLocal("notifications", updated);
    }
  };

  const createPendingCheckout = async (
    customerId: string,
    staffId: string,
    items: TransactionItem[],
  ) => {
    const subtotal = items.reduce(
      (acc, item) => acc + item.price * item.quantity,
      0,
    );
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newCheckout: PendingCheckout = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      code,
      customerId,
      staffId,
      items,
      subtotal,
      timestamp: new Date().toISOString(),
    };

    if (!isDemoMode && db) {
      await setDoc(doc(db, "pendingCheckouts", newCheckout.id), newCheckout);
    } else {
      setPendingCheckouts((prev) => {
        const n = [...prev, newCheckout];
        saveLocal("pending_checkouts", n);
        return n;
      });
    }

    addAuditLog({
      action: "CREATE",
      entityType: "TRANSACTION",
      details: `Bekleyen ödeme oluşturuldu: ${code}`,
      performedBy: staff.find((s) => s.id === staffId)?.name || "Staff",
    });

    return code;
  };

  const getPendingCheckout = (code: string) => {
    return pendingCheckouts.find((pc) => pc.code === code);
  };

  const removePendingCheckout = async (id: string) => {
    if (!isDemoMode && db) {
      await updateDoc(doc(db, "pendingCheckouts", id), { active: false });
    } else {
      setPendingCheckouts((prev) => {
        const n = prev.filter((pc) => pc.id !== id);
        saveLocal("pending_checkouts", n);
        return n;
      });
    }
  };

  const analyzeProductLabel = async (base64Image: string) => {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) return null;

    const ai = new GoogleGenAI({ apiKey });
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: "image/jpeg",
                data: base64Image.includes(",")
                  ? base64Image.split(",")[1]
                  : base64Image,
              },
            },
            {
              text: 'Bu ürün etiketini veya ödeme fişini analiz et ve şu JSON formatında yanıt ver: { "name": "Ürün Adı", "category": "Kategori", "volume": "Hacim/Miktar", "barcode": "Barkod veya Ödeme Kodu", "description": "Kısa Açıklama" }. Sadece JSON döndür.',
            },
          ],
        },
      });

      const text = response.text || "";
      const jsonMatch = text.match(/\{.*\}/s);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return null;
    } catch (error) {
      console.error("AI Label Analysis Error:", error);
      return null;
    }
  };

  const login = (key: string) => {
    const setLoginTime = () =>
      localStorage.setItem("LYSF_LOGIN_TIME", Date.now().toString());

    if (key === adminKey) {
      setRole(UserRole.ADMIN);
      setIsAuthenticated(true);
      setIsRoleSynced(true);
      localStorage.setItem("LYSF_AUTH", "true");
      localStorage.setItem("LYSF_ROLE", UserRole.ADMIN);
      setLoginTime();
      addAuditLog({
        action: "LOGIN",
        entityType: "SYSTEM",
        details: "Yönetici girişi yapıldı",
        performedBy: "Admin",
      });
      return true;
    }
    if (key === receptionistKey) {
      setRole(UserRole.RECEPTIONIST);
      setIsAuthenticated(true);
      setIsRoleSynced(true);
      localStorage.setItem("LYSF_AUTH", "true");
      localStorage.setItem("LYSF_ROLE", UserRole.RECEPTIONIST);
      setLoginTime();
      addAuditLog({
        action: "LOGIN",
        entityType: "SYSTEM",
        details: "Resepsiyonist girişi yapıldı",
        performedBy: "Receptionist",
      });
      return true;
    }
    if (key === staffKey) {
      setRole(UserRole.EXPERT);
      setIsAuthenticated(true);
      setIsRoleSynced(true);
      localStorage.setItem("LYSF_AUTH", "true");
      localStorage.setItem("LYSF_ROLE", UserRole.EXPERT);
      setLoginTime();
      addAuditLog({
        action: "LOGIN",
        entityType: "SYSTEM",
        details: "Personel girişi yapıldı",
        performedBy: "Staff",
      });
      return true;
    }
    if (key === kioskKey) {
      setRole(UserRole.KIOSK);
      setIsAuthenticated(true);
      setIsRoleSynced(true);
      localStorage.setItem("LYSF_AUTH", "true");
      localStorage.setItem("LYSF_ROLE", UserRole.KIOSK);
      setLoginTime();
      addAuditLog({
        action: "LOGIN",
        entityType: "SYSTEM",
        details: "Kiosk modu başlatıldı",
        performedBy: "Kiosk",
      });
      return true;
    }
    return false;
  };

  const logout = async () => {
    try {
      addAuditLog({
        action: "LOGOUT",
        entityType: "SYSTEM",
        details: "Çıkış yapıldı",
        performedBy: currentRole,
      });
      
      if (!isDemoMode && auth) {
        await signOut(auth);
      }
    } catch (e) {
      console.error("Logout audit/signout error:", e);
    } finally {
      // Clear EVERYTHING important
      setIsAuthenticated(false);
      setRole(null);
      setCurrentUser(null);
      localStorage.clear(); // Clear all state
      
      // Navigate to base with hard refresh to clear memory cache
      window.location.href = window.location.origin + window.location.pathname + '#/';
      window.location.reload();
    }
  };

  const firebaseLogin = async (email: string, pass: string) => {
    // 1. Check Local Keys FIRST (Prevents unnecessary Firebase calls & errors)
    if (login(pass)) {
      showToast("Yerel anahtar ile giriş yapıldı.", "WARNING");
      localStorage.setItem("LYSF_LOGIN_TIME", Date.now().toString());
      return true;
    }

    // 2. Attempt Firebase Auth
    if (!auth) {
      console.warn(
        "Firebase Auth is not initialized. Falling back to local auth.",
      );
      return false;
    }
    try {
      await setPersistence(auth, browserLocalPersistence);
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        pass,
      );

      // Set UX flags
      localStorage.setItem("LYSF_AUTH", "true");
      localStorage.setItem("LYSF_ROLE", UserRole.CUSTOMER);
      localStorage.setItem("LYSF_LOGIN_TIME", Date.now().toString());

      if (!userCredential.user.emailVerified) {
        showToast("Lütfen e-posta adresinizi doğrulayın.", "WARNING");
      }
      return true;
    } catch (error: any) {
      console.error("Firebase Login Error:", error);

      if (error.code === "auth/too-many-requests") {
        showToast("Sistem güvenliği için lütfen 15 dakika bekleyin.", "ERROR");
      } else if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/user-not-found" ||
        error.code === "auth/wrong-password"
      ) {
        showToast(
          "E-posta veya şifre hatalı. Lütfen bilgilerinizi kontrol edin.",
          "ERROR",
        );
      } else if (error.code === "auth/network-request-failed") {
        showToast("İnternet bağlantınızı kontrol edin.", "ERROR");
      } else if (error.code === "auth/user-disabled") {
        showToast("Bu hesap devre dışı bırakılmış.", "ERROR");
      } else {
        showToast(`Giriş hatası: ${error.message}`, "ERROR");
      }
      return false;
    }
  };

  const firebaseGoogleLogin = async () => {
    if (isDemoMode || !auth) return false;
    try {
      await setPersistence(auth, browserLocalPersistence);
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);

      // Ensure a Customer record exists for this Google User
      const existingCustomer = customers.find(
        (c) => c.id === result.user.uid || c.email === result.user.email,
      );
      if (!existingCustomer && result.user.email) {
        const newCustomer: Customer = {
          id: result.user.uid,
          fullName: result.user.displayName || result.user.email.split("@")[0],
          phone: "",
          tcNo: "",
          email: result.user.email,
          branchId: result.user.uid,
          tier: MembershipTier.GOLD,
          active: true,
          dna: {
            loyaltyPuan: 0,
            spendingPattern: 0,
            churnRisk: 0,
            packagePropensity: 0,
            luxuryTrendScore: 50,
            nextVisitPrediction: "",
            totalSpent: 0,
          },
          preferences: { music: "", drink: "", notes: "" },
          history: [],
          consentSigned: false,
          signedDocuments: [],
          bodyAnalysis: [],
          gallery: [],
          packages: [],
        };
        await addCustomer(newCustomer);
      }

      localStorage.setItem("LYSF_LOGIN_TIME", Date.now().toString());
      showToast(`Hoş geldiniz, ${result.user.displayName}!`, "SUCCESS");
      return true;
    } catch (error: any) {
      handleFirestoreError(error, OperationType.GET, "auth/google-login");
      if (error.code === "auth/popup-closed-by-user") {
        showToast("Giriş iptal edildi.", "INFO");
      } else {
        showToast("Google ile giriş başarısız.", "ERROR");
      }
      return false;
    }
  };

  const firebaseRegister = async (email: string, pass: string, additionalData?: any) => {
    if (!auth) return false;
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        pass,
      );

      try {
        await sendEmailVerification(userCredential.user);
      } catch (e) {
        console.warn("Email verification failed to send", e);
      }

      // Create base customer
      const newCustomer: Customer = {
        id: userCredential.user.uid,
        fullName: additionalData?.fullName || email.split("@")[0],
        phone: additionalData?.phone || "",
        tcNo: "",
        branchId: userCredential.user.uid, // placeholder
        email: email,
        tier: MembershipTier.BRONZE,
        active: true,
        dna: {
          loyaltyPuan: 0,
          spendingPattern: 0,
          churnRisk: 0,
          packagePropensity: 0,
          luxuryTrendScore: 50,
          nextVisitPrediction: "",
          totalSpent: 0,
        },
        preferences: { music: "", drink: "", notes: "" },
        history: [],
        consentSigned: false,
        signedDocuments: [],
        bodyAnalysis: [],
        gallery: [],
        packages: [],
      };
      await addCustomer(newCustomer);

      showToast(
        "Kayıt başarılı! Lütfen e-posta adresinizi doğrulayın.",
        "SUCCESS",
      );
      return true;
    } catch (error: any) {
      console.error("Firebase Register Error:", error);
      if (error.code === "auth/email-already-in-use") {
        showToast("Bu e-posta adresi zaten kullanımda.", "ERROR");
      } else if (error.code === "auth/weak-password") {
        showToast("Şifre çok zayıf. En az 6 karakter olmalı.", "ERROR");
      } else if (error.code === "auth/operation-not-allowed") {
        showToast(
          "Firebase Console'da Authentication -> Sign-in method altından E-posta/Şifre sağlayıcısını etkinleştirmeniz gerekiyor.",
          "ERROR"
        );
      } else {
        showToast(`Kayıt başarısız: ${error.message}`, "ERROR");
      }
      return false;
    }
  };

  const firebaseResetPassword = async (email: string) => {
    if (!auth) return false;
    try {
      await sendPasswordResetEmail(auth, email);
      showToast(
        "Şifre sıfırlama bağlantısı e-posta adresinize gönderildi.",
        "SUCCESS",
      );
      return true;
    } catch (error: any) {
      console.error("Firebase Reset Password Error:", error);
      if (error.code === "auth/user-not-found") {
        showToast(
          "Bu e-posta adresi ile kayıtlı kullanıcı bulunamadı.",
          "ERROR",
        );
      } else {
        showToast("Şifre sıfırlama e-postası gönderilemedi.", "ERROR");
      }
      return false;
    }
  };

  const firebaseSendEmailVerification = async () => {
    if (!auth || !auth.currentUser) return false;
    try {
      await sendEmailVerification(auth.currentUser);
      showToast("Doğrulama e-postası tekrar gönderildi.", "SUCCESS");
      return true;
    } catch (error: any) {
      console.error("Firebase Email Verification Error:", error);
      showToast(
        "Doğrulama e-postası gönderilemedi. Lütfen daha sonra tekrar deneyin.",
        "ERROR",
      );
      return false;
    }
  };

  const updateUserProfile = async (data: {
    displayName?: string;
    photoURL?: string;
  }) => {
    if (!auth || !auth.currentUser) return false;
    try {
      await updateProfile(auth.currentUser, data);
      setCurrentUser({ ...auth.currentUser, ...data }); // Optimistic update
      showToast("Profil güncellendi.", "SUCCESS");
      return true;
    } catch (error: any) {
      console.error("Profile Update Error:", error);
      showToast("Profil güncellenemedi.", "ERROR");
      return false;
    }
  };

  const updateSystemKeys = (
    admin: string,
    receptionist: string,
    staff: string,
  ) => {
    setAdminKey(admin);
    setReceptionistKey(receptionist);
    setStaffKey(staff);
    const config = {
      adminKey: admin,
      receptionistKey: receptionist,
      staffKey: staff,
      kvkkText,
      loyaltyRate,
      tierLimits,
      loyaltyRules,
    };
    saveLocal("system_config", config);

    if (!isDemoMode && db) {
      setDoc(doc(db, "system", "config"), config, { merge: true }).catch(
        (err) => console.error("Config save error:", err),
      );
    }
  };

  const updateKvkkText = (text: string) => {
    setKvkkText(text);
    const config = {
      adminKey,
      receptionistKey,
      staffKey,
      kvkkText: text,
      loyaltyRate,
      tierLimits,
      loyaltyRules,
    };
    saveLocal("system_config", config);

    if (!isDemoMode && db) {
      setDoc(doc(db, "system", "config"), config, { merge: true }).catch(
        (err) => console.error("Config save error:", err),
      );
    }
  };

  const updateLoyaltySettings = (
    rate: number,
    rules: LoyaltyRule[],
    limits: Record<string, number>,
  ) => {
    setLoyaltyRate(rate);
    setLoyaltyRules(rules);
    setTierLimits(limits);
    const config = {
      adminKey,
      receptionistKey,
      staffKey,
      kvkkText,
      loyaltyRate: rate,
      tierLimits: limits,
      loyaltyRules: rules,
    };
    saveLocal("system_config", config);

    if (!isDemoMode && db) {
      setDoc(doc(db, "system", "config"), config, { merge: true }).catch(
        (err) => console.error("Config save error:", err),
      );
    }
  };

  const updateDietPlan = async (customerId: string, plan: DietDay[]) => {
    if (!isDemoMode && db) {
      await updateDoc(doc(db, "customers", customerId), { dietPlan: plan });
    } else {
      const updatedCustomers = customers.map((c) =>
        c.id === customerId ? { ...c, dietPlan: plan } : c,
      );
      setCustomers(updatedCustomers);
      saveLocal("customers", updatedCustomers);
    }
  };

  const sendDietMessage = async (
    customerId: string,
    message: Omit<ChatMessage, "id" | "timestamp" | "isRead">,
  ) => {
    const customer = customers.find((c) => c.id === customerId);
    if (!customer) return;

    const newMessage: ChatMessage = {
      ...message,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      timestamp: new Date().toISOString(),
      isRead: false,
    };

    const updatedHistory = [...(customer.dietChatHistory || []), newMessage];

    if (!isDemoMode && db) {
      await updateDoc(doc(db, "customers", customerId), {
        dietChatHistory: updatedHistory,
      });
    } else {
      const newList = customers.map((c) =>
        c.id === customerId ? { ...c, dietChatHistory: updatedHistory } : c,
      );
      setCustomers(newList);
      saveLocal("customers", newList);
    }

    if (message.sender === "CUSTOMER") {
      addNotification({
        type: "DIET_CHAT",
        title: "Diyetisyen Mesajı",
        message: `${customer.fullName} size yeni bir mesaj gönderdi.`,
      });
    }
  };

  const addProduct = async (p: Product) => {
    try {
      const cleanP = JSON.parse(JSON.stringify(p));
      // Optimistic Update
      const newP = { ...cleanP, active: true };
      setProducts((prev) => {
        const next = [...prev, newP];
        saveLocal("products", next);
        return next;
      });

      if (!isDemoMode && db) {
        await setDoc(doc(db, "products", p.id), newP);
      }
      showToast("Ürün başarıyla eklendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `products/${p.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Ürün eklenirken hata: ${errInfo.error}`, "ERROR");
        // Rollback optimistic update
        setProducts((prev) => prev.filter((item) => item.id !== p.id));
      }
    }
  };
  const updateProduct = async (p: Product) => {
    try {
      const cleanP = JSON.parse(JSON.stringify(p));
      // Optimistic Update
      setProducts((prev) => prev.map((i) => (i.id === p.id ? p : i)));

      if (!isDemoMode && db) {
        await updateDoc(doc(db, "products", p.id), cleanP as any);
      } else {
        saveLocal(
          "products",
          products.map((i) => (i.id === p.id ? p : i)),
        );
      }
      showToast("Ürün güncellendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `products/${p.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Ürün güncellenirken hata: ${errInfo.error}`, "ERROR");
        // Rollback will happen automatically on next Snapshot
      }
    }
  };

  const generateAutoEvolution = async () => {
    try {
      const prompt = `Generate a new system feature or improvement for a luxury wellness center management system. 
        Focus on one of these domains: Financial, Wellness, Staff, Inventory, CustomerExperience.
        Return a JSON object with: title, description, domain, version, estimatedImprovement.`;

      const response = await generateAIResponse(
        prompt,
        "You are a senior product manager for luxury wellness software.",
      );
      let evolution;
      try {
        evolution = JSON.parse(response.replace(/```json|```/g, ""));
      } catch (e) {
        console.error("AI JSON Parse Error:", e);
        return;
      }

      const newEvolution = {
        ...evolution,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
        timestamp: new Date().toISOString(),
        status: userSettings.system?.autoUpdate ? "APPLIED" : "PENDING",
      };

      if (!isDemoMode && db) {
        await addDoc(collection(db, "systemEvolutions"), newEvolution);
      } else {
        setSystemEvolutions((prev) => [...prev, newEvolution]);
      }

      if (userSettings.system?.autoUpdate) {
        await applySystemEvolution(newEvolution);
      } else {
        addNotification({
          type: "SYSTEM",
          title: "Yeni Sistem Gelişimi",
          message: `Yapay zeka yeni bir özellik önerdi: ${evolution?.title || "Bilinmeyen Gelişim"}`,
        });
      }
    } catch (error) {
      console.error("Failed to generate auto evolution:", error);
    }
  };

  useEffect(() => {
    if (userSettings.system?.autoUpdate) {
      const interval = setInterval(() => {
        generateAutoEvolution();
      }, 3600000); // Every hour check for new AI features
      return () => clearInterval(interval);
    }
  }, [userSettings.system?.autoUpdate]);

  const addService = async (s: Service) => {
    try {
      const newService = { ...s, active: true };
      // Optimistic Update
      setServices((prev) => {
        const updated = [...prev, newService];
        if (isDemoMode || !db) saveLocal("services", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await setDoc(doc(db, "services", s.id), newService);
      }
      showToast("Hizmet başarıyla eklendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `services/${s.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Hizmet eklenirken hata: ${errInfo.error}`, "ERROR");
        setServices((prev) => prev.filter((item) => item.id !== s.id));
      }
    }
  };
  const updateService = async (s: Service) => {
    try {
      // Optimistic Update
      setServices((prev) => {
        const updated = prev.map((i) => (i.id === s.id ? s : i));
        if (isDemoMode || !db) saveLocal("services", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await updateDoc(doc(db, "services", s.id), s as any);
      }
      showToast("Hizmet güncellendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `services/${s.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Hizmet güncellenirken hata: ${errInfo.error}`, "ERROR");
      }
    }
  };

  const addStaff = async (s: Staff) => {
    try {
      const newStaff = { ...s, active: true };
      // Optimistic Update
      setStaff((prev) => {
        const updated = [...prev, newStaff];
        if (isDemoMode || !db) saveLocal("staff", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await setDoc(doc(db, "staff", s.id), newStaff);
      }
      showToast("Personel başarıyla eklendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `staff/${s.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Personel eklenirken hata: ${errInfo.error}`, "ERROR");
        setStaff((prev) => prev.filter((item) => item.id !== s.id));
      }
    }
  };
  const updateStaff = async (s: Staff) => {
    try {
      // Optimistic Update
      setStaff((prev) => {
        const updated = prev.map((i) => (i.id === s.id ? s : i));
        if (isDemoMode || !db) saveLocal("staff", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await updateDoc(doc(db, "staff", s.id), s as any);
      }
      showToast("Personel güncellendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `staff/${s.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Personel güncellenirken hata: ${errInfo.error}`, "ERROR");
      }
    }
  };

  const addCustomer = async (c: Customer) => {
    try {
      const newCustomer = { ...c, active: true };
      const cleanC = JSON.parse(JSON.stringify(newCustomer));

      // Optimistic Update
      setCustomers((prev) => {
        const updated = [...prev, newCustomer];
        if (isDemoMode || !db) {
          saveLocal("customers", updated);
        }
        return updated;
      });

      if (!isDemoMode && db) {
        await setDoc(doc(db, "customers", c.id), cleanC);
      }
      showToast("Müşteri başarıyla eklendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `customers/${c.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Müşteri eklenirken hata: ${errInfo.error}`, "ERROR");
        setCustomers((prev) => prev.filter((item) => item.id !== c.id));
      }
    }
  };
  const updateCustomer = async (c: Customer) => {
    try {
      const cleanC = JSON.parse(JSON.stringify(c));

      // Optimistic Update
      setCustomers((prev) => {
        const updated = prev.map((i) => (i.id === c.id ? { ...c } : i));
        saveLocal("customers", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await updateDoc(doc(db, "customers", c.id), cleanC as any);
      }
      showToast("Müşteri güncellendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `customers/${c.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Müşteri güncellenirken hata: ${errInfo.error}`, "ERROR");
      }
    }
  };

  const addExpense = async (e: Expense) => {
    try {
      if (!isDemoMode && db) {
        await setDoc(doc(db, "expenses", e.id), { ...e, active: true });
      } else {
        setExpenses((prev) => {
          const n = [...prev, e];
          saveLocal("expenses", n);
          return n;
        });
      }
      showToast("Gider başarıyla eklendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `expenses/${e.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Gider eklenirken hata: ${errInfo.error}`, "ERROR");
      }
    }
  };

  const addTransaction = async (tx: any) => {
    const revenue = Number(tx.grossRevenue) || Number(tx.total) || (tx.items ? tx.items.reduce((acc: number, i: any) => acc + (Number(i.price || 0) * Number(i.quantity || 1)), 0) : 0);
    const formattedItems = (tx.items && tx.items.length > 0) ? tx.items : [{ name: tx.notes || 'Salon Hizmeti', price: revenue, quantity: 1 }];
    
    const newTx = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      ...tx,
      items: formattedItems,
      grossRevenue: revenue,
      total: revenue,
      timestamp: tx.date || tx.timestamp || new Date().toISOString(),
      active: true,
    };

    // Calculate Loyalty Points (1 point per 10 TL)
    const pointsEarned = Math.floor(revenue / 10);

    try {
      if (!isDemoMode && db) {
        await setDoc(doc(db, "transactions", newTx.id), newTx);
        setTransactions((prev) => [...prev, newTx]);
      } else {
        setTransactions((prev) => {
          const n = [...prev, newTx];
          saveLocal("transactions", n);
          return n;
        });
      }
      const c = customers.find((x) => x.id === tx.customerId);
      if (c) {
        const newTotalSpent = (c.dna?.totalSpent || 0) + revenue;
        const newLoyaltyPuan = (c.dna?.loyaltyPuan || 0) + pointsEarned;
        const totalVisits = (c.history?.length || 0) + 1;
        const newTier = calculateTier(newTotalSpent, newLoyaltyPuan, totalVisits);
        const newDNA = {
          ...c.dna,
          totalSpent: newTotalSpent,
          loyaltyPuan: newLoyaltyPuan,
        };
        const newHistory = [...(c.history || []), newTx.timestamp];
        const newWalletBalance = c.walletBalance || 0;
        await updateCustomer({ ...c, tier: newTier, walletBalance: newWalletBalance, dna: newDNA, history: newHistory });

        if (newTier !== c.tier) {
          addNotification({
            type: "SYSTEM",
            title: "Tebrikler!",
            message: `${c.fullName} müşterisi ${newTier} seviyesine yükseldi!`,
          });
          showToast(
            `${c.fullName} müşterisi ${newTier} seviyesine yükseldi!`,
            "SUCCESS",
          );
        } else {
          showToast(
            `İşlem Başarılı: +${pointsEarned} L'YSF Puan kazanıldı! Seviye: ${newTier}`,
            "SUCCESS",
          );
        }
      }
    } catch (error: any) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `transactions/${newTx.id}`,
        );
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`İşlem kaydedilirken hata: ${errInfo.error}`, "ERROR");
      }
    }
  };

  const addDevice = async (d: Device) => {
    try {
      const newDevice = { ...d, active: true };
      // Optimistic Update
      setDevices((prev) => {
        const updated = [...prev, newDevice];
        if (isDemoMode || !db) saveLocal("devices", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await setDoc(doc(db, "devices", d.id), newDevice);
      }
      showToast("Cihaz başarıyla eklendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `devices/${d.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Cihaz eklenirken hata: ${errInfo.error}`, "ERROR");
        setDevices((prev) => prev.filter((item) => item.id !== d.id));
      }
    }
  };

  const updateDevice = async (d: Device) => {
    try {
      // Optimistic Update
      setDevices((prev) => {
        const updated = prev.map((i) => (i.id === d.id ? d : i));
        if (isDemoMode || !db) saveLocal("devices", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await updateDoc(doc(db, "devices", d.id), { ...d });
      }
      showToast("Cihaz güncellendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `devices/${d.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Cihaz güncellenirken hata: ${errInfo.error}`, "ERROR");
      }
    }
  };

  const addDrink = async (d: Drink) => {
    try {
      const newDrink = { ...d, active: true };
      // Optimistic Update
      setDrinks((prev) => {
        const updated = [...prev, newDrink];
        if (isDemoMode || !db) saveLocal("drinks", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await setDoc(doc(db, "drinks", d.id), newDrink);
      }
      showToast("İçecek başarıyla eklendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.WRITE, `drinks/${d.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`İçecek eklenirken hata: ${errInfo.error}`, "ERROR");
        setDrinks((prev) => prev.filter((item) => item.id !== d.id));
      }
    }
  };
  const updateDrink = async (d: Drink) => {
    try {
      // Optimistic Update
      setDrinks((prev) => {
        const updated = prev.map((i) => (i.id === d.id ? d : i));
        if (isDemoMode || !db) saveLocal("drinks", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await updateDoc(doc(db, "drinks", d.id), d as any);
      }
      showToast("İçecek güncellendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `drinks/${d.id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`İçecek güncellenirken hata: ${errInfo.error}`, "ERROR");
      }
    }
  };

  const addPackage = async (p: ServicePackage) => {
    try {
      const newPackage = { ...p, active: true };
      // Optimistic Update
      setServicePackages((prev) => {
        const updated = [...prev, newPackage];
        if (isDemoMode || !db) saveLocal("servicePackages", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await setDoc(doc(db, "servicePackages", p.id), newPackage);
      }
      showToast("Paket başarıyla eklendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `servicePackages/${p.id}`,
        );
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Paket eklenirken hata: ${errInfo.error}`, "ERROR");
        setServicePackages((prev) => prev.filter((item) => item.id !== p.id));
      }
    }
  };
  const updatePackage = async (p: ServicePackage) => {
    try {
      // Optimistic Update
      setServicePackages((prev) => {
        const updated = prev.map((i) => (i.id === p.id ? p : i));
        if (isDemoMode || !db) saveLocal("servicePackages", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await updateDoc(doc(db, "servicePackages", p.id), p as any);
      }
      showToast("Paket güncellendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `servicePackages/${p.id}`,
        );
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Paket güncellenirken hata: ${errInfo.error}`, "ERROR");
      }
    }
  };

  const addAppointment = async (app: Appointment) => {
    try {
      const newApp = { ...app, active: true };
      // Optimistic Update
      setAppointments((prev) => {
        const updated = [...prev, newApp];
        if (isDemoMode || !db) saveLocal("appointments", updated);
        return updated;
      });

      if (!isDemoMode && db) {
        await setDoc(doc(db, "appointments", app.id), newApp);
      }

      addNotification({
        type: "APPOINTMENT_REQUEST",
        title: "Yeni Randevu",
        message: `${app.date} ${app.time} için yeni randevu oluşturuldu.`,
      });
      showToast("Randevu başarıyla oluşturuldu.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `appointments/${app.id}`,
        );
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Randevu oluşturulurken hata: ${errInfo.error}`, "ERROR");
        setAppointments((prev) => prev.filter((item) => item.id !== app.id));
      }
    }
  };

  const updateAppointmentStatus = async (id: string, status: any) => {
    try {
      if (!isDemoMode && db) {
        await updateDoc(doc(db, "appointments", id), { status });
      } else {
        const updated = appointments.map((a) =>
          a.id === id ? { ...a, status } : a,
        );
        setAppointments(updated);
        saveLocal("appointments", updated);
      }
      showToast("Randevu durumu güncellendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `appointments/${id}`);
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Randevu güncellenirken hata: ${errInfo.error}`, "ERROR");
      }
    }
  };

  const updateAppointment = async (app: Appointment) => {
    try {
      if (!isDemoMode && db) {
        await setDoc(doc(db, "appointments", app.id), app);
      } else {
        const updated = appointments.map((a) => (a.id === app.id ? app : a));
        setAppointments(updated);
        saveLocal("appointments", updated);
      }
      showToast("Randevu güncellendi.", "SUCCESS");
    } catch (error: any) {
      try {
        handleFirestoreError(
          error,
          OperationType.UPDATE,
          `appointments/${app.id}`,
        );
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Randevu güncellenirken hata: ${errInfo.error}`, "ERROR");
      }
    }
  };

  const addBodyAnalysis = async (
    customerId: string,
    analysis: BodyAnalysis,
  ) => {
    const c = customers.find((x) => x.id === customerId);
    if (!c) return;
    const updated = { ...c, bodyAnalysis: [...c.bodyAnalysis, analysis] };
    updateCustomer(updated);
  };

  const addWellnessEntry = async (
    customerId: string,
    entry: Omit<WellnessEntry, "id">,
  ) => {
    const c = customers.find((x) => x.id === customerId);
    if (!c) return;

    const newEntry: WellnessEntry = {
      ...entry,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    };

    const updated = { ...c, wellnessLog: [...(c.wellnessLog || []), newEntry] };
    updateCustomer(updated);
  };

  const useSession = async (customerId: string, packageId: string) => {
    const c = customers.find((x) => x.id === customerId);
    if (!c) return;
    const updatedPackages = c.packages.map((p) =>
      p.id === packageId
        ? { ...p, remainingSessions: Math.max(0, p.remainingSessions - 1) }
        : p,
    );
    updateCustomer({ ...c, packages: updatedPackages });
  };

  const calculateTier = (spent: number, points: number = 0, visits: number = 0): MembershipTier => {
    const s = Number(spent) || 0;
    const p = Number(points) || 0;
    const v = Number(visits) || 0;

    const blackLimit = tierLimits?.BLACK_VIP ?? 50000;
    const platLimit = tierLimits?.PLATINUM ?? 30000;
    const goldLimit = tierLimits?.GOLD ?? 15000;
    const silverLimit = tierLimits?.SILVER ?? 5000;
    const bronzeLimit = tierLimits?.BRONZE ?? 0;

    if (s >= blackLimit || p >= blackLimit || v >= 25) return MembershipTier.BLACK_VIP;
    if (s >= platLimit || p >= platLimit || v >= 15) return MembershipTier.PLATINUM;
    if (s >= goldLimit || p >= goldLimit || v >= 8) return MembershipTier.GOLD;
    if (s >= silverLimit || p >= silverLimit || v >= 3) return MembershipTier.SILVER;
    return MembershipTier.BRONZE;
  };

  const completeSale = async (
    customerId: string,
    staffId: string,
    items: any[],
    paymentType: any,
    rating?: number,
  ) => {
    const newTx: Transaction = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      branchId: "b1",
      customerId,
      staffId,
      items,
      grossRevenue: items.reduce(
        (acc: number, i: any) => acc + i.price * i.quantity,
        0,
      ),
      netProfit:
        items.reduce((acc: number, i: any) => acc + i.price * i.quantity, 0) *
        0.8, // Mock margin
      paymentType,
      rating,
      timestamp: new Date().toISOString(),
      active: true,
    };

    try {
      setTransactions((prev) => {
        const next = [...prev, newTx];
        if (isDemoMode || !db) {
          saveLocal("transactions", next);
        }
        return next;
      });

      if (!isDemoMode && db) {
        await setDoc(doc(db, "transactions", newTx.id), newTx);
      }
    } catch (error: any) {
      try {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `transactions/${newTx.id}`,
        );
      } catch (e: any) {
        const errInfo = JSON.parse(e.message);
        showToast(`Satış kaydedilirken hata: ${errInfo.error}`, "ERROR");
      }
      return; // Stop if transaction fails
    }

    // 1. UPDATE CUSTOMER (Loyalty + Packages + Tier)
    const c = customers.find((x) => x.id === customerId);
    if (c) {
      const pointsEarned = Math.floor(newTx.grossRevenue * (loyaltyRate / 100));

      const newPackages: SessionPackage[] = [];
      items.forEach((item) => {
        if (item.type === "PACKAGE") {
          const pkgDef = servicePackages.find((p) => p.id === item.id);
          if (pkgDef) {
            newPackages.push({
              id: Math.random().toString(36).substr(2, 9),
              packageTemplateId: pkgDef.id,
              name: pkgDef.name,
              totalSessions: pkgDef.sessionCount || 1,
              remainingSessions: pkgDef.sessionCount || 1,
              purchaseDate: new Date().toISOString(),
            });
          }
        }
      });

      const newTotalSpent = (c.dna?.totalSpent || 0) + newTx.grossRevenue;
      const newLoyaltyPuan = (c.dna?.loyaltyPuan || 0) + pointsEarned;
      const totalVisits = (c.history?.length || 0) + 1;
      const newTier = calculateTier(newTotalSpent, newLoyaltyPuan, totalVisits);

      const updatedCustomer = {
        ...c,
        tier: newTier,
        dna: {
          ...c.dna,
          totalSpent: newTotalSpent,
          loyaltyPuan: newLoyaltyPuan,
        },
        packages: [...(c.packages || []), ...newPackages],
        history: [...(c.history || []), new Date().toISOString()],
      };
      await updateCustomer(updatedCustomer);

      if (newTier !== c.tier) {
        addNotification({
          type: "SYSTEM",
          title: "Tebrikler!",
          message: `${c.fullName} müşterisi ${newTier} seviyesine yükseldi!`,
        });
        showToast(
          `${c.fullName} müşterisi ${newTier} seviyesine yükseldi!`,
          "SUCCESS",
        );
      }
    }

    // 2. UPDATE STAFF (Performance) - In Demo this is local, in Cloud we rely on Transactions
    if (isDemoMode) {
      const s = staff.find((x) => x.id === staffId);
      if (s) {
        const updatedStaff = {
          ...s,
          totalSales: s.totalSales + newTx.grossRevenue,
          performanceScore: Math.min(
            100,
            s.performanceScore + (rating ? rating : 1),
          ),
        };
        updateStaff(updatedStaff);
      }
    }

    addNotification({
      type: "ORDER",
      title: "Satış Tamamlandı",
      message: `${newTx.grossRevenue} TL tutarında satış gerçekleştirildi.`,
    });

    addAuditLog({
      action: "SALE",
      entityType: "TRANSACTION",
      entityId: newTx.id,
      details: `${newTx.grossRevenue} TL satış yapıldı. Müşteri: ${c.fullName}`,
      performedBy: currentRole,
    });
  };

  const addDrinkOrder = async (order: any) => {
    const newOrder = {
      ...order,
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      timestamp: new Date().toLocaleTimeString(),
      status: "RECEIVED",
      active: true,
    };
    if (!isDemoMode && db) {
      await setDoc(doc(db, "drinkOrders", newOrder.id), newOrder);
    } else {
      setDrinkOrders((prev) => {
        const n = [...prev, newOrder];
        saveLocal("drinkOrders", n);
        return n;
      });
    }
    addNotification({
      type: "ORDER",
      title: "Yeni Sipariş",
      message: `${order.customerName} - ${order.drinkName}`,
    });
  };

  const updateDrinkOrderStatus = async (id: string, status: any) => {
    if (!isDemoMode && db) {
      await updateDoc(doc(db, "drinkOrders", id), { status });
    } else {
      const updated = drinkOrders.map((o) =>
        o.id === id ? { ...o, status } : o,
      );
      setDrinkOrders(updated);
      saveLocal("drinkOrders", updated);
    }
  };

  // --- DELETE FUNCTIONALITY (SOFT DELETE FOR CLOUD) ---
  const deleteData = async (id: string, type: string) => {
    // Confirmation is handled in the UI components to avoid double dialogs

    if (!isDemoMode && db) {
      const collectionMap: Record<string, string> = {
        PRODUCT: "products",
        SERVICE: "services",
        STAFF: "staff",
        CUSTOMER: "customers",
        EXPENSE: "expenses",
        APPOINTMENT: "appointments",
        NOTIFICATION: "notifications",
        DRINK: "drinks",
        PACKAGE: "servicePackages",
        LOYALTY_RULE: "loyaltyRules",
        TRANSACTION: "transactions",
      };
      const colName = collectionMap[type];
      if (colName) {
        try {
          // Optimistic Update for Cloud Mode (Immediate UI Feedback)
          if (type === "PRODUCT")
            setProducts((prev) => prev.filter((x) => x.id !== id));
          if (type === "SERVICE")
            setServices((prev) => prev.filter((x) => x.id !== id));
          if (type === "STAFF")
            setStaff((prev) => prev.filter((x) => x.id !== id));
          if (type === "CUSTOMER")
            setCustomers((prev) => prev.filter((x) => x.id !== id));
          if (type === "EXPENSE")
            setExpenses((prev) => prev.filter((x) => x.id !== id));
          if (type === "APPOINTMENT")
            setAppointments((prev) => prev.filter((x) => x.id !== id));
          if (type === "NOTIFICATION")
            setNotifications((prev) => prev.filter((x) => x.id !== id));
          if (type === "DRINK")
            setDrinks((prev) => prev.filter((x) => x.id !== id));
          if (type === "PACKAGE")
            setServicePackages((prev) => prev.filter((x) => x.id !== id));
          if (type === "LOYALTY_RULE")
            setLoyaltyRules((prev) => prev.filter((x) => x.id !== id));
          if (type === "TRANSACTION")
            setTransactions((prev) => prev.filter((x) => x.id !== id));

          await updateDoc(doc(db, colName, id), { active: false });
          addAuditLog({
            action: "DELETE",
            entityType: type as any,
            entityId: id,
            details: `${type} silindi`,
            performedBy: currentRole,
          });
          showToast("Başarıyla Silindi", "SUCCESS");
        } catch (e) {
          handleFirestoreError(e, OperationType.DELETE, `${colName}/${id}`);
          showToast(
            "Silme işlemi başarısız oldu. Yetkinizi kontrol edin.",
            "ERROR",
          );
        }
      }
      return;
    }

    // Demo Mode Delete (Local) - Using functional updates to prevent stale state
    if (type === "PRODUCT")
      setProducts((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("products", n);
        return n;
      });
    if (type === "SERVICE")
      setServices((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("services", n);
        return n;
      });
    if (type === "STAFF")
      setStaff((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("staff", n);
        return n;
      });
    if (type === "DRINK")
      setDrinks((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("drinks", n);
        return n;
      });
    if (type === "PACKAGE")
      setServicePackages((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("servicePackages", n);
        return n;
      });
    if (type === "LOYALTY_RULE")
      setLoyaltyRules((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("system_config", {
          adminKey,
          receptionistKey,
          staffKey,
          kvkkText,
          loyaltyRate,
          tierLimits,
          loyaltyRules: n,
        });
        return n;
      });
    if (type === "NOTIFICATION")
      setNotifications((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("notifications", n);
        return n;
      });
    if (type === "EXPENSE")
      setExpenses((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("expenses", n);
        return n;
      });
    if (type === "APPOINTMENT")
      setAppointments((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("appointments", n);
        return n;
      });
    if (type === "CUSTOMER")
      setCustomers((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("customers", n);
        return n;
      });
    if (type === "TRANSACTION")
      setTransactions((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("transactions", n);
        return n;
      });
    if (type === "BRANCH")
      setBranches((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("branches", n);
        return n;
      });
    if (type === "DEVICE")
      setDevices((prev) => {
        const n = prev.filter((x) => x.id !== id);
        saveLocal("devices", n);
        return n;
      });

    addAuditLog({
      action: "DELETE",
      entityType: type as any,
      entityId: id,
      details: `${type} silindi`,
      performedBy: currentRole,
    });
    showToast("Başarıyla Silindi", "SUCCESS");
  };

  const checkServicePerformance = () => {};
  const exportData = () => {
    const data = {
      products,
      services,
      customers,
      staff,
      transactions,
      expenses,
      appointments,
      branches,
      devices,
      drinks,
      servicePackages,
      notifications,
      drinkOrders,
      system_config: {
        adminKey,
        receptionistKey,
        staffKey,
        kvkkText,
        loyaltyRate,
        tierLimits,
        loyaltyRules,
      },
    };
    const blob = new Blob([safeStringify(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `LYSF_BACKUP_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(link);
    link.click();
  };

  const importData = async (file: File) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      if (data.products) setProducts(data.products);
      if (data.services) setServices(data.services);
      if (data.customers) setCustomers(data.customers);
      if (data.staff) setStaff(data.staff);
      if (data.transactions) setTransactions(data.transactions);
      if (data.expenses) setExpenses(data.expenses);
      if (data.appointments) setAppointments(data.appointments);
      if (data.drinks) setDrinks(data.drinks);
      if (data.servicePackages) setServicePackages(data.servicePackages);

      Object.keys(data).forEach((k) => {
        if (k !== "system_config") saveLocal(k, data[k]);
      });

      if (data.system_config) {
        const sc = data.system_config;
        setAdminKey(sc.adminKey || "ADMIN_LYSF");
        setReceptionistKey(sc.receptionistKey || "RECEP_LYSF");
        setStaffKey(sc.staffKey || "EXPERT_LYSF");
        setKvkkText(sc.kvkkText || DEFAULT_KVKK);
        setLoyaltyRate(sc.loyaltyRate || 5);
        setLoyaltyRules(sc.loyaltyRules || []);
        saveLocal("system_config", sc);
      }
      return { success: true, message: "Yüklendi" };
    } catch (e) {
      return { success: false, message: "Dosya hatası" };
    }
  };

  const generateAIResponse = async (
    prompt: string,
    systemInstruction?: string,
  ): Promise<string> => {
    try {
      const response = await fetch("/api/gemini/generate-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          systemInstruction: systemInstruction || "Sen L'YSF Life Center'ın akıllı asistanısın. Lüks, profesyonel ve çözüm odaklı bir dille konuş. VIP merkezimiz için hizmet veriyorsun."
        }),
      });

      if (!response.ok) {
        throw new Error("Yapay zeka proxy yanıt hatası");
      }
      const data = await response.json();
      return data.text || "";
    } catch (error: any) {
      console.error("Gemini AI Proxy Error, using fallback:", error);
      return "L'YSF AI şu an geçici bir yoğunluk yaşıyor. Lütfen daha sonra tekrar deneyin.";
    }
  };

  // --- AUTOMATIC SYSTEM EVOLUTION ---
  useEffect(() => {
    if (!autoEvolutionEnabled) return;

    const evolutionInterval = setInterval(async () => {
      if (Math.random() > 0.9) {
        try {
          await applySystemEvolution();
          addNotification({
            type: "SYSTEM",
            title: "Otonom Sistem Güncellemesi",
            message: "Sistem, AI tarafından keşfedilen bir optimizasyonu otomatik olarak uyguladı.",
          });
        } catch (e) {
          console.error("Auto-evolution failed:", e);
        }
      }
    }, 300000);

    return () => clearInterval(evolutionInterval);
  }, [autoEvolutionEnabled, applySystemEvolution, addNotification]);

  const contextValue = useMemo(
    () => ({
      branches,
      devices,
      products,
      services,
      customers,
      staff,
      transactions,
      expenses,
      appointments,
      notifications,
      auditLogs,
      systemErrors,
      drinks,
      loyaltyRules,
      campaigns,
      loyaltyRate,
      tierLimits,
      servicePackages,
      drinkOrders,
      adminKey,
      receptionistKey,
      staffKey,
      kioskKey,
      kvkkText,
      venueStatus,
      updateVenueStatus,
      currentRole,
      isRoleSynced,
      setRole,
      activeCall,
      isAuthenticated,
      isOnline,
      login,
      logout,
      updateSystemKeys,
      updateKvkkText,
      updateLoyaltySettings,
      completeSale,
      checkServicePerformance,
      exportData,
      importData,
      addAppointment,
      updateAppointmentStatus,
      updateAppointment,
      deleteData,
      addProduct,
      updateProduct,
      addService,
      updateService,
      addStaff,
      updateStaff,
      addCustomer,
      updateCustomer,
      addExpense,
      addTransaction,
      addDevice,
      updateDevice,
      addBodyAnalysis,
      useSession,
      addNotification,
      addAuditLog,
      markNotifRead,
      addDrink,
      updateDrink,
      pendingCheckouts,
      createPendingCheckout,
      getPendingCheckout,
      removePendingCheckout,
      analyzeProductLabel,
      systemVersion,
      appliedEvolutions,
      autoEvolutionEnabled,
      setAutoEvolutionEnabled: saveAutoEvo,
      applySystemEvolution,
      triggerEvolution,
      userSettings,
      updateUserSettings,
      addPackage,
      updatePackage,
      addDrinkOrder,
      updateDrinkOrderStatus,
      addCampaign,
      deleteCampaign,
      updateDietPlan,
      sendDietMessage,
      initiateCall,
      answerCall,
      endCall,
      generateHealthReport,
      addWellnessEntry,
      searchCustomers,
      loadMoreCustomers,
      hasMoreCustomers,
      isLoadingCustomers,
      showToast,
      firebaseLogin,
      firebaseGoogleLogin,
      firebaseRegister,
      firebaseResetPassword,
      firebaseSendEmailVerification,
      currentUser,
      updateUserProfile,
      generateAIResponse,
      systemHealth,
      systemHealthHistory,
      systemEvolutions,
      atmosphere,
      toggleAtmosphere,
      getSmartUpsell,
      features,
      toggleFeature,
      mediaSettings,
      updateMediaSettings,
      legalSettings,
      updateLegalSettings,
      inquiries,
      addInquiry,
      updateInquiryStatus,
      updateInquiryReplyDraft,
      deleteInquiry,
      quickResponses,
      addQuickResponse,
      updateQuickResponse,
      deleteQuickResponse,
      skinAnalyses,
      addSkinAnalysis,
      updateSkinAnalysisStatus,
      siteConfig,
      updateSiteConfig,
      cookiePreferences,
      updateCookiePreferences,
      generateAiCustomizationProposal,
      playLuxuryChime,
      triggerDesktopNotification,
      notifPermission,
      requestNotifPermission,
    }),
    [
      branches,
      devices,
      products,
      services,
      customers,
      staff,
      transactions,
      expenses,
      appointments,
      notifications,
      auditLogs,
      systemErrors,
      drinks,
      loyaltyRules,
      campaigns,
      loyaltyRate,
      tierLimits,
      servicePackages,
      drinkOrders,
      adminKey,
      receptionistKey,
      staffKey,
      kioskKey,
      kvkkText,
      venueStatus,
      currentRole,
      isRoleSynced,
      activeCall,
      isAuthenticated,
      isOnline,
      pendingCheckouts,
      systemVersion,
      appliedEvolutions,
      autoEvolutionEnabled,
      userSettings,
      hasMoreCustomers,
      isLoadingCustomers,
      currentUser,
      systemHealth,
      systemHealthHistory,
      systemEvolutions,
      atmosphere,
      features,
      mediaSettings,
      legalSettings,
      inquiries,
      quickResponses,
      skinAnalyses,
      siteConfig,
      cookiePreferences,
      notifPermission,
    ],
  );

  return (
    <SalonContext.Provider value={contextValue}>
      {toast.visible && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
        />
      )}
      {children}
    </SalonContext.Provider>
  );
};

export const useSalon = () => {
  const context = useContext(SalonContext);
  if (!context) throw new Error("useSalon error");
  return context;
};
