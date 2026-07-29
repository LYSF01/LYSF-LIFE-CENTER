
export enum UserRole {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  FINANCE_MANAGER = 'FINANCE_MANAGER',
  OPS_MANAGER = 'OPS_MANAGER',
  EXPERT = 'EXPERT',
  RECEPTIONIST = 'RECEPTIONIST',
  TRAINEE = 'TRAINEE',
  CUSTOMER_VIP = 'CUSTOMER_VIP',
  CUSTOMER = 'CUSTOMER',
  STAFF = 'STAFF',
  KIOSK = 'KIOSK'
}

export interface AuditLog {
  id: string;
  action: 'LOGIN' | 'LOGOUT' | 'CREATE' | 'UPDATE' | 'DELETE' | 'SALE' | 'REGISTER_REQUEST' | 'REGISTER_APPROVE' | 'SYSTEM_UPDATE';
  entityType: 'CUSTOMER' | 'STAFF' | 'PRODUCT' | 'SERVICE' | 'TRANSACTION' | 'APPOINTMENT' | 'SYSTEM';
  entityId?: string;
  details: string;
  performedBy: string; // User ID or Name
  timestamp: string;
}

export interface SystemError {
  id: string;
  error: string;
  operationType: string;
  path: string | null;
  authInfo: any;
  timestamp: string;
  userAgent: string;
  url: string;
}

export interface ActiveCall {
  customerId: string;
  hostName: string;
  type: 'VIDEO' | 'AUDIO';
  status: 'RINGING' | 'CONNECTED' | 'ENDED';
  timestamp: string;
}

export interface AppNotification {
  id: string;
  type: 'ORDER' | 'APPOINTMENT_REQUEST' | 'OFFER_ACCEPTED' | 'SYSTEM' | 'LOW_STOCK' | 'REWARD_ALERT' | 'PERFORMANCE_ALERT' | 'DIET_CHAT' | 'REGISTRATION_REQUEST' | 'INCOMING_CALL' | 'AUDIT_LOG' | 'AUTOMATION';
  title: string;
  message: string;
  timestamp: string;
  isRead: boolean;
  active?: boolean;
  action?: string;
  data?: any; // To store temporary data like registration details
}

export interface DrinkOrder {
  id: string;
  customerId: string;
  customerName: string;
  drinkName: string;
  status: 'RECEIVED' | 'PREPARING' | 'ON_THE_WAY' | 'DELIVERED';
  timestamp: string;
  active?: boolean;
}

export enum MembershipTier {
  BRONZE = 'BRONZE',
  SILVER = 'SILVER',
  GOLD = 'GOLD',
  PLATINUM = 'PLATINUM',
  BLACK_VIP = 'BLACK_VIP'
}

export interface LoyaltyRule {
  id: string;
  type?: 'POINTS' | 'STAMPS';
  category?: 'SKIN_CARE' | 'NAIL' | 'DIET' | 'BODY' | 'GENERAL';
  minPoints?: number;
  minStamps?: number;
  reward?: string;
  title?: string;
  description?: string;
  points?: number;
  requirementType?: string;
  requirementValue?: number;
  active?: boolean;
}

export interface ServicePackage {
  id: string;
  name: string;
  description: string;
  price: number;
  minTier: MembershipTier; 
  features: string[];
  sessionCount?: number; 
  imageUrl?: string;
  active?: boolean;
}

export interface Branch {
  id: string;
  name: string;
  location: string;
  monthlyFixedCosts: number;
  active?: boolean;
}

export interface Device {
  id: string;
  name: string;
  currentHours: number;
  maxHoursBeforeMaintenance: number;
  lastMaintenanceDate: string;
  status: 'ACTIVE' | 'MAINTENANCE' | 'ERROR';
  active?: boolean;
}

export interface Service {
  id: string;
  name: string;
  description?: string;
  category: 'SKIN_CARE' | 'NAIL' | 'DIET' | 'BODY' | 'GENERAL';
  duration: number;
  price: number;
  commissionRate?: number; 
  productCostPerSession?: number;
  energyAndOverheadPerMinute?: number;
  linkedProductId?: string;
  pointsToEarn?: number;
  active?: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  stock: number;
  costPrice: number;
  salePrice: number;
  unit: string;
  volumePerUnit: number;
  currentUnitRemaining: number;
  usagePerSession: number;
  isProfessional: boolean;
  barcode?: string;
  wasteThreshold: number;
  lowStockThreshold: number;
  lastAuditDate: string;
  active?: boolean;
}

export interface BodyAnalysis {
  date: string;
  weight: number;
  height: number;
  fatPercentage: number;
  muscleMass: number;
  bmi: number;
}

export interface Drink {
  id: string;
  name: string;
  icon: string;
  description: string;
  active?: boolean;
}

export interface SignedDocument {
  id: string;
  title: string;
  type: 'KVKK' | 'TREATMENT_CONSENT' | 'DIET_CONTRACT';
  content: string;
  signature: string;
  timestamp: string;
  ipAddress?: string;
  clientInfo?: string;
}

export interface CustomerDNA {
  spendingPattern: number;
  churnRisk: number;
  packagePropensity: number;
  luxuryTrendScore: number;
  nextVisitPrediction: string;
  loyaltyPuan: number;
  totalSpent: number;
  sentimentScore?: number; // 0-100
  wellnessGoals?: string[];
  avgSleep?: number;
  waterIntake?: string;
  visitFrequency?: number;
  avgBasket?: number;
  preferences?: string[];
}

export interface ConciergeRequest {
  id: string;
  title: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
  deadline?: string;
  notes?: string;
  createdAt: string;
}

// --- NEW DIET INTERFACES ---
export interface DietMeal {
  title: string;
  content: string;
  calories?: number;
  isCheat?: boolean;
}

export interface DietDay {
  dayName: string; // Pazartesi, Salı vb.
  meals: {
    breakfast: DietMeal;
    lunch: DietMeal;
    dinner: DietMeal;
    snacks: DietMeal[];
  };
  waterTarget: number; // Litre
  notes: string;
}

export interface ChatMessage {
  id: string;
  sender: 'CUSTOMER' | 'DIETITIAN' | 'MANAGER';
  content: string; // Text or Base64 Image or Base64 Audio
  type: 'TEXT' | 'IMAGE' | 'VIDEO' | 'CALL_REQUEST' | 'AUDIO';
  timestamp: string;
  isRead: boolean;
}

export interface WellnessPlan {
  wellnessPlanTitle: string;
  introMessage: string;
  recommendedServices: {
    serviceId: string;
    reason: string;
  }[];
  dailyRoutineSuggestion: string;
  nutritionTip: string;
  timestamp?: string; // To know when it was generated
}

export enum WellnessMood {
  HAPPY = 'HAPPY',
  NEUTRAL = 'NEUTRAL',
  SAD = 'SAD',
  STRESSED = 'STRESSED',
  ENERGETIC = 'ENERGETIC',
  TIRED = 'TIRED'
}

export interface WellnessEntry {
  id: string;
  date: string;
  sleepHours: number;
  stressLevel: number; // 1-10
  activityMinutes: number;
  waterIntake: number; // Liters
  mood: WellnessMood;
  notes?: string;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  tcNo: string;
  tier: MembershipTier;
  branchId: string;
  dna: CustomerDNA;
  packages: SessionPackage[]; // Purchased packages
  history: string[];
  consentSigned: boolean;
  signature?: string; 
  signedDocuments: SignedDocument[];
  preferences: { music: string; drink: string; notes: string; temperature?: string };
  email?: string;
  address?: string;
  instagram?: string;
  birthDate?: string; // YYYY-MM-DD
  gender?: 'FEMALE' | 'MALE' | 'OTHER';
  occupation?: string;
  referralSource?: string;
  walletBalance?: number;
  medicalHistory?: {
    allergies: string[];
    skinConditions: string[];
    medications: string[];
    notes: string;
  };
  bodyAnalysis: BodyAnalysis[];
  wellnessLog?: WellnessEntry[]; // New Wellness Log
  gallery: string[]; 
  specialPriceList?: Record<string, number>; 
  loyaltyStamps?: { skinCare: number; nail: number; diet?: number; };
  wellnessPlan?: WellnessPlan; // AI Generated Plan
  conciergeRequests?: ConciergeRequest[]; // VIP Concierge
  // DIET EXTENSIONS
  dietPassword?: string; // Özel giriş şifresi
  dietPlan?: DietDay[]; // Haftalık plan
  dietChatHistory?: ChatMessage[];
  dietContractSigned?: boolean; // Diyet sözleşmesi imzalandı mı?
  active?: boolean;
  onboardingCompleted?: boolean;
  createdAt?: string;
}

export interface SessionPackage {
  id: string; // Unique ID for this specific purchase
  packageTemplateId: string; // Reference to the ServicePackage
  name: string;
  totalSessions: number;
  remainingSessions: number;
  purchaseDate: string;
}

export interface PendingCheckout {
  id: string;
  code: string;
  customerId: string;
  staffId: string;
  items: TransactionItem[];
  subtotal: number;
  timestamp: string;
}

export interface TransactionItem {
  type: 'SERVICE' | 'PRODUCT' | 'PACKAGE';
  id: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Transaction {
  id: string;
  branchId: string;
  customerId: string;
  staffId: string;
  items: TransactionItem[];
  grossRevenue: number;
  netProfit: number;
  paymentType: 'CASH' | 'CARD' | 'TRANSFER';
  discount?: number;
  rating?: number; 
  timestamp: string;
  active?: boolean;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: 'RENT' | 'BILL' | 'TAX' | 'OTHER';
  date: string;
  active?: boolean;
}

export interface Staff {
  id: string;
  name: string;
  email?: string;
  role: string;
  performanceScore?: number;
  totalSales?: number;
  totalCommissions?: number;
  totalPrim?: number;
  riskScore?: number;
  status?: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED';
  active?: boolean;
  avatar?: string;
  specialty?: string;
  availability?: {
    day: number; // 0-6 (0=Sunday)
    slots: string[]; // ["09:00", "10:30", ...]
  }[];
}

export enum AtmosphereMode {
  LUXURY_DARK = 'LUXURY_DARK', // Siyah/Gold
  FRESH_LIGHT = 'FRESH_LIGHT'  // Beyaz/Gümüş
}

export interface SystemEvolution {
  id: string;
  version: string;
  title: string;
  description: string;
  timestamp: string;
  impact: 'LOW' | 'MEDIUM' | 'HIGH';
  domain: 'Financial' | 'Wellness' | 'Staff' | 'Inventory' | 'CustomerExperience';
  estimatedImprovement: string;
}

export interface CookiePreferences {
  essential: boolean;
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
  consentTimestamp: string;
}

export interface SiteConfiguration {
  id: 'GLOBAL_CONFIG';
  typography: {
    fontFamily: string;
    fontSizeBase: number;
    headingsFont: string;
    fontWeight: string;
    letterSpacing: string;
    lineHeight: string;
  };
  content: Record<string, string>;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    muted: string;
  };
  ui: {
    borderRadius: string; // e.g. '1.5rem'
    buttonStyle: 'FLAT' | 'OUTLINE' | 'GLASS' | 'NEO';
    shadowIntensity: 'NONE' | 'SOFT' | 'MEDIUM' | 'HARD';
    glassmorphism: boolean;
    pageTransitions: boolean;
  };
  legal: {
    kvkkText: string;
    privacyPolicy: string;
    termsText: string;
    explicitConsentText: string;
    lastAuditDate: string;
    isSecurityHardened: boolean;
    corporate: {
      officialTitle: string;
      mersisNo: string;
      taxNo: string;
      taxOffice: string;
      kepAddress: string;
      address: string;
      phone: string;
      regulatoryNotice: string;
    };
  };
  cookies: {
    title: string;
    message: string;
    showBanner: boolean;
    lastUpdated: string;
    categories: {
      essential: string;
      analytics: string;
      marketing: string;
      functional: string;
    };
  };
  aiSuggestions: {
    lastSuggestion?: string;
    suggestionType?: 'UI' | 'CONTENT' | 'LEGAL' | 'SECURITY';
    timestamp?: string;
  };
  lastUpdated: string;
}

export interface LegalSettings {
  kvkkUpdateDate: string;
  cookieUpdateDate: string;
}

export interface UserPreferences {
  darkMode: boolean;
  language: 'TR' | 'EN';
}

export interface Campaign {
  id: string;
  name?: string; // Compatibility
  title: string;
  description: string;
  discountRate: number;
  startDate?: string; // Compatibility
  endDate?: string; // Compatibility
  validUntil: string;
  bannerImage?: string;
  active: boolean;
  type: string;
}

export interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  timestamp: string;
  status: 'NEW' | 'CONTACTED' | 'ARCHIVED';
}

export interface SkinAnalysisReport {
  id: string;
  customerId?: string;
  customerName: string;
  phone: string;
  ageRange?: string;
  skinType: string;
  concerns: string[];
  lifestyle?: {
    sleep?: string;
    stress?: string;
    water?: string;
    sunExposure?: string;
  };
  routine?: {
    usage?: string;
    products?: string[];
  };
  aiAdvice: string;
  recommendedProducts?: string[];
  recommendedServices?: string[];
  criticalTip?: string;
  fragranceProfile?: {
    topNotes: string[];
    heartNotes: string[];
    baseNotes: string[];
    mood: string;
  };
  prognosis?: {
    week4?: string;
    week8?: string;
    week12?: string;
  };
  status: 'PENDING' | 'REVIEWED' | 'CONTACTED';
  timestamp: string;
}

export interface Appointment {
  id: string;
  customerId: string;
  serviceId: string;
  staffId: string;
  date: string;
  time: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED';
  reminderSent: boolean;
  depositAmount?: number;
  depositPaid?: boolean;
  active?: boolean;
  notes?: string;
  price?: number;
  pointsToEarn?: number;
}

export interface QuickResponse {
  id: string;
  topic: string; // e.g. "Şikayet / Memnuniyetsizlik", "Genel Teşekkür", "Bütünsel Seans Önerisi"
  title: string; // e.g. "Zarif Özür ve Telafi Teklifi"
  text: string;  // Response template text
  createdAt: string;
}

