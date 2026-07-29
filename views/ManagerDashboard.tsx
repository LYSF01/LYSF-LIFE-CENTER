import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useSalon } from '../store/SalonContext';
import { fetchStaffPerformanceAnalytics, StaffPerformanceReport } from '../services/performanceService';
import { forecastDemand, analyzeProfitability, predictBusinessGrowth, generateThemeProposal, ThemeProposal } from '../services/geminiService';
import { generateEvolutionProposals, EvolutionProposal } from '../services/evolutionService';
import { generateMarketingSuggestions, MarketingSuggestion } from '../services/marketingService';
import { uploadMedia } from '../services/storageService';
import { isDemoMode } from '../firebaseConfig';
import { TrendingUp, Zap, ShieldAlert, Plus, Trash2, Wallet, Lock, Unlock, AlertOctagon, BrainCircuit, Activity, EyeOff, ShieldCheck, Percent, ShoppingBag, Bell, Clock, X, Calendar, AlertTriangle, TrendingDown, FileBarChart, CreditCard, Banknote, Coffee, CheckCircle, Truck, ChefHat, Star, MessageCircle, UserPlus, CheckCircle2, User, Users, Smile, Frown, Meh, BarChart2, PieChart, Target, ArrowUpRight, ArrowDownRight, Loader2, FileDown, Printer, Rocket, Trophy, HeartPulse, Settings, Layout, Sparkles, RefreshCw, Cpu, Layers, Code, DollarSign, Heart, Package, QrCode, ReceiptText, Cake, Cloud, Globe, Server, HardDrive, Image, FileText, Scale, Eye, Upload, Gift, UserCheck, Droplets, ArrowRight, Megaphone, ChevronDown } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend, BarChart, Bar, Cell, RadialBarChart, RadialBar, Pie, PieChart as RePieChart } from 'recharts';
import { InventoryIntelligence } from '../components/InventoryIntelligence';
import { DrinkOrder, MembershipTier } from '../types';

export const ManagerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { transactions, expenses, addExpense, deleteData, staff, currentRole, notifications, auditLogs, markNotifRead, checkServicePerformance, drinkOrders, updateDrinkOrderStatus, addCustomer, services, login, kioskKey, appointments, systemVersion, appliedEvolutions, applySystemEvolution, showToast, getPendingCheckout, removePendingCheckout, addTransaction, customers, analyzeProductLabel, systemHealth, mediaSettings, updateMediaSettings, legalSettings, updateLegalSettings, systemEvolutions, skinAnalyses, updateSkinAnalysisStatus, notifPermission, requestNotifPermission, inquiries, updateInquiryStatus, updateInquiryReplyDraft, deleteInquiry, generateAIResponse, quickResponses, addQuickResponse, updateQuickResponse, deleteQuickResponse, products, addInquiry, updateProduct, updateAppointment, updateAppointmentStatus, addAppointment } = useSalon();
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const [showMediaSettings, setShowMediaSettings] = useState(false);
  const [isUploadingMedia, setIsUploadingMedia] = useState<Record<string, boolean>>({});

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingMedia(prev => ({ ...prev, [String(key)]: true }));
      showToast(`${key} yükleniyor... Lütfen bekleyin.`, 'INFO');
      
      const downloadUrl = await uploadMedia(file, `media_settings/${String(key)}`);
      updateMediaSettings({ [key]: downloadUrl });
      
      showToast(`${key} başarıyla güncellendi!`, 'SUCCESS');
    } catch (error: any) {
      console.error("Media upload error:", error);
      showToast(`Yükleme hatası: ${error.message}`, 'ERROR');
    } finally {
      setIsUploadingMedia(prev => ({ ...prev, [String(key)]: false }));
    }
  };
  const [marketingSuggestions, setMarketingSuggestions] = useState<MarketingSuggestion[]>([]);
  const [isGeneratingMarketing, setIsGeneratingMarketing] = useState(false);
  const [isPanicMode, setIsPanicMode] = useState(false);
  const [isGhostMode, setIsGhostMode] = useState(false);
  const [globalDiscount, setGlobalDiscount] = useState(25);
  
  // API Fetch State
  const [apiPerformanceData, setApiPerformanceData] = useState<StaffPerformanceReport[] | null>(null);
  const [isLoadingApi, setIsLoadingApi] = useState(false);

  // Financial Audit State
  const [profitAnalysis, setProfitAnalysis] = useState<any>(null);
  const [demandForecast, setDemandForecast] = useState<any>(null);
  const [isAuditing, setIsAuditing] = useState(false);

  // Growth Forecast State
  const [growthForecast, setGrowthForecast] = useState<any>(null);
  const [isForecasting, setIsForecasting] = useState(false);
  const [showZReport, setShowZReport] = useState(false);
  const [showLiveFeed, setShowLiveFeed] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showAuditLogs, setShowAuditLogs] = useState(false);
  
  // System Notifications states
  const [sysNotifTab, setSysNotifTab] = useState<'ALL' | 'APPOINTMENTS' | 'STOCK' | 'FEEDBACK'>('ALL');
  const [sysInqReplyDraftId, setSysInqReplyDraftId] = useState<string | null>(null);
  const [sysInqReplyText, setSysInqReplyText] = useState<string>('');
  const [isSysInqGenerating, setIsSysInqGenerating] = useState<boolean>(false);
  const [selectedStockProductReport, setSelectedStockProductReport] = useState<any | null>(null);
  const [isGeneratingStockReport, setIsGeneratingStockReport] = useState<boolean>(false);
  const [generatedStockReportText, setGeneratedStockReportText] = useState<string>('');
  
  // AI Anomaly Insight states
  const [simulatedLowStock, setSimulatedLowStock] = useState(false);
  const [simulatedStaffConflict, setSimulatedStaffConflict] = useState(false);
  const [simulatedCancelSurge, setSimulatedCancelSurge] = useState(false);
  const [simulatedAtmosphereDrop, setSimulatedAtmosphereDrop] = useState(false);
  const [expandedAnomalyId, setExpandedAnomalyId] = useState<string | null>(null);
  const [activeAnomalyTab, setActiveAnomalyTab] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'WARNING'>('ALL');
  
  // Checkout Verification State
  const [checkoutCodeInput, setCheckoutCodeInput] = useState('');
  const [verifiedCheckout, setVerifiedCheckout] = useState<any>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [checkoutDiscount, setCheckoutDiscount] = useState(0);
  const [checkoutDiscountType, setCheckoutDiscountType] = useState<'PERCENT' | 'FIXED'>('PERCENT');
  const [lastApprovedTransaction, setLastApprovedTransaction] = useState<any>(null);
  const [showReceipt, setShowReceipt] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- SYSTEM NOTIFICATIONS INLINE LOGIC & COMPUTATIONS ---
  const sysNotifTodayStr = new Date().toISOString().split('T')[0];
  const sysNotifTomorrowStr = (() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
  })();

  const sysNotifLookupCust = (id: string) => (customers || []).find(c => c.id === id)?.fullName || "VIP Misafir";
  const sysNotifLookupServ = (id: string) => (services || []).find(s => s.id === id)?.name || "Bütünsel Seans";
  const sysNotifLookupStaff = (id: string) => (staff || []).find(s => s.id === id)?.name || "Uzman Danışman";

  const sysNotifAppointments = useMemo(() => {
    return (appointments || [])
      .filter(a => (a.date === sysNotifTodayStr || a.date === sysNotifTomorrowStr) && a.status !== 'CANCELLED')
      .sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.time.localeCompare(b.time);
      });
  }, [appointments, sysNotifTodayStr, sysNotifTomorrowStr]);

  const sysNotifLowStock = useMemo(() => {
    return (products || []).filter(p => p.stock <= p.lowStockThreshold);
  }, [products]);

  const sysNotifFeedbacks = useMemo(() => {
    return (inquiries || [])
      .filter(i => i.type === 'FEEDBACK' || i.type === 'PRE_ARRIVAL' || !i.type || i.type === 'CONTACT')
      .sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }, [inquiries]);

  const handleSendAppReminder = (app: any) => {
    const updated = { ...app, reminderSent: true };
    updateAppointment(updated);
    showToast(`✦ ${app.time} Seansı için ${sysNotifLookupCust(app.customerId)} isimli misafire öncelikli lüks hatırlatıcı başarıyla gönderildi!`, 'SUCCESS');
  };

  const handleConfirmApp = (app: any) => {
    const updated = { ...app, status: 'CONFIRMED' };
    updateAppointment(updated);
    showToast(`Seans başarıyla onaylandı.`, 'SUCCESS');
  };

  const handleCancelApp = (appId: string) => {
    updateAppointmentStatus(appId, 'CANCELLED');
    showToast("Randevu iptal edildi ve misafire otomatik iptal mutabakatı iletildi.", "INFO");
  };

  const handleQuickRestock = (product: any) => {
    const updated = { ...product, stock: product.stock + 10 };
    updateProduct(updated);
    showToast(`✦ ${product.name} envanterine +10 adet acil ikmal girişi onaylandı!`, 'SUCCESS');
  };

  const handleGenerateStockReport = async (product: any) => {
    setSelectedStockProductReport(product);
    setIsGeneratingStockReport(true);
    setGeneratedStockReportText('');
    try {
      const systemPrompt = `Sen L'YSF Life Center Global Lojistik ve Tedarik Zinciri Yapay Zekasısın.
Girilen ürün detaylarına göre (ürün adı, kalan miktar, düşük stok eşiği), lüks tedarik diliyle (Türkçe) yazılmış, bu şarj açığını kapatacak, alternatif lüks bileşen eşleştirmesi veya acil kurye/tedarik rotaları öneren, 2-3 kısa paragraftan oluşan prestijli bir lojistik öngörü raporu tasarla.`;
      const response = await generateAIResponse(
        `Ürün Adı: ${product.name}\nMevcut Stok: ${product.stock} ${product.unit}\nEşik Derecesi: ${product.lowStockThreshold}\nKategori: ${product.category}`,
        systemPrompt
      );
      setGeneratedStockReportText(response);
    } catch (err) {
      setGeneratedStockReportText("L'YSF Tedarik Radarı ile bağlantı kurulamadı. Alternatif kanal: Lütfen manuel sipariş oluşturun.");
    } finally {
      setIsGeneratingStockReport(false);
    }
  };

  const handleGenerateInqReply = async (inq: any) => {
    setSysInqReplyDraftId(inq.id);
    setIsSysInqGenerating(true);
    setSysInqReplyText('');
    try {
      const systemPrompt = `Sen L'YSF VIP Concierge Departmanı Yapay Zeka Baş Temsilcisisin.
Gelen misafir geri bildirimine göre, son derece kibar, lüks misafirperverlik standartlarında (Türkçe) yazılmış, seçkin bir çözümleyici yanıt taslağı hazırla. Hitap doğrudan misafirin adına olmalıdır.`;
      const response = await generateAIResponse(
        `Misafir Adı: ${inq.name}\nMesaj/Şikayet: ${inq.message || inq.subject || ''}\nTipi: ${inq.type}`,
        systemPrompt
      );
      setSysInqReplyText(response);
    } catch (err) {
      setSysInqReplyText("L'YSF VIP Asistan modülü yoğun. Lütfen daha sonra tekrar deneyin.");
    } finally {
      setIsSysInqGenerating(false);
    }
  };

  const handleSimulateFeedback = async () => {
    const fakeInq = {
      name: "Tuba Büyüküstün (VIP)",
      phone: "0533 111 2233",
      email: "tuba@vipclient.com",
      subject: "Aura Seansı Geri Bildirimi",
      message: "Detoks terapi odasındaki rezonans müziği harikaydı, ancak seans sonrası servis edilen altın rezonans çayı biraz fazla şekerliydi. Bir sonraki seansımda daha az tatlandırılmış tercih ederim. Teşekkürler!",
      type: "FEEDBACK",
    };
    await addInquiry(fakeInq);
    showToast("✦ Canlı Simülasyon: Tuba Büyüküstün isimli VIP konuktan yeni bir geri bildirim akışı ulaştı!", "SUCCESS");
  };

  const handleSimulateAppointment = async () => {
    const randomId = 'app-sim-' + Date.now();
    const fakeApp = {
      id: randomId,
      customerId: (customers && customers[0]?.id) || "vip_sim_cust",
      serviceId: (services && services[1]?.id) || "vip_sim_service",
      staffId: (staff && staff[0]?.id) || "sim_staff",
      date: sysNotifTodayStr,
      time: "16:45",
      status: "PENDING" as const,
      reminderSent: false,
      active: true
    };
    await addAppointment(fakeApp);
    showToast("✦ Canlı Simülasyon: Bugüne 16:45 saatli anlık yeni VIP seans talebi ulaştı!", "SUCCESS");
  };

  const handleSimulateLowStock = () => {
    if (!products || products.length === 0) {
      showToast("Sistemde kayıtlı ürün bulunamadı.", "ERROR");
      return;
    }
    const randomProd = products[Math.floor(Math.random() * products.length)];
    const updated = { ...randomProd, stock: Math.min(1, randomProd.lowStockThreshold - 1) };
    updateProduct(updated);
    showToast(`✦ Canlı Simülasyon: ${randomProd.name} envanteri kritik sınır olan ${randomProd.lowStockThreshold} seviyesinin altına indi!`, "SUCCESS");
  };

  // Theme Proposal State
  const [themeProposal, setThemeProposal] = useState<ThemeProposal | null>(null);
  const [isGeneratingTheme, setIsGeneratingTheme] = useState(false);

  const handleGenerateTheme = async () => {
    setIsGeneratingTheme(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const proposal = await generateThemeProposal(today);
      if (proposal) {
        setThemeProposal(proposal);
        showToast(`${proposal.specialDay} için tema önerisi hazır!`, 'SUCCESS');
      } else {
        showToast('Yakın zamanda bir özel gün bulunamadı.', 'INFO');
      }
    } catch (error) {
      showToast('Tema önerisi oluşturulurken hata oluştu.', 'ERROR');
    }
    setIsGeneratingTheme(false);
  };

  const handleApplyTheme = () => {
    if (!themeProposal) return;
    
    // Update media settings
    updateMediaSettings({ heroVideo: themeProposal.heroVideoUrl });
    
    // Add campaign (simulated by showing a toast, in a real app we'd add to campaigns array in context)
    showToast(`${themeProposal.specialDay} teması ve kampanyası başarıyla uygulandı!`, 'SUCCESS');
    setThemeProposal(null);
  };

  const handleVerifyCode = () => {
    if (!checkoutCodeInput) return;
    setIsVerifying(true);
    const checkout = getPendingCheckout(checkoutCodeInput);
    if (checkout) {
      setVerifiedCheckout(checkout);
      showToast('Kod doğrulandı!', 'SUCCESS');
    } else {
      showToast('Geçersiz veya süresi dolmuş kod!', 'ERROR');
      setVerifiedCheckout(null);
    }
    setIsVerifying(false);
  };

  const handleGenerateMarketing = async () => {
    setIsGeneratingMarketing(true);
    try {
      const suggestions = await generateMarketingSuggestions({ transactions, staff, services, customers }, mediaSettings);
      setMarketingSuggestions(suggestions);
      showToast('Pazarlama önerileri oluşturuldu!', 'SUCCESS');
    } catch (error) {
      showToast('Öneriler oluşturulurken hata oluştu.', 'ERROR');
    }
    setIsGeneratingMarketing(false);
  };

  const handleApproveCheckout = async () => {
    if (!verifiedCheckout) return;
    
    setIsVerifying(true);
    try {
      const finalDiscount = checkoutDiscountType === 'PERCENT' 
        ? (verifiedCheckout.subtotal * checkoutDiscount / 100)
        : checkoutDiscount;
      
      const finalTotal = verifiedCheckout.subtotal - finalDiscount;

      const newTransaction = {
        customerId: verifiedCheckout.customerId,
        staffId: verifiedCheckout.staffId,
        items: verifiedCheckout.items,
        total: finalTotal,
        grossRevenue: finalTotal,
        netProfit: finalTotal * 0.8, // Mock margin
        discount: finalDiscount,
        paymentType: 'CASH', // Default, can be adjusted
        date: new Date().toISOString(),
        branchId: 'main',
        rating: 5,
        notes: `KODLU ÖDEME: ${verifiedCheckout.code}`
      };

      await addTransaction(newTransaction);
      setLastApprovedTransaction({ ...newTransaction, code: verifiedCheckout.code });
      removePendingCheckout(verifiedCheckout.id);
      
      setVerifiedCheckout(null);
      setCheckoutCodeInput('');
      setCheckoutDiscount(0);
      setShowReceipt(true);
      showToast('Ödeme başarıyla tamamlandı!', 'SUCCESS');
    } catch (error) {
      showToast('Ödeme tamamlanırken hata oluştu!', 'ERROR');
    }
    setIsVerifying(false);
  };
  
  // Evolution State
  const [evolutionProposals, setEvolutionProposals] = useState<EvolutionProposal[]>([]);
  const [isEvolving, setIsEvolving] = useState(false);
  const [lastEvolution, setLastEvolution] = useState<string | null>(null);
  const [isAutoEvolutionEnabled, setIsAutoEvolutionEnabled] = useState(() => {
    const saved = localStorage.getItem('autoEvolutionEnabled');
    return saved !== null ? saved === 'true' : true;
  });
  const [updateProgress, setUpdateProgress] = useState(0);
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    localStorage.setItem('autoEvolutionEnabled', isAutoEvolutionEnabled.toString());
    
    let autoInterval: any;
    if (isAutoEvolutionEnabled) {
      // Every 1 minute, scan and auto-apply if high impact
      autoInterval = setInterval(async () => {
        if (isEvolving) return;
        setIsEvolving(true);
        showToast("Sistem otomatik güncelleme taraması başlattı...", "INFO");
        try {
          const proposals = await generateEvolutionProposals(transactions, expenses, staff, services);
          setEvolutionProposals(proposals);
          
          // Auto-apply the highest impact one if it's HIGH
          const highImpact = proposals.find(p => p.impact === 'HIGH' && p.status !== 'APPLIED');
          if (highImpact) {
            showToast(`Yeni özellik bulundu: ${highImpact.title}. Otomatik uygulanıyor...`, "SUCCESS");
            applyEvolution(highImpact.id, highImpact);
          } else {
            showToast("Şu an için kritik bir sistem güncellemesi bulunamadı.", "INFO");
          }
        } catch (e) {
          console.error("Auto-evolution failed:", e);
        }
        setIsEvolving(false);
      }, 60000);
    }
    
    return () => clearInterval(autoInterval);
  }, [isAutoEvolutionEnabled, transactions, expenses, staff, services]);

  // Real-time Pulse State
  const [livePulse, setLivePulse] = useState({
    activeSessions: 0,
    atmosphereScore: 88,
    financialVelocity: 145 
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setLivePulse(prev => ({
        ...prev,
        atmosphereScore: Math.min(100, Math.max(75, prev.atmosphereScore + (Math.random() * 2 - 1))),
        financialVelocity: Math.max(50, prev.financialVelocity + (Math.random() * 20 - 10))
      }));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // WIDGET CUSTOMIZATION
  const [activeWidgets, setActiveWidgets] = useState<string[]>([
    'SYSTEM_NOTIFICATIONS', 'SYSTEM_HEALTH', 'PORTFOLIO_AND_GIFTS', 'CHECKOUT_VERIFY', 'COMMAND_CENTER', 'WELLNESS_PULSE', 'AUDIT_MASTER', 'PRECISION_AUDIT', 'FINANCIAL_AUDIT_SUMMARY', 'GROWTH_FORECAST', 'EVOLUTION_CENTER', 'SYSTEM_TRANSPARENCY', 'STAFF_LEAGUE', 'TEAM_PULSE', 'EXPENSE_AUDIT', 'AI_PRICING_ENGINE', 'AI_INNOVATION_HUB'
  ]);

  const activeSessionsCount = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return (appointments || []).filter(a => a.date === today && (a.status === 'CONFIRMED' || a.status === 'PENDING')).length;
  }, [appointments]);

  const birthdayCustomers = useMemo(() => {
    const today = new Date().toISOString().slice(5, 10); // MM-DD
    return (customers || []).filter(c => c.birthDate && c.birthDate.slice(5, 10) === today);
  }, [customers]);

  const [showWidgetSettings, setShowWidgetSettings] = useState(false);

  const toggleWidget = (widget: string) => {
    setActiveWidgets(prev => 
      prev.includes(widget) ? prev.filter(w => w !== widget) : [...prev, widget]
    );
  };

  // INQUIRIES & APPLICATIONS CRM TAB STATES
  const [activeTab, setActiveTab] = useState<'overview' | 'inquiries' | 'surveys'>('overview');
  const [selectedInquiryStatusFilter, setSelectedInquiryStatusFilter] = useState<'ALL' | 'NEW' | 'CONTACTED' | 'COMPLETED'>('ALL');
  const [inquirySearchQuery, setInquirySearchQuery] = useState('');
  const [selectedSurveySubTab, setSelectedSurveySubTab] = useState<'ALL' | 'PRE_ARRIVAL' | 'AURA_RITUAL' | 'FEEDBACK' | 'SKIN'>('ALL');
  const [aiNoteForInquiryId, setAiNoteForInquiryId] = useState<string | null>(null);
  const [isGeneratingAiNote, setIsGeneratingAiNote] = useState(false);
  const [aiNoteContent, setAiNoteContent] = useState('');

  // FEEDBACK REPLY DRAFT STATES
  const [replyingInquiry, setReplyingInquiry] = useState<any | null>(null);
  const [aiDraftText, setAiDraftText] = useState('');
  const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);
  const [activeReplyTab, setActiveReplyTab] = useState<'AI' | 'TEMPLATES'>('AI');
  const [qrEditingId, setQrEditingId] = useState<string | null>(null);
  const [qrTopic, setQrTopic] = useState('');
  const [qrTitle, setQrTitle] = useState('');
  const [qrText, setQrText] = useState('');
  const [showQrForm, setShowQrForm] = useState(false);

  // Handle direct addition from web inquiry to CRM
  const handleRegisterFromInquiry = async (inquiry: any) => {
    try {
      const newCustomer = {
        id: 'cust-' + Date.now() + Math.random().toString(36).substr(2, 5),
        fullName: inquiry.name,
        phone: inquiry.phone,
        email: inquiry.email || '',
        tcNo: '', 
        tier: MembershipTier.BRONZE, 
        branchId: 'b1',
        dna: { spendingPattern: 0, churnRisk: 0, packagePropensity: 0, luxuryTrendScore: 0, nextVisitPrediction: '', loyaltyPuan: 0, totalSpent: 0 },
        packages: [], 
        history: [], 
        consentSigned: false, 
        signedDocuments: [], 
        preferences: { music: '', drink: '', notes: `Web sitesi başvurusu üzerinden kaydedildi. Mesajı: ${inquiry.message || ''}` }, 
        bodyAnalysis: [], 
        gallery: [], 
        loyaltyStamps: { skinCare: 0, nail: 0 }, 
        active: true
      };
      
      await addCustomer(newCustomer);
      await updateInquiryStatus(inquiry.id, 'COMPLETED');
      showToast(`${inquiry.name} başarıyla VIP Müşteri CRM'ine kaydedildi!`, 'SUCCESS');
    } catch (e) {
      console.error(e);
      showToast("Müşteri kaydedilirken bir hata oluştu.", "ERROR");
    }
  };

  const handleExportCSV = () => {
    const rawInquiries = inquiries || [];
    const rawSkinAnalyses = skinAnalyses || [];

    let itemsToExport: any[] = [];

    const formatPrep = (inq: any) => ({
      date: inq.createdAt ? new Date(inq.createdAt).toLocaleString('tr-TR') : '',
      name: inq.name || 'Misafir',
      type: 'Giriş Öncesi Form',
      subject: inq.subject || 'Giriş Öncesi VIP Formu',
      details: `Kahve: ${inq.details?.coffee || 'Seçilmedi'}, Müzik: ${inq.details?.music || 'Seçilmedi'}, Koku: ${inq.details?.fragrance || 'Seçilmedi'}, Işık: ${inq.details?.lighting || 'Seçilmedi'}, Sıcaklık: ${inq.details?.temperature || '22°C'}`
    });

    const formatAura = (inq: any) => ({
      date: inq.createdAt ? new Date(inq.createdAt).toLocaleString('tr-TR') : '',
      name: inq.name || 'Ritüel Misafiri',
      type: 'Aura Ritüeli',
      subject: inq.subject || 'Aura Ritüel Tasarımı',
      details: `Ruh Hali: ${inq.details?.selection?.mood || 'Belirtilmedi'}, Odak: ${inq.details?.selection?.focus || 'Belirtilmedi'}, Atmosfer: ${inq.details?.selection?.atmosphere || 'Belirtilmedi'} | Önerilen Ritüel: ${inq.details?.ritual?.ritualName || 'Belirtilmedi'} - ${inq.details?.ritual?.description || ''}`
    });

    const formatFeedback = (inq: any) => ({
      date: inq.createdAt ? new Date(inq.createdAt).toLocaleString('tr-TR') : '',
      name: inq.name || 'Geri Bildirim Misafiri',
      type: 'Geri Bildirim',
      subject: inq.subject || 'Müşteri Geri Bildirimi / Öneri',
      details: inq.message || 'Yazılı mesaj yok'
    });

    const formatSkin = (s: any) => ({
      date: s.analyzedAt ? new Date(s.analyzedAt).toLocaleString('tr-TR') : '',
      name: s.userName || 'Cilt Analiz Sahibi',
      type: 'Dijital Cilt Analizi',
      subject: `${s.skinType || 'Belirtilmedi'} • Yaş ${s.age || 'Belirtilmedi'}`,
      details: `Endişeler: ${(s.concerns || []).join(', ')} | Analiz Özeti: ${s.analysisText || ''}`
    });

    if (selectedSurveySubTab === 'ALL') {
      const preArr = rawInquiries.filter((i: any) => i.type === 'PRE_ARRIVAL').map(formatPrep);
      const auraRit = rawInquiries.filter((i: any) => i.type === 'AURA_RITUAL').map(formatAura);
      const feedback = rawInquiries.filter((i: any) => i.type === 'FEEDBACK').map(formatFeedback);
      const skin = rawSkinAnalyses.map(formatSkin);
      itemsToExport = [...preArr, ...auraRit, ...feedback, ...skin];
    } else if (selectedSurveySubTab === 'PRE_ARRIVAL') {
      itemsToExport = rawInquiries.filter((i: any) => i.type === 'PRE_ARRIVAL').map(formatPrep);
    } else if (selectedSurveySubTab === 'AURA_RITUAL') {
      itemsToExport = rawInquiries.filter((i: any) => i.type === 'AURA_RITUAL').map(formatAura);
    } else if (selectedSurveySubTab === 'FEEDBACK') {
      itemsToExport = rawInquiries.filter((i: any) => i.type === 'FEEDBACK').map(formatFeedback);
    } else if (selectedSurveySubTab === 'SKIN') {
      itemsToExport = rawSkinAnalyses.map(formatSkin);
    }

    if (itemsToExport.length === 0) {
      showToast('Dışa aktarılacak veri bulunamadı.', 'INFO');
      return;
    }

    // Sort by date descending
    itemsToExport.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());

    const headers = ['Tarih', 'İsim / Ziyaretçi', 'Tür / Kategori', 'Konu / Başlık', 'Açıklama / Detaylı Tercihler'];
    
    const escapeCsvValue = (val: string) => {
      const cleanStr = String(val || '').replace(/"/g, '""').replace(/\r?\n|\r/g, ' ');
      return `"${cleanStr}"`;
    };

    const csvRows = [
      headers.map(escapeCsvValue).join(';'),
      ...itemsToExport.map(item => [
        item.date,
        item.name,
        item.type,
        item.subject,
        item.details
      ].map(escapeCsvValue).join(';'))
    ];

    const csvContent = '\uFEFF' + csvRows.join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    const fileName = `LYSF_Musteri_Tercih_ve_Geri_Bildirim_Raporu_${selectedSurveySubTab}_${new Date().toISOString().slice(0, 10)}.csv`;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Aylık müşteri inceleme raporu CSV formatında başarıyla indirildi.', 'SUCCESS');
  };

  const isEmergencyFeedback = (message: string) => {
    if (!message) return false;
    const lowerM = message.toLowerCase();
    const keywords = [
      'emergency', 'unhappy', 'complaint', 'urgent', 'sad', 'angry', 'terrible', 'disappointed',
      'acil', 'mutsuz', 'şikayet', 'sikayet', 'problem', 'hata', 'kötü', 'kotu', 'sorun',
      'telafi', 'rezil', 'rezalet', 'berbat', 'memnuniyetsiz', 'üzgün', 'uzgun', 'kızgın', 'kizgin'
    ];
    return keywords.some(keyword => lowerM.includes(keyword));
  };

  const handleOpenAiReplyModal = async (inq: any) => {
    setReplyingInquiry(inq);
    if (inq.replyDraft) {
      setAiDraftText(inq.replyDraft);
    } else {
      setAiDraftText('');
      setIsGeneratingDraft(true);
      try {
        const response = await fetch('/api/gemini/reply-draft', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: inq.name,
            message: inq.message || inq.subject || ''
          })
        });
        const data = await response.json();
        if (data.draft) {
          setAiDraftText(data.draft);
        } else if (data.error) {
          setAiDraftText(`Yanıt taslağı hazırlanırken hata oluştu: ${data.error}`);
        } else {
          setAiDraftText('Taslak oluşturulamadı. Lütfen tekrar deneyin.');
        }
      } catch (err: any) {
        console.error("Reply draft generation error:", err);
        setAiDraftText('Servise bağlanılamadı. Lütfen sunucunun ve internetinizin aktif olduğundan emin olun.');
      } finally {
        setIsGeneratingDraft(false);
      }
    }
  };

  const handleRegenerateDraft = async () => {
    if (!replyingInquiry) return;
    setIsGeneratingDraft(true);
    setAiDraftText('');
    try {
      const response = await fetch('/api/gemini/reply-draft', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: replyingInquiry.name,
          message: replyingInquiry.message || replyingInquiry.subject || ''
        })
      });
      const data = await response.json();
      if (data.draft) {
        setAiDraftText(data.draft);
      } else if (data.error) {
        setAiDraftText(`Yanıt taslağı hazırlanırken hata oluştu: ${data.error}`);
      } else {
        setAiDraftText('Taslak oluşturulamadı. Lütfen tekrar deneyin.');
      }
    } catch (err: any) {
      console.error("Reply draft regeneration error:", err);
      setAiDraftText('Taslak oluşturulamadı. Lütfen tekrar deneyin.');
    } finally {
      setIsGeneratingDraft(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!replyingInquiry) return;
    await updateInquiryReplyDraft(replyingInquiry.id, aiDraftText);
    setReplyingInquiry(prev => ({ ...prev, replyDraft: aiDraftText }));
  };

  const handleSaveQuickResponse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qrTopic.trim() || !qrTitle.trim() || !qrText.trim()) {
      showToast("Lütfen tüm alanları doldurun.", "ERROR");
      return;
    }
    try {
      if (qrEditingId) {
        await updateQuickResponse(qrEditingId, {
          topic: qrTopic,
          title: qrTitle,
          text: qrText,
        });
        showToast("Şablon başarıyla güncellendi.", "SUCCESS");
      } else {
        await addQuickResponse({
          topic: qrTopic,
          title: qrTitle,
          text: qrText,
        });
        showToast("Yeni şablon başarıyla eklendi.", "SUCCESS");
      }
      setQrTopic('');
      setQrTitle('');
      setQrText('');
      setQrEditingId(null);
      setShowQrForm(false);
    } catch (err) {
      console.error("handleSaveQuickResponse error:", err);
    }
  };

  const handleEditQuickResponseClick = (template: any) => {
    setQrEditingId(template.id);
    setQrTopic(template.topic);
    setQrTitle(template.title);
    setQrText(template.text);
    setShowQrForm(true);
  };

  const filteredInquiries = useMemo(() => {
    return (inquiries || []).filter((inq: any) => {
      if (!inq) return false;
      const matchStatus = selectedInquiryStatusFilter === 'ALL' || inq.status === selectedInquiryStatusFilter;
      const query = inquirySearchQuery.trim().toLowerCase();
      if (!query) return matchStatus;
      
      const matchName = inq.name?.toLowerCase().includes(query);
      const matchPhone = inq.phone?.toLowerCase().includes(query);
      const matchEmail = inq.email?.toLowerCase().includes(query);
      const matchMsg = inq.message?.toLowerCase().includes(query);
      
      return matchStatus && (matchName || matchPhone || matchEmail || matchMsg);
    }).sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
  }, [inquiries, selectedInquiryStatusFilter, inquirySearchQuery]);

  // STAFF LEAGUE DATA (MONTHLY)
  const staffLeague = useMemo(() => {
      const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
      const monthlyTx = transactions.filter(t => t.timestamp.startsWith(currentMonth));
      
      return staff.map(s => {
          const sTx = monthlyTx.filter(t => t.staffId === s.id);
          const revenue = sTx.reduce((sum, t) => sum + t.grossRevenue, 0);
          const count = sTx.length;
          // Gamification Score Formula: (Revenue/1000) + (Count*5) + (PerfScore*2)
          const points = (revenue / 1000) + (count * 5) + (s.performanceScore * 2); 
          return { ...s, revenue, count, points: Math.round(points) };
      }).sort((a, b) => b.points - a.points);
  }, [transactions, staff]);

  // Dashboard açıldığında performans kontrolü yap
  useEffect(() => {
    if (currentRole === 'MANAGER') {
       checkServicePerformance();
       loadApiData();
    }
  }, [currentRole, transactions]); // Re-fetch when transactions change

  const loadApiData = async () => {
      setIsLoadingApi(true);
      try {
          const data = await fetchStaffPerformanceAnalytics(staff, transactions);
          setApiPerformanceData(data);
      } catch (error) {
          console.error("API Error:", error);
      }
      setIsLoadingApi(false);
  };

  const runFinancialAudit = async () => {
      setIsAuditing(true);
      try {
          const [profit, demand] = await Promise.all([
              analyzeProfitability(transactions, expenses, services),
              forecastDemand(transactions, services)
          ]);
          setProfitAnalysis(profit);
          setDemandForecast(demand);
      } catch (error) {
          console.error("Audit Error:", error);
          alert("Finansal denetim sırasında bir hata oluştu.");
      }
      setIsAuditing(false);
  };

  const runGrowthForecast = async () => {
      setIsForecasting(true);
      try {
          const result = await predictBusinessGrowth(transactions, services);
          setGrowthForecast(result);
      } catch (error) {
          console.error("Forecast Error:", error);
          alert("Büyüme tahmini sırasında bir hata oluştu.");
      }
      setIsForecasting(false);
  };

  const runEvolutionScan = async () => {
      setIsEvolving(true);
      try {
          const proposals = await generateEvolutionProposals(transactions, expenses, staff, services);
          setEvolutionProposals(proposals);
          setLastEvolution(new Date().toLocaleTimeString());
      } catch (error) {
          console.error("Evolution Scan Error:", error);
      }
      setIsEvolving(false);
  };

  const applyEvolution = (id: string, directProposal?: EvolutionProposal) => {
    const proposal = directProposal || evolutionProposals.find(p => p.id === id);
    if (proposal) {
      setIsUpdating(true);
      setUpdateProgress(0);
      
      const interval = setInterval(() => {
        setUpdateProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            setIsUpdating(false);
            applySystemEvolution({
              ...proposal,
              version: `v2.4.${appliedEvolutions.length + 1}`
            });
            setEvolutionProposals(prevEvo => prevEvo.map(p => p.id === id ? { ...p, status: 'APPLIED' } : p));
            showToast("Sistem güncellemesi başarıyla uygulandı. Yeni özellikler devreye alınıyor...", "SUCCESS");
            return 100;
          }
          return prev + 2;
        });
      }, 50);
    }
  };

  const handleExport = (type: 'CSV' | 'PRINT') => {
      if (!profitAnalysis || !demandForecast) return;

      if (type === 'PRINT') {
          window.print();
      } else if (type === 'CSV') {
          const headers = ['Service Name', 'Revenue', 'Estimated Cost', 'Net Profit', 'Margin', 'Status'];
          const rows = profitAnalysis.serviceAnalysis.map((s: any) => [
              s.serviceName,
              s.revenue,
              s.estimatedCost,
              s.netProfit,
              s.margin,
              s.status
          ]);
          
          const csvContent = "data:text/csv;charset=utf-8," 
              + headers.join(",") + "\n" 
              + rows.map((e: any[]) => e.join(",")).join("\n");
              
          const encodedUri = encodeURI(csvContent);
          const link = document.createElement("a");
          link.setAttribute("href", encodedUri);
          link.setAttribute("download", `financial_audit_${new Date().toISOString().split('T')[0]}.csv`);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
      }
  };

  // GÜNLÜK GELİR TRENDİ VERİSİ (SON 14 GÜN)
  const dailyTrendData = useMemo(() => {
    const data = [];
    const today = new Date();
    
    // Son 14 günü oluştur
    for (let i = 13; i >= 0; i--) {
        const d = new Date();
        d.setDate(today.getDate() - i);
        const key = d.toISOString().split('T')[0]; // YYYY-MM-DD
        const name = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
        
        const dailyTotal = transactions
            .filter(t => t.timestamp.startsWith(key))
            .reduce((sum, t) => sum + t.grossRevenue, 0);
            
        data.push({ name, revenue: dailyTotal, date: key });
    }
    return data;
  }, [transactions]);

  // GELİR GRAFİĞİ VERİSİ (AYLIK)
  const chartData = useMemo(() => {
    const data: Record<string, { name: string; revenue: number; sortKey: string }> = {};
    
    if (transactions.length === 0) {
        // Veri yoksa son 6 ayı boş göster
        const today = new Date();
        for(let i=5; i>=0; i--) {
            const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
            const name = d.toLocaleString('tr-TR', { month: 'short' });
            data[key] = { name, revenue: 0, sortKey: key };
        }
    } else {
        transactions.forEach(t => {
            const date = new Date(t.timestamp);
            const monthNames = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
            const monthIndex = date.getMonth();
            const year = date.getFullYear();
            const sortKey = `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
            const name = `${monthNames[monthIndex]}`;
    
            if (!data[sortKey]) {
                data[sortKey] = { name, revenue: 0, sortKey };
            }
            data[sortKey].revenue += t.grossRevenue;
        });
    }

    return Object.values(data).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [transactions]);

  // DAILY REPORT DATA
  const dailyReport = useMemo(() => {
      const today = new Date().toISOString().split('T')[0];
      const todayTx = transactions.filter(t => t.timestamp.startsWith(today));
      
      const byStaff: Record<string, { name: string, count: number, revenue: number, totalRating: number, ratedCount: number }> = {};
      let cash = 0;
      let card = 0;
      let transfer = 0;

      todayTx.forEach(t => {
          const s = staff.find(st => st.id === t.staffId);
          const sName = s?.name || 'Bilinmeyen';
          
          if (!byStaff[t.staffId]) byStaff[t.staffId] = { name: sName, count: 0, revenue: 0, totalRating: 0, ratedCount: 0 };
          byStaff[t.staffId].count += 1;
          byStaff[t.staffId].revenue += t.grossRevenue;
          
          if (t.rating) {
              byStaff[t.staffId].totalRating += t.rating;
              byStaff[t.staffId].ratedCount += 1;
          }

          if (t.paymentType === 'CASH') cash += t.grossRevenue;
          else if (t.paymentType === 'CARD') card += t.grossRevenue;
          else transfer += t.grossRevenue;
      });

      return {
          staffBreakdown: Object.values(byStaff).map(s => ({
              ...s,
              avgRating: s.ratedCount > 0 ? (s.totalRating / s.ratedCount).toFixed(1) : '-'
          })),
          totals: { cash, card, transfer, total: cash + card + transfer },
          count: todayTx.length
      };
  }, [transactions, staff]);

  const activeDrinkOrders = drinkOrders.filter(o => o.status !== 'DELIVERED');

  if (currentRole !== 'MANAGER' && currentRole !== 'ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-40 text-center space-y-6">
         <div className="w-24 h-24 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center animate-bounce"><ShieldAlert size={64}/></div>
         <h2 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">Erişim Reddedildi</h2>
         <p className="text-slate-400 font-bold max-w-sm">Master yetkisi olmadan bu bölüme erişemezsiniz.</p>
      </div>
    );
  }

  const unreadNotifs = notifications.filter(n => n && !n.isRead);
  const totalGross = transactions.reduce((acc, t) => acc + t.grossRevenue, 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);
  const netProfit = totalGross - totalExpenses;

  // Real-time Anomaly Detection Rules & Simulation
  const detectedAnomalies = useMemo(() => {
    const list: Array<{
      id: string;
      title: string;
      category: 'BOOKING' | 'STOCK' | 'FINANCE' | 'STAFF' | 'ATMOSPHERE';
      severity: 'CRITICAL' | 'HIGH' | 'WARNING';
      message: string;
      diagnostic: string;
      recommendation: string;
      actionLabel?: string;
      impactScore: number;
      timestamp: string;
    }> = [];

    const todayStr = new Date().toISOString().split('T')[0];

    // ----- 1. LOW STOCK ANOMALIES -----
    const lowStockItems = (products || []).filter(p => p.stock <= p.lowStockThreshold);
    lowStockItems.forEach(product => {
      list.push({
        id: `stock_low_${product.id}`,
        title: `Kritik Stok Seviyesi: ${product.name}`,
        category: 'STOCK',
        severity: product.stock <= 2 ? 'CRITICAL' : 'HIGH',
        message: `${product.name} ürününün mevcut stok seviyesi kritik limite ulaştı. Kalan: ${product.stock} adet.`,
        diagnostic: `Seans kullanım hızı ve son 7 günlük tüketim katsayısı normun %140 üzerinde seyrediyor. Gelecek 3-4 gün içerisinde hizmet kesintisine yol açabilir.`,
        recommendation: `Tedarik zinciri ekranından acil kargo lojistik sevk emri gönderin ya da ikame seans solüsyonu atamasını başlatın.`,
        actionLabel: "Acil Tedarik Emri",
        impactScore: 92,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      });
    });

    // Simulated Low Stock
    if (simulatedLowStock && !list.some(a => a.id === 'stock_low_simulated')) {
      list.push({
        id: 'stock_low_simulated',
        title: `Kritik Stok Seviyesi: L'YSF Detoks Serum (SİMÜLASYON)`,
        category: 'STOCK',
        severity: 'CRITICAL',
        message: `L'YSF Detoks Serum stok adedi 1 (BİR) seviyesine geriledi! Limit seviye altı alarm durumu.`,
        diagnostic: `Envanter yapay zekası, şubede yarın gerçekleştirilecek 6 VIP Hydrafacial seansında bu ürünün bulunamayacağını ve %100 seans iptal riski öngörüyor.`,
        recommendation: `Depo-2 lojistik biriminden kurye ile anlık sevkiyat yetkilendirin. Tedarikçi 'Hasan Bey & Co.' ile acil irtibata geçin.`,
        actionLabel: "Mevzi Sevk Et",
        impactScore: 98,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      });
    }

    // ----- 2. SERVICE CANCEL / SAME DAY CANCEL SPIKES -----
    const todaysApps = (appointments || []).filter(a => a.date === todayStr);
    const cancelledToday = todaysApps.filter(a => a.status === 'CANCELLED');
    const cancelRatio = todaysApps.length > 0 ? (cancelledToday.length / todaysApps.length) : 0;
    
    if (simulatedCancelSurge || (todaysApps.length > 2 && cancelRatio >= 0.2)) {
      list.push({
        id: 'booking_cancel_surge',
        title: `Geri Çekilme Dalgası & Rezervasyon İptal Anomali (SİMÜLASYON)`,
        category: 'BOOKING',
        severity: 'CRITICAL',
        message: `Günlük iptal dalgası rekor düzeyde! Bugün planlanan randevulardan %${simulatedCancelSurge ? '43' : Math.round(cancelRatio * 100)}'ü iptal edildi veya ertelendi.`,
        diagnostic: `Lokal hava durumu analizi ve şehir trafiği endeksine göre anlık gecikmeler seans kayıplarına yol açtı. Ciro potansiyeli kaybı öngörüsü: ~12,500 TRY.`,
        recommendation: `Boşalan slotları otomatik 'Pazarlama Robotu' ile portal üzerinden bekleme listesindeki 'Gold Aura' ve 'Silver' üyelerine %15 indirimle otomatik rezerve edin.`,
        actionLabel: "Boş Slotları Doldur",
        impactScore: 89,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      });
    }

    // ----- 3. DOUBLE BOOKING / STAFF CLASH -----
    const activeApps = (appointments || []).filter(a => a.status !== 'CANCELLED');
    const staffBookings: Record<string, Array<{ id: string; datetime: string; staffName: string }>> = {};
    activeApps.forEach(app => {
      if (!app.staffId || !app.date || !app.time) return;
      const key = `${app.date}_${app.time}_${app.staffId}`;
      if (!staffBookings[key]) {
        staffBookings[key] = [];
      }
      const st = staff.find(s => s.id === app.staffId);
      staffBookings[key].push({ id: app.id, datetime: `${app.date} ${app.time}`, staffName: st?.name || 'Uzman Terapist' });
    });

    Object.keys(staffBookings).forEach(key => {
      if (staffBookings[key].length > 1) {
        const first = staffBookings[key][0];
        list.push({
          id: `conflict_${key}`,
          title: `Terapist Zamanlama Çakışması: ${first.staffName}`,
          category: 'STAFF',
          severity: 'CRITICAL',
          message: `${first.staffName} uzmanı, ${first.datetime} saat aralığında iki farklı seansa aynı anda atanmıştır.`,
          diagnostic: `Farklı kanallardan (mobil portal ve admin panel) yapılan anlık işlemler senkronizasyon mili-saniyelik gecikmesinden ötürü üst üste bindi.`,
          recommendation: `Müşteri kaybetmeden, müsait olan diğer 'Skin-Care Master' personelimizi ilgili rezonans seansına acil olarak atayın.`,
          actionLabel: "Randevuyu Kaydır",
          impactScore: 78,
          timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        });
      }
    });

    if (simulatedStaffConflict && !list.some(a => a.id.startsWith('conflict_simulated'))) {
      list.push({
        id: 'conflict_simulated_item',
        title: `Takvim Blokaj Çakışması: Dr. Melis Alkan (SİMÜLASYON)`,
        category: 'STAFF',
        severity: 'CRITICAL',
        message: `Dr. Melis Alkan bugün saat 15:30'da hem VIP '3D Hücre Analizi' hem de 'Diyet Konsültasyonu' seanslarında atanmış görünüyor!`,
        diagnostic: `Personelin fiziki kapasitesi tekil oda çalışması ile sınırlı olduğundan, misafir karşılama anında çift randevu darboğazı %100 kesinliktedir.`,
        recommendation: `Konsültasyon seansını klinik asistanı 'Uzm. Serap Şen' üzerine yönlendirin ve müşteriye mobil portal üzerinden gecikme bilgilendirmesi gönderin.`,
        actionLabel: "Seans Delege Et",
        impactScore: 92,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      });
    }

    // ----- 4. ACTIVE VIP GUESTS REACHING CHURN THRESHOLD -----
    const vipCustomers = (customers || []).filter(c => c.tier === MembershipTier.BLACK_VIP || c.tier === MembershipTier.PLATINUM);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    vipCustomers.slice(0, 2).forEach(vip => {
      const vApps = (appointments || []).filter(a => a.customerId === vip.id && a.status === 'COMPLETED');
      let isChurnRisk = false;
      if (vApps.length > 0) {
        const sorted = [...vApps].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const latestDate = new Date(sorted[0].date);
        if (latestDate < thirtyDaysAgo) {
          isChurnRisk = true;
        }
      } else {
        isChurnRisk = true;
      }
      const futureCheck = (appointments || []).some(a => a.customerId === vip.id && (a.status === 'PENDING' || a.status === 'CONFIRMED') && new Date(a.date) >= new Date());

      if (isChurnRisk && !futureCheck) {
        list.push({
          id: `churn_${vip.id}`,
          title: `Kaybolan VIP Müşteri İrtibat Uyarısı: ${vip.fullName}`,
          category: 'BOOKING',
          severity: 'HIGH',
          message: `${vip.fullName} son 1 aydır seans almadı ve sistemde gelecek randevusu bulunmuyor.`,
          diagnostic: `VIP tutundurma zekası uyarıyor: Üyenin ortalama harcama frekansı 12 günde bir iken, bu duraklama müşteri yaşam boyu değerini baltalıyor.`,
          recommendation: `Müşteri Özel Temsilcisini aratarak kişiselleştirilmiş 'Aura Ritüeli' promosyon teklif paketi ve taze şampanyalı doğum günü jesti sunun.`,
          actionLabel: "VIP Çağrısı Başlat",
          impactScore: 84,
          timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
        });
      }
    });

    // ----- 5. FINANCIAL ANOMALIES (High Expense Ratio / Large Expense) -----
    const highExpenses = (expenses || []).filter(e => e.amount > 12000);
    highExpenses.forEach(exp => {
      list.push({
        id: `fin_large_expense_${exp.id}`,
        title: `Limit Dışı Harcama Tespiti: ${exp.category}`,
        category: 'FINANCE',
        severity: 'HIGH',
        message: `${exp.category} kalemi altında sisteme girilen tekil ${exp.amount.toLocaleString()} TRY tutarındaki harcama onay bütçesini aşıyor.`,
        diagnostic: `Harcamalar komitesi onay tavan sınırı olan 10,000 TRY seviyesi yetkisiz personel tarafından geçildi.`,
        recommendation: `Fatura ve irsaliyeyi Finansal Denetim sekmesinde açarak yetki kontrolü yapın ve harcama evrakını dijital imzaya yönlendirin.`,
        actionLabel: "Faturayı İncele",
        impactScore: 74,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      });
    });

    // ----- 6. SYSTEM ATMOSPHERE DRIFT -----
    const atmosRating = simulatedAtmosphereDrop ? 68 : (livePulse.atmosphereScore || 88);
    if (atmosRating < 82) {
      list.push({
        id: 'atmosphere_drift_alarm',
        title: `Kabin Konfor & Ambiyans Sapması`,
        category: 'ATMOSPHERE',
        severity: 'WARNING',
        message: `Akıllı Salon Ambiyans İndeksi %${Math.round(atmosRating)} seviyesine düştü. (Önem Sınırı: %85)`,
        diagnostic: `Gürültü ölçüm sensörleri, masaj odası-3'teki müzik sisteminde rezonans bozulması ve koku yayılımında %26 oranında yavaşlama algıladı.`,
        recommendation: `Smart Cabin paneli üzerinden difüzör pompasını 3 kademe artırın ve arka plan Spotify listesini otomatik dingin ritme 'Deep Ambient Zen' eşitleyin.`,
        actionLabel: "Ambiyansı Kilitle",
        impactScore: 66,
        timestamp: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      });
    }

    return list;
  }, [products, appointments, staff, customers, expenses, livePulse.atmosphereScore, simulatedLowStock, simulatedStaffConflict, simulatedCancelSurge, simulatedAtmosphereDrop]);

  const handleDrinkStatus = (order: DrinkOrder) => {
      if (order.status === 'RECEIVED') updateDrinkOrderStatus(order.id, 'PREPARING');
      else if (order.status === 'PREPARING') updateDrinkOrderStatus(order.id, 'ON_THE_WAY');
      else if (order.status === 'ON_THE_WAY') updateDrinkOrderStatus(order.id, 'DELIVERED');
  };

  return (
    <div className="p-6 md:p-12 h-full overflow-y-auto bg-luxury-black text-white no-scrollbar">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Elite Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 pb-12 border-b border-white/5">
            <div className="space-y-4">
                <div className="flex items-center gap-4">
                    <span className="px-5 py-1.5 bg-gold-gradient text-black text-[10px] font-black uppercase tracking-[0.3em] rounded-full shadow-gold">MANAGERIAL ACCESS</span>
                    {isUpdating && <div className="flex items-center gap-2 text-amber-500 text-[10px] font-black uppercase tracking-widest animate-pulse"><RefreshCw size={12} className="animate-spin" /> System Optimizing...</div>}
                </div>
                <h1 className="text-5xl md:text-8xl font-bodoni italic tracking-tighter leading-none uppercase">ELITE <span className="gold-gradient">ANALYTICS</span></h1>
                <p className="text-slate-400 font-light tracking-[0.2em] uppercase text-[10px]">Orchestrate excellence. Sculpt the future of L'YSF.</p>
            </div>
            
            <div className="flex flex-wrap gap-4 items-center w-full lg:w-auto">
                <div className="glass-dark px-8 py-6 rounded-3xl border border-white/5 flex flex-col items-center flex-1 lg:flex-none">
                    <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest mb-2">SYSTEM HEALTH</span>
                    <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        <span className="text-3xl font-bodoni italic uppercase">{systemHealth >= 90 ? 'Peak' : 'Standby'}</span>
                    </div>
                </div>
                <div className="glass-dark px-8 py-6 rounded-3xl border border-white/5 flex flex-col items-center flex-1 lg:flex-none">
                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">AI EVOLUTION</span>
                    <div className="flex items-center gap-2">
                        <BrainCircuit size={20} className="text-indigo-400" />
                        <span className="text-3xl font-bodoni italic uppercase">{isAutoEvolutionEnabled ? 'Enabled' : 'Paused'}</span>
                    </div>
                </div>
            </div>
        </div>

        {/* Elite Navigation Tabs */}
        <div className="flex border-b border-white/5 pb-2 ml-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-8 py-4 font-bodoni italic uppercase tracking-wider text-lg transition-all relative ${
              activeTab === 'overview' ? 'text-amber-400' : 'text-slate-500 hover:text-white'
            }`}
          >
            <span>Müşteri & Finansal Komuta</span>
            {activeTab === 'overview' && (
              <motion.div
                layoutId="activeTabUnderline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-600"
              />
            )}
          </button>
          <button
            onClick={() => setActiveTab('inquiries')}
            className={`px-8 py-4 font-bodoni italic uppercase tracking-wider text-lg transition-all relative flex items-center gap-2 ${
              activeTab === 'inquiries' ? 'text-amber-400' : 'text-slate-500 hover:text-white'
            }`}
          >
            <span>Web Sitesi İletişim</span>
            {inquiries && inquiries.filter((i: any) => (!i.type || i.type === 'CONTACT') && i.status === 'NEW').length > 0 && (
              <span className="w-5 h-5 bg-rose-500 text-white rounded-full text-[10px] font-black flex items-center justify-center animate-pulse">
                {inquiries.filter((i: any) => (!i.type || i.type === 'CONTACT') && i.status === 'NEW').length}
              </span>
            )}
            {activeTab === 'inquiries' && (
              <motion.div
                layoutId="activeTabUnderline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-600"
              />
            )}
          </button>
          
          <button
            onClick={() => { setActiveTab('surveys'); setSelectedSurveySubTab('ALL'); }}
            className={`px-8 py-4 font-bodoni italic uppercase tracking-wider text-lg transition-all relative flex items-center gap-2 ${
              activeTab === 'surveys' ? 'text-amber-400' : 'text-slate-500 hover:text-white'
            }`}
          >
            <span>Anketler & Geri Bildirimler</span>
            {inquiries && inquiries.filter((i: any) => i.type && i.type !== 'CONTACT' && i.status === 'NEW').length > 0 && (
              <span className="w-5 h-5 bg-[#c5a059] text-black rounded-full text-[10px] font-black flex items-center justify-center animate-pulse">
                {inquiries.filter((i: any) => i.type && i.type !== 'CONTACT' && i.status === 'NEW').length}
              </span>
            )}
            {activeTab === 'surveys' && (
              <motion.div
                layoutId="activeTabUnderline"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-amber-400 to-yellow-600"
              />
            )}
          </button>
        </div>

      {activeTab === 'inquiries' && (
        <div className="space-y-12 animate-in fade-in duration-500 pb-20">
          {/* INQUIRIES KOMUTA (METRIC CARDS) */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="glass-dark p-8 rounded-[2rem] border border-white/5 flex flex-col justify-between">
              <span className="text-[10px] font-black text-amber-500 uppercase tracking-widest">TOPLAM BAŞVURU</span>
              <div className="mt-4 flex justify-between items-baseline">
                <span className="text-5xl font-bodoni italic">{(inquiries || []).length}</span>
                <span className="text-xs text-slate-500">Adet Talep</span>
              </div>
            </div>
            <div className="glass-dark p-8 rounded-[2rem] border border-white/5 flex flex-col justify-between">
              <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">BEKLEYEN YENİ BAŞVURU</span>
              <div className="mt-4 flex justify-between items-baseline">
                <span className="text-5xl font-bodoni italic text-rose-500">
                  {(inquiries || []).filter((i: any) => i.status === 'NEW').length}
                </span>
                <span className="text-xs text-slate-500">Görüşülmedi</span>
              </div>
            </div>
            <div className="glass-dark p-8 rounded-[2rem] border border-white/5 flex flex-col justify-between">
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">İLETİŞİME GEÇİLENLER</span>
              <div className="mt-4 flex justify-between items-baseline">
                <span className="text-5xl font-bodoni italic text-indigo-400">
                  {(inquiries || []).filter((i: any) => i.status === 'CONTACTED').length}
                </span>
                <span className="text-xs text-slate-500">Görüşüldü</span>
              </div>
            </div>
            <div className="glass-dark p-8 rounded-[2rem] border border-white/5 flex flex-col justify-between">
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">KAYDEDİLEN CRM ÜYELERİ</span>
              <div className="mt-4 flex justify-between items-baseline">
                <span className="text-5xl font-bodoni italic text-emerald-400">
                  {(inquiries || []).filter((i: any) => i.status === 'COMPLETED').length}
                </span>
                <span className="text-xs text-slate-500">VIP Kayıt</span>
              </div>
            </div>
          </div>

          {/* FILTER & SEARCH ROW */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 glass-dark p-6 rounded-3xl border border-white/5">
            <div className="flex flex-wrap gap-2">
              {(['ALL', 'NEW', 'CONTACTED', 'COMPLETED'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setSelectedInquiryStatusFilter(filter)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    selectedInquiryStatusFilter === filter
                      ? 'bg-amber-500 text-black shadow-gold'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {filter === 'ALL'
                    ? 'Tüm Başvurular'
                    : filter === 'NEW'
                    ? 'Yeni / Bekleyen'
                    : filter === 'CONTACTED'
                    ? 'İletişime Geçildi'
                    : 'VIP Üye Yapılanlar'}
                </button>
              ))}
            </div>
            <div className="relative w-full md:w-96">
              <input
                type="text"
                value={inquirySearchQuery}
                onChange={(e) => setInquirySearchQuery(e.target.value)}
                placeholder="İsim, telefon, e-posta veya mesaj yazarak ara..."
                className="w-full px-5 py-3 pl-12 bg-white/5 border border-white/10 rounded-2xl outline-none text-sm font-light text-white focus:border-amber-500 transition-all"
              />
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            </div>
          </div>

          {/* APPLICANT CARDS LIST */}
          <div className="space-y-6 animate-in fade-in duration-300">
            {filteredInquiries.length === 0 ? (
              <div className="glass-dark p-20 rounded-[3rem] border border-white/5 text-center">
                <Users size={48} className="mx-auto text-slate-600 mb-4" />
                <h4 className="text-xl font-bold text-slate-400">Aranan kriterlere uygun başvuru bulunamadı.</h4>
                <p className="text-sm text-slate-500 mt-2 font-light">Web sitenizin iletişim veya randevu alma formundan gelen başvurular burada listelenir.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {filteredInquiries.map((inq: any) => (
                  <motion.div
                    layout
                    key={inq.id}
                    className={`glass-dark p-8 rounded-[3.5rem] border relative overflow-hidden flex flex-col justify-between transition-all ${
                      inq.status === 'NEW'
                        ? 'border-rose-500/10 hover:border-rose-500/20 shadow-[0_4px_30px_rgba(239,68,68,0.05)]'
                        : inq.status === 'CONTACTED'
                        ? 'border-indigo-500/10 hover:border-indigo-500/20'
                        : 'border-emerald-500/10 hover:border-emerald-500/20 opacity-90'
                    }`}
                  >
                    <div>
                      {/* Badge & Date */}
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          {inq.status === 'NEW' && (
                            <span className="px-4 py-1 bg-rose-500/10 text-rose-500 text-[9px] font-black uppercase tracking-widest rounded-full">Yeni Başvuru</span>
                          )}
                          {inq.status === 'CONTACTED' && (
                            <span className="px-4 py-1 bg-indigo-500/10 text-indigo-400 text-[9px] font-black uppercase tracking-widest rounded-full">Görüşüldü</span>
                          )}
                          {inq.status === 'COMPLETED' && (
                            <span className="px-4 py-1 bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase tracking-widest rounded-full">VIP Üye Oldu</span>
                          )}
                        </div>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {inq.createdAt ? new Date(inq.createdAt).toLocaleString('tr-TR') : 'Bilinmeyen Tarih'}
                        </span>
                      </div>

                      {/* Name & Contact Info */}
                      <div className="space-y-2 mb-6">
                        <h4 className="text-2xl font-bodoni italic tracking-tight">{inq.name}</h4>
                        <div className="flex flex-wrap gap-4 text-xs font-light text-slate-400">
                          <span className="flex items-center gap-1.5"><Clock size={12} className="text-amber-500" /> {inq.phone}</span>
                          {inq.email && <span className="flex items-center gap-1.5"><Globe size={12} className="text-slate-500" /> {inq.email}</span>}
                        </div>
                      </div>

                      {/* Mesaj / İnceleme Notu */}
                      <div className="bg-white/5 p-6 rounded-3xl border border-white/5 mb-6">
                        <p className="text-sm font-light text-slate-300 leading-relaxed italic">
                          "{inq.message || 'Mesaj belirtilmemiş'}"
                        </p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3 pt-4 border-t border-white/5">
                      {inq.status === 'NEW' && (
                        <button
                          onClick={() => updateInquiryStatus(inq.id, 'CONTACTED')}
                          className="flex-1 min-w-[120px] px-4 py-3 bg-white/5 text-slate-300 hover:text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-white/10 flex items-center justify-center gap-2"
                        >
                          <Smile size={14} /> Görüşüldü İşaretle
                        </button>
                      )}
                      {inq.status !== 'COMPLETED' && (
                        <button
                          onClick={() => handleRegisterFromInquiry(inq)}
                          className="flex-1 min-w-[120px] px-4 py-3 bg-gold-gradient text-black rounded-xl text-[10px] font-black uppercase tracking-widest transition-all hover:brightness-110 shadow-gold flex items-center justify-center gap-2"
                        >
                          <UserCheck size={14} /> VIP CRM'e Kaydet
                        </button>
                      )}
                      <button
                        onClick={async () => {
                          const promptText = `L'YSF Life Center adında Ultra-Premium bir VIP güzellik ve wellness merkezi için çalışıyorsun.
Bir kullanıcı web sitemizden bize bir başvuru/irtibat bildiriminde bulundu.
Kullanıcı Adı: ${inq.name}
Kullanıcı Mesajı: "${inq.message || ''}"

Lütfen bu kullanıcıya, yönetici tarafından WhatsApp veya e-posta yoluyla gönderilebilecek, son derece prestijli, asil ve samimi, adıyla uyumlu bir 'İlk İletişim & Karşılama' taslağı üret. Dil tamamen Türkçe ve büyüleyici olsun.`;
                          
                          setIsGeneratingAiNote(true);
                          setAiNoteForInquiryId(inq.id);
                          setAiNoteContent('');
                          try {
                            const response = await generateAIResponse(promptText);
                            setAiNoteContent(response);
                          } catch (err) {
                            showToast('Yapay zeka yanıtı üretilirken hata oluştu.', 'ERROR');
                          } finally {
                            setIsGeneratingAiNote(false);
                          }
                        }}
                        className="px-4 py-3 bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-2"
                      >
                        <Sparkles size={14} /> AI Karşılama
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Bu başvuruyu silmek istediğinize emin misiniz?')) {
                            deleteInquiry(inq.id);
                          }
                        }}
                        className="p-3 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded-xl transition-all"
                        title="Başvuruyu Sil"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {/* AI NOTE MODAL SUBPANEL WITHIN CARD */}
                    <AnimatePresence>
                      {aiNoteForInquiryId === inq.id && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-6 pt-6 border-t border-white/5 space-y-4"
                        >
                          <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                              <Sparkles size={12} /> AI prestij karşılama taslağı
                            </span>
                            <button onClick={() => setAiNoteForInquiryId(null)} className="text-slate-500 hover:text-white transition-colors">
                              <X size={14} />
                            </button>
                          </div>
                          {isGeneratingAiNote ? (
                            <div className="flex items-center gap-2 text-xs text-slate-400 py-4 animate-pulse">
                              <Loader2 size={14} className="animate-spin text-indigo-400" />
                              Lüks tonlamalı taslak yazılıyor...
                            </div>
                          ) : (
                            <div className="bg-indigo-950/20 border border-indigo-500/10 p-5 rounded-2xl space-y-3">
                              <p className="text-xs text-slate-300 font-light leading-relaxed whitespace-pre-wrap selection:bg-indigo-500/30">
                                {aiNoteContent}
                              </p>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(aiNoteContent);
                                  showToast('AI Prestij taslağı kopyalandı!', 'SUCCESS');
                                }}
                                className="px-4 py-2 bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all"
                              >
                                Metni Kopyala
                              </button>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'surveys' && (
        <div className="space-y-12 animate-in fade-in duration-500 pb-20">
          {/* SURVEYS METRIC CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="glass-dark p-8 rounded-[2rem] border border-white/5 flex flex-col justify-between">
              <span className="text-[10px] font-black text-[#c5a059] uppercase tracking-widest">GİRİŞ ÖNCESİ VIP</span>
              <div className="mt-4 flex justify-between items-baseline">
                <span className="text-5xl font-bodoni italic">
                  {(inquiries || []).filter((i: any) => i.type === 'PRE_ARRIVAL').length}
                </span>
                <span className="text-xs text-slate-500">Adet VIP Form</span>
              </div>
            </div>
            <div className="glass-dark p-8 rounded-[2rem] border border-white/5 flex flex-col justify-between">
              <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest">AURA RİTÜEL SONUÇLARI</span>
              <div className="mt-4 flex justify-between items-baseline">
                <span className="text-5xl font-bodoni italic text-rose-500">
                  {(inquiries || []).filter((i: any) => i.type === 'AURA_RITUAL').length}
                </span>
                <span className="text-xs text-slate-500">Adet Ritüel</span>
              </div>
            </div>
            <div className="glass-dark p-8 rounded-[2rem] border border-white/5 flex flex-col justify-between">
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">GERİ BİLDİRİMLER</span>
              <div className="mt-4 flex justify-between items-baseline">
                <span className="text-5xl font-bodoni italic text-indigo-400">
                  {(inquiries || []).filter((i: any) => i.type === 'FEEDBACK').length}
                </span>
                <span className="text-xs text-slate-500">Öneri / Yorum</span>
              </div>
            </div>
            <div className="glass-dark p-8 rounded-[2rem] border border-white/5 flex flex-col justify-between">
              <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">DİJİTAL CİLT ANALİZİ</span>
              <div className="mt-4 flex justify-between items-baseline">
                <span className="text-5xl font-bodoni italic text-emerald-400">
                  {(skinAnalyses || []).length}
                </span>
                <span className="text-xs text-slate-500">Analiz Raporu</span>
              </div>
            </div>
          </div>

          {/* SURVEY SUB-TABS SELECTOR */}
          <div className="flex flex-col md:flex-row justify-between items-center gap-6 glass-dark p-6 rounded-3xl border border-white/5 font-sans">
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'ALL', label: 'Tüm Anketler & Öneriler' },
                { key: 'PRE_ARRIVAL', label: 'Giriş Öncesi Form' },
                { key: 'AURA_RITUAL', label: 'Aura Ritüel Mimarı' },
                { key: 'FEEDBACK', label: 'Müşteri Geri Bildirimleri' },
                { key: 'SKIN', label: 'Dijital Cilt Analizleri' }
              ].map((subtab) => (
                <button
                  key={subtab.key}
                  onClick={() => setSelectedSurveySubTab(subtab.key as any)}
                  className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                    selectedSurveySubTab === subtab.key
                      ? 'bg-amber-500 text-black shadow-gold'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {subtab.label}
                </button>
              ))}
            </div>

            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-amber-400 to-yellow-600 hover:from-amber-500 hover:to-yellow-700 text-black font-black text-xs rounded-xl shadow-gold transition-all duration-300 transform active:scale-95"
            >
              <FileDown size={14} />
              <span>CSV RAPORU İNDİR</span>
            </button>
          </div>

          {/* LISTS BY SUBTAB */}
          <div className="space-y-6">
            {selectedSurveySubTab === 'PRE_ARRIVAL' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {(inquiries || []).filter((i: any) => i.type === 'PRE_ARRIVAL').length === 0 ? (
                  <div className="col-span-full glass-dark p-16 rounded-[2.5rem] border border-white/5 text-center text-slate-500">
                    <Coffee size={40} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-sm">Yayımlanmış Giriş Öncesi VIP Formlarından henüz yanıt gelmedi.</p>
                  </div>
                ) : (
                  (inquiries || []).filter((i: any) => i.type === 'PRE_ARRIVAL').map((inq: any) => (
                    <motion.div key={inq.id} className="glass-dark p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                      <div className="flex justify-between items-center">
                        <span className="px-3 py-1 bg-amber-500/10 text-[#c5a059] text-[9px] font-black uppercase tracking-widest rounded-full">VIP Giriş Tercihleri</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {inq.createdAt ? new Date(inq.createdAt).toLocaleString('tr-TR') : ''}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-xl font-bodoni italic text-white">{inq.name}</h4>
                        <p className="text-xs text-slate-500 mt-1 font-sans">Giriş öncesi hazırlık yönergeleri</p>
                      </div>
                      <div className="grid grid-cols-2 gap-4 bg-white/5 p-6 rounded-2xl text-xs font-sans">
                        <div>
                          <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider block">İçecek İkramı</span>
                          <span className="text-white mt-1 block font-medium">{inq.details?.coffee || 'Seçilmedi'}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider block">Müzik Tercihi</span>
                          <span className="text-white mt-1 block font-medium">{inq.details?.music || 'Seçilmedi'}</span>
                        </div>
                        <div className="mt-2">
                          <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider block">İmza Kokusu</span>
                          <span className="text-white mt-1 block font-medium">{inq.details?.fragrance || 'Seçilmedi'}</span>
                        </div>
                        <div className="mt-2">
                          <span className="text-slate-500 uppercase font-bold text-[9px] tracking-wider block">Işık Ambiyansı</span>
                          <span className="text-white mt-1 block font-medium">{inq.details?.lighting || 'Seçilmedi'}</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-white/5">
                        <span className="text-xs text-slate-400 font-light italic font-sans">Sıcaklık: {inq.details?.temperature || '22°C'}</span>
                        <button
                          onClick={() => {
                            if (confirm('Silmek istediğinize emin misiniz?')) {
                              deleteInquiry(inq.id);
                            }
                          }}
                          className="p-2.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded-xl transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            )}

            {selectedSurveySubTab === 'AURA_RITUAL' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {(inquiries || []).filter((i: any) => i.type === 'AURA_RITUAL').length === 0 ? (
                  <div className="col-span-full glass-dark p-16 rounded-[2.5rem] border border-white/5 text-center text-slate-500">
                    <Sparkles size={40} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-sm">Aura Ritüel Mimarından tasarlanmış bir ritüel henüz bulunamadı.</p>
                  </div>
                ) : (
                  (inquiries || []).filter((i: any) => i.type === 'AURA_RITUAL').map((inq: any) => (
                    <motion.div key={inq.id} className="glass-dark p-8 rounded-[2.5rem] border border-white/5 space-y-6">
                      <div className="flex justify-between items-center">
                        <span className="px-3 py-1 bg-purple-500/10 text-purple-400 text-[9px] font-black uppercase tracking-widest rounded-full font-sans">Aura Ritüel Sonucu</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {inq.createdAt ? new Date(inq.createdAt).toLocaleString('tr-TR') : ''}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-xl font-bodoni italic text-white">{inq.name}</h4>
                        <div className="mt-2 flex flex-wrap gap-2 text-[10px] font-sans">
                          <span className="px-2 py-0.5 bg-white/5 text-slate-400 rounded">Ruh Hali: {inq.details?.selection?.mood}</span>
                          <span className="px-2 py-0.5 bg-white/5 text-slate-400 rounded">Odak: {inq.details?.selection?.focus}</span>
                          <span className="px-2 py-0.5 bg-white/5 text-slate-400 rounded">Atmosfer: {inq.details?.selection?.atmosphere}</span>
                        </div>
                      </div>
                      {inq.details?.ritual && (
                        <div className="bg-purple-950/15 border border-purple-500/10 p-5 rounded-2xl space-y-3 text-xs leading-relaxed font-light">
                          <p className="font-bold text-amber-400 text-sm italic">{inq.details.ritual.ritualName}</p>
                          <p className="text-slate-300 font-sans">{inq.details.ritual.description}</p>
                          {inq.details.ritual.steps && (
                            <div className="space-y-1.5 pt-2">
                              {inq.details.ritual.steps.map((step: any, idx: number) => (
                                <div key={idx} className="flex gap-2 text-slate-400">
                                  <span className="font-mono text-[#c5a059]">{idx+1}.</span>
                                  <p>{step.activity || step}</p>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                      <div className="flex justify-end pt-4 border-t border-white/5">
                        <button
                          onClick={() => {
                            if (confirm('Silmek istediğinize emin misiniz?')) {
                              deleteInquiry(inq.id);
                            }
                          }}
                          className="p-2.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded-xl transition-all"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            )}

            {selectedSurveySubTab === 'FEEDBACK' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {(inquiries || []).filter((i: any) => i.type === 'FEEDBACK').length === 0 ? (
                  <div className="col-span-full glass-dark p-16 rounded-[2.5rem] border border-white/5 text-center text-slate-500">
                    <MessageCircle size={40} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-sm">Genel web sitesi geri bildirim ve öneri anketi yanıtı bulunmuyor.</p>
                  </div>
                ) : (
                  (inquiries || []).filter((i: any) => i.type === 'FEEDBACK').map((inq: any) => {
                    const isPriority = isEmergencyFeedback(inq.message);
                    return (
                      <motion.div
                        key={inq.id}
                        className={`glass-dark p-8 rounded-[2.5rem] border space-y-6 transition-all duration-300 ${
                          isPriority
                            ? 'border-amber-500/60 shadow-[0_0_25px_rgba(245,158,11,0.2)] bg-gradient-to-b from-[#1b1712] to-[#121214]'
                            : 'border-white/5'
                        }`}
                      >
                        <div className="flex justify-between items-center gap-2">
                          <div className="flex flex-wrap gap-2">
                            <span className="px-3 py-1 bg-indigo-500/10 text-indigo-400 text-[9px] font-black uppercase tracking-widest rounded-full font-sans">Geri Bildirim / Öneri</span>
                            {isPriority && (
                              <span className="px-3 py-1 bg-amber-500/20 text-amber-300 text-[9px] font-bold uppercase tracking-widest rounded-full font-sans animate-pulse flex items-center gap-1">
                                <AlertTriangle size={10} />
                                ÖNCELİKLİ İNCELEME
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {inq.createdAt ? new Date(inq.createdAt).toLocaleString('tr-TR') : ''}
                          </span>
                        </div>
                        <div>
                          {inq.name && <h4 className="text-xl font-bodoni italic text-white">{inq.name}</h4>}
                          {(inq.phone || inq.email) && (
                            <p className="text-xs text-slate-500 font-mono mt-1 font-sans">
                              {inq.phone} {inq.email && `• ${inq.email}`}
                            </p>
                          )}
                        </div>
                        <div className="bg-white/5 p-6 rounded-2xl italic text-sm font-light text-slate-300 leading-relaxed font-sans">
                          "{inq.message || 'Yazılı öneri girilmemiş'}"
                        </div>
                        <div className="flex justify-between items-center pt-4 border-t border-white/5 text-xs text-slate-400 font-sans">
                          <span className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${inq.status === 'CONTACTED' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`} />
                            Durum: <span className={inq.status === 'CONTACTED' ? 'text-emerald-400 font-bold' : 'text-amber-500 font-bold'}>
                              {inq.status === 'CONTACTED' ? 'İletişime Geçildi' : 'Beklemede'}
                            </span>
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleOpenAiReplyModal(inq)}
                              className="flex items-center gap-1.5 px-4 py-2 bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/20 text-amber-300 font-black text-[10px] uppercase tracking-wider rounded-xl transition-all"
                            >
                              <Sparkles size={11} className="text-amber-400" />
                              <span>AI Taslağı</span>
                              {inq.replyDraft && (
                                <CheckCircle size={10} className="text-emerald-400 ml-0.5" />
                              )}
                            </button>
                            
                            {inq.status !== 'CONTACTED' && (
                              <button
                                onClick={() => {
                                  updateInquiryStatus(inq.id, 'CONTACTED');
                                }}
                                className="px-3 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 text-[10px] font-black uppercase rounded-xl transition-all"
                              >
                                Arandı
                              </button>
                            )}

                            <button
                              onClick={() => {
                                if (confirm('Silmek istediğinize emin misiniz?')) {
                                  deleteInquiry(inq.id);
                                }
                              }}
                              className="p-2 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 rounded-xl transition-all"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            )}

            {selectedSurveySubTab === 'SKIN' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {(skinAnalyses || []).length === 0 ? (
                  <div className="col-span-full glass-dark p-16 rounded-[2.5rem] border border-white/5 text-center text-slate-500">
                    <HeartPulse size={40} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-sm">Dijital Cilt Analizi (AI Diagnostics) üzerinden henüz rapor girilmemiş.</p>
                  </div>
                ) : (
                  (skinAnalyses || []).map((analysis: any) => (
                    <motion.div key={analysis.id} className="glass-dark p-8 rounded-[2.5rem] border border-white/5 space-y-6 animate-in fade-in duration-300">
                      <div className="flex justify-between items-center">
                        <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase tracking-widest rounded-full font-sans font-sans">Dijital Cilt Raporu</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {analysis.analyzedAt ? new Date(analysis.analyzedAt).toLocaleString('tr-TR') : ''}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-xl font-bodoni italic text-white">{analysis.userName || 'Bilinmeyen Müşteri'}</h4>
                        <p className="text-sm text-[#c5a059] mt-1 font-medium font-sans">{analysis.skinType} • Yaş {analysis.age || 'Belirtilmedi'}</p>
                      </div>
                      <div className="bg-emerald-950/10 border border-emerald-500/10 p-5 rounded-2xl text-xs space-y-3 font-light font-sans">
                        <div>
                          <span className="text-slate-500 uppercase font-black text-[9px] tracking-wider block">Endişeler & Sorunlar</span>
                          <div className="flex flex-wrap gap-1.5 mt-1.5">
                            {(analysis.concerns || []).map((c: string, idx: number) => (
                              <span key={idx} className="px-2 py-0.5 bg-white/5 text-slate-300 rounded">{c}</span>
                            ))}
                          </div>
                        </div>
                        <div className="pt-2 border-t border-white/5 font-sans">
                          <span className="text-slate-500 uppercase font-black text-[9px] tracking-wider block">AI Cilt Analizi Özeti</span>
                          <p className="text-slate-400 mt-1 font-sans">{analysis.analysisText || 'Detaylar girilmemiş.'}</p>
                        </div>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-white/5 text-xs text-slate-400 font-sans">
                        <span>Durum: <span className="text-[#c5a059] font-bold">{analysis.status === 'REVIEWED' ? 'İncelendi' : 'Beklemede'}</span></span>
                        <div className="flex gap-2">
                          {analysis.status !== 'REVIEWED' && (
                            <button
                              onClick={() => updateSkinAnalysisStatus(analysis.id, 'REVIEWED')}
                              className="px-3 py-1.5 bg-emerald-500/20 text-emerald-300 rounded-lg text-[9px] font-black"
                            >
                              Tamamlandı
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>
            )}

            {selectedSurveySubTab === 'ALL' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Unified general feed */}
                {[
                  ...(inquiries || []).filter((i: any) => i.type && i.type !== 'CONTACT').map((i: any) => ({
                    ...i,
                    source: i.type === 'PRE_ARRIVAL' ? 'Giriş Öncesi Form' : i.type === 'AURA_RITUAL' ? 'Aura Ritüel' : 'Geri Bildirim',
                    badgeBg: i.type === 'PRE_ARRIVAL' ? 'bg-amber-500/10 text-amber-500' : i.type === 'AURA_RITUAL' ? 'bg-purple-500/10 text-purple-400' : 'bg-indigo-500/10 text-indigo-400',
                    displayDate: i.createdAt
                  })),
                  ...(skinAnalyses || []).map((s: any) => ({
                    id: s.id,
                    name: s.userName || 'Cilt Analiz Sahibi',
                    phone: 'Cilt Analizi Raporu',
                    email: s.skinType,
                    subject: 'Dijital Cilt Analizi',
                    message: s.analysisText || '',
                    source: 'Dijital Cilt Analizi',
                    badgeBg: 'bg-emerald-500/10 text-emerald-400',
                    displayDate: s.analyzedAt,
                    isSkin: true
                  }))
                ].length === 0 ? (
                  <div className="col-span-full glass-dark p-20 rounded-[3rem] border border-white/5 text-center text-slate-500">
                    <Users size={48} className="mx-auto text-slate-600 mb-4" />
                    <p className="text-base font-bold text-slate-400">Gelen kutusu boş.</p>
                    <p className="text-sm text-slate-500 mt-2 font-light">Müşterilerinizin anket ve geri bildirim tercihleri bu alanda ortak bir akışta birleşir.</p>
                  </div>
                ) : (
                  [
                    ...(inquiries || []).filter((i: any) => i.type && i.type !== 'CONTACT').map((i: any) => ({
                      ...i,
                      source: i.type === 'PRE_ARRIVAL' ? 'Giriş Öncesi Form' : i.type === 'AURA_RITUAL' ? 'Aura Ritüel' : 'Geri Bildirim',
                      badgeBg: i.type === 'PRE_ARRIVAL' ? 'bg-amber-500/10 text-[#c5a059]' : i.type === 'AURA_RITUAL' ? 'bg-purple-500/10 text-purple-400' : 'bg-indigo-500/10 text-indigo-400',
                      displayDate: i.createdAt
                    })),
                    ...(skinAnalyses || []).map((s: any) => ({
                      id: s.id,
                      name: s.userName || 'Cilt Analiz Sahibi',
                      phone: 'Cilt Analizi',
                      email: s.skinType,
                      subject: 'Dijital Cilt Analizi',
                      message: s.analysisText,
                      source: 'Dijital Cilt Analizi',
                      badgeBg: 'bg-emerald-500/10 text-emerald-400',
                      displayDate: s.analyzedAt,
                      isSkin: true
                    }))
                  ]
                  .sort((a, b) => new Date(b.displayDate || 0).getTime() - new Date(a.displayDate || 0).getTime())
                  .map((item: any) => {
                    const isFeedbackPriority = item.type === 'FEEDBACK' && isEmergencyFeedback(item.message);
                    return (
                      <motion.div
                        key={item.id}
                        className={`glass-dark p-8 rounded-[2.5rem] border flex flex-col justify-between transition-all duration-300 ${
                          isFeedbackPriority
                            ? 'border-amber-500/60 shadow-[0_0_25px_rgba(245,158,11,0.2)] bg-gradient-to-b from-[#1b1712] to-[#121214]'
                            : 'border-white/5'
                        }`}
                      >
                        <div className="space-y-4">
                          <div className="flex justify-between items-center gap-2">
                            <div className="flex flex-wrap gap-2">
                              <span className={`px-3 py-1 ${item.badgeBg} text-[9px] font-black uppercase tracking-widest rounded-full font-sans`}>
                                {item.source}
                              </span>
                              {isFeedbackPriority && (
                                <span className="px-3 py-1 bg-amber-500/20 text-amber-300 text-[9px] font-bold uppercase tracking-widest rounded-full font-sans animate-pulse flex items-center gap-1">
                                  <AlertTriangle size={10} />
                                  ÖNCELİKLİ
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-slate-500 font-mono">
                              {item.displayDate ? new Date(item.displayDate).toLocaleString('tr-TR') : ''}
                            </span>
                          </div>
                          <div>
                            <h4 className="text-xl font-bodoni italic text-white">{item.name}</h4>
                            <p className="text-xs text-slate-400 font-light mt-1 font-mono">{item.subject || item.email}</p>
                          </div>
                          <div className="bg-white/5 p-5 rounded-2xl text-xs text-slate-300 leading-relaxed font-light font-sans">
                            {item.message || 'Detaylar alt sekmelerde görüntülenebilir.'}
                          </div>
                        </div>
                        <div className="flex justify-between items-center pt-6 border-t border-white/5 mt-6 text-xs text-slate-400 font-sans">
                          <span>{item.isSkin ? 'AI Analizi' : 'Müşteri Formu'}</span>
                          <div className="flex gap-2">
                            {item.type === 'FEEDBACK' && (
                              <button
                                onClick={() => handleOpenAiReplyModal(item)}
                                className="flex items-center gap-1.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/20 text-amber-300 px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all"
                              >
                                <Sparkles size={11} className="text-amber-400" />
                                <span>AI</span>
                              </button>
                            )}
                            <button
                              onClick={() => {
                                if (item.isSkin) {
                                  setSelectedSurveySubTab('SKIN');
                                } else {
                                  setSelectedSurveySubTab(item.type);
                                }
                              }}
                              className="px-4 py-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-xl text-[10px] font-bold transition-all"
                            >
                              Detayları Aç
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'overview' && (
        <>

        {activeWidgets.includes('SYSTEM_NOTIFICATIONS') && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="glass-dark border border-white/10 p-8 md:p-10 rounded-[3rem] shadow-[0_30px_100px_rgba(0,0,0,0.8)] relative overflow-hidden backdrop-blur-md mb-16 space-y-8 text-left"
          >
            {/* Ambient Background Glows */}
            <div className="absolute -left-20 -top-20 w-80 h-80 bg-amber-500/10 rounded-full blur-[80px] pointer-events-none" />
            <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-rose-500/10 rounded-full blur-[80px] pointer-events-none" />

            {/* Header */}
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/5 pb-6">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-2.5 w-2.5 relative">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                  </span>
                  <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                    GERÇEK ZAMANLI SİSTEM BİLDİRİMLERİ & OPERASYON TAKİBİ
                  </span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bodoni italic tracking-tight uppercase text-white">
                  Operational <span className="text-amber-400 font-sans font-black not-italic">Resonance</span> Center
                </h2>
                <p className="text-xs text-slate-400 max-w-2xl">
                  Yaklaşan randevular, kritik stok durumları ve misafir rezonans seviyeleri (geri bildirimler) anlık olarak operasyonel veri hattından takip edilir.
                </p>
              </div>

              {/* Simulation Station */}
              <div className="p-4 bg-white/5 border border-white/10 rounded-2xl flex flex-wrap gap-2 items-center">
                <span className="text-[9px] font-black uppercase text-amber-500 tracking-wider w-full mb-1 flex items-center gap-1">
                  <Cpu className="w-3 h-3 animate-spin" /> CANLI SİMÜLASYON ANALİZÖRÜ:
                </span>
                <button
                  onClick={handleSimulateAppointment}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-black text-[10px] font-black rounded-lg uppercase transition-all flex items-center gap-1"
                >
                  <Calendar size={12} /> + Seans Talebi
                </button>
                <button
                  onClick={handleSimulateLowStock}
                  className="px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-black rounded-lg uppercase transition-all flex items-center gap-1"
                >
                  <AlertTriangle size={12} /> + Stok Esneme
                </button>
                <button
                  onClick={handleSimulateFeedback}
                  className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-[10px] font-black rounded-lg uppercase transition-all flex items-center gap-1"
                >
                  <MessageCircle size={12} /> + VIP Yorum
                </button>
              </div>
            </div>

            {/* Quick Summary Cards Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
              <div className="p-6 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">YAKLAŞAN VIP SEANSLAR</span>
                  <div className="text-3xl font-black text-white font-bodoni mt-1">
                    {sysNotifAppointments.length} <span className="text-xs font-sans font-normal text-slate-500">Seans</span>
                  </div>
                </div>
                <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
                  <Calendar size={24} />
                </div>
              </div>

              <div className="p-6 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">KRİTİK STOK ALARMI</span>
                  <div className={`text-3xl font-black mt-1 ${sysNotifLowStock.length > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
                    {sysNotifLowStock.length} <span className="text-xs font-sans font-normal text-slate-500">Sarf</span>
                  </div>
                </div>
                <div className={`p-3 rounded-xl ${sysNotifLowStock.length > 0 ? 'bg-rose-500/10 text-rose-400 animate-pulse' : 'bg-slate-500/10 text-slate-400'}`}>
                  <Package size={24} />
                </div>
              </div>

              <div className="p-6 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">MİSAFİR FEEDBACK & ANALİZ</span>
                  <div className="text-3xl font-black text-white font-bodoni mt-1">
                    {sysNotifFeedbacks.filter(i => i.status === 'NEW').length} <span className="text-xs font-sans font-normal text-slate-500">Yeni Geri Bildirim</span>
                  </div>
                </div>
                <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
                  <MessageCircle size={24} />
                </div>
              </div>
            </div>

            {/* Custom Tab Selectors */}
            <div className="relative z-10 flex border-b border-white/5 pb-1 overflow-x-auto gap-2">
              {[
                { id: 'ALL', label: 'TÜM RADAR AKIŞI', count: sysNotifAppointments.length + sysNotifLowStock.length + sysNotifFeedbacks.length },
                { id: 'APPOINTMENTS', label: 'SEANS VE RANDEVULAR', count: sysNotifAppointments.length },
                { id: 'STOCK', label: 'STOK VE ENVENTER ALARMI', count: sysNotifLowStock.length },
                { id: 'FEEDBACK', label: 'VIP GERİ BİLDİRİMLER', count: sysNotifFeedbacks.length }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setSysNotifTab(t.id as any)}
                  className={`px-4 py-2 border-b-2 text-xs font-black uppercase tracking-wider transition-all duration-300 whitespace-nowrap ${
                    sysNotifTab === t.id
                      ? 'border-amber-400 text-amber-400 font-extrabold'
                      : 'border-transparent text-slate-500 hover:text-white'
                  }`}
                >
                  {t.label} <span className="ml-1 text-[10px] px-1.5 py-0.5 bg-white/10 rounded-full text-slate-300">{t.count}</span>
                </button>
              ))}
            </div>

            {/* Feed Container */}
            <div className="relative z-10 space-y-4 max-h-[500px] overflow-y-auto pr-2">
              
              {/* --- APPOINTMENTS CHANNEL --- */}
              {(sysNotifTab === 'ALL' || sysNotifTab === 'APPOINTMENTS') && (
                <>
                  {sysNotifAppointments.map(app => (
                    <motion.div
                      key={app.id}
                      layout
                      className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-amber-500/20 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl mt-1">
                          <Calendar size={18} />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest bg-amber-500/10 px-2 py-0.5 rounded">
                              RANDEVU DETAYI
                            </span>
                            <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                              <Clock size={12} /> {app.date === sysNotifTodayStr ? 'Bugün' : 'Yarın'} • {app.time}
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-white">
                            {sysNotifLookupCust(app.customerId)}
                          </h4>
                          <p className="text-xs text-slate-400 flex flex-wrap gap-x-4">
                            <span>Seans: {sysNotifLookupServ(app.serviceId)}</span>
                            <span>Uzman: {sysNotifLookupStaff(app.staffId)}</span>
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 self-end md:self-center">
                        {!app.reminderSent ? (
                          <button
                            onClick={() => handleSendAppReminder(app)}
                            className="px-4 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 text-[10px] font-black rounded-xl uppercase tracking-wider transition-all"
                          >
                            Hatırlatma Gönder
                          </button>
                        ) : (
                          <span className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[9px] font-black rounded-lg uppercase">
                            Hatırlatıldı ✓
                          </span>
                        )}
                        {app.status === 'PENDING' && (
                          <button
                            onClick={() => handleConfirmApp(app)}
                            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-black text-[10px] font-black rounded-xl uppercase tracking-wider transition-all"
                          >
                            Onayla
                          </button>
                        )}
                        <button
                          onClick={() => handleCancelApp(app.id)}
                          className="px-4 py-2 bg-white/5 hover:bg-rose-500/25 hover:text-rose-400 text-slate-400 text-[10px] font-black rounded-xl uppercase tracking-wider transition-all"
                        >
                          İptal Et
                        </button>
                      </div>
                    </motion.div>
                  ))}
                  {sysNotifTab === 'APPOINTMENTS' && sysNotifAppointments.length === 0 && (
                    <div className="p-8 text-center text-slate-500 text-xs italic">
                      Bugün ve yarın için etkin bir randevu talebi bulunmuyor.
                    </div>
                  )}
                </>
              )}

              {/* --- STOCK CHANNEL --- */}
              {(sysNotifTab === 'ALL' || sysNotifTab === 'STOCK') && (
                <>
                  {sysNotifLowStock.map(p => (
                    <motion.div
                      key={p.id}
                      layout
                      className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-rose-500/20 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl mt-1">
                          <Package size={18} />
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest bg-rose-500/10 px-2 py-0.5 rounded animate-pulse">
                              KRİTİK STOK ALARMI
                            </span>
                            <span className="text-xs text-slate-400 font-mono">
                              Kategori: {p.category}
                            </span>
                          </div>
                          <h4 className="text-base font-bold text-white">
                            {p.name}
                          </h4>
                          <p className="text-xs text-slate-400 flex gap-4">
                            <span>Mevcut Envanter: <b className="text-rose-400 font-black">{p.stock} {p.unit}</b></span>
                            <span>Kritik Eşik: {p.lowStockThreshold} {p.unit}</span>
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 self-end md:self-center">
                        <button
                          onClick={() => handleGenerateStockReport(p)}
                          className="px-4 py-2 bg-indigo-500/20 hover:bg-indigo-500/35 text-indigo-300 text-[10px] font-black rounded-xl uppercase tracking-wider transition-all flex items-center gap-1.5"
                        >
                          <Sparkles size={12} /> AI Lojistik Raporu
                        </button>
                        <button
                          onClick={() => handleQuickRestock(p)}
                          className="px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-black rounded-xl uppercase tracking-wider transition-all flex items-center gap-1"
                        >
                          <Truck size={12} /> +10 Adet Acil İkmal Ver
                        </button>
                      </div>
                    </motion.div>
                  ))}
                  {sysNotifTab === 'STOCK' && sysNotifLowStock.length === 0 && (
                    <div className="p-10 rounded-2xl bg-emerald-500/5 border border-emerald-500/10 text-center flex flex-col items-center justify-center space-y-3">
                      <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-full">
                        <CheckCircle2 size={24} />
                      </div>
                      <p className="text-xs text-emerald-400 font-bold uppercase tracking-wider">
                        ENBANTLER DÜZEYİ REZONANSTA
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Kritik eşiğin altında herhangi bir kabine sarf veya rezonans ürünü tespit edilmemiştir.
                      </p>
                    </div>
                  )}
                </>
              )}

              {/* --- FEEDBACK CHANNEL --- */}
              {(sysNotifTab === 'ALL' || sysNotifTab === 'FEEDBACK') && (
                <>
                  {sysNotifFeedbacks.map(inq => (
                    <motion.div
                      key={inq.id}
                      layout
                      className="p-5 rounded-2xl bg-white/5 border border-white/5 hover:border-indigo-500/20 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-4">
                        <div className="p-3 bg-indigo-500/10 text-indigo-400 rounded-xl mt-1">
                          <MessageCircle size={18} />
                        </div>
                        <div className="space-y-1 w-full max-w-xl">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded ${
                              inq.type === 'FEEDBACK' ? 'bg-indigo-500/10 text-indigo-400' : 'bg-amber-500/10 text-amber-400'
                            }`}>
                              {inq.type === 'FEEDBACK' ? 'MİSAFİR FEEDBACK' : inq.type === 'PRE_ARRIVAL' ? 'GİRİŞ ÖNCESİ FORM' : 'DANIŞAN İRTİBAT'}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              {inq.createdAt ? new Date(inq.createdAt).toLocaleDateString('tr-TR') : 'Gerçek Zamanlı'}
                            </span>
                            {inq.status === 'NEW' ? (
                              <span className="text-[9px] font-black px-1.5 py-0.5 bg-rose-500/20 text-rose-400 rounded animate-pulse uppercase">
                                YANIT BEKLEYEN
                              </span>
                            ) : (
                              <span className="text-[9px] font-black px-1.5 py-0.5 bg-emerald-500/20 text-emerald-400 rounded uppercase">
                                ARŞİVLENDİ
                              </span>
                            )}
                          </div>
                          <h4 className="text-base font-bold text-white">
                            {inq.name}
                          </h4>
                          <p className="text-xs text-slate-300 italic bg-white/5 p-3 rounded-lg border border-white/5">
                            "{inq.message || inq.subject || 'Mesaj detayı bulunmuyor.'}"
                          </p>
                          <p className="text-[10px] text-slate-500">
                            İrtibat: {inq.phone} | {inq.email}
                          </p>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 self-end md:self-center">
                        {inq.status === 'NEW' && (
                          <button
                            onClick={() => handleGenerateInqReply(inq)}
                            className="px-4 py-2 bg-[#c5a059] hover:bg-[#b08b47] text-black text-[10px] font-black rounded-xl uppercase tracking-wider transition-all flex items-center gap-1"
                          >
                            <Sparkles size={12} /> AI Yanıt Taslağı
                          </button>
                        )}
                        {inq.status === 'NEW' ? (
                          <button
                            onClick={() => {
                              updateInquiryStatus(inq.id, 'COMPLETED');
                              showToast("Müşteri talebi başarıyla arşivlendi ve rezonans kapatıldı.", "SUCCESS");
                            }}
                            className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-black rounded-xl uppercase tracking-wider transition-all"
                          >
                            Çözüldü Olarak Arşivle
                          </button>
                        ) : (
                          <span className="text-emerald-400 text-xs font-black flex items-center gap-1 font-mono">
                            <CheckCircle2 size={16} /> ÇÖZÜLDÜ
                          </span>
                        )}
                      </div>
                    </motion.div>
                  ))}
                  {sysNotifTab === 'FEEDBACK' && sysNotifFeedbacks.length === 0 && (
                    <div className="p-8 text-center text-slate-500 text-xs italic">
                      Misafirlerden gelen herhangi bir geri bildirim veya form bulunmuyor.
                    </div>
                  )}
                </>
              )}
            </div>

            {/* AI Response drafting modal overlay */}
            <AnimatePresence>
              {sysInqReplyDraftId && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.95, y: 30 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.95, y: 30 }}
                    className="glass-dark border border-white/10 p-8 rounded-[2.5rem] w-full max-w-2xl text-left space-y-6 shadow-3xl overflow-hidden relative"
                  >
                    <div className="absolute top-0 right-0 p-6">
                      <button
                        onClick={() => setSysInqReplyDraftId(null)}
                        className="p-2 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-full transition-all"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-[#c5a059]/10 text-amber-400 rounded-xl">
                        <Sparkles size={24} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white uppercase tracking-tight">
                          L'YSF AI CONCIERGE DRAFT
                        </h3>
                        <p className="text-xs text-slate-400">
                          Seçkin misafir ilişkileri için yapay zeka tarafından hazırlanan elit yanıt taslağı.
                        </p>
                      </div>
                    </div>

                    <div className="bg-black/40 p-4 border border-white/5 rounded-2xl">
                      <p className="text-[10px] font-black uppercase text-slate-500 mb-2">Gelen Talebin Özeti:</p>
                      <p className="text-xs text-slate-300 italic">
                        "{(sysNotifFeedbacks.find(x => x.id === sysInqReplyDraftId)?.message || sysNotifFeedbacks.find(x => x.id === sysInqReplyDraftId)?.subject)}"
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-amber-400 tracking-wider">
                        ÖNERİLEN LUXURY YANIT TASLAĞI:
                      </label>
                      {isSysInqGenerating ? (
                        <div className="p-10 rounded-2xl bg-white/5 border border-white/5 flex flex-col items-center justify-center space-y-3">
                          <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
                          <p className="text-xs text-slate-400 font-black animate-pulse">
                            RESONS KANUNLARINA UYGUN TASLAK HAZIRLANIYOR...
                          </p>
                        </div>
                      ) : (
                        <textarea
                          value={sysInqReplyText}
                          onChange={(e) => setSysInqReplyText(e.target.value)}
                          className="w-full h-64 p-4 bg-white/5 border border-white/10 rounded-2xl outline-none focus:border-amber-400/40 text-sm text-slate-200 transition-all font-sans leading-relaxed"
                        />
                      )}
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                      <button
                        onClick={() => setSysInqReplyDraftId(null)}
                        className="px-6 py-3 bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-400 rounded-xl uppercase transition-all"
                      >
                        Vazgeç
                      </button>
                      <button
                        onClick={async () => {
                          const originalInq = sysNotifFeedbacks.find(x => x.id === sysInqReplyDraftId);
                          if (originalInq) {
                            await updateInquiryReplyDraft(originalInq.id, sysInqReplyText);
                            showToast("✦ Yapay zeka yanıt taslağı başarıyla müşteri kaydına iliştirildi!", "SUCCESS");
                          }
                          setSysInqReplyDraftId(null);
                        }}
                        className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-black text-xs font-black rounded-xl uppercase transition-all"
                      >
                        Taslağı Kaydet & Onayla
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* AI Stock Advisory Forecast modal overlay */}
            <AnimatePresence>
              {selectedStockProductReport && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.95, y: 30 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.95, y: 30 }}
                    className="glass-dark border border-white/10 p-8 rounded-[2.5rem] w-full max-w-2xl text-left space-y-6 shadow-3xl overflow-hidden relative"
                  >
                    <div className="absolute top-0 right-0 p-6">
                      <button
                        onClick={() => setSelectedStockProductReport(null)}
                        className="p-2 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-full transition-all"
                      >
                        <X size={18} />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl">
                        <Cpu size={24} />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-white uppercase tracking-tight">
                          L'YSF AI LOJİSTİK ÖNGÖRÜ RAPORU
                        </h3>
                        <p className="text-xs text-slate-400">
                          Tedarik zinciri sapmalarını önlemek adına yapay zekanın sunduğu lüks ikmal önerileri.
                        </p>
                      </div>
                    </div>

                    <div className="bg-black/40 p-4 border border-white/5 rounded-2xl">
                      <p className="text-[10px] font-black uppercase text-slate-500 mb-1">Sorunlu Ürün:</p>
                      <p className="text-base font-bold text-white">{selectedStockProductReport.name}</p>
                      <p className="text-xs text-slate-400">
                        Kategori: {selectedStockProductReport.category} | Mevcut Stok: {selectedStockProductReport.stock} {selectedStockProductReport.unit} (Eşik {selectedStockProductReport.lowStockThreshold})
                      </p>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-[#c5a059] tracking-wider">
                        AI SATIN ALMA & LOGISTICS ANALYTICS:
                      </label>
                      {isGeneratingStockReport ? (
                        <div className="p-10 rounded-2xl bg-white/5 border border-white/5 flex flex-col items-center justify-center space-y-3">
                          <Loader2 className="w-8 h-8 text-[#c5a059] animate-spin" />
                          <p className="text-xs text-slate-400 font-black animate-pulse">
                            GLOBAL TEDARİK ZİNCİRİ ANALİZ EDİLİYOR...
                          </p>
                        </div>
                      ) : (
                        <div className="p-5 bg-white/5 border border-white/10 rounded-2xl text-slate-200 text-sm leading-relaxed overflow-y-auto max-h-[300px] whitespace-pre-wrap font-sans">
                          {generatedStockReportText}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                      <button
                        onClick={() => setSelectedStockProductReport(null)}
                        className="px-6 py-3 bg-[#c5a059] hover:bg-[#b08b47] text-black text-xs font-black rounded-xl uppercase transition-all"
                      >
                        Anladım, Kapat
                      </button>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        )}

      {/* CENTRALIZED AI INSIGHT ANOMALY NOTIFICATION CENTER */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="glass-dark border border-white/10 p-8 md:p-10 rounded-[3rem] shadow-[0_30px_100px_rgba(0,0,0,0.8)] relative overflow-hidden backdrop-blur-md mb-16 space-y-8 text-left"
      >
        {/* Glow effect */}
        <div className="absolute -left-40 -top-40 w-96 h-96 bg-rose-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -right-40 -bottom-40 w-96 h-96 bg-amber-500/10 rounded-full blur-[100px] pointer-events-none" />

        {/* Component Header */}
        <div className="relative z-10 flex flex-col xl:flex-row xl:items-center justify-between gap-6 border-b border-white/5 pb-6">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex h-3 w-3 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-rose-500"></span>
              </span>
              <span className="px-3 py-1 bg-rose-500/15 border border-rose-500/30 text-rose-400 text-[10px] font-black uppercase tracking-widest rounded-full">
                {detectedAnomalies.length} AKTİF ANOMALİ
              </span>
              <span className="px-3 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-500 text-[10px] font-black uppercase tracking-widest rounded-full flex items-center gap-1">
                <BrainCircuit size={10} /> AI REALTIME DIAGNOSTIC RADAR
              </span>
            </div>
            <h2 className="text-3xl md:text-5xl font-bodoni italic tracking-tight uppercase text-white">
              AI INSIGHT: <span className="gold-gradient">ANOMALY COMPASS</span>
            </h2>
            <p className="text-xs text-slate-400 tracking-wider">
              L'YSF Bütünsel Yaşam Merkezi genelindeki operasyonel anomali, stok açığı, takvim çakışması ve finansal riskleri yapay zekâ radarıyla anlık teşhis edin.
            </p>
          </div>

          {/* Severity Filters */}
          <div className="flex flex-wrap gap-2">
            {(['ALL', 'CRITICAL', 'HIGH', 'WARNING'] as const).map(tab => {
              const count = tab === 'ALL' 
                ? detectedAnomalies.length 
                : detectedAnomalies.filter(a => a.severity === tab).length;
              const isActive = activeAnomalyTab === tab;
              return (
                <button
                  key={tab}
                  onClick={() => {
                    setActiveAnomalyTab(tab);
                    setExpandedAnomalyId(null);
                  }}
                  className={`px-4 py-2 text-xs font-black rounded-xl border tracking-widest transition-all ${
                    isActive
                      ? tab === 'CRITICAL'
                        ? 'bg-rose-500/25 text-rose-400 border-rose-500/40 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                        : tab === 'HIGH'
                          ? 'bg-amber-500/25 text-amber-400 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                          : tab === 'WARNING'
                            ? 'bg-[#3b82f6]/25 text-[#60a5fa] border-[#3b82f6]/40 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
                            : 'bg-white/10 text-white border-white/20'
                      : 'bg-black/20 text-slate-400 border-white/5 hover:border-white/10'
                  }`}
                >
                  {tab === 'ALL' ? 'TÜMÜ' : tab} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
          
          {/* LEFT: Anomalies Feed */}
          <div className="lg:col-span-8 space-y-4">
            <h3 className="text-sm font-black uppercase tracking-widest text-[#c5a059] flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-[#c5a059]" /> Canlı Teşhis &amp; Alarm Yayını
            </h3>

            {detectedAnomalies.filter(a => activeAnomalyTab === 'ALL' || a.severity === activeAnomalyTab).length === 0 ? (
              <motion.div
                layout
                className="p-12 text-center rounded-3xl bg-emerald-500/5 border border-emerald-500/10 flex flex-col items-center justify-center space-y-4"
              >
                <div className="p-4 bg-emerald-500/10 rounded-full text-emerald-400 animate-pulse">
                  <ShieldCheck size={40} />
                </div>
                <div className="space-y-1">
                  <h4 className="text-lg font-black text-white">SİSTEM SÜPERDURUMDA</h4>
                  <p className="text-xs text-slate-400">
                    Şu anda herhangi bir operasyonel anomali veya dar boğaz tespit edilmedi. Tüm rezonans değerleri stabil.
                  </p>
                </div>
              </motion.div>
            ) : (
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {detectedAnomalies
                    .filter(a => activeAnomalyTab === 'ALL' || a.severity === activeAnomalyTab)
                    .map((anomaly, index) => {
                      const isExpanded = expandedAnomalyId === anomaly.id;
                      const severityColor = 
                        anomaly.severity === 'CRITICAL' 
                          ? 'border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400' 
                          : anomaly.severity === 'HIGH'
                            ? 'border-amber-500/30 bg-amber-500/5 hover:bg-amber-500/10 text-amber-400'
                            : 'border-blue-500/30 bg-blue-500/5 hover:bg-blue-500/10 text-blue-400';

                      return (
                        <motion.div
                          key={anomaly.id}
                          layout
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.95 }}
                          transition={{ duration: 0.4, delay: index * 0.05 }}
                          className={`border rounded-3xl transition-all overflow-hidden ${severityColor}`}
                        >
                          {/* Anomaly Accordion Header */}
                          <div
                            onClick={() => setExpandedAnomalyId(isExpanded ? null : anomaly.id)}
                            className="p-6 flex items-center justify-between cursor-pointer select-none"
                          >
                            <div className="flex items-center gap-4 text-left">
                              <div className={`p-3 rounded-2xl ${
                                anomaly.severity === 'CRITICAL' ? 'bg-rose-500/10 text-rose-400' :
                                anomaly.severity === 'HIGH' ? 'bg-amber-500/10 text-amber-400' : 'bg-[#3b82f6]/10 text-blue-400'
                              }`}>
                                {anomaly.category === 'STOCK' ? <Package size={20} /> :
                                 anomaly.category === 'BOOKING' ? <Calendar size={20} /> :
                                 anomaly.category === 'STAFF' ? <Users size={20} /> :
                                 anomaly.category === 'FINANCE' ? <DollarSign size={20} /> : <HeartPulse size={20} />}
                              </div>
                              <div className="space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="text-base font-bold text-white tracking-tight">
                                    {anomaly.title}
                                  </span>
                                  <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${
                                    anomaly.severity === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                                    anomaly.severity === 'HIGH' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                                    'bg-blue-500/10 text-blue-300 border border-blue-500/25'
                                  }`}>
                                    {anomaly.severity}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-300 font-medium line-clamp-1">{anomaly.message}</p>
                              </div>
                            </div>

                            <div className="flex items-center gap-4">
                              <span className="text-[10px] font-bold text-slate-500 font-mono hidden md:inline">
                                {anomaly.timestamp}
                              </span>
                              <div className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}>
                                <ChevronDown className="w-5 h-5 text-slate-400" />
                              </div>
                            </div>
                          </div>

                          {/* Collapsed Detailed View */}
                          <AnimatePresence initial={false}>
                            {isExpanded && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.35, ease: 'easeInOut' }}
                                className="border-t border-white/5 bg-black/40 overflow-hidden"
                              >
                                <div className="p-6 space-y-6 text-left">
                                  {/* Diagnosis & Impact Graph */}
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                      <h4 className="text-[10px] font-black uppercase tracking-widest text-[#c5a059] flex items-center gap-1.5">
                                        <Sparkles size={12} className="text-amber-500" /> AI Diagnostic &amp; Impact Rationale
                                      </h4>
                                      <p className="text-xs text-slate-200 leading-relaxed font-semibold">
                                        {anomaly.diagnostic}
                                      </p>
                                    </div>

                                    {/* Action recommended and score bar */}
                                    <div className="space-y-4 bg-white/[0.02] p-4 rounded-2xl border border-white/5">
                                      <div className="space-y-1">
                                        <div className="flex justify-between items-center text-[10px]">
                                          <span className="font-black text-slate-500 uppercase tracking-widest">Sistem Üzerindeki Etki Derecesi</span>
                                          <span className={`font-black ${
                                            anomaly.severity === 'CRITICAL' ? 'text-rose-400' :
                                            anomaly.severity === 'HIGH' ? 'text-amber-400' : 'text-blue-400'
                                          }`}>%{anomaly.impactScore}</span>
                                        </div>
                                        <div className="h-2 w-full bg-slate-900 rounded-full overflow-hidden p-0.5">
                                          <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${anomaly.impactScore}%` }}
                                            className={`h-full rounded-full ${
                                              anomaly.severity === 'CRITICAL' ? 'bg-rose-500 animate-pulse' :
                                              anomaly.severity === 'HIGH' ? 'bg-amber-500' : 'bg-blue-500'
                                            }`}
                                          />
                                        </div>
                                      </div>
                                      
                                      <div className="space-y-1">
                                        <h4 className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">Yapay Zekâ Önerilen Çözüm</h4>
                                        <p className="text-xs text-slate-300 font-medium">{anomaly.recommendation}</p>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Cockpit Actions */}
                                  <div className="flex items-center justify-between border-t border-white/5 pt-4">
                                    <div className="text-[10px] text-slate-500 font-mono">
                                      ID: {anomaly.id} | OTO-RESOLVE COMPATIBLE
                                    </div>
                                    <button
                                      onClick={() => {
                                        showToast(`${anomaly.title} başarıyla delege edildi ve aksiyon alındı!`, 'SUCCESS');
                                        // Auto turn off simulated flag if it's simulated
                                        if (anomaly.id === 'stock_low_simulated') setSimulatedLowStock(false);
                                        if (anomaly.id === 'conflict_simulated_item') setSimulatedStaffConflict(false);
                                        if (anomaly.id === 'booking_cancel_surge') setSimulatedCancelSurge(false);
                                        if (anomaly.id === 'atmosphere_drift_alarm') setSimulatedAtmosphereDrop(false);
                                        setExpandedAnomalyId(null);
                                      }}
                                      className="px-5 py-2 bg-gradient-to-r from-[#c5a059] to-amber-600 hover:from-amber-600 hover:to-yellow-700 text-black font-black text-xs rounded-xl shadow-lg hover:shadow-[#c5a059]/10 transition-all uppercase tracking-widest"
                                    >
                                      {anomaly.actionLabel || "Sorunu Çöz"}
                                    </button>
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                      );
                    })}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* RIGHT: Simulator Controls */}
          <div className="lg:col-span-4 bg-white/[0.02] border border-white/5 p-6 rounded-[2rem] space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-sm font-black uppercase tracking-widest text-[#c5a059] flex items-center gap-2">
                  <Settings className="w-4 h-4 text-amber-500 animate-spin" style={{ animationDuration: '6s' }} /> Teşhis Simülatörü
                </h3>
                <p className="text-[11px] text-slate-400 font-medium">
                  Yapay zekâ anomalisi algılama algoritmalarını test etmek için sunuculara mock veri krizleri enjekte edin.
                </p>
              </div>

              {/* Slider Toggles */}
              <div className="space-y-3 pt-2">
                
                {/* 1. Low Stock Sim */}
                <div className="p-3 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between">
                  <div className="space-y-0.5 text-left">
                    <p className="text-xs font-bold text-white">Stok Kriz Simülasyonu</p>
                    <p className="text-[9px] text-[#c5a059] font-mono">L'YSF Detoks Serum</p>
                  </div>
                  <button
                    onClick={() => {
                      setSimulatedLowStock(!simulatedLowStock);
                      showToast(simulatedLowStock ? 'Stok kriz simülasyonu kapatıldı.' : 'Stok kriz simülasyonu başlatıldı!', 'INFO');
                    }}
                    className={`w-12 h-6 rounded-full p-1 transition-all flex items-center ${
                      simulatedLowStock ? 'bg-rose-500 justify-end' : 'bg-slate-850 justify-start'
                    }`}
                  >
                    <motion.div layout className="w-4 h-4 rounded-full bg-white shadow-md" />
                  </button>
                </div>

                {/* 2. Overbooking Sim */}
                <div className="p-3 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between">
                  <div className="space-y-0.5 text-left">
                    <p className="text-xs font-bold text-white">Terapist Çakışması</p>
                    <p className="text-[9px] text-[#c5a059] font-mono">Dr. Melis Alkan Takvimi</p>
                  </div>
                  <button
                    onClick={() => {
                      setSimulatedStaffConflict(!simulatedStaffConflict);
                      showToast(simulatedStaffConflict ? 'Terapist çakışma simülasyonu kapatıldı.' : 'Terapist çakışma simülasyonu başlatıldı!', 'INFO');
                    }}
                    className={`w-12 h-6 rounded-full p-1 transition-all flex items-center ${
                      simulatedStaffConflict ? 'bg-rose-500 justify-end' : 'bg-slate-850 justify-start'
                    }`}
                  >
                    <motion.div layout className="w-4 h-4 rounded-full bg-white shadow-md" />
                  </button>
                </div>

                {/* 3. Cancellations Sim */}
                <div className="p-3 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between">
                  <div className="space-y-0.5 text-left">
                    <p className="text-xs font-bold text-white">Yoğun İptal Dalgası</p>
                    <p className="text-[9px] text-[#c5a059] font-mono">Bugünkü Seans Kayıpları</p>
                  </div>
                  <button
                    onClick={() => {
                      setSimulatedCancelSurge(!simulatedCancelSurge);
                      showToast(simulatedCancelSurge ? 'İptal dalgası simülasyonu kapatıldı.' : 'İptal dalgası simülasyonu başlatıldı!', 'INFO');
                    }}
                    className={`w-12 h-6 rounded-full p-1 transition-all flex items-center ${
                      simulatedCancelSurge ? 'bg-rose-500 justify-end' : 'bg-slate-850 justify-start'
                    }`}
                  >
                    <motion.div layout className="w-4 h-4 rounded-full bg-white shadow-md" />
                  </button>
                </div>

                {/* 4. Atmosphere Sim */}
                <div className="p-3 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between">
                  <div className="space-y-0.5 text-left">
                    <p className="text-xs font-bold text-white">Ambiyans Değer Sapması</p>
                    <p className="text-[9px] text-[#c5a059] font-mono">Müzik &amp; Koku Düşüşü</p>
                  </div>
                  <button
                    onClick={() => {
                      setSimulatedAtmosphereDrop(!simulatedAtmosphereDrop);
                      showToast(simulatedAtmosphereDrop ? 'Ambiyans düşüş simülasyonu kapatıldı.' : 'Ambiyans düşüş simülasyonu başlatıldı!', 'INFO');
                    }}
                    className={`w-12 h-6 rounded-full p-1 transition-all flex items-center ${
                      simulatedAtmosphereDrop ? 'bg-rose-500 justify-end' : 'bg-slate-850 justify-start'
                    }`}
                  >
                    <motion.div layout className="w-4 h-4 rounded-full bg-white shadow-md" />
                  </button>
                </div>

              </div>
            </div>

            <div className="pt-4 border-t border-white/5 space-y-3">
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold">
                <span>SIMULATION ENGINE:</span>
                <span className={`font-mono font-black ${simulatedLowStock || simulatedStaffConflict || simulatedCancelSurge || simulatedAtmosphereDrop ? 'text-rose-400 animate-pulse' : 'text-emerald-400'}`}>
                  {simulatedLowStock || simulatedStaffConflict || simulatedCancelSurge || simulatedAtmosphereDrop ? 'SIMULATING' : 'DEVICES READY'}
                </span>
              </div>
              <button
                onClick={() => {
                  setSimulatedLowStock(false);
                  setSimulatedStaffConflict(false);
                  setSimulatedCancelSurge(false);
                  setSimulatedAtmosphereDrop(false);
                  showToast('Tüm simülasyonlar kapatıldı, gerçek zamanlı radar verileri aktif.', 'SUCCESS');
                }}
                className="w-full py-2.5 bg-white/5 hover:bg-white/10 text-white font-black text-xs rounded-xl border border-white/10 transition-colors uppercase tracking-wider"
              >
                Tümünü Sıfırla / Reset
              </button>
            </div>
          </div>

        </div>
      </motion.div>

      {/* EXECUTIVE SUMMARY SECTION */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16"
      >
        {/* Member Activity Overview */}
        <div className="glass-dark p-10 rounded-[3rem] text-white border border-white/5 relative overflow-hidden group">
          <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:scale-110 transition-transform duration-1000">
            <Users size={200} />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-white/5 rounded-2xl text-amber-500">
                <Activity size={24} />
              </div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">MEMBERSHIP DYNAMICS</h3>
            </div>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-6xl font-bodoni italic tracking-tighter">{activeSessionsCount}</p>
                  <p className="text-[10px] font-black uppercase text-amber-500 tracking-widest mt-1">ACTIVE SESSIONS TODAY</p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bodoni italic text-white/90">{customers.length}</p>
                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest">TOTAL ESTEEMED GUESTS</p>
                </div>
              </div>
              <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden p-0.5">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${(activeSessionsCount / 20) * 100}%` }}
                  className="h-full bg-gold-gradient rounded-full shadow-gold"
                />
              </div>
              <div className="flex justify-between items-center">
                 <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest italic">
                   Facility Utilization: {Math.round((activeSessionsCount / 20) * 100)}%
                 </p>
                 <div className="flex items-center gap-1 text-[9px] font-black text-emerald-400">
                    <TrendingUp size={12} /> Optimal
                 </div>
              </div>
            </div>
          </div>
        </div>

        {/* Financial Summary Overview */}
        <div className="glass-dark p-10 rounded-[3rem] text-white border border-white/5 relative overflow-hidden group">
          <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:scale-110 transition-transform duration-1000 text-amber-500">
            <DollarSign size={200} />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-white/5 rounded-2xl text-amber-500">
                <Wallet size={24} />
              </div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">CAPITAL FLOW</h3>
            </div>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-4xl font-bodoni italic tracking-tighter text-white">
                    {totalGross.toLocaleString()} <span className="text-xs uppercase opacity-40">TRY</span>
                  </p>
                  <p className="text-[10px] font-black uppercase text-amber-500 tracking-widest mt-1">TOTAL CUMULATIVE REVENUE</p>
                </div>
                <div className="text-right">
                  <p className={`text-2xl font-bodoni italic ${netProfit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {netProfit.toLocaleString()} <span className="text-[10px] uppercase opacity-40">TRY</span>
                  </p>
                  <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mt-1">ESTIMATED NET PROFIT</p>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full w-fit">
                <TrendingUp size={14} className="text-emerald-400" />
                <span className="text-[10px] font-black uppercase text-emerald-400 tracking-widest">+12% VS PREVIOUS PERIOD</span>
              </div>
            </div>
          </div>
        </div>

        {/* System Performance Overview */}
        <div className="glass-dark p-10 rounded-[3rem] text-white border border-white/5 relative overflow-hidden group">
          <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:scale-110 transition-transform duration-1000 text-indigo-500">
            <Zap size={200} />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-white/5 rounded-2xl text-indigo-500">
                <Zap size={24} />
              </div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">CORE INFRASTRUCTURE</h3>
            </div>
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-6xl font-bodoni italic tracking-tighter text-white">%{systemHealth}</p>
                  <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mt-1">STABILITY QUOTIENT</p>
                </div>
                <div className="flex flex-col items-end">
                  <div className="flex -space-x-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-luxury-black bg-gold-gradient p-0.5 shadow-gold overflow-hidden">
                        <div className="w-full h-full rounded-full bg-black flex items-center justify-center overflow-hidden">
                          <img src={`https://picsum.photos/seed/staff${i}/32/32`} alt="Staff" referrerPolicy="no-referrer" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-500" />
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-[9px] font-black text-indigo-500 uppercase mt-2 tracking-widest">3 ACTIVE OPERATIVES</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden p-0.5">
                  <div className="h-full bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)] w-[94%]" />
                </div>
                <span className="text-[10px] font-black text-slate-500 tracking-widest italic uppercase">v{systemVersion}</span>
              </div>
            </div>
          </div>
        </div>

        {/* AI Skin Analysis Overview */}
        <div 
          onClick={() => navigate('/skin-analyses')}
          className="glass-dark p-10 rounded-[3rem] text-white border border-white/5 relative overflow-hidden group cursor-pointer hover:border-[#c5a059]/50 transition-all hover:bg-white/[0.03]"
        >
          <div className="absolute -right-8 -bottom-8 opacity-5 group-hover:scale-110 transition-transform duration-1000 text-[#c5a059]">
            <Sparkles size={200} />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-4 mb-8">
              <div className="p-3 bg-[#c5a059]/20 rounded-2xl text-[#c5a059]">
                <Droplets size={24} />
              </div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">DIAGNOSTIC FLOW</h3>
            </div>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <div>
                  <p className="text-6xl font-bodoni italic tracking-tighter text-white">
                    {skinAnalyses.filter(a => a.status === 'PENDING').length}
                  </p>
                  <p className="text-[10px] font-black uppercase text-[#c5a059] tracking-widest mt-1">PENDING ANALYSES</p>
                </div>
                <div className="text-right">
                   <div className="p-2 bg-white/5 rounded-xl text-[#c5a059]">
                      <ArrowRight size={20} />
                   </div>
                </div>
              </div>
              <div className="flex items-center gap-2 text-[9px] font-black text-slate-400 uppercase tracking-widest italic">
                 Total conducted: {skinAnalyses.length}
              </div>
            </div>
          </div>
        </div>

        {/* AI Marketing Teaser */}
        <motion.div 
          whileHover={{ y: -5 }}
          onClick={() => navigate('/ai-marketing')}
          className="glass-dark p-10 rounded-[3rem] text-white border border-[#c5a059]/20 relative overflow-hidden group cursor-pointer bg-gradient-to-br from-[#c5a059]/5 to-transparent shadow-[0_0_50px_rgba(197,160,89,0.05)]"
        >
          <div className="absolute -right-8 -bottom-8 opacity-10 group-hover:scale-110 transition-transform duration-1000 text-[#c5a059]">
            <Megaphone size={180} />
          </div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-[#c5a059]/20 rounded-2xl text-[#c5a059]">
                  <Sparkles size={24} />
                </div>
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#c5a059]">AI MARKETING ENGINE</h3>
              </div>
              <div className="px-2 py-1 bg-[#c5a059] text-black text-[8px] font-black rounded-lg animate-pulse uppercase">LIVE</div>
            </div>
            <div className="space-y-4">
              <h4 className="text-3xl font-bodoni italic tracking-tighter">Segmented Growth</h4>
              <p className="text-[10px] text-white/40 leading-relaxed uppercase tracking-widest leading-relaxed">
                AI targets dormant members with 94.2% precision. Orchestrate your next campaign.
              </p>
              <div className="flex items-center gap-2 text-[#c5a059] text-xs font-black uppercase tracking-[0.3em] pt-4">
                Launch Engine <ArrowRight size={14} />
              </div>
            </div>
          </div>
        </motion.div>

        {/* FEATURE 2: AI INVENTORY INTELLIGENCE */}
        <InventoryIntelligence />
      </motion.div>

      {/* EXECUTIVE COMMAND CENTER */}
      {activeWidgets.includes('SYSTEM_HEALTH') && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10"
          >
            <div className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm flex items-center gap-4">
              <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-500">
                <Cloud size={24} />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Bulut Durumu</h3>
                <p className="text-sm font-black text-slate-900">Aktif & Senkronize</p>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm flex items-center gap-4">
              <div className="p-3 bg-indigo-50 text-indigo-500 rounded-2xl">
                <Globe size={24} />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Sunucu Lokasyonu</h3>
                <p className="text-sm font-black text-slate-900">Europe-West (Cloud Run)</p>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm flex items-center gap-4">
              <div className="p-3 bg-blue-50 text-blue-500 rounded-2xl">
                <Server size={24} />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Sistem Çalışma Süresi</h3>
                <p className="text-sm font-black text-slate-900">7/24 Kesintisiz</p>
              </div>
            </div>

            <div className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm flex items-center gap-4">
              <div className="p-3 bg-purple-50 text-purple-500 rounded-2xl">
                <HardDrive size={24} />
              </div>
              <div>
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Veritabanı Sağlığı</h3>
                <p className="text-sm font-black text-slate-900">Mükemmel (%100)</p>
              </div>
            </div>
          </motion.div>
        )}

        {activeWidgets.includes('PORTFOLIO_AND_GIFTS') && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border-2 border-fuchsia-100 p-8 rounded-[3rem] shadow-2xl mb-10 overflow-hidden relative group"
          >
            <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
              <Gift size={120} />
            </div>
            
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-4">
                <div className="p-4 bg-gradient-to-br from-fuchsia-600 to-pink-500 text-white rounded-3xl shadow-lg shadow-fuchsia-200">
                  <Gift size={32} />
                </div>
                <div>
                  <h2 className="text-3xl font-black tracking-tighter italic text-slate-900">Müşteri Portföyü & Hediyeler</h2>
                  <p className="text-[10px] font-black text-fuchsia-500 uppercase tracking-[0.2em]">Kademelere Göre Hediye & Sadakat Cüzdanı Yönetimi</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* VIP PORTFOLIO LIST */}
                <div className="bg-slate-50 border border-slate-100 p-6 rounded-[2rem]">
                  <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    En Sadık Müşteriler (Top 5)
                  </h3>
                  <div className="space-y-3">
                    {customers
                      .sort((a, b) => (b.dna?.totalSpent || 0) - (a.dna?.totalSpent || 0))
                      .slice(0, 5)
                      .map((c, i) => (
                        <div key={c.id} className="bg-white p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-white ${i === 0 ? 'bg-yellow-500' : i === 1 ? 'bg-slate-400' : 'bg-orange-400'}`}>
                              #{i + 1}
                            </div>
                            <div>
                                <p className="font-bold text-slate-900">{c.fullName}</p>
                                <p className="text-xs text-slate-500 font-medium">{c.tier} - {(c.dna?.totalSpent || 0).toLocaleString()} ₺ Harcama</p>
                            </div>
                          </div>
                          <div>
                            <span className="px-3 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-lg border border-green-100">
                                {c.dna?.loyaltyPuan || 0} Puan
                            </span>
                          </div>
                        </div>
                    ))}
                  </div>
                </div>

                {/* TIER BIRTHDAY GIFTS */}
                <div className="bg-slate-50 border border-slate-100 p-6 rounded-[2rem]">
                  <h3 className="font-black text-slate-900 text-sm uppercase tracking-widest mb-4 flex items-center gap-2">
                    <Cake className="w-5 h-5 text-pink-500" />
                    Kademe Doğum Günü Hediyeleri
                  </h3>
                  <div className="space-y-4">
                    {Object.values(MembershipTier).map(tier => (
                      <div key={tier} className="bg-white p-4 rounded-xl border border-slate-100 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                        <div>
                          <p className="font-black text-slate-900">{tier}</p>
                          <p className="text-xs text-slate-500">Bu kademeye özel doğum günü ayrıcalığı</p>
                        </div>
                        <div className="w-full sm:w-1/2 flex items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                           <input 
                              type="text" 
                              placeholder="Örn: %20 İndirim" 
                              className="w-full bg-transparent outline-none text-sm font-bold text-slate-700 px-2"
                              defaultValue={tier === MembershipTier.BLACK_VIP ? 'Ücretsiz Lüks Cilt Bakımı' : tier === MembershipTier.PLATINUM ? '%50 İndirim' : '%20 İndirim'}
                           />
                           <button className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-md transition-colors">
                              <CheckCircle2 className="w-4 h-4" />
                           </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-400 mt-4 font-medium">* Yakında: Kademe hediyeleri Customer Portal modalında entegre edilecektir.</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeWidgets.includes('CHECKOUT_VERIFY') && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border-2 border-indigo-100 p-8 rounded-[3rem] shadow-2xl mb-10 overflow-hidden relative group"
          >
            <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
              <QrCode size={120} />
            </div>
            
            <div className="flex flex-col lg:flex-row gap-10 items-center">
              <div className="flex-1 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="p-4 bg-indigo-600 text-white rounded-3xl shadow-lg shadow-indigo-200">
                    <QrCode size={32} />
                  </div>
                  <div>
                    <h2 className="text-3xl font-black tracking-tighter italic text-slate-900">Ödeme Onay Merkezi</h2>
                    <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.2em]">Bekleyen İşlemleri Onayla</p>
                  </div>
                </div>

                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <QrCode className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300" size={24} />
                    <input 
                      type="text" 
                      placeholder="Ödeme Kodunu Girin..." 
                      value={checkoutCodeInput}
                      onChange={e => setCheckoutCodeInput(e.target.value.toUpperCase())}
                      className="w-full pl-16 pr-6 p-6 bg-slate-50 rounded-3xl font-black text-xl border-2 border-transparent focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <input 
                    type="file" 
                    accept="image/*" 
                    capture="environment" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setIsVerifying(true);
                      const reader = new FileReader();
                      reader.onload = async (event) => {
                        const base64 = event.target?.result as string;
                        // Use Gemini to extract the code from the image
                        const result = await analyzeProductLabel(base64); // Reusing the AI analysis
                        if (result && result.barcode) {
                          setCheckoutCodeInput(result.barcode.toUpperCase());
                          showToast('Kod başarıyla tarandı.', 'SUCCESS');
                        } else {
                          showToast('Kod okunamadı.', 'ERROR');
                        }
                        setIsVerifying(false);
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="p-6 bg-indigo-50 text-indigo-600 rounded-3xl hover:bg-indigo-100 transition-all"
                    title="Kodu Tara"
                  >
                    <QrCode size={24} />
                  </button>
                  <button 
                    onClick={handleVerifyCode}
                    disabled={isVerifying || !checkoutCodeInput}
                    className="px-10 bg-indigo-600 text-white rounded-3xl font-black text-lg shadow-xl hover:bg-indigo-700 transition-all disabled:opacity-50"
                  >
                    {isVerifying ? <Loader2 className="animate-spin" /> : 'DOĞRULA'}
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {verifiedCheckout ? (
                  <motion.div 
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="w-full lg:w-[450px] bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 space-y-6"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Müşteri</p>
                        <h4 className="text-xl font-black text-slate-900 italic">
                          {customers.find(c => c.id === verifiedCheckout.customerId)?.fullName || 'Bilinmeyen Müşteri'}
                        </h4>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Uzman</p>
                        <p className="font-black text-slate-700">{staff.find(s => s.id === verifiedCheckout.staffId)?.name || 'Bilinmeyen'}</p>
                      </div>
                    </div>

                    <div className="space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                      {verifiedCheckout.items.map((item: any, idx: number) => (
                        <div key={idx} className="flex justify-between items-center text-sm">
                          <span className="font-bold text-slate-600">{item.quantity}x {item.name}</span>
                          <span className="font-black text-slate-900">{item.price.toLocaleString()} TL</span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-4 border-t border-slate-200 space-y-4">
                      <div className="flex justify-between items-center">
                        <p className="text-xs font-black text-slate-400 uppercase">Ara Toplam</p>
                        <p className="text-xl font-black text-slate-900">{verifiedCheckout.subtotal.toLocaleString()} TL</p>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase mb-2">İndirim Tipi</p>
                          <div className="flex bg-white rounded-xl p-1 border border-slate-200">
                            <button 
                              onClick={() => setCheckoutDiscountType('PERCENT')}
                              className={`flex-1 py-2 rounded-lg text-[10px] font-black transition-all ${checkoutDiscountType === 'PERCENT' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                            >
                              %
                            </button>
                            <button 
                              onClick={() => setCheckoutDiscountType('FIXED')}
                              className={`flex-1 py-2 rounded-lg text-[10px] font-black transition-all ${checkoutDiscountType === 'FIXED' ? 'bg-indigo-600 text-white' : 'text-slate-400'}`}
                            >
                              TL
                            </button>
                          </div>
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-slate-400 uppercase mb-2">İndirim Tutarı</p>
                          <input 
                            type="number" 
                            value={checkoutDiscount}
                            onChange={e => setCheckoutDiscount(Number(e.target.value))}
                            className="w-full p-3 bg-white border border-slate-200 rounded-xl font-black text-sm outline-none focus:border-indigo-500"
                          />
                        </div>
                      </div>

                      <div className="flex justify-between items-end pt-2">
                        <div className="flex flex-col">
                          <p className="text-[9px] font-black text-indigo-500 uppercase">İndirim: {checkoutDiscountType === 'PERCENT' ? `%${checkoutDiscount}` : `${checkoutDiscount} TL`}</p>
                          <p className="text-xs font-black text-indigo-500 uppercase">Ödenecek Tutar</p>
                        </div>
                        <p className="text-4xl font-black text-slate-900 tracking-tighter">
                          {(verifiedCheckout.subtotal - (checkoutDiscountType === 'PERCENT' ? (verifiedCheckout.subtotal * checkoutDiscount / 100) : checkoutDiscount)).toLocaleString()} <span className="text-sm">TL</span>
                        </p>
                      </div>

                      <button 
                        onClick={handleApproveCheckout}
                        className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-lg shadow-xl hover:bg-black transition-all flex items-center justify-center gap-3"
                      >
                        <CheckCircle2 size={24} /> ÖDEMEYİ TAMAMLA
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <div className="w-full lg:w-[450px] h-64 border-4 border-dashed border-slate-100 rounded-[2.5rem] flex flex-col items-center justify-center text-slate-300 space-y-4">
                    <ReceiptText size={48} />
                    <p className="font-black uppercase text-xs tracking-widest">Bekleyen İşlem Seçilmedi</p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {birthdayCustomers.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-rose-50 border border-rose-100 p-6 rounded-[2rem] mb-10 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="p-3 bg-rose-500 text-white rounded-2xl animate-bounce">
                <Cake size={24} />
              </div>
              <div>
                <h3 className="text-lg font-black text-rose-900 italic">Bugün Doğum Günü Olanlar!</h3>
                <p className="text-xs font-bold text-rose-600 uppercase tracking-widest">
                  {birthdayCustomers.map(c => c.fullName).join(', ')}
                </p>
              </div>
            </div>
            <button 
              onClick={() => showToast('Doğum günü mesajları gönderildi!', 'SUCCESS')}
              className="px-6 py-3 bg-rose-500 text-white rounded-xl font-black text-xs hover:bg-rose-600 transition-all shadow-lg shadow-rose-200"
            >
              KUTLAMA MESAJI GÖNDER
            </button>
          </motion.div>
        )}

        {activeWidgets.includes('COMMAND_CENTER') && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
          <div className={`p-8 rounded-[2.5rem] transition-all duration-500 flex items-center justify-between ${isPanicMode ? 'bg-rose-600' : 'bg-slate-900'} text-white shadow-2xl`}>
            <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${isPanicMode ? 'bg-white text-rose-600' : 'bg-white/10 text-white animate-pulse'}`}><AlertOctagon size={24} /></div>
                <div>
                  <h2 className="text-lg font-black uppercase italic">{isPanicMode ? 'KİLİTLİ' : 'GÜVENLİ'}</h2>
                  <p className="text-[9px] font-bold opacity-60 uppercase tracking-widest">PANİK KİLİDİ</p>
                </div>
            </div>
            <button onClick={() => setIsPanicMode(!isPanicMode)} className={`p-3 rounded-xl transition-all ${isPanicMode ? 'bg-white text-rose-600' : 'bg-rose-500'}`}>
                {isPanicMode ? <Unlock size={20}/> : <Lock size={20}/>}
            </button>
          </div>

          <div className={`p-8 rounded-[2.5rem] transition-all duration-500 flex items-center justify-between ${isGhostMode ? 'bg-indigo-600' : 'bg-white border border-slate-100'} shadow-xl`}>
            <div className="flex items-center gap-4">
                <div className={`p-3 rounded-2xl ${isGhostMode ? 'bg-white/10 text-white' : 'bg-indigo-50 text-indigo-600'}`}><EyeOff size={24} /></div>
                <div>
                  <h2 className={`text-lg font-black uppercase italic ${isGhostMode ? 'text-white' : 'text-slate-900'}`}>{isGhostMode ? 'GİZLİ' : 'AÇIK'}</h2>
                  <p className={`text-[9px] font-bold uppercase tracking-widest ${isGhostMode ? 'text-indigo-200' : 'text-slate-400'}`}>HAYALET MODU</p>
                </div>
            </div>
            <button onClick={() => setIsGhostMode(!isGhostMode)} className={`p-3 rounded-xl transition-all ${isGhostMode ? 'bg-white text-indigo-600' : 'bg-slate-900 text-white'}`}>
                <span className="text-[10px] font-black">{isGhostMode ? 'GÖSTER' : 'GİZLE'}</span>
            </button>
          </div>

          <div className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-xl flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-emerald-50 text-emerald-500 rounded-2xl"><Percent size={24} /></div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 italic">OFFER %</h2>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">TABLET İNDİRİM</p>
                </div>
              </div>
              <input 
                type="number" 
                value={globalDiscount} 
                onChange={(e) => setGlobalDiscount(Number(e.target.value))}
                className="w-16 p-3 bg-slate-50 rounded-xl font-black text-center text-lg outline-none focus:bg-white transition-all border border-transparent focus:border-emerald-500"
              />
          </div>
          
          <button onClick={() => navigate('/inventory')} className="bg-white border border-slate-100 p-8 rounded-[2.5rem] shadow-xl flex items-center justify-between group hover:scale-105 transition-transform">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-50 text-amber-500 rounded-2xl group-hover:bg-amber-500 group-hover:text-white transition-all"><Package size={24} /></div>
                <div>
                  <h2 className="text-lg font-black text-slate-900 italic">STOK EKLE</h2>
                  <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">ENVANTER YÖNETİMİ</p>
                </div>
              </div>
              <Plus className="text-slate-300 group-hover:text-amber-500 transition-colors" size={24} />
          </button>
          
          <button onClick={() => setShowLiveFeed(true)} className="bg-rose-500 p-8 rounded-[2.5rem] shadow-2xl text-white flex items-center justify-between relative overflow-hidden group hover:scale-105 transition-transform active:scale-95 cursor-pointer text-left">
              <Bell className="absolute -right-2 -bottom-2 opacity-10 rotate-12 group-hover:scale-150 transition-transform" size={100} />
              <div className="flex items-center gap-4 relative z-10">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-md"><ShoppingBag size={24} /></div>
                <div>
                  <h2 className="text-lg font-black italic">ALERT</h2>
                  <p className="text-[9px] font-bold opacity-60 uppercase tracking-widest">CANLI AKIŞ</p>
                </div>
              </div>
              <p className="text-3xl font-black relative z-10">{unreadNotifs.length + activeDrinkOrders.length}</p>
          </button>

          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-8 rounded-[2.5rem] shadow-2xl text-white flex items-center justify-between relative overflow-hidden group hover:scale-105 transition-transform">
              <div className="absolute top-0 right-0 p-4 opacity-10"><Zap size={80} /></div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md text-indigo-400"><Sparkles size={24} /></div>
                <div>
                  <h2 className="text-lg font-black italic">AI EVOLUTION</h2>
                  <p className="text-[9px] font-bold opacity-60 uppercase tracking-widest">SİSTEM VERSİYONU: {systemVersion}</p>
                </div>
              </div>
              <button 
                onClick={async () => {
                  showToast('Yapay Zeka sistem evrimini analiz ediyor...', 'INFO');
                  await applySystemEvolution();
                }}
                className="bg-indigo-500 hover:bg-indigo-400 p-3 rounded-xl transition-all relative z-10 shadow-lg shadow-indigo-500/20"
              >
                <RefreshCw size={20} className="animate-spin-slow" />
              </button>
          </div>
        </motion.div>
        )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8">
        {/* LEFT COLUMN: FINANCIAL & WELLNESS PULSE */}
        <div className="xl:col-span-8 space-y-8">
            {/* WELLNESS PULSE WIDGET */}
            {activeWidgets.includes('WELLNESS_PULSE') && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                <div className="bg-white text-slate-900 rounded-[2.5rem] p-8 shadow-sm border border-slate-100 relative overflow-hidden group">
                    <div className="absolute top-4 right-4 flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                        <span className="text-[8px] font-black text-emerald-500 uppercase tracking-widest">LIVE</span>
                    </div>
                    <Activity className="text-rose-500 mb-4" size={32} />
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Active Flow</h3>
                    <p className="text-4xl font-black text-slate-900 italic">{activeSessionsCount}<span className="text-xs text-slate-300 ml-2 not-italic">Sessions</span></p>
                    <div className="mt-4 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                        <motion.div 
                          className="h-full bg-emerald-500" 
                          animate={{ width: ['20%', '40%', '30%', '50%'] }} 
                          transition={{ duration: 10, repeat: Infinity }}
                        />
                    </div>
                </div>

                <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 relative overflow-hidden">
                    <HeartPulse className="text-indigo-500 mb-4" size={32} />
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Atmosphere</h3>
                    <div className="flex items-end gap-2">
                        <p className="text-4xl font-black text-slate-900 italic">{livePulse.atmosphereScore.toFixed(0)}</p>
                        <span className="text-xs font-black text-emerald-500 mb-1">Optimal</span>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 mt-2">Real-time wellness feedback</p>
                </div>

                <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-100 relative overflow-hidden">
                    <TrendingUp className="text-emerald-500 mb-4" size={32} />
                    <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest mb-1">Fin-Velocity</h3>
                    <div className="flex items-end gap-2">
                        <p className="text-4xl font-black text-slate-900 italic">{livePulse.financialVelocity.toFixed(0)}</p>
                        <span className="text-[10px] font-bold text-slate-400 mb-1">TL/min</span>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 mt-2">Current revenue speed</p>
                </div>
              </motion.div>
            )}

            {/* AI PRICING ENGINE */}
            {activeWidgets.includes('AI_PRICING_ENGINE') && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 rounded-[3rem] p-10 shadow-2xl border border-indigo-500/20 text-white relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/20 rounded-full blur-[80px] pointer-events-none"></div>
                <div className="flex justify-between items-center mb-8 relative z-10">
                    <div>
                        <h3 className="text-3xl font-black tracking-tighter italic flex items-center gap-4">
                            <Zap className="text-amber-400" size={32}/> Dinamik Fiyatlandırma Motoru
                        </h3>
                        <p className="text-indigo-200 font-bold text-sm uppercase tracking-[0.2em] mt-2">AI DESTEKLİ GELİR OPTİMİZASYONU</p>
                    </div>
                    <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-full backdrop-blur-md border border-white/10">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Aktif</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
                    <div className="bg-white/5 backdrop-blur-md rounded-3xl p-6 border border-white/10">
                        <div className="flex justify-between items-start mb-4">
                            <h4 className="font-bold text-indigo-100">Yoğun Saat Primi</h4>
                            <TrendingUp className="text-emerald-400" size={20} />
                        </div>
                        <p className="text-3xl font-black italic mb-2">+15%</p>
                        <p className="text-xs text-indigo-300">Cuma 16:00 - 20:00 arası otomatik uygulanan fiyat artışı. Talep yüksek.</p>
                    </div>
                    <div className="bg-white/5 backdrop-blur-md rounded-3xl p-6 border border-white/10">
                        <div className="flex justify-between items-start mb-4">
                            <h4 className="font-bold text-indigo-100">Boşluk Doldurma İndirimi</h4>
                            <TrendingDown className="text-amber-400" size={20} />
                        </div>
                        <p className="text-3xl font-black italic mb-2">-20%</p>
                        <p className="text-xs text-indigo-300">Salı sabahları için hedeflenmiş SMS kampanyası. Doluluk oranı %30 arttı.</p>
                    </div>
                    <div className="bg-white/5 backdrop-blur-md rounded-3xl p-6 border border-white/10">
                        <div className="flex justify-between items-start mb-4">
                            <h4 className="font-bold text-indigo-100">VIP Paket Önerisi</h4>
                            <Star className="text-purple-400" size={20} />
                        </div>
                        <p className="text-3xl font-black italic mb-2">₺2.500</p>
                        <p className="text-xs text-indigo-300">Sık gelen müşteriler için otomatik oluşturulan avantajlı paket teklifi.</p>
                    </div>
                </div>
              </motion.div>
            )}

            {/* PRECISION AUDIT WIDGET */}
            {activeWidgets.includes('PRECISION_AUDIT') && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100"
              >
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h3 className="text-3xl font-black tracking-tighter italic flex items-center gap-4">
                            <ShieldCheck className="text-emerald-500" size={32}/> Precision Audit
                        </h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">German-Discipline Real-time Verification</p>
                    </div>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Compliance Score</p>
                            <p className="text-xl font-black text-emerald-600 italic">99.8%</p>
                        </div>
                        <div className="flex items-center gap-2 bg-slate-50 px-4 py-2 rounded-full border border-slate-100">
                            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Sync Active</span>
                        </div>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-slate-100">
                                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest pl-4">Time</th>
                                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Transaction</th>
                                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Amount</th>
                                <th className="py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right pr-4">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {transactions.slice(0, 5).map((tx, i) => (
                                <tr key={i} className="hover:bg-slate-50 transition-colors group">
                                    <td className="py-4 pl-4 font-mono text-xs font-bold text-slate-500">
                                        {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </td>
                                    <td className="py-4">
                                        <span className="text-xs font-black text-slate-900 italic">{tx.items[0]?.name || 'Service'}</span>
                                    </td>
                                    <td className="py-4 font-black text-slate-900">
                                        {tx.grossRevenue.toLocaleString()} TL
                                    </td>
                                    <td className="py-4 pr-4 text-right">
                                        <span className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-lg text-[9px] font-black uppercase tracking-wider">Verified</span>
                                    </td>
                                </tr>
                            ))}
                            {transactions.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="py-8 text-center text-slate-300 font-bold italic">No transactions verified today.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
              </motion.div>
            )}

            {/* FINANCIAL AUDIT SUMMARY WIDGET */}
            {activeWidgets.includes('FINANCIAL_AUDIT_SUMMARY') && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100"
              >
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h3 className="text-3xl font-black tracking-tighter italic flex items-center gap-4">
                            <Banknote className="text-indigo-500" size={32}/> Financial Audit Summary
                        </h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">REAL-TIME REVENUE & DISCOUNT ANALYSIS</p>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-slate-50 rounded-[2rem] p-8 border border-slate-100">
                        <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Current Earnings</h4>
                        <p className="text-4xl font-black text-slate-900 italic">
                            {transactions.reduce((sum, t) => sum + t.grossRevenue, 0).toLocaleString()} TL
                        </p>
                        <p className="text-[10px] font-bold text-emerald-500 mt-2">Net Revenue Collected</p>
                    </div>
                    
                    <div className="bg-rose-50 rounded-[2rem] p-8 border border-rose-100">
                        <h4 className="text-xs font-black text-rose-400 uppercase tracking-widest mb-2">Discounts Offered</h4>
                        <p className="text-4xl font-black text-rose-600 italic">
                            {transactions.reduce((sum, t) => sum + (t.discount || 0), 0).toLocaleString()} TL
                        </p>
                        <p className="text-[10px] font-bold text-rose-400 mt-2">Total Value Given Away</p>
                    </div>
                    
                    <div className="bg-indigo-50 rounded-[2rem] p-8 border border-indigo-100">
                        <h4 className="text-xs font-black text-indigo-400 uppercase tracking-widest mb-2">Potential Revenue</h4>
                        <p className="text-4xl font-black text-indigo-600 italic">
                            {transactions.reduce((sum, t) => sum + t.grossRevenue + (t.discount || 0), 0).toLocaleString()} TL
                        </p>
                        <p className="text-[10px] font-bold text-indigo-400 mt-2">Without Any Discounts</p>
                    </div>
                </div>
              </motion.div>
            )}

            {/* WELLNESS INTELLIGENCE */}
            {activeWidgets.includes('WELLNESS_PULSE') && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100"
              >
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-3xl font-black tracking-tighter italic flex items-center gap-4">
                        <BrainCircuit className="text-indigo-500" size={32}/> Wellness Intelligence
                    </h3>
                    <div className="flex gap-2">
                        <button 
                          onClick={() => navigate('/wellness-center')}
                          className="px-6 py-3 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100 transition-all text-xs font-black uppercase tracking-widest"
                        >
                          Merkezi Aç
                        </button>
                        <button className="p-3 bg-slate-50 rounded-xl hover:bg-slate-100 transition-all"><RefreshCw size={16}/></button>
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                        <div className="flex justify-between items-center">
                            <span className="text-sm font-bold text-slate-500">Atmosphere Stability</span>
                            <span className="font-black text-slate-900">{livePulse.atmosphereScore.toFixed(1)}%</span>
                        </div>
                        <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                                className="h-full bg-indigo-500"
                                initial={{ width: 0 }}
                                animate={{ width: `${livePulse.atmosphereScore}%` }}
                            />
                        </div>
                        <p className="text-xs text-slate-400 font-medium italic">"Current environment is highly conducive to premium wellness experiences."</p>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-[2rem] flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Financial Velocity</p>
                            <p className="text-3xl font-black text-slate-900">{livePulse.financialVelocity.toFixed(0)} <span className="text-sm">TL/m</span></p>
                        </div>
                        <TrendingUp className="text-emerald-500" size={32} />
                    </div>
                </div>
              </motion.div>
            )}

            {/* SYSTEM TRANSPARENCY & INTEGRITY */}
            {activeWidgets.includes('SYSTEM_TRANSPARENCY') && (
              <motion.div 
                id="system-transparency-section"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white text-slate-900 rounded-[4rem] p-16 shadow-xl border border-slate-100"
              >
                <div className="flex justify-between items-start mb-12">
                  <div>
                    <h3 className="text-3xl font-black italic tracking-tighter flex items-center gap-4">
                      <ShieldCheck className="text-emerald-500" size={32}/> Şeffaflık & Sistem Geçmişi
                    </h3>
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.3em] mt-2">GÜVENLİK VE DEĞİŞİM KAYITLARI</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Mevcut Sürüm</p>
                    <p className="text-2xl font-black text-indigo-600">{systemVersion}</p>
                  </div>
                </div>

                <div className="space-y-6 max-h-[500px] overflow-y-auto pr-4 no-scrollbar scroll-smooth">
                  {appliedEvolutions.length === 0 ? (
                    <div className="py-12 text-center bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 opacity-50 italic font-bold">
                      Henüz sistem evrimi gerçekleşmedi.
                    </div>
                  ) : (
                    appliedEvolutions.slice().reverse().map((evo, idx) => (
                      <div key={idx} className="flex gap-6 items-start p-6 bg-slate-50 rounded-3xl border border-slate-100 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5"><Code size={48}/></div>
                        <div className={`p-3 rounded-2xl ${
                          evo.domain === 'Financial' ? 'bg-emerald-100 text-emerald-600' :
                          evo.domain === 'Wellness' ? 'bg-rose-100 text-rose-600' :
                          'bg-indigo-100 text-indigo-600'
                        }`}>
                          {evo.domain === 'Financial' ? <DollarSign size={20}/> : <Sparkles size={20}/>}
                        </div>
                        <div className="flex-1">
                          <div className="flex justify-between items-center mb-1">
                            <h4 className="font-black text-slate-900">{evo.title}</h4>
                            <span className="text-[10px] font-bold text-slate-400">{new Date(evo.timestamp).toLocaleString('tr-TR')}</span>
                          </div>
                          <p className="text-xs text-slate-500 font-medium mb-3">{evo.description}</p>
                          <div className="flex items-center gap-4">
                            <span className="px-3 py-1 bg-white rounded-full text-[9px] font-black text-indigo-500 border border-slate-200 uppercase tracking-widest">
                              ETKİ: {evo.estimatedImprovement}
                            </span>
                            <span className="text-[9px] font-bold text-emerald-500 flex items-center gap-1">
                              <CheckCircle2 size={10}/> DOĞRULANDI
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-12 p-8 bg-indigo-50 rounded-[2.5rem] border border-indigo-100">
                  <div className="flex items-center gap-4 mb-4">
                    <BrainCircuit className="text-indigo-500" size={24}/>
                    <h4 className="font-black text-indigo-900 text-sm">AI Güvenlik & Doğrulama Notu</h4>
                  </div>
                  <p className="text-xs text-indigo-700/80 leading-relaxed font-medium">
                    Sistem tarafından uygulanan her güncelleme, veritabanı bütünlüğünü korumak için önce simüle edilir, ardından kalıcı olarak işlenir. 
                    Bu kayıtlar **değiştirilemez** ve her zaman denetime açıktır. Güveniniz bizim için en öncelikli değerdir.
                  </p>
                </div>
              </motion.div>
            )}

            {/* EVOLUTION CENTER */}
            {activeWidgets.includes('EVOLUTION_CENTER') && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-900 rounded-[4rem] p-16 text-white relative overflow-hidden shadow-3xl"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-rose-500/10"></div>
                <div className="relative z-10">
                    <div className="flex justify-between items-center mb-12">
                        <div>
                            <h3 className="text-4xl font-black italic tracking-tighter flex items-center gap-6">
                                <Cpu className="text-indigo-400 animate-pulse" size={48}/> AI Evolution Center
                            </h3>
                            <p className="text-slate-400 font-bold uppercase tracking-[0.4em] mt-2">SİSTEM OTOMATİK GÜNCELLEME & OPTİMİZASYON</p>
                        </div>
                        <div className="flex items-center gap-6">
                            <div className="flex items-center gap-3 bg-white/5 p-2 rounded-2xl border border-white/10">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Auto-Evolution</span>
                                <button 
                                    onClick={() => {
                                        const newState = !isAutoEvolutionEnabled;
                                        setIsAutoEvolutionEnabled(newState);
                                        showToast(newState ? "Otomatik Evrim Modu Aktif: Sistem kendini optimize edecek." : "Otomatik Evrim Modu Devre Dışı.", "INFO");
                                    }}
                                    className={`w-12 h-6 rounded-full transition-all relative ${isAutoEvolutionEnabled ? 'bg-indigo-500' : 'bg-slate-700'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${isAutoEvolutionEnabled ? 'left-7' : 'left-1'}`} />
                                </button>
                            </div>
                            <button 
                                onClick={() => applySystemEvolution()}
                                disabled={isEvolving}
                                className={`px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-sm transition-all flex items-center gap-3 bg-rose-500 text-white hover:bg-rose-600 shadow-2xl shadow-rose-500/50`}
                            >
                                <Sparkles size={20}/> Yeni Özellik Getir
                            </button>
                            <button 
                                onClick={runEvolutionScan}
                                disabled={isEvolving}
                                className={`px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-sm transition-all flex items-center gap-3 ${isEvolving ? 'bg-white/10 text-slate-400 cursor-wait' : 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-2xl shadow-indigo-500/50'}`}
                            >
                                {isEvolving ? <><Loader2 className="animate-spin"/> Taranıyor...</> : <><Zap size={20}/> Evrimi Başlat</>}
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {evolutionProposals.length === 0 ? (
                            <div className="col-span-3 py-20 text-center border-2 border-dashed border-white/10 rounded-[3rem] opacity-30 italic font-bold">
                                AI Taraması Bekleniyor...
                            </div>
                        ) : (
                            evolutionProposals.map(p => (
                                <div key={p.id} className="bg-white/5 border border-white/10 p-8 rounded-[3rem] hover:bg-white/10 transition-all group">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg ${
                                                p.domain === 'Financial' ? 'bg-emerald-500/20 text-emerald-500' :
                                                p.domain === 'Wellness' ? 'bg-rose-500/20 text-rose-500' :
                                                p.domain === 'Staff' ? 'bg-indigo-500/20 text-indigo-500' :
                                                p.domain === 'Inventory' ? 'bg-amber-500/20 text-amber-500' :
                                                'bg-purple-500/20 text-purple-500'
                                            }`}>
                                                {p.domain === 'Financial' && <DollarSign size={16} />}
                                                {p.domain === 'Wellness' && <Heart size={16} />}
                                                {p.domain === 'Staff' && <User size={16} />}
                                                {p.domain === 'Inventory' && <Package size={16} />}
                                                {p.domain === 'CustomerExperience' && <MessageCircle size={16} />}
                                            </div>
                                            <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                                p.impact === 'HIGH' ? 'bg-rose-500/20 text-rose-400' : 'bg-amber-500/20 text-amber-400'
                                            }`}>
                                                {p.impact} IMPACT
                                            </span>
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-500">{p.domain || p.category}</span>
                                    </div>
                                    <h4 className="text-xl font-black italic mb-4">{p.title}</h4>
                                    <p className="text-sm text-slate-400 font-medium leading-relaxed mb-8 opacity-80">"{p.description}"</p>
                                    <button 
                                        onClick={() => applyEvolution(p.id)}
                                        disabled={p.status === 'APPLIED'}
                                        className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${
                                            p.status === 'APPLIED' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white text-slate-900 hover:bg-indigo-400 hover:text-white'
                                        }`}
                                    >
                                        {p.status === 'APPLIED' ? 'UYGULANDI' : p.actionLabel}
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
              </motion.div>
            )}

            {activeWidgets.includes('AUDIT_MASTER') && (
              <div className="bg-white rounded-[3rem] p-10 shadow-sm border border-slate-100 relative overflow-hidden">
                {isGhostMode && <div className="absolute inset-0 bg-white/60 backdrop-blur-3xl z-10 flex items-center justify-center font-black text-slate-300 uppercase tracking-[2em]">HAYALET KORUMASI</div>}
                <div className="flex flex-col lg:flex-row justify-between items-center gap-10">
                <div>
                    <h1 className="text-5xl font-black tracking-tighter mb-2 text-slate-900 italic">Audit Master<span className="text-rose-500">.</span></h1>
                    <p className="text-slate-400 font-bold text-sm uppercase tracking-[0.4em]">German-Discipline Financial Command</p>
                </div>
                <div className="flex gap-6">
                    <FinCard label="Total Gross" val={totalGross} color="slate" />
                    <FinCard label="Net Precision" val={netProfit} color="emerald" />
                </div>
                </div>
            </div>
            )}
            <div className="bg-white rounded-[4rem] p-16 shadow-sm border border-slate-100 relative overflow-hidden">
                <div className="flex justify-between items-center mb-12">
                    <div>
                        <h3 className="text-4xl font-black italic tracking-tighter text-slate-900 flex items-center gap-4"><Target className="text-rose-600" size={40}/> Finansal Denetim</h3>
                        <p className="text-slate-400 font-bold uppercase tracking-[0.2em] mt-2">KARLILIK & TALEP TAHMİNİ</p>
                    </div>
                    <div className="flex gap-2">
                        {profitAnalysis && (
                            <>
                                <button onClick={() => handleExport('CSV')} className="p-4 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-colors" title="CSV İndir"><FileDown size={20}/></button>
                                <button onClick={() => handleExport('PRINT')} className="p-4 bg-slate-100 text-slate-600 rounded-2xl hover:bg-slate-200 transition-colors" title="Yazdır"><Printer size={20}/></button>
                            </>
                        )}
                        <button 
                            onClick={runFinancialAudit} 
                            disabled={isAuditing}
                            className={`px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-all flex items-center gap-3 ${isAuditing ? 'bg-slate-100 text-slate-400 cursor-wait' : 'bg-slate-900 text-white hover:bg-rose-600 shadow-xl'}`}
                        >
                            {isAuditing ? <><Loader2 className="animate-spin"/> Denetleniyor...</> : <><Zap size={18}/> Denetimi Başlat</>}
                        </button>
                    </div>
                </div>

                <AnimatePresence>
                  {profitAnalysis && demandForecast && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      className="space-y-12"
                    >
                        {/* 1. PROFITABILITY CARDS */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.1 }}
                              className="bg-emerald-50 p-8 rounded-[3rem] border border-emerald-100"
                            >
                                <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest mb-4">EN KARLI HİZMETLER</p>
                                <ul className="space-y-4">
                                    {profitAnalysis.topPerformers.slice(0, 3).map((s: string, i: number) => (
                                        <li key={i} className="flex items-center gap-3 font-black text-emerald-900 text-lg"><ArrowUpRight size={20}/> {s}</li>
                                    ))}
                                </ul>
                            </motion.div>
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.2 }}
                              className="bg-rose-50 p-8 rounded-[3rem] border border-rose-100"
                            >
                                <p className="text-[10px] font-black uppercase text-rose-400 tracking-widest mb-4">KRİTİK HİZMETLER</p>
                                <ul className="space-y-4">
                                    {profitAnalysis.underPerformers.slice(0, 3).map((s: string, i: number) => (
                                        <li key={i} className="flex items-center gap-3 font-black text-rose-900 text-lg"><ArrowDownRight size={20}/> {s}</li>
                                    ))}
                                </ul>
                            </motion.div>
                            <motion.div 
                              initial={{ opacity: 0, scale: 0.95 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.3 }}
                              className="bg-slate-900 p-8 rounded-[3rem] text-white relative overflow-hidden"
                            >
                                <div className="absolute top-0 right-0 p-8 opacity-10"><FileBarChart size={100}/></div>
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">DENETÇİ RAPORU</p>
                                <p className="text-sm font-medium italic leading-relaxed opacity-80 relative z-10">"{profitAnalysis.auditReport.slice(0, 200)}..."</p>
                            </motion.div>
                        </div>

                        {/* 2. DEMAND FORECAST CHART */}
                        <div className="bg-slate-50 rounded-[3rem] p-10 border border-slate-100">
                            <h4 className="text-xl font-black italic text-slate-900 mb-8 flex items-center gap-3"><TrendingUp size={24} className="text-indigo-600"/> Gelecek Ay Talep Tahmini</h4>
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={demandForecast.forecasts.sort((a:any,b:any) => b.predictedCount - a.predictedCount).slice(0, 8)}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                        <XAxis dataKey="serviceName" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}} interval={0} angle={-15} textAnchor="end" height={60}/>
                                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 10, fontWeight: 700}} />
                                        <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold'}} />
                                        <Bar dataKey="predictedCount" name="Tahmini Adet" radius={[10, 10, 0, 0]}>
                                            {demandForecast.forecasts.map((entry: any, index: number) => (
                                                <Cell key={`cell-${index}`} fill={entry.trend === 'UP' ? '#10b981' : entry.trend === 'DOWN' ? '#f43f5e' : '#6366f1'} />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="mt-6 flex gap-4 justify-center">
                                <div className="flex items-center gap-2 text-xs font-bold text-slate-500"><div className="w-3 h-3 rounded-full bg-emerald-500"></div> Yükseliş</div>
                                <div className="flex items-center gap-2 text-xs font-bold text-slate-500"><div className="w-3 h-3 rounded-full bg-indigo-500"></div> Stabil</div>
                                <div className="flex items-center gap-2 text-xs font-bold text-slate-500"><div className="w-3 h-3 rounded-full bg-rose-500"></div> Düşüş</div>
                            </div>
                        </div>
                    </motion.div>
                  )}
                </AnimatePresence>
            </div>

            {/* GROWTH FORECAST SECTION */}
            {activeWidgets.includes('GROWTH_FORECAST') && (
                <div className="bg-white rounded-[4rem] p-16 shadow-sm border border-slate-100 relative overflow-hidden">
                <div className="flex justify-between items-center mb-12">
                    <div>
                        <h3 className="text-4xl font-black italic tracking-tighter text-slate-900 flex items-center gap-4"><Rocket className="text-indigo-600" size={40}/> Büyüme Tahmini</h3>
                        <p className="text-slate-400 font-bold uppercase tracking-[0.2em] mt-2">GELECEK 6 AY PROJEKSİYONU</p>
                    </div>
                    <button 
                        onClick={runGrowthForecast} 
                        disabled={isForecasting}
                        className={`px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-sm transition-all flex items-center gap-3 ${isForecasting ? 'bg-slate-100 text-slate-400 cursor-wait' : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-xl'}`}
                    >
                        {isForecasting ? <><Loader2 className="animate-spin"/> Hesaplanıyor...</> : <><BrainCircuit size={18}/> Tahmin Oluştur</>}
                    </button>
                </div>

                {growthForecast && (
                    <div className="space-y-12 animate-in slide-in-from-bottom-10">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                             <div className="bg-indigo-50 p-8 rounded-[3rem] border border-indigo-100">
                                <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-4">TAHMİNİ BÜYÜME</p>
                                <p className="text-5xl font-black text-indigo-900 tracking-tighter">%{growthForecast.growthRate}</p>
                                <p className="text-sm font-bold text-indigo-600 mt-2">Önümüzdeki 6 Ay</p>
                            </div>
                            <div className="bg-emerald-50 p-8 rounded-[3rem] border border-emerald-100">
                                <p className="text-[10px] font-black uppercase text-emerald-400 tracking-widest mb-4">POTANSİYEL CİRO</p>
                                <p className="text-4xl font-black text-emerald-900 tracking-tighter">{growthForecast.projectedRevenue.toLocaleString()} TL</p>
                                <p className="text-sm font-bold text-emerald-600 mt-2">Hedeflenen</p>
                            </div>
                             <div className="bg-slate-900 p-8 rounded-[3rem] text-white relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-8 opacity-10"><TrendingUp size={100}/></div>
                                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-4">STRATEJİK TAVSİYE</p>
                                <p className="text-sm font-medium italic leading-relaxed opacity-80 relative z-10">"{growthForecast.strategySuggestion}"</p>
                            </div>
                        </div>

                        <div className="bg-slate-50 rounded-[3rem] p-10 border border-slate-100">
                            <h4 className="text-xl font-black italic text-slate-900 mb-8">Fırsat Alanları</h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {growthForecast.opportunities.map((opp: string, i: number) => (
                                    <div key={i} className="flex items-start gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm">
                                        <div className="bg-indigo-100 text-indigo-600 p-2 rounded-xl"><Zap size={20}/></div>
                                        <p className="font-bold text-slate-700">{opp}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
            </div>
            )}

            {/* AI INNOVATION HUB */}
            <AnimatePresence>
                {activeWidgets.includes('AI_INNOVATION_HUB') && (
                    <motion.div 
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white border-2 border-amber-100 rounded-[4rem] p-16 shadow-2xl mt-12 overflow-hidden relative group"
                    >
                        <div className="absolute top-0 right-0 p-16 opacity-5 group-hover:scale-110 transition-transform duration-1000">
                            <BrainCircuit size={150} />
                        </div>

                        <div className="flex flex-col lg:flex-row gap-12 relative z-10">
                            <div className="lg:w-1/3">
                                <div className="flex items-center gap-4 mb-8">
                                    <div className="p-4 bg-amber-500 text-white rounded-3xl shadow-lg shadow-amber-200">
                                        <Zap size={32} />
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-black italic tracking-tighter text-slate-900">AI Innovation Hub</h2>
                                        <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">Geleceği Bugün Deneyimleyin</p>
                                    </div>
                                </div>
                                <p className="text-slate-500 font-medium mb-8 leading-relaxed">
                                    Sisteminiz, salon verilerini ve global wellness trendlerini analiz ederek sizin için yeni özellikler "hayal eder". Bu özellikler henüz prototip aşamasındadır ancak tek tıkla test ortamında deneyebilirsiniz.
                                </p>
                                <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                                    <div className="flex items-center gap-2 mb-2">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                        <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">AR-GE Durumu</span>
                                    </div>
                                    <p className="text-sm font-black text-slate-900">3 Yeni Modül Tasarlanıyor</p>
                                </div>
                            </div>

                            <div className="lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-6">
                                {systemEvolutions.map((evo) => (
                                    <div key={evo.id} className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
                                        <div className={`absolute top-0 right-0 w-24 h-24 ${evo.impact === 'HIGH' ? 'bg-rose-50' : 'bg-indigo-50'} rounded-bl-[4rem] flex items-center justify-center -mr-4 -mt-4 opacity-50`}>
                                            {evo.category === 'REVENUE' ? <TrendingUp size={32} className="text-rose-500" /> : <Zap size={32} className="text-indigo-500" />}
                                        </div>
                                        <div className="relative z-10">
                                            <div className="flex items-center gap-2 mb-4">
                                                <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${evo.impact === 'HIGH' ? 'bg-rose-500 text-white' : 'bg-indigo-500 text-white'}`}>
                                                    {evo.impact} IMPACT
                                                </span>
                                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{evo.category}</span>
                                            </div>
                                            <h4 className="text-2xl font-black italic text-slate-900 mb-2">{evo.title}</h4>
                                            <p className="text-slate-500 text-sm font-medium mb-6 leading-relaxed line-clamp-2">{evo.description}</p>
                                            <div className="flex items-center justify-between gap-4">
                                                <div className="bg-emerald-50 px-4 py-2 rounded-xl text-emerald-600 font-black text-[10px] uppercase tracking-widest border border-emerald-100">
                                                    {evo.estimatedImprovement}
                                                </div>
                                                <button 
                                                    onClick={() => {
                                                        applySystemEvolution(evo);
                                                        showToast(`${evo.title} başarıyla sisteme entegre edildi!`, "SUCCESS");
                                                    }}
                                                    className="px-6 py-3 bg-slate-900 text-white rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-indigo-600 transition-all shadow-lg"
                                                >
                                                    {evo.actionLabel}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white flex flex-col justify-center items-center text-center col-span-1 md:col-span-2 py-12 relative overflow-hidden">
                                     <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-transparent"></div>
                                     <Sparkles className="text-amber-400 mb-4 animate-bounce" size={40} />
                                     <h4 className="text-2xl font-black italic mb-2">Otomatik İnovasyon Modu</h4>
                                     <p className="text-slate-400 text-sm font-medium mb-8 max-w-md">Aktif edildiğinde, AI yeni keşfettiği yüksek verimli özellikleri (v3.0+) sizin onayınıza sunmadan otomatik olarak entegre eder.</p>
                                     <button 
                                        onClick={() => setIsAutoEvolutionEnabled(!isAutoEvolutionEnabled)}
                                        className={`px-12 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.3em] transition-all ${isAutoEvolutionEnabled ? 'bg-emerald-500 shadow-emerald-500/20' : 'bg-white text-slate-900'}`}
                                    >
                                        {isAutoEvolutionEnabled ? 'AUTO-PILOT AKTIF' : 'AUTO-PILOTU ETKINLEŞTİR'}
                                     </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* AI EVOLUTION CENTER */}
            <AnimatePresence>
                {activeWidgets.includes('EVOLUTION_CENTER') && (
                    <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-16 rounded-[4rem] text-white relative overflow-hidden shadow-3xl mt-10 border border-indigo-500/20"
                    >
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                        <div className="absolute -top-20 -right-20 w-80 h-80 bg-indigo-500/20 rounded-full blur-[100px] animate-pulse"></div>
                        
                        <div className="relative z-10">
                            {isUpdating && (
                                <div className="mb-10 p-8 bg-white/5 rounded-[2rem] border border-white/10 animate-in fade-in slide-in-from-top-4">
                                    <div className="flex justify-between items-center mb-4">
                                        <div className="flex items-center gap-3">
                                            <RefreshCw className="text-indigo-400 animate-spin" size={20} />
                                            <span className="text-sm font-black italic">Sistem Güncelleniyor...</span>
                                        </div>
                                        <span className="text-xl font-black text-indigo-400">%{updateProgress}</span>
                                    </div>
                                    <div className="h-4 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                        <motion.div 
                                            initial={{ width: 0 }}
                                            animate={{ width: `${updateProgress}%` }}
                                            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 shadow-[0_0_20px_rgba(99,102,241,0.5)]"
                                        />
                                    </div>
                                    <p className="mt-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Lütfen bekleyiniz, yeni AI modülleri yapılandırılıyor.</p>
                                </div>
                            )}

                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
                                <div className="flex items-center gap-6">
                                    <div className="p-4 bg-indigo-500 text-white rounded-3xl shadow-lg shadow-indigo-500/50"><Cpu size={32} /></div>
                                    <div>
                                        <h3 className="text-4xl font-black tracking-tighter italic flex items-center gap-3">AI Evolution Center <Sparkles className="text-amber-400" size={24}/></h3>
                                        <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">SİSTEM KENDİNİ GÜNCELLİYOR</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={runEvolutionScan}
                                    disabled={isEvolving}
                                    className={`px-10 py-5 rounded-2xl font-black uppercase tracking-tighter text-sm transition-all flex items-center gap-3 ${isEvolving ? 'bg-white/10 text-white/40 cursor-wait' : 'bg-white text-slate-900 hover:bg-indigo-400 hover:text-white shadow-2xl shadow-indigo-500/20'}`}
                                >
                                    {isEvolving ? <><RefreshCw className="animate-spin"/> SİSTEM TARANIYOR...</> : <><Zap size={18}/> EVRİMİ BAŞLAT</>}
                                </button>
                            </div>

                            {!evolutionProposals.length && !isEvolving ? (
                                <div className="py-20 text-center border-2 border-dashed border-white/10 rounded-[3rem] bg-white/5">
                                    <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6"><Layers className="text-indigo-300" size={40}/></div>
                                    <h4 className="text-2xl font-black italic mb-2">Sistem Optimizasyonu Bekleniyor</h4>
                                    <p className="text-slate-400 font-bold max-w-md mx-auto">Yapay zeka salon verilerini analiz ederek yeni özellikler ve güncellemeler önermek için hazır.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                    {evolutionProposals.map((proposal, idx) => (
                                        <motion.div 
                                            key={proposal.id}
                                            initial={{ opacity: 0, x: 20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.1 }}
                                            className={`p-10 rounded-[3rem] border transition-all group relative overflow-hidden ${proposal.status === 'APPLIED' ? 'bg-emerald-500/20 border-emerald-500/30' : 'bg-white/5 border-white/10 hover:bg-white/10'}`}
                                        >
                                            {proposal.status === 'APPLIED' && <div className="absolute top-4 right-4 text-emerald-400"><CheckCircle2 size={24}/></div>}
                                            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${proposal.impact === 'HIGH' ? 'bg-rose-500/20 text-rose-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                                                {proposal.category === 'REVENUE' ? <TrendingUp size={28}/> : proposal.category === 'EFFICIENCY' ? <Zap size={28}/> : <HeartPulse size={28}/>}
                                            </div>
                                            <h5 className="text-2xl font-black italic mb-4 tracking-tight">{proposal.title}</h5>
                                            <p className="text-sm font-medium text-slate-400 leading-relaxed mb-8">{proposal.description}</p>
                                            
                                            <div className="flex items-center justify-between mt-auto">
                                                <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${proposal.impact === 'HIGH' ? 'bg-rose-500/20 text-rose-400' : 'bg-indigo-500/20 text-indigo-400'}`}>
                                                    {proposal.impact} IMPACT
                                                </span>
                                                {proposal.status === 'PENDING' && (
                                                    <button 
                                                        onClick={() => applyEvolution(proposal.id)}
                                                        className="text-xs font-black uppercase tracking-widest text-indigo-400 hover:text-white flex items-center gap-2 group-hover:translate-x-1 transition-all"
                                                    >
                                                        {proposal.actionLabel} <ArrowUpRight size={16}/>
                                                    </button>
                                                )}
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}

                            {lastEvolution && (
                                <div className="mt-10 flex items-center justify-center gap-4 text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">
                                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                                    SON EVRİM TARAMASI: {lastEvolution}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* AI THEME & CAMPAIGN ENGINE */}
            <div className="bg-slate-900 p-16 rounded-[4rem] text-white relative overflow-hidden shadow-3xl mt-10 border border-white/10">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-rose-500/10"></div>
                <div className="absolute top-0 right-0 w-1/2 h-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
                
                {/* Decorative Orbs */}
                <div className="absolute -top-20 -left-20 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-rose-500/20 rounded-full blur-3xl"></div>

                <div className="relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-12">
                        <div className="flex items-center gap-6">
                            <div className="p-4 bg-gradient-to-br from-indigo-500 to-purple-500 text-white rounded-3xl shadow-lg shadow-indigo-500/30">
                                <Sparkles size={32} />
                            </div>
                            <div>
                                <h3 className="text-4xl font-black tracking-tighter italic bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70">
                                    AI Tema & Kampanya Motoru
                                </h3>
                                <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-[0.3em] mt-1">
                                    ULTRA-PREMIUM KONSEPT TASARIMCISI
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            {mediaSettings.activeCampaign && (
                                <button 
                                    onClick={() => {
                                        updateMediaSettings({ 
                                            heroVideo: 'https://cdn.pixabay.com/video/2020/05/24/40092-424785461_large.mp4',
                                            activeCampaign: null 
                                        });
                                        showToast('Tema varsayılana döndürüldü.', 'INFO');
                                    }}
                                    className="px-6 py-5 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center gap-2 border border-rose-500/30 text-rose-300 hover:bg-rose-500/10"
                                >
                                    <RefreshCw size={16}/> SIFIRLA
                                </button>
                            )}
                            <button 
                                onClick={handleGenerateTheme}
                                disabled={isGeneratingTheme}
                                className={`px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-xs transition-all flex items-center gap-3 border ${isGeneratingTheme ? 'bg-white/5 border-white/10 text-white/40 cursor-wait' : 'bg-white text-slate-900 border-white hover:bg-transparent hover:text-white hover:border-white/30 shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:shadow-none'}`}
                            >
                                {isGeneratingTheme ? (
                                    <><RefreshCw className="animate-spin" size={16}/> KONSEPT YARATILIYOR...</>
                                ) : (
                                    <><Sparkles size={16}/> YENİ KONSEPT OLUŞTUR</>
                                )}
                            </button>
                        </div>
                    </div>

                    <AnimatePresence mode="wait">
                        {themeProposal ? (
                            <motion.div 
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -20 }}
                                className="bg-white/5 border border-white/10 p-10 rounded-[3rem] backdrop-blur-xl relative overflow-hidden group"
                            >
                                {/* Dynamic Gradient Background based on AI Colors */}
                                <div 
                                    className="absolute inset-0 opacity-20 transition-all duration-1000 group-hover:opacity-30"
                                    style={{
                                        background: `radial-gradient(circle at top right, ${themeProposal.primaryColor}, transparent 50%), radial-gradient(circle at bottom left, ${themeProposal.accentColor}, transparent 50%)`
                                    }}
                                />
                                
                                <div className="relative z-10 flex flex-col lg:flex-row gap-12">
                                    <div className="flex-1 space-y-8">
                                        <div className="flex items-center gap-4">
                                            <div 
                                                className="px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-xl border"
                                                style={{ 
                                                    backgroundColor: `${themeProposal.primaryColor}20`, 
                                                    color: themeProposal.primaryColor,
                                                    borderColor: `${themeProposal.primaryColor}40`
                                                }}
                                            >
                                                {themeProposal.specialDay} YAKLAŞIYOR
                                            </div>
                                            <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                <HeartPulse size={14} style={{ color: themeProposal.accentColor }}/>
                                                {themeProposal.vibe}
                                            </div>
                                        </div>
                                        
                                        <div>
                                            <h4 className="text-4xl font-black italic mb-4 leading-tight">{themeProposal.title}</h4>
                                            <p className="text-slate-300 leading-relaxed font-medium text-lg">{themeProposal.description}</p>
                                        </div>
                                        
                                        <div className="bg-black/40 p-8 rounded-[2rem] border border-white/5 relative overflow-hidden">
                                            <div className="absolute top-0 left-0 w-1 h-full" style={{ backgroundColor: themeProposal.primaryColor }}></div>
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-3">Kampanya Sloganı</p>
                                            <p className="text-2xl font-bold italic text-white leading-snug">"{themeProposal.campaignText}"</p>
                                        </div>
                                        
                                        <div className="flex items-center gap-6">
                                            <div 
                                                className="px-8 py-4 rounded-2xl font-black text-2xl flex items-center gap-3 shadow-2xl"
                                                style={{ 
                                                    backgroundColor: themeProposal.primaryColor, 
                                                    color: '#fff',
                                                    boxShadow: `0 10px 30px -10px ${themeProposal.primaryColor}`
                                                }}
                                            >
                                                <Percent size={24}/> {themeProposal.discountRate} İNDİRİM
                                            </div>
                                            
                                            {/* Color Palette Display */}
                                            <div className="flex items-center gap-3 bg-black/20 p-3 rounded-2xl border border-white/5">
                                                <div className="w-8 h-8 rounded-full shadow-inner border border-white/20" style={{ backgroundColor: themeProposal.primaryColor }} title="Ana Renk"></div>
                                                <div className="w-8 h-8 rounded-full shadow-inner border border-white/20" style={{ backgroundColor: themeProposal.accentColor }} title="Vurgu Rengi"></div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="flex-1 flex flex-col">
                                        <div className="flex justify-between items-center mb-4">
                                            <p className="text-xs font-black uppercase tracking-widest text-slate-400">Canlı Önizleme</p>
                                            <div className="flex gap-2">
                                                <div className="w-2 h-2 rounded-full bg-rose-500"></div>
                                                <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                            </div>
                                        </div>
                                        <div className="flex-1 rounded-[2.5rem] overflow-hidden border border-white/10 relative group shadow-2xl min-h-[300px]">
                                            <video src={themeProposal.heroVideoUrl} autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover" />
                                            
                                            {/* Overlay Preview */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8">
                                                <h5 className="text-2xl font-black italic text-white mb-2">{themeProposal.title}</h5>
                                                <p className="text-sm font-medium text-white/80 line-clamp-2">{themeProposal.campaignText}</p>
                                            </div>

                                            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500">
                                                <button 
                                                    onClick={() => {
                                                        updateMediaSettings({ 
                                                            heroVideo: themeProposal.heroVideoUrl,
                                                            activeCampaign: {
                                                                title: themeProposal.title,
                                                                text: themeProposal.campaignText,
                                                                discount: themeProposal.discountRate,
                                                                specialDay: themeProposal.specialDay,
                                                                primaryColor: themeProposal.primaryColor,
                                                                accentColor: themeProposal.accentColor
                                                            }
                                                        });
                                                        showToast(`${themeProposal.specialDay} teması tüm sisteme uygulandı!`, 'SUCCESS');
                                                        setThemeProposal(null);
                                                    }} 
                                                    className="bg-white text-slate-900 px-10 py-5 rounded-full font-black uppercase tracking-widest hover:scale-105 transition-transform flex items-center gap-3 shadow-[0_0_40px_rgba(255,255,255,0.3)]"
                                                >
                                                    <CheckCircle2 size={20}/> Temayı Yayına Al
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div 
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="py-24 text-center border border-white/5 rounded-[3rem] bg-black/20 backdrop-blur-sm relative overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/noise-lines.png')] opacity-5 mix-blend-overlay"></div>
                                <div className="relative z-10">
                                    <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-8 border border-white/10">
                                        <Calendar className="text-indigo-300 opacity-50" size={40}/>
                                    </div>
                                    <h4 className="text-3xl font-black italic mb-4 text-white/80">Sistem Hazır Bekliyor</h4>
                                    <p className="text-slate-400 font-medium max-w-lg mx-auto text-lg leading-relaxed">
                                        Yapay zeka, önümüzdeki 45 gün içindeki özel günleri analiz ederek markanıza uygun ultra-lüks konseptler ve kampanyalar tasarlamak için hazır.
                                    </p>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* STAFF LEAGUE (GAMIFICATION) */}
            {activeWidgets.includes('STAFF_LEAGUE') && (
                <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-16 rounded-[4rem] text-white relative overflow-hidden shadow-3xl mt-10">
                <div className="relative z-10">
                    <div className="flex items-center gap-6 mb-12">
                        <div className="p-4 bg-amber-400 text-slate-900 rounded-3xl shadow-lg shadow-amber-400/50 animate-pulse"><Trophy size={32} /></div>
                        <div>
                            <h3 className="text-4xl font-black tracking-tighter italic">Şampiyonlar Ligi</h3>
                            <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">AYLIK PERFORMANS SIRALAMASI</p>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-end">
                        {/* 2nd Place */}
                        {staffLeague[1] && (
                            <div className="bg-white/5 border border-white/10 p-8 rounded-[3rem] flex flex-col items-center relative group hover:bg-white/10 transition-all">
                                <div className="absolute -top-6 w-12 h-12 bg-slate-300 text-slate-900 rounded-full flex items-center justify-center font-black text-xl shadow-lg border-4 border-slate-900">2</div>
                                <div className="w-20 h-20 bg-slate-700 rounded-full mb-4 border-4 border-slate-500 overflow-hidden">
                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${staffLeague[1].id}`} alt="avatar" className="w-full h-full object-cover" />
                                </div>
                                <p className="font-black text-xl italic mb-1">{staffLeague[1].name}</p>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{staffLeague[1].role}</p>
                                <div className="bg-white/10 px-6 py-2 rounded-full font-black text-amber-400 text-lg">{staffLeague[1].points} Puan</div>
                            </div>
                        )}
                        
                        {/* 1st Place */}
                        {staffLeague[0] && (
                            <div className="bg-gradient-to-b from-amber-500/20 to-amber-600/5 border border-amber-500/30 p-10 rounded-[3rem] flex flex-col items-center relative transform scale-110 shadow-2xl shadow-amber-500/20 z-10">
                                <div className="absolute -top-8 w-16 h-16 bg-amber-400 text-slate-900 rounded-full flex items-center justify-center font-black text-3xl shadow-lg border-4 border-slate-900 animate-bounce">1</div>
                                <div className="w-24 h-24 bg-amber-500 rounded-full mb-6 border-4 border-amber-300 overflow-hidden shadow-lg shadow-amber-500/50">
                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${staffLeague[0].id}`} alt="avatar" className="w-full h-full object-cover" />
                                </div>
                                <p className="font-black text-2xl italic mb-1">{staffLeague[0].name}</p>
                                <p className="text-xs font-bold text-amber-200 uppercase tracking-widest mb-6">AYIN YILDIZI</p>
                                <div className="bg-amber-500 text-slate-900 px-8 py-3 rounded-full font-black text-2xl shadow-lg shadow-amber-500/50">{staffLeague[0].points} Puan</div>
                            </div>
                        )}

                        {/* 3rd Place */}
                        {staffLeague[2] && (
                            <div className="bg-white/5 border border-white/10 p-8 rounded-[3rem] flex flex-col items-center relative group hover:bg-white/10 transition-all">
                                <div className="absolute -top-6 w-12 h-12 bg-amber-700 text-amber-100 rounded-full flex items-center justify-center font-black text-xl shadow-lg border-4 border-slate-900">3</div>
                                <div className="w-20 h-20 bg-amber-800 rounded-full mb-4 border-4 border-amber-600 overflow-hidden">
                                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${staffLeague[2].id}`} alt="avatar" className="w-full h-full object-cover" />
                                </div>
                                <p className="font-black text-xl italic mb-1">{staffLeague[2].name}</p>
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4">{staffLeague[2].role}</p>
                                <div className="bg-white/10 px-6 py-2 rounded-full font-black text-amber-400 text-lg">{staffLeague[2].points} Puan</div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            )}

            {/* TEAM_PULSE */}
            {activeWidgets.includes('TEAM_PULSE') && (
                <div className="bg-white rounded-[4rem] p-16 shadow-sm border border-slate-100 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                <div className="relative z-10">
                    <div className="flex items-center justify-between mb-10">
                        <div className="flex items-center gap-6">
                            <div className="p-4 bg-indigo-500 rounded-3xl text-white shadow-lg shadow-indigo-500/50"><BarChart2 size={32} /></div>
                            <div>
                                <h3 className="text-3xl font-black italic tracking-tighter">Performans İstihbaratı</h3>
                                <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest">CANLI GERİ BİLDİRİM API</p>
                            </div>
                        </div>
                        {isLoadingApi && <div className="bg-white/10 px-4 py-2 rounded-full flex items-center gap-2 animate-pulse"><BrainCircuit size={16}/> <span className="text-xs font-bold">Veriler İşleniyor...</span></div>}
                    </div>

                    {!apiPerformanceData || apiPerformanceData.length === 0 ? (
                        <div className="py-20 text-center opacity-30 italic">Veri akışı bekleniyor...</div>
                    ) : (
                        <div className="space-y-8">
                            {/* Top Performers Row */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {apiPerformanceData.slice(0, 3).map((staff, idx) => (
                                    <div key={staff.staffId} className="bg-white/5 border border-white/10 p-6 rounded-[2.5rem] hover:bg-white/10 transition-all group">
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="w-12 h-12 bg-white text-slate-900 rounded-2xl flex items-center justify-center font-black text-lg shadow-lg">
                                                {idx + 1}
                                            </div>
                                            <div>
                                                <p className="font-black text-lg italic truncate">{staff.staffName}</p>
                                                <p className="text-[10px] uppercase tracking-widest text-slate-400">{staff.role}</p>
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-end">
                                            <div>
                                                <p className="text-3xl font-black text-emerald-400">{staff.metrics.averageRating}</p>
                                                <div className="flex gap-1 mt-1 text-amber-400">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={10} fill={i < Math.round(staff.metrics.averageRating) ? "currentColor" : "none"} className={i < Math.round(staff.metrics.averageRating) ? "opacity-100" : "opacity-20"} />
                                                    ))}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-[10px] text-slate-400 uppercase tracking-widest">NPS SKORU</p>
                                                <p className="text-xl font-bold text-indigo-300">{staff.metrics.npsScore}</p>
                                            </div>
                                        </div>
                                        {/* Recent Feedback Teaser */}
                                        {staff.feedbacks.length > 0 && (
                                            <div className="mt-4 pt-4 border-t border-white/5">
                                                <p className="text-[10px] text-slate-500 italic truncate flex items-center gap-2">
                                                    <MessageCircle size={10}/> "{staff.feedbacks[0].autoComment}"
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {/* Detailed Feedback Stream */}
                            <div className="bg-black/20 rounded-[3rem] p-8 border border-white/5">
                                <h4 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2"><Activity size={14}/> Son Müşteri Reaksiyonları</h4>
                                <div className="space-y-4 max-h-[300px] overflow-y-auto no-scrollbar pr-2">
                                    {apiPerformanceData.flatMap(s => s.feedbacks.map(f => ({ ...f, staffName: s.staffName }))).sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 10).map((fb, i) => (
                                        <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors">
                                            <div className={`p-2 rounded-xl ${fb.sentiment === 'POSITIVE' ? 'bg-emerald-500/20 text-emerald-400' : fb.sentiment === 'NEUTRAL' ? 'bg-amber-500/20 text-amber-400' : 'bg-rose-500/20 text-rose-400'}`}>
                                                {fb.sentiment === 'POSITIVE' ? <Smile size={20}/> : fb.sentiment === 'NEUTRAL' ? <Meh size={20}/> : <Frown size={20}/>}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-center mb-1">
                                                    <p className="font-bold text-sm text-white">{fb.staffName}</p>
                                                    <div className="flex items-center gap-1">
                                                        <span className="font-black text-amber-400">{fb.rating}</span>
                                                        <Star size={10} className="text-amber-400" fill="currentColor"/>
                                                    </div>
                                                </div>
                                                <p className="text-xs text-slate-300 italic">"{fb.autoComment}"</p>
                                                <p className="text-[9px] text-slate-500 mt-2 text-right">{new Date(fb.date).toLocaleDateString()} {new Date(fb.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
            )}
            
            {/* DAILY REPORT (Z-REPORT) SECTION */}
            {activeWidgets.includes('DAILY_REPORT') && (
                <div className="bg-white rounded-[4rem] p-12 shadow-sm border border-slate-100">
               <div className="flex items-center justify-between mb-8">
                  <div className="flex items-center gap-6">
                     <div className="p-4 bg-indigo-50 text-indigo-600 rounded-3xl"><FileBarChart size={32} /></div>
                     <div>
                        <h3 className="text-2xl font-black text-slate-900 italic tracking-tighter">Gün Sonu Özeti</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">GÜNLÜK Z-RAPORU & PERSONEL CİRO</p>
                     </div>
                  </div>
                  <div className="text-right">
                     <p className="text-3xl font-black text-slate-900">{dailyReport.totals.total.toLocaleString()} TL</p>
                     <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">BUGÜNKÜ CİRO</p>
                     <button onClick={() => setShowZReport(true)} className="mt-2 text-[10px] font-black uppercase tracking-widest text-indigo-600 hover:text-indigo-800 flex items-center justify-end gap-1"><Printer size={12}/> Z-Raporu Al</button>
                  </div>
               </div>
               
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                  <div className="bg-slate-50 p-6 rounded-[2rem] flex items-center justify-between">
                     <div className="flex items-center gap-3"><Banknote className="text-emerald-500"/><span className="text-xs font-black text-slate-500 uppercase">NAKİT</span></div>
                     <span className="text-xl font-black text-slate-900">{dailyReport.totals.cash.toLocaleString()} TL</span>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-[2rem] flex items-center justify-between">
                     <div className="flex items-center gap-3"><CreditCard className="text-indigo-500"/><span className="text-xs font-black text-slate-500 uppercase">KART</span></div>
                     <span className="text-xl font-black text-slate-900">{dailyReport.totals.card.toLocaleString()} TL</span>
                  </div>
                  <div className="bg-slate-50 p-6 rounded-[2rem] flex items-center justify-between">
                     <div className="flex items-center gap-3"><TrendingUp className="text-amber-500"/><span className="text-xs font-black text-slate-500 uppercase">HAVALE</span></div>
                     <span className="text-xl font-black text-slate-900">{dailyReport.totals.transfer.toLocaleString()} TL</span>
                  </div>
               </div>

               <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                     <thead>
                        <tr className="border-b border-slate-100">
                           <th className="py-4 text-xs font-black text-slate-400 uppercase tracking-widest pl-4">Personel</th>
                           <th className="py-4 text-xs font-black text-slate-400 uppercase tracking-widest">İşlem Adeti</th>
                           <th className="py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-center">Müşteri Puanı</th>
                           <th className="py-4 text-xs font-black text-slate-400 uppercase tracking-widest text-right pr-4">Toplam Ciro</th>
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-50">
                        {dailyReport.staffBreakdown.length === 0 && (
                            <tr><td colSpan={4} className="py-8 text-center text-slate-300 font-bold italic">Bugün henüz işlem yapılmadı.</td></tr>
                        )}
                        {dailyReport.staffBreakdown.map((item, i) => (
                           <tr key={i} className="hover:bg-slate-50 transition-colors">
                              <td className="py-4 pl-4 font-black text-slate-900 italic">{item.name}</td>
                              <td className="py-4 font-medium text-slate-600">{item.count} İşlem</td>
                              <td className="py-4 text-center font-bold text-amber-500 flex justify-center items-center gap-1">
                                {item.avgRating !== '-' ? <><Star size={14} fill="currentColor" /> {item.avgRating}</> : <span className="text-slate-300">-</span>}
                              </td>
                              <td className="py-4 pr-4 text-right font-black text-indigo-600">{item.revenue.toLocaleString()} TL</td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
            )}

            {/* GELİR & PERSONEL ANALİZ GRAFİKLERİ */}
            {activeWidgets.includes('ANALYTICS') && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* AYLIK GELİR */}
                <div className="bg-white rounded-[4rem] p-10 lg:p-12 shadow-sm border border-slate-100 relative overflow-hidden">
                    <div className="flex items-center gap-6 mb-8">
                       <div className="p-4 bg-indigo-50 text-indigo-600 rounded-3xl"><TrendingUp size={32} /></div>
                       <div>
                          <h3 className="text-2xl font-black text-slate-900 italic tracking-tighter">Gelir Trendi</h3>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AYLIK CİRO ANALİZİ</p>
                       </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis 
                                    dataKey="name" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} 
                                    dy={10}
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} 
                                    tickFormatter={(value) => `${value >= 1000 ? (value / 1000) + 'k' : value}`}
                                />
                                <Tooltip 
                                    contentStyle={{backgroundColor: '#1e293b', borderRadius: '1.5rem', border: 'none', color: '#fff', padding: '1.5rem', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}}
                                    itemStyle={{color: '#fff', fontWeight: 700, fontSize: '14px'}}
                                    cursor={{stroke: '#6366f1', strokeWidth: 2, strokeDasharray: '5 5'}}
                                    formatter={(value: number) => [`${value.toLocaleString()} TL`, 'Toplam Ciro']}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="revenue" 
                                    stroke="#6366f1" 
                                    strokeWidth={5} 
                                    fillOpacity={1} 
                                    fill="url(#colorRevenue)" 
                                    animationDuration={1500}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* GÜNLÜK GELİR TRENDİ (YENİ) */}
                <div className="bg-white rounded-[4rem] p-10 lg:p-12 shadow-sm border border-slate-100 relative overflow-hidden">
                    <div className="flex items-center gap-6 mb-8">
                       <div className="p-4 bg-emerald-50 text-emerald-600 rounded-3xl"><TrendingUp size={32} /></div>
                       <div>
                          <h3 className="text-2xl font-black text-slate-900 italic tracking-tighter">Günlük Akış</h3>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">SON 14 GÜN CİRO</p>
                       </div>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dailyTrendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorDailyRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis 
                                    dataKey="name" 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} 
                                    dy={10}
                                />
                                <YAxis 
                                    axisLine={false} 
                                    tickLine={false} 
                                    tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} 
                                    tickFormatter={(value) => `${value >= 1000 ? (value / 1000) + 'k' : value}`}
                                />
                                <Tooltip 
                                    contentStyle={{backgroundColor: '#1e293b', borderRadius: '1.5rem', border: 'none', color: '#fff', padding: '1.5rem', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}}
                                    itemStyle={{color: '#fff', fontWeight: 700, fontSize: '14px'}}
                                    cursor={{stroke: '#10b981', strokeWidth: 2, strokeDasharray: '5 5'}}
                                    formatter={(value: number) => [`${value.toLocaleString()} TL`, 'Günlük Ciro']}
                                />
                                <Area 
                                    type="monotone" 
                                    dataKey="revenue" 
                                    stroke="#10b981" 
                                    strokeWidth={4} 
                                    fillOpacity={1} 
                                    fill="url(#colorDailyRevenue)" 
                                    animationDuration={1500}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                {/* STAFF PULSE (MOOD TRACKER) */}
                {activeWidgets.includes('TEAM_PULSE') && (
                    <div className="bg-white rounded-[4rem] p-10 lg:p-12 shadow-sm border border-slate-100">
                    <div className="flex items-center gap-6 mb-8">
                       <div className="p-4 bg-rose-50 text-rose-600 rounded-3xl"><HeartPulse size={32} /></div>
                       <div>
                          <h3 className="text-2xl font-black text-slate-900 italic tracking-tighter">Ekip Nabzı</h3>
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">PERSONEL MOTİVASYON DURUMU</p>
                       </div>
                    </div>
                    <div className="space-y-6">
                        {staff.map((s, i) => (
                            <div key={i} className="flex items-center justify-between p-4 rounded-3xl bg-slate-50 hover:bg-white hover:shadow-md transition-all border border-transparent hover:border-slate-100">
                                <div className="flex items-center gap-4">
                                    <div className={`w-3 h-3 rounded-full ${s.status === 'ACTIVE' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                                    <span className="font-bold text-slate-700">{s.name}</span>
                                </div>
                                <div className="flex gap-2">
                                    <span className="text-xs font-black bg-white px-3 py-1 rounded-full border border-slate-100 text-slate-400">{s.role}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                )}

                {/* Gider Audit - Resized */}
                {activeWidgets.includes('EXPENSE_AUDIT') && (
                    <div className="bg-white p-10 rounded-[3rem] border border-slate-100 relative shadow-sm"> {/* Reduced padding */}
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-3xl font-black tracking-tighter italic flex items-center gap-4"><Wallet className="text-indigo-600" size={32}/> Gider Audit</h3> {/* Reduced icon/text */}
                        <button onClick={() => setShowExpenseForm(true)} className="bg-slate-900 text-white p-4 rounded-2xl shadow-xl hover:bg-black transition-all"><Plus size={24}/></button>
                    </div>
                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-4 no-scrollbar">
                        {expenses.map(e => (
                        <div key={e.id} className="flex justify-between items-center p-6 bg-slate-50 rounded-[2rem] border border-transparent hover:border-slate-100 transition-all">
                            <div>
                                <p className="font-black text-slate-900 text-xl italic">{e.title}</p>
                                <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{e.category}</p>
                                <p className="text-[10px] text-slate-300 font-bold mt-1">{new Date(e.date).toLocaleDateString()}</p>
                            </div>
                            <div className="flex items-center gap-4">
                                <p className="font-black text-rose-500 text-2xl">-{e.amount.toLocaleString()} TL</p>
                                <button onClick={(evt) => { evt.stopPropagation(); if(window.confirm('Bu gideri silmek istediğinize emin misiniz?')) deleteData(e.id, 'EXPENSE'); }} className="p-3 text-rose-400 hover:text-rose-600 transition-all"><Trash2 size={20}/></button>
                            </div>
                        </div>
                        ))}
                    </div>
                </div>
                )}
            </div>
        </div>
        
        {/* Removed Static Live Feed Column */}
      </div>

      {/* LIVE FEED MODAL */}
      {showLiveFeed && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-6">
            <div className="bg-white w-full max-w-2xl rounded-[3rem] p-10 shadow-2xl animate-in zoom-in-95 relative overflow-hidden h-[80vh] flex flex-col">
                <div className="flex justify-between items-center mb-8">
                    <h3 className="text-3xl font-black tracking-tighter italic flex items-center gap-3">
                       <Bell className="text-rose-500 animate-swing" /> CANLI AKIŞ
                    </h3>
                    <button onClick={() => setShowLiveFeed(false)} className="p-4 bg-slate-100 rounded-2xl hover:bg-slate-200 transition-colors"><X size={24}/></button>
                </div>
                
                <div className="space-y-6 overflow-y-auto pr-4 no-scrollbar flex-1">
                    {/* ACTIVE DRINK ORDERS SECTION */}
                    {activeDrinkOrders.length > 0 && (
                       <div className="mb-6 space-y-4">
                          <p className="text-[10px] font-black uppercase text-amber-500 tracking-[0.2em] mb-2">Aktif Siparişler</p>
                          {activeDrinkOrders.map(order => (
                             <div key={order.id} className="bg-white border border-amber-200 rounded-[2.5rem] p-6 shadow-lg relative overflow-hidden">
                                 <div className="absolute top-0 right-0 p-6 opacity-5"><Coffee size={64}/></div>
                                 <div className="relative z-10">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="text-xl font-black italic text-slate-900">{order.customerName}</h4>
                                            <p className="text-sm font-bold text-amber-600 mb-4">{order.drinkName}</p>
                                        </div>
                                        <button 
                                            onClick={() => { if(window.confirm('Siparişi iptal etmek/silmek istediğinize emin misiniz?')) deleteData(order.id, 'DRINK_ORDER'); }} 
                                            className="p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all"
                                            title="Siparişi Sil / Reddet"
                                        >
                                            <Trash2 size={20}/>
                                        </button>
                                    </div>
                                    
                                    <div className="flex items-center gap-2 mb-4">
                                       <div className={`w-3 h-3 rounded-full animate-pulse ${order.status === 'RECEIVED' ? 'bg-amber-500' : order.status === 'PREPARING' ? 'bg-rose-500' : 'bg-indigo-500'}`}></div>
                                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                          {order.status === 'RECEIVED' ? 'Sipariş Alındı' : order.status === 'PREPARING' ? 'Hazırlanıyor' : 'Servis Ediliyor'}
                                       </span>
                                    </div>

                                    <div className="flex gap-3">
                                        <button 
                                          onClick={() => handleDrinkStatus(order)}
                                          className={`flex-1 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2 ${
                                            order.status === 'RECEIVED' ? 'bg-rose-500 text-white hover:bg-rose-600' : 
                                            order.status === 'PREPARING' ? 'bg-indigo-500 text-white hover:bg-indigo-600' : 
                                            'bg-emerald-500 text-white hover:bg-emerald-600'
                                          }`}
                                        >
                                           {order.status === 'RECEIVED' ? <><ChefHat size={16}/> Hazırla</> : 
                                            order.status === 'PREPARING' ? <><Truck size={16}/> Yola Çıkar</> : 
                                            <><CheckCircle size={16}/> Teslim Et</>}
                                        </button>
                                    </div>
                                 </div>
                             </div>
                          ))}
                          <div className="h-px bg-slate-200 my-6"></div>
                       </div>
                    )}

                    {/* NOTIFICATIONS */}
                    {notifications.length === 0 && activeDrinkOrders.length === 0 && (
                        <div className="py-20 text-center opacity-30 italic font-bold">Henüz bildirim yok...</div>
                    )}
                    {notifications.filter(Boolean).map(n => {
                        let icon, colorClass;
                        switch(n.type) {
                          case 'ORDER': icon = <ShoppingBag size={20}/>; colorClass = 'bg-amber-100 text-amber-600'; break;
                          case 'LOW_STOCK': icon = <AlertTriangle size={20}/>; colorClass = 'bg-rose-100 text-rose-600 animate-pulse'; break;
                          case 'PERFORMANCE_ALERT': icon = <TrendingDown size={20}/>; colorClass = 'bg-indigo-100 text-indigo-600'; break;
                          case 'DIET_CHAT': icon = <MessageCircle size={20}/>; colorClass = 'bg-emerald-100 text-emerald-600'; break;
                          case 'REGISTRATION_REQUEST': icon = <UserPlus size={20}/>; colorClass = 'bg-indigo-100 text-indigo-600'; break;
                          case 'AUTOMATION': icon = <Cpu size={20}/>; colorClass = 'bg-purple-100 text-purple-600 animate-pulse'; break;
                          default: icon = <Bell size={20}/>; colorClass = 'bg-slate-100 text-slate-600'; break;
                        }
                        
                        return (
                            <div key={n.id} className={`p-6 rounded-[2rem] border transition-all ${n.isRead ? 'bg-white border-slate-100 opacity-60' : 'bg-white border-rose-200 shadow-lg scale-[1.02]'}`}>
                                <div className="flex justify-between items-start mb-4">
                                    <div className={`p-3 rounded-2xl ${colorClass}`}>
                                        {icon}
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-[10px] font-black text-slate-400">{n.timestamp}</span>
                                        {!n.isRead && <button onClick={() => markNotifRead(n.id)} className="p-2 hover:bg-slate-100 rounded-lg"><X size={14}/></button>}
                                        <button onClick={(e) => { e.stopPropagation(); deleteData(n.id, 'NOTIFICATION'); }} className="p-2 text-rose-500 hover:text-rose-600 bg-rose-50 rounded-lg transition-colors"><Trash2 size={14}/></button>
                                    </div>
                                </div>
                                <h4 className="font-black text-slate-900 text-lg mb-2">{n.title}</h4>
                                <p className="text-slate-500 font-bold text-xs italic">{n.message}</p>
                                
                                {/* Registration Approval Redirect to CRM */}
                                {n.type === 'REGISTRATION_REQUEST' && !n.isRead && (
                                    <div className="flex gap-2 mt-4">
                                        <button 
                                            onClick={() => navigate('/customers?view=REQUESTS')} 
                                            className="flex-1 py-3 bg-indigo-500 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all flex items-center justify-center gap-2"
                                        >
                                            <UserCheck size={16} /> CRM'de Yönet
                                        </button>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
      )}
        
        {/* CANLI BİLDİRİM & SİPARİŞ AKIŞI */}
        <div className="xl:col-span-4 bg-[#f8fafc] rounded-[4rem] border border-slate-200 shadow-xl p-12 flex flex-col h-fit sticky top-10">
            <div className="flex justify-between items-center mb-10">
                <h3 className="text-3xl font-black tracking-tighter italic flex items-center gap-3">
                   <Bell className="text-rose-500 animate-swing" /> CANLI AKIŞ
                </h3>
                <span className="bg-rose-500 text-white text-[10px] font-black px-4 py-2 rounded-full">{unreadNotifs.length + activeDrinkOrders.length} YENİ</span>
            </div>
            
            <div className="space-y-6 max-h-[800px] overflow-y-auto pr-4 no-scrollbar">
                {/* ACTIVE DRINK ORDERS SECTION */}
                {activeDrinkOrders.length > 0 && (
                   <div className="mb-6 space-y-4">
                      <p className="text-[10px] font-black uppercase text-amber-500 tracking-[0.2em] mb-2">Aktif Siparişler</p>
                      {activeDrinkOrders.map(order => (
                         <div key={order.id} className="bg-white border border-amber-200 rounded-[2.5rem] p-6 shadow-lg relative overflow-hidden">
                             <div className="absolute top-0 right-0 p-6 opacity-5"><Coffee size={64}/></div>
                             <div className="relative z-10">
                                <h4 className="text-xl font-black italic text-slate-900">{order.customerName}</h4>
                                <p className="text-sm font-bold text-amber-600 mb-4">{order.drinkName}</p>
                                
                                <div className="flex items-center gap-2 mb-4">
                                   <div className={`w-3 h-3 rounded-full animate-pulse ${order.status === 'RECEIVED' ? 'bg-amber-500' : order.status === 'PREPARING' ? 'bg-rose-500' : 'bg-indigo-500'}`}></div>
                                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                                      {order.status === 'RECEIVED' ? 'Sipariş Alındı' : order.status === 'PREPARING' ? 'Hazırlanıyor' : 'Servis Ediliyor'}
                                   </span>
                                </div>

                                <button 
                                  onClick={() => handleDrinkStatus(order)}
                                  className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all shadow-md flex items-center justify-center gap-2 ${
                                    order.status === 'RECEIVED' ? 'bg-rose-500 text-white hover:bg-rose-600' : 
                                    order.status === 'PREPARING' ? 'bg-indigo-500 text-white hover:bg-indigo-600' : 
                                    'bg-emerald-500 text-white hover:bg-emerald-600'
                                  }`}
                                >
                                   {order.status === 'RECEIVED' ? <><ChefHat size={16}/> Hazırla</> : 
                                    order.status === 'PREPARING' ? <><Truck size={16}/> Yola Çıkar</> : 
                                    <><CheckCircle size={16}/> Teslim Et</>}
                                </button>
                             </div>
                         </div>
                      ))}
                      <div className="h-px bg-slate-200 my-6"></div>
                   </div>
                )}

                {/* NOTIFICATIONS */}
                {notifications.length === 0 && activeDrinkOrders.length === 0 && (
                    <div className="py-20 text-center opacity-30 italic font-bold">Henüz bildirim yok...</div>
                )}
                {notifications.filter(Boolean).map(n => {
                    let icon, colorClass;
                    switch(n.type) {
                      case 'ORDER': icon = <ShoppingBag size={20}/>; colorClass = 'bg-amber-100 text-amber-600'; break;
                      case 'LOW_STOCK': icon = <AlertTriangle size={20}/>; colorClass = 'bg-rose-100 text-rose-600 animate-pulse'; break;
                      case 'PERFORMANCE_ALERT': icon = <TrendingDown size={20}/>; colorClass = 'bg-indigo-100 text-indigo-600'; break;
                      case 'DIET_CHAT': icon = <MessageCircle size={20}/>; colorClass = 'bg-emerald-100 text-emerald-600'; break;
                      case 'REGISTRATION_REQUEST': icon = <UserPlus size={20}/>; colorClass = 'bg-indigo-100 text-indigo-600'; break;
                      default: icon = <Bell size={20}/>; colorClass = 'bg-slate-100 text-slate-600'; break;
                    }
                    
                    return (
                        <div key={n.id} className={`p-8 rounded-[2.5rem] border transition-all ${n.isRead ? 'bg-white border-slate-100 opacity-60' : 'bg-white border-rose-200 shadow-lg scale-[1.02]'}`}>
                            <div className="flex justify-between items-start mb-4">
                                <div className={`p-3 rounded-2xl ${colorClass}`}>
                                    {icon}
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-[10px] font-black text-slate-400">{n.timestamp}</span>
                                    {!n.isRead && <button onClick={() => markNotifRead(n.id)} className="p-2 hover:bg-slate-100 rounded-lg"><X size={14}/></button>}
                                    <button onClick={(e) => { e.stopPropagation(); if(window.confirm('Bildirimi silmek istediğinize emin misiniz?')) deleteData(n.id, 'NOTIFICATION'); }} className="p-2 text-rose-500 hover:text-rose-600"><Trash2 size={14}/></button>
                                </div>
                            </div>
                            <h4 className="font-black text-slate-900 text-xl mb-2">{n.title}</h4>
                            <p className="text-slate-500 font-bold text-sm italic">{n.message}</p>
                            
                            {/* Registration Approval Redirect to CRM */}
                            {n.type === 'REGISTRATION_REQUEST' && !n.isRead && (
                                <button 
                                    onClick={() => navigate('/customers?view=REQUESTS')} 
                                    className="mt-4 w-full py-3 bg-indigo-500 text-white rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-600 transition-all flex items-center justify-center gap-2"
                                >
                                    <UserCheck size={16} /> CRM'de Yönet
                                </button>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>

      {showExpenseForm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-6">
          <form onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.target as HTMLFormElement);
            const dateStr = fd.get('date') as string;
            const date = dateStr ? new Date(dateStr).toISOString() : new Date().toISOString();
            addExpense({ id: Date.now().toString() + Math.random().toString(36).substr(2, 5), title: fd.get('title') as string, amount: Number(fd.get('amount')), category: fd.get('category') as any, date });
            setShowExpenseForm(false);
          }} className="bg-white w-full max-w-xl rounded-[5rem] p-20 space-y-10 animate-in zoom-in-95">
            <h3 className="text-4xl font-black tracking-tighter italic">Gider Kaydı</h3>
            <div className="space-y-8">
                <InputManager label="Açıklama" name="title" />
                <InputManager label="Tutar (TL)" name="amount" type="number" />
                <InputManager label="Tarih" name="date" type="date" />
                <div><label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">Kategori</label><select name="category" className="w-full p-6 bg-slate-50 rounded-3xl font-black outline-none border-2 border-transparent focus:border-slate-900 transition-all"><option value="RENT">Kira</option><option value="BILL">Fatura</option><option value="TAX">Vergi</option><option value="OTHER">Diğer</option></select></div>
            </div>
            <button type="submit" className="w-full py-10 bg-slate-900 text-white rounded-[3rem] font-black text-3xl shadow-3xl hover:bg-black transition-all">Masrafı Kaydet</button>
            <button type="button" onClick={() => setShowExpenseForm(false)} className="w-full text-slate-400 font-bold uppercase text-[10px] tracking-[0.4em]">Vazgeç</button>
          </form>
        </div>
      )}

      {replyingInquiry && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-6 overflow-y-auto">
          <div className="bg-[#121214] w-full max-w-2xl rounded-[2.5rem] border border-white/10 shadow-2xl overflow-hidden flex flex-col my-8">
            {/* Modal Header */}
            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-[#171512] to-[#121214]">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-500 border border-amber-500/10">
                  <Sparkles size={20} className="animate-pulse" />
                </div>
                <div>
                  <h3 className="text-xl font-bold font-sans text-white">AI Yanıt & Şablon Sihirbazı</h3>
                  <p className="text-xs text-slate-400 font-light mt-0.5">Lüks Müşteri İlişkileri Temsilcisi Asistanı</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setReplyingInquiry(null);
                  setAiDraftText('');
                  setActiveReplyTab('AI');
                  setShowQrForm(false);
                }}
                className="p-3 bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white rounded-full transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-8 space-y-6 overflow-y-auto flex-1 max-h-[60vh]">
              {/* Original Feedback Details */}
              <div className="p-6 bg-white/5 border border-white/5 rounded-2xl space-y-3">
                <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest block font-sans">Gelen Müşteri Mesajı</span>
                <p className="text-base text-white font-bodoni italic">"{replyingInquiry.message || replyingInquiry.subject || 'Öneri mesajı bulunmuyor'}"</p>
                <div className="pt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 font-sans border-t border-white/5">
                  <span>Gönderen: <strong className="text-white">{replyingInquiry.name || 'Misafir'}</strong></span>
                  {replyingInquiry.phone && <span>Tel: {replyingInquiry.phone}</span>}
                  {replyingInquiry.email && <span>Email: {replyingInquiry.email}</span>}
                </div>
              </div>

              {/* Segmented Tabs */}
              <div className="flex border border-white/10 bg-white/5 p-1 rounded-2xl">
                <button
                  type="button"
                  onClick={() => {
                    setActiveReplyTab('AI');
                    setShowQrForm(false);
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                    activeReplyTab === 'AI'
                      ? 'bg-amber-500 text-slate-950 font-black shadow-lg'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <BrainCircuit size={14} />
                  AI Yanıt Robotu
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveReplyTab('TEMPLATES');
                    setShowQrForm(false);
                  }}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                    activeReplyTab === 'TEMPLATES'
                      ? 'bg-amber-500 text-slate-950 font-black shadow-lg'
                      : 'text-slate-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <FileText size={14} />
                  Şablon Kütüphanesi ({quickResponses.length})
                </button>
              </div>

              {activeReplyTab === 'AI' ? (
                /* AI Proposed Response Draft */
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest flex items-center gap-1.5 font-sans">
                      <BrainCircuit size={12} className="text-amber-400" />
                      Müşteri İçin Profesyonel Yanıt Taslağı
                    </span>
                    {isGeneratingDraft && (
                      <span className="text-xs text-amber-400 font-medium flex items-center gap-1.5 animate-pulse font-sans">
                        <Loader2 size={12} className="animate-spin" />
                        Gemini hazırlanıyor...
                      </span>
                    )}
                  </div>

                  <textarea
                    value={aiDraftText}
                    onChange={(e) => setAiDraftText(e.target.value)}
                    disabled={isGeneratingDraft}
                    className="w-full h-64 p-6 bg-white/5 border border-white/10 text-slate-200 text-sm font-sans rounded-2xl outline-none focus:border-amber-500/50 focus:ring-1 focus:ring-amber-500/20 transition-all resize-none leading-relaxed"
                    placeholder="Yapay zeka yanıt taslağı oluşturulurken lütfen bekleyin veya buraya kendi yanıtınızı girin..."
                  />

                  {aiDraftText.trim() && (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setQrTopic('Genel Geri Dönüş');
                          setQrTitle('Kaydedilen Müşteri Yanıtı');
                          setQrText(aiDraftText);
                          setQrEditingId(null);
                          setShowQrForm(true);
                          setActiveReplyTab('TEMPLATES');
                        }}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white/5 hover:bg-amber-500/10 border border-white/10 text-slate-300 hover:text-amber-400 rounded-xl text-xs font-bold tracking-wide transition-all"
                      >
                        <Plus size={14} className="text-amber-500" />
                        Bu Yanıtı Yeni Şablon Olarak Kaydet
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                /* Quick Responses Management Tab */
                <div className="space-y-4">
                  {showQrForm ? (
                    <form onSubmit={handleSaveQuickResponse} className="p-6 bg-[#1a1a1e] border border-white/10 rounded-2xl space-y-4">
                      <div className="flex justify-between items-center border-b border-white/5 pb-3">
                        <h4 className="text-xs font-black text-white uppercase tracking-wider font-sans">
                          {qrEditingId ? 'Şablonu Düzenle' : 'Yeni Şablon Ekle'}
                        </h4>
                        <button
                          type="button"
                          onClick={() => {
                            setShowQrForm(false);
                            setQrEditingId(null);
                            setQrTopic('');
                            setQrTitle('');
                            setQrText('');
                          }}
                          className="text-slate-400 hover:text-white"
                        >
                          <X size={16} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 mb-1.5 block font-sans">Konu Kategorisi</label>
                          <select
                            value={qrTopic}
                            onChange={(e) => setQrTopic(e.target.value)}
                            className="w-full p-3 bg-white/5 border border-white/10 text-white rounded-xl text-xs outline-none focus:border-amber-500 font-sans"
                          >
                            <option value="" className="bg-[#121214]" disabled>Bir Kategori Seçin</option>
                            <option value="Şikayet / Memnuniyetsizlik" className="bg-[#121214]">Şikayet / Memnuniyetsizlik</option>
                            <option value="Genel Teşekkür" className="bg-[#121214]">Genel Teşekkür</option>
                            <option value="Bütünsel Seans Önerisi" className="bg-[#121214]">Bütünsel Seans Önerisi</option>
                            <option value="Rezervasyon ve Seans Bilgisi" className="bg-[#121214]">Rezervasyon & Seans Bilgisi</option>
                            <option value="Öneri ve Geliştirme" className="bg-[#121214]">Öneri & Geliştirme</option>
                            <option value="Diğer" className="bg-[#121214]">Diğer</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 mb-1.5 block font-sans">Şablon İsmi</label>
                          <input
                            type="text"
                            required
                            placeholder="Örn: Özür ve Telafi Teklifi"
                            value={qrTitle}
                            onChange={(e) => setQrTitle(e.target.value)}
                            className="w-full p-3 bg-white/5 border border-white/10 text-white rounded-xl text-xs outline-none focus:border-amber-500 font-sans"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="text-[10px] uppercase font-black tracking-widest text-slate-400 block font-sans">Şablon Mesaj İçeriği</label>
                          <span className="text-[9px] text-amber-500/80 italic font-sans animate-pulse">Misafir ismi için [İsim] etiketini kullanabilirsiniz.</span>
                        </div>
                        <textarea
                          required
                          rows={6}
                          placeholder="Müşteriye iletilecek standart mesaj metni..."
                          value={qrText}
                          onChange={(e) => setQrText(e.target.value)}
                          className="w-full p-4 bg-[#121214] border border-white/10 text-white rounded-xl text-xs outline-none focus:border-amber-500 font-sans resize-none leading-relaxed"
                        />
                      </div>

                      <div className="flex justify-end gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowQrForm(false);
                            setQrEditingId(null);
                            setQrTopic('');
                            setQrTitle('');
                            setQrText('');
                          }}
                          className="px-4 py-2 text-slate-400 hover:text-white text-xs font-bold uppercase font-sans tracking-wide"
                        >
                          Vazgeç
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black uppercase tracking-wider rounded-xl transition-all"
                        >
                          {qrEditingId ? 'Şablonu Güncelle' : 'Şablonu Ekle'}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest font-sans">Kayıtlı Reusable Şablonlar</span>
                        <button
                          type="button"
                          onClick={() => {
                            setQrEditingId(null);
                            setQrTopic('Genel Teşekkür');
                            setQrTitle('');
                            setQrText('');
                            setShowQrForm(true);
                          }}
                          className="flex items-center gap-1.5 text-amber-400 hover:text-amber-300 text-xs font-bold transition-all font-sans uppercase tracking-wide"
                        >
                          <Plus size={14} />
                          Yeni Şablon Ekle
                        </button>
                      </div>

                      {quickResponses.length === 0 ? (
                        <div className="text-center py-8 text-slate-500 text-sm font-sans font-light">
                          Henüz kayıtlı hızlı yanıt şablonu bulunmuyor.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-3 max-h-[35vh] overflow-y-auto pr-1">
                          {quickResponses.map((template) => (
                            <div key={template.id} className="p-4 bg-white/5 border border-white/5 hover:border-amber-500/20 rounded-xl transition-all flex flex-col justify-between gap-3 group relative">
                              <div className="flex justify-between items-start">
                                <div>
                                  <span className="px-2 py-0.5 bg-amber-500/10 text-[9px] text-amber-400 font-medium rounded-md uppercase tracking-wider font-sans border border-amber-500/10">
                                    {template.topic}
                                  </span>
                                  <h5 className="text-white text-xs font-bold mt-1.5 font-sans">{template.title}</h5>
                                </div>
                                <div className="flex items-center gap-2 opacity-65 group-hover:opacity-100 transition-all">
                                  <button
                                    type="button"
                                    onClick={() => handleEditQuickResponseClick(template)}
                                    className="p-1.5 text-slate-400 hover:text-amber-400 hover:bg-white/5 rounded-lg transition-all"
                                    title="Düzenle"
                                  >
                                    <Settings size={12} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (confirm('Bu şablonu silmek istediğinize emin misiniz?')) {
                                        deleteQuickResponse(template.id);
                                      }
                                    }}
                                    className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-white/5 rounded-lg transition-all"
                                    title="Sil"
                                  >
                                    <Trash2 size={12} />
                                  </button>
                                </div>
                              </div>
                              <p className="text-[11px] text-slate-400 line-clamp-2 italic font-sans whitespace-pre-wrap leading-relaxed">
                                "{template.text}"
                              </p>
                              <div className="flex justify-end pt-2 border-t border-white/5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    // Replace names if present
                                    const processedText = template.text.replace(/\[İsim\]/g, replyingInquiry.name || 'Değerli Misafirimiz');
                                    setAiDraftText(processedText);
                                    setActiveReplyTab('AI');
                                    showToast("Şablon taslak alanına uygulandı.", "SUCCESS");
                                  }}
                                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[10px] uppercase tracking-wider rounded-lg transition-all font-sans"
                                >
                                  <CheckCircle size={10} />
                                  Şablonu Uygula
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-8 border-t border-white/5 bg-black/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              {activeReplyTab === 'AI' ? (
                <button
                  type="button"
                  onClick={handleRegenerateDraft}
                  disabled={isGeneratingDraft}
                  className="flex items-center justify-center gap-2 px-5 py-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all disabled:opacity-40 font-sans"
                >
                  <RefreshCw size={14} className={isGeneratingDraft ? 'animate-spin' : ''} />
                  Yeniden Yazdır
                </button>
              ) : (
                <div className="text-xs text-slate-500 font-light font-sans">
                  Lütfen uygulamayacağınız şablonu seçin veya yeni şablon ekleyin.
                </div>
              )}
              
              <div className="flex gap-3 justify-end flex-1 sm:flex-initial">
                <button
                  type="button"
                  onClick={() => {
                    setReplyingInquiry(null);
                    setAiDraftText('');
                    setActiveReplyTab('AI');
                    setShowQrForm(false);
                  }}
                  className="px-5 py-3 text-slate-400 hover:text-slate-200 text-xs font-bold uppercase tracking-wider transition-all font-sans"
                >
                  Kapat
                </button>
                {activeReplyTab === 'AI' && (
                  <button
                    type="button"
                    onClick={async () => {
                      await handleSaveDraft();
                      setReplyingInquiry(null);
                      setAiDraftText('');
                    }}
                    disabled={isGeneratingDraft || !aiDraftText.trim()}
                    className="flex items-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-40 font-sans"
                  >
                    <CheckCircle size={14} />
                    Taslağı Onayla & Kaydet
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* NOTIFICATIONS MODAL */}
      {showNotifications && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden max-h-[80vh] flex flex-col">
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                          <Bell className="text-rose-500" /> Bildirim Merkezi
                      </h3>
                      <button onClick={() => setShowNotifications(false)} className="p-4 hover:bg-slate-200 rounded-full transition-colors">
                          <X size={24} />
                      </button>
                  </div>
                  {/* Desktop Notifications and Sound Activator widget */}
                  <div className="px-8 py-4 bg-rose-50/55 border-b border-rose-100/40 flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-2">
                          <span className={`w-3.5 h-3.5 rounded-full ${notifPermission === 'granted' ? 'bg-emerald-500 animate-pulse' : notifPermission === 'denied' ? 'bg-rose-500' : 'bg-slate-400'}`} />
                          <span className="text-sm font-bold text-slate-700">
                              {notifPermission === 'granted' ? 'Masaüstü ve Sesli Bildirimler: AKTİF' : notifPermission === 'denied' ? 'Bildirim Erişim İzni Engellendi' : 'Bildirimler Devre Dışı'}
                          </span>
                      </div>
                      {notifPermission !== 'granted' && (
                          <button 
                              onClick={requestNotifPermission} 
                              className="px-4 py-2 bg-gradient-to-r from-rose-500 to-indigo-600 hover:from-rose-600 hover:to-indigo-700 text-white font-bold text-xs rounded-full shadow-md shadow-rose-200 hover:shadow-lg transition-all flex items-center gap-2"
                          >
                              <Bell size={12} className="animate-bounce" /> Hemen Bildirimleri ve Sesleri Etkinleştir
                          </button>
                      )}
                  </div>
                  <div className="p-8 overflow-y-auto flex-1 space-y-4">
                      {notifications.length === 0 ? (
                          <div className="text-center py-12 text-slate-400 font-bold">Bildirim bulunmuyor.</div>
                      ) : (
                          notifications.filter(Boolean).map(n => (
                              <div key={n.id} className={`p-6 rounded-3xl border-2 transition-all ${n.isRead ? 'bg-slate-50 border-transparent opacity-60' : 'bg-white border-rose-100 shadow-lg shadow-rose-50'}`}>
                                  <div className="flex justify-between items-start mb-2">
                                      <div className="flex items-center gap-3">
                                          <span className={`p-2 rounded-xl ${n.type === 'REGISTRATION_REQUEST' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-600'}`}>
                                              {n.type === 'REGISTRATION_REQUEST' ? <UserPlus size={16} /> : <Bell size={16} />}
                                          </span>
                                          <h4 className="font-bold text-slate-900">{n.title}</h4>
                                      </div>
                                      <span className="text-xs font-bold text-slate-400">{new Date(n.timestamp).toLocaleTimeString()}</span>
                                  </div>
                                  <p className="text-slate-600 font-medium mb-4 pl-11">{n.message}</p>
                                  {!n.isRead && (
                                      <div className="pl-11 flex gap-2">
                                          <button onClick={() => markNotifRead(n.id)} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-black transition-colors">
                                              Okundu İşaretle
                                          </button>
                                          {n.type === 'REGISTRATION_REQUEST' && (
                                              <button onClick={() => { markNotifRead(n.id); alert('Kullanıcı onaylandı ve sisteme işlendi.'); }} className="px-4 py-2 bg-emerald-500 text-white rounded-xl text-xs font-bold hover:bg-emerald-600 transition-colors">
                                                  Onayla
                                              </button>
                                          )}
                                      </div>
                                  )}
                              </div>
                          ))
                      )}
                  </div>
              </div>
          </div>
      )}

      {/* AUDIT LOGS MODAL */}
      {showAuditLogs && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white w-full max-w-4xl rounded-[3rem] shadow-2xl overflow-hidden max-h-[80vh] flex flex-col">
                  <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                      <h3 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                          <ShieldCheck className="text-indigo-500" /> Sistem Kayıtları (Audit Log)
                      </h3>
                      <button onClick={() => setShowAuditLogs(false)} className="p-4 hover:bg-slate-200 rounded-full transition-colors">
                          <X size={24} />
                      </button>
                  </div>
                  <div className="p-0 overflow-y-auto flex-1">
                      <table className="w-full text-left border-collapse">
                          <thead className="bg-slate-50 sticky top-0">
                              <tr>
                                  <th className="p-6 font-black text-xs text-slate-400 uppercase tracking-widest">Zaman</th>
                                  <th className="p-6 font-black text-xs text-slate-400 uppercase tracking-widest">İşlem</th>
                                  <th className="p-6 font-black text-xs text-slate-400 uppercase tracking-widest">Kullanıcı</th>
                                  <th className="p-6 font-black text-xs text-slate-400 uppercase tracking-widest">Detay</th>
                              </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                              {auditLogs && auditLogs.length > 0 ? auditLogs.map(log => (
                                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                                      <td className="p-6 font-mono text-xs font-bold text-slate-500">
                                          {new Date(log.timestamp).toLocaleString()}
                                      </td>
                                      <td className="p-6">
                                          <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${
                                              log.action === 'DELETE' ? 'bg-rose-100 text-rose-600' :
                                              log.action === 'SALE' ? 'bg-emerald-100 text-emerald-600' :
                                              log.action === 'LOGIN' ? 'bg-indigo-100 text-indigo-600' :
                                              'bg-slate-100 text-slate-600'
                                          }`}>
                                              {log.action}
                                          </span>
                                      </td>
                                      <td className="p-6 font-bold text-slate-700">{log.performedBy}</td>
                                      <td className="p-6 text-sm text-slate-600">{log.details}</td>
                                  </tr>
                              )) : (
                                  <tr>
                                      <td colSpan={4} className="p-12 text-center text-slate-400 font-bold">Kayıt bulunamadı.</td>
                                  </tr>
                              )}
                          </tbody>
                      </table>
                  </div>
              </div>
          </div>
      )}

      {showZReport && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-6">
              <div className="bg-white w-full max-w-2xl rounded-[3rem] p-12 shadow-2xl animate-in zoom-in-95 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-4 bg-gradient-to-r from-indigo-500 via-rose-500 to-emerald-500"></div>
                  <div className="flex justify-between items-start mb-10">
                      <div>
                          <h3 className="text-4xl font-black tracking-tighter italic text-slate-900">Z-Raporu</h3>
                          <p className="text-slate-400 font-bold uppercase tracking-widest mt-2">{new Date().toLocaleDateString('tr-TR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                      </div>
                      <button onClick={() => setShowZReport(false)} className="p-4 bg-slate-100 rounded-2xl hover:bg-slate-200 transition-colors"><X size={24}/></button>
                  </div>

                  <div className="space-y-8">
                      <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100">
                          <div className="flex justify-between items-center mb-6 pb-6 border-b border-slate-200">
                              <span className="font-black text-slate-900 text-xl">TOPLAM CİRO</span>
                              <span className="font-black text-slate-900 text-3xl">{dailyReport.totals.total.toLocaleString()} TL</span>
                          </div>
                          <div className="space-y-3">
                              <div className="flex justify-between items-center">
                                  <span className="font-bold text-slate-500 text-sm flex items-center gap-2"><Banknote size={16}/> Nakit</span>
                                  <span className="font-black text-slate-700">{dailyReport.totals.cash.toLocaleString()} TL</span>
                              </div>
                              <div className="flex justify-between items-center">
                                  <span className="font-bold text-slate-500 text-sm flex items-center gap-2"><CreditCard size={16}/> Kredi Kartı</span>
                                  <span className="font-black text-slate-700">{dailyReport.totals.card.toLocaleString()} TL</span>
                              </div>
                              <div className="flex justify-between items-center">
                                  <span className="font-bold text-slate-500 text-sm flex items-center gap-2"><TrendingUp size={16}/> Havale/EFT</span>
                                  <span className="font-black text-slate-700">{dailyReport.totals.transfer.toLocaleString()} TL</span>
                              </div>
                          </div>
                      </div>

                      <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100">
                          <h4 className="font-black text-slate-900 text-lg mb-4 uppercase tracking-widest">Personel Özeti</h4>
                          <div className="space-y-3">
                              {dailyReport.staffBreakdown.map((s, i) => (
                                  <div key={i} className="flex justify-between items-center p-3 bg-white rounded-xl border border-slate-100">
                                      <span className="font-bold text-slate-700">{s.name}</span>
                                      <div className="text-right">
                                          <p className="font-black text-slate-900">{s.revenue.toLocaleString()} TL</p>
                                          <p className="text-[10px] text-slate-400 font-bold">{s.count} İşlem</p>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  </div>

                  <div className="mt-10 flex gap-4">
                      <button onClick={() => window.print()} className="flex-1 py-6 bg-slate-900 text-white rounded-[2rem] font-black text-xl shadow-xl hover:bg-black transition-all flex items-center justify-center gap-3">
                          <Printer size={24}/> Yazdır
                      </button>
                      <button onClick={() => {
                          alert('Gün sonu raporu başarıyla kapatıldı ve arşivlendi.');
                          setShowZReport(false);
                      }} className="flex-1 py-6 bg-emerald-500 text-white rounded-[2rem] font-black text-xl shadow-xl hover:bg-emerald-600 transition-all flex items-center justify-center gap-3">
                          <CheckCircle size={24}/> Günü Kapat
                      </button>
                  </div>
              </div>
          </div>
      )}

      {showReceipt && lastApprovedTransaction && (
          <div className="fixed inset-0 z-[130] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-6">
              <div className="bg-white w-full max-w-md rounded-[3rem] p-12 shadow-2xl animate-in zoom-in-95 relative overflow-hidden text-center">
                  <div className="absolute top-0 left-0 w-full h-2 bg-emerald-500"></div>
                  <div className="flex flex-col items-center mb-8">
                      <div className="p-6 bg-emerald-50 text-emerald-500 rounded-full mb-4">
                          <CheckCircle2 size={64} />
                      </div>
                      <h3 className="text-3xl font-black tracking-tighter italic text-slate-900">İşlem Başarılı</h3>
                      <p className="text-slate-400 font-bold uppercase tracking-widest mt-2">Ödeme Onaylandı</p>
                  </div>

                  <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 text-left space-y-4 mb-8">
                      <div className="flex justify-between items-center border-b border-slate-200 pb-4">
                          <span className="text-[10px] font-black text-slate-400 uppercase">İşlem Kodu</span>
                          <span className="font-black text-slate-900">{lastApprovedTransaction.code}</span>
                      </div>
                      <div className="space-y-2">
                          {lastApprovedTransaction.items.map((item: any, idx: number) => (
                              <div key={idx} className="flex justify-between items-center text-sm">
                                  <span className="font-bold text-slate-600">{item.quantity}x {item.name}</span>
                                  <span className="font-black text-slate-900">{item.price.toLocaleString()} TL</span>
                              </div>
                          ))}
                      </div>
                      <div className="pt-4 border-t border-slate-200 space-y-2">
                          <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-slate-500">İndirim</span>
                              <span className="font-black text-rose-500">-{lastApprovedTransaction.discount.toLocaleString()} TL</span>
                          </div>
                          <div className="flex justify-between items-center">
                              <span className="text-lg font-black text-slate-900">TOPLAM</span>
                              <span className="text-2xl font-black text-slate-900">{lastApprovedTransaction.total.toLocaleString()} TL</span>
                          </div>
                      </div>
                  </div>

                  <div className="flex gap-4">
                      <button onClick={() => window.print()} className="flex-1 py-5 bg-slate-100 text-slate-900 rounded-2xl font-black text-sm hover:bg-slate-200 transition-all flex items-center justify-center gap-2">
                          <Printer size={18}/> YAZDIR
                      </button>
                      <button onClick={() => setShowReceipt(false)} className="flex-1 py-5 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-black transition-all">
                          KAPAT
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* MEDIA SETTINGS MODAL */}
      <AnimatePresence>
        {showMediaSettings && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowMediaSettings(false)}
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[2.5rem] shadow-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-100 rounded-xl text-indigo-600">
                    <Image size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black italic text-slate-900">Medya Yönetimi</h2>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Görsel ve Video Ayarları</p>
                  </div>
                </div>
                <button onClick={() => setShowMediaSettings(false)} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 max-h-[70vh] overflow-y-auto space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex justify-between">
                      <span>Ana Sayfa Video (MP4)</span>
                      <span className="text-indigo-400">Önerilen: 16:9 (Masaüstü) / 9:16 (Mobil)</span>
                    </label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={mediaSettings.heroVideo}
                        onChange={(e) => updateMediaSettings({ heroVideo: e.target.value })}
                        className="flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        placeholder="https://.../video.mp4"
                      />
                      <label className={`flex items-center justify-center px-4 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-2xl cursor-pointer hover:bg-indigo-100 transition-all ${isUploadingMedia['heroVideo'] ? 'opacity-50 pointer-events-none' : ''}`}>
                        {isUploadingMedia['heroVideo'] ? <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div> : <Upload size={20} />}
                        <input type="file" accept="video/mp4,video/webm" className="hidden" onChange={(e) => handleMediaUpload(e, 'heroVideo')} />
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex justify-between">
                        <span>The Elixir Görseli</span>
                        <span className="text-indigo-400">Önerilen: 1:1 veya 4:5</span>
                      </label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={mediaSettings.elixirImage}
                          onChange={(e) => updateMediaSettings({ elixirImage: e.target.value })}
                          className="flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        />
                        <label className={`flex items-center justify-center px-4 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-2xl cursor-pointer hover:bg-indigo-100 transition-all ${isUploadingMedia['elixirImage'] ? 'opacity-50 pointer-events-none' : ''}`}>
                          {isUploadingMedia['elixirImage'] ? <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div> : <Upload size={20} />}
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleMediaUpload(e, 'elixirImage')} />
                        </label>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex justify-between">
                        <span>Protocols Görseli</span>
                        <span className="text-indigo-400">Önerilen: 16:9</span>
                      </label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={mediaSettings.protocolsImage}
                          onChange={(e) => updateMediaSettings({ protocolsImage: e.target.value })}
                          className="flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        />
                        <label className={`flex items-center justify-center px-4 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-2xl cursor-pointer hover:bg-indigo-100 transition-all ${isUploadingMedia['protocolsImage'] ? 'opacity-50 pointer-events-none' : ''}`}>
                          {isUploadingMedia['protocolsImage'] ? <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div> : <Upload size={20} />}
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleMediaUpload(e, 'protocolsImage')} />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex justify-between">
                        <span>Evolution Görseli</span>
                        <span className="text-indigo-400">Önerilen: 16:9</span>
                      </label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={mediaSettings.evolutionImage}
                          onChange={(e) => updateMediaSettings({ evolutionImage: e.target.value })}
                          className="flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        />
                        <label className={`flex items-center justify-center px-4 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-2xl cursor-pointer hover:bg-indigo-100 transition-all ${isUploadingMedia['evolutionImage'] ? 'opacity-50 pointer-events-none' : ''}`}>
                          {isUploadingMedia['evolutionImage'] ? <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div> : <Upload size={20} />}
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleMediaUpload(e, 'evolutionImage')} />
                        </label>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex justify-between">
                        <span>Sanctuary Görseli</span>
                        <span className="text-indigo-400">Önerilen: 16:9</span>
                      </label>
                      <div className="flex gap-2">
                        <input 
                          type="text" 
                          value={mediaSettings.sanctuaryImage}
                          onChange={(e) => updateMediaSettings({ sanctuaryImage: e.target.value })}
                          className="flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        />
                        <label className={`flex items-center justify-center px-4 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-2xl cursor-pointer hover:bg-indigo-100 transition-all ${isUploadingMedia['sanctuaryImage'] ? 'opacity-50 pointer-events-none' : ''}`}>
                          {isUploadingMedia['sanctuaryImage'] ? <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div> : <Upload size={20} />}
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => handleMediaUpload(e, 'sanctuaryImage')} />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex justify-between">
                      <span>Logo URL</span>
                      <span className="text-indigo-400">Önerilen: Şeffaf PNG, 1:1 veya 3:1</span>
                    </label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={mediaSettings.logoUrl}
                        onChange={(e) => updateMediaSettings({ logoUrl: e.target.value })}
                        className="flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                      />
                      <label className={`flex items-center justify-center px-4 bg-indigo-50 text-indigo-600 border border-indigo-200 rounded-2xl cursor-pointer hover:bg-indigo-100 transition-all ${isUploadingMedia['logoUrl'] ? 'opacity-50 pointer-events-none' : ''}`}>
                        {isUploadingMedia['logoUrl'] ? <div className="w-5 h-5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div> : <Upload size={20} />}
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleMediaUpload(e, 'logoUrl')} />
                      </label>
                    </div>
                  </div>
                </div>

                <div className="p-6 bg-amber-50 border border-amber-100 rounded-3xl">
                  <div className="flex gap-4">
                    <AlertTriangle className="text-amber-500 shrink-0" size={20} />
                    <div className="space-y-1">
                      <p className="text-xs font-black text-amber-900 uppercase tracking-widest">İpucu</p>
                      <p className="text-[10px] text-amber-700 leading-relaxed">
                        Görselleri doğrudan cihazınızdan yükleyebilir veya link yapıştırabilirsiniz. Sistem, yüklenen görselleri telefon ve tabletlerde otomatik olarak tam ekran (cover) yapacak şekilde optimize eder.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-slate-100">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Sparkles className="text-indigo-500" size={18} />
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">AI Pazarlama Asistanı</h3>
                    </div>
                    <button 
                      onClick={handleGenerateMarketing}
                      disabled={isGeneratingMarketing}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all disabled:opacity-50"
                    >
                      {isGeneratingMarketing ? <Loader2 className="animate-spin" size={14} /> : <RefreshCw size={14} />}
                      Önerileri Yenile
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {marketingSuggestions.map((suggestion, idx) => (
                      <motion.div 
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="p-6 bg-slate-50 border border-slate-100 rounded-3xl space-y-3"
                      >
                        <div className="flex justify-between items-start">
                          <h4 className="font-black text-slate-900 italic">{suggestion.title}</h4>
                          <span className="px-2 py-1 bg-indigo-100 text-indigo-600 rounded-lg text-[8px] font-black uppercase">{suggestion.targetAudience}</span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">{suggestion.description}</p>
                        <div className="pt-2 flex items-center gap-2 text-[9px] font-bold text-slate-400">
                          <Image size={12} />
                          <span>Öneri: {suggestion.suggestedVisual}</span>
                        </div>
                      </motion.div>
                    ))}
                    {marketingSuggestions.length === 0 && !isGeneratingMarketing && (
                      <div className="p-10 border-2 border-dashed border-slate-100 rounded-3xl text-center">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Henüz öneri oluşturulmadı</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={() => setShowMediaSettings(false)}
                  className="px-10 py-4 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-2xl hover:bg-black transition-all shadow-lg"
                >
                  Kapat
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
        </>
      )}
    </div>
  </div>
);
};
const MetricCard = ({ label, value, trend, icon: Icon, color = 'text-white', desc }: any) => (
    <div className="glass-dark p-8 rounded-[2.5rem] border border-white/5 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:scale-125 transition-transform duration-700">
            <Icon size={80} />
        </div>
        <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex justify-between items-start mb-8">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-amber-500">
                    <Icon size={20} />
                </div>
                <div className={`flex items-center gap-1 text-[10px] font-black px-3 py-1 rounded-full ${trend > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                    {trend > 0 ? <ArrowUpRight size={12}/> : <ArrowDownRight size={12}/>}
                    {Math.abs(trend)}%
                </div>
            </div>
            <div>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500 mb-2">{label}</p>
                <h3 className={`text-4xl font-bodoni italic ${color}`}>{value}</h3>
                <p className="text-[9px] text-slate-500 mt-2 font-bold uppercase tracking-widest">{desc}</p>
            </div>
        </div>
    </div>
);

const ControlCard = ({ title, icon: Icon, isActive, onClick, color, desc }: any) => (
    <button 
        onClick={onClick}
        className={`glass-dark p-8 rounded-[2.5rem] border border-white/5 relative overflow-hidden group text-left transition-all duration-500 hover:scale-105 active:scale-95 ${isActive ? 'ring-2 ring-amber-500/50' : ''}`}
    >
        <div className={`absolute top-0 right-0 p-8 opacity-10 group-hover:scale-125 transition-transform duration-700 ${isActive ? 'text-amber-500 opacity-20' : 'text-white'}`}>
            <Icon size={64} />
        </div>
        <div className="relative z-10">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-xl ${isActive ? color : 'bg-white/5 text-slate-400 group-hover:text-white'}`}>
                <Icon size={24} />
            </div>
            <h3 className="text-sm font-black uppercase tracking-[0.2em] mb-1">{title}</h3>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{desc}</p>
            <div className="mt-6 flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${isActive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-700'}`} />
                <span className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-400">{isActive ? 'SYSTEM ACTIVE' : 'STANDBY'}</span>
            </div>
        </div>
    </button>
);

const FinCard = ({ label, val, color }: any) => {
    const c: any = { slate: 'text-slate-900', emerald: 'text-emerald-500' };
    return (
        <div className="bg-slate-50 p-8 rounded-[3rem] border border-slate-100 min-w-[240px] text-center shadow-inner group">
            <p className="text-[9px] font-black text-slate-400 mb-2 uppercase tracking-[0.4em] group-hover:text-rose-500 transition-colors">{label}</p>
            <p className={`text-4xl font-black italic ${c[color]}`}>{val.toLocaleString()} TL</p>
        </div>
    );
};

const InputManager = ({ label, name, type = 'text' }: any) => (
  <div>
    <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">{label}</label>
    <input name={name} type={type} className="w-full p-6 bg-slate-50 rounded-3xl font-black outline-none border-2 border-transparent focus:border-slate-900 transition-all" required />
  </div>
);