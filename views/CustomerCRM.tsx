
import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useSalon, safeStringify } from '../store/SalonContext';
import { MembershipTier, Customer, UserRole, Transaction } from '../types';
import { 
  User, Phone, Trash2, Edit, Plus, X, 
  Zap, Filter, FileText, Scale, 
  Upload, FileSpreadsheet, Printer, AlertCircle, CreditCard, Star, QrCode, Package,
  CalendarClock, Coffee, MessageCircle, CheckCircle2, History, Banknote, Image, Camera, Stamp, CalendarPlus, MoreHorizontal, Trophy, Minus, RefreshCw, Gift, Sparkles, PenTool, Lock, Eye, TrendingUp, Activity, Receipt,
  Loader2, ArrowDown, Copy, CheckSquare, Square, Send, Video, UserCheck, Clock, Sun, Apple,
  BrainCircuit, Heart, Ghost, AlertTriangle, Crown
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { isDemoMode } from '../firebaseConfig';
import { generateWellnessAdvice, generatePersonalizedOffer, generateWorkoutPlan, generateHabitSuggestions, generateNutritionPlan } from '../services/geminiService';
import { WellnessQuest } from '../components/WellnessQuest';
import { BodyMap } from '../components/BodyMap';

import { OnboardingWizard } from '../components/OnboardingWizard';
import { uploadMedia } from '../services/storageService';

export const CustomerCRM: React.FC = () => {
  const { customers, staff, deleteData, addTransaction, currentRole, addCustomer, updateCustomer, transactions, appointments, loyaltyRules, services, searchCustomers, loadMoreCustomers, hasMoreCustomers, isLoadingCustomers, initiateCall, showToast, notifications, markNotifRead } = useSalon();
  const [filter, setFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showQuickModal, setShowQuickModal] = useState(false);
  const [aiPlans, setAiPlans] = useState<{workout?: any, nutrition?: any, habits?: any}>({});
  const [showCardModal, setShowCardModal] = useState<Customer | null>(null);
  const [showDietModal, setShowDietModal] = useState<Customer | null>(null);
  const [showGalleryModal, setShowGalleryModal] = useState<Customer | null>(null);
  const [showLoyaltyStampModal, setShowLoyaltyStampModal] = useState<Customer | null>(null);
  const [showAddTxModal, setShowAddTxModal] = useState(false);
  const [txForm, setTxForm] = useState({ serviceName: '', price: 500, staffId: '', paymentType: 'CARD', notes: '' });
  const [crmActiveTab, setCrmActiveTab] = useState<'OVERVIEW' | 'HISTORY' | 'APPOINTMENTS' | 'ANALYSIS' | 'WELLNESS' | 'AI_PLANS' | 'NOTES' | 'QUEST' | 'BODY_MAP' | 'CONCIERGE' | 'PREDICTIVE' | 'DANGER'>('OVERVIEW');
  const [newConcierge, setNewConcierge] = useState({ title: '', priority: 'MEDIUM' as any });
  const [editItem, setEditItem] = useState<Customer | null>(null);
  const [filterMode, setFilterMode] = useState<'ALL' | 'INACTIVE' | 'NO_PACKAGE' | 'DUE_FOR_VISIT' | 'BIRTHDAYS'>('ALL');
  const [selectedCustomerIds, setSelectedCustomerIds] = useState<Set<string>>(new Set());
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [tempCustomPrices, setTempCustomPrices] = useState<Record<string, number>>({});
  const [contextMenu, setContextMenu] = useState<{ visible: boolean; x: number; y: number; customer: Customer | null }>({
    visible: false, x: 0, y: 0, customer: null
  });
  const [showOnboarding, setShowOnboarding] = useState<Customer | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState<{id: string, type: string} | null>(null);
  const [confirmingPhotoIndex, setConfirmingPhotoIndex] = useState<number | null>(null);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');

  const isManager = currentRole === UserRole.MANAGER || currentRole === UserRole.ADMIN;
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const searchTimeoutRef = useRef<any>(null);
  const location = useLocation();

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const id = searchParams.get('id');
    if (id && customers && customers.length > 0) {
      const matched = customers.find(c => c.id === id);
      if (matched) {
        setShowCardModal(matched);
      }
    }
  }, [location.search, customers]);

  useEffect(() => {
    const handleClick = () => setContextMenu({ ...contextMenu, visible: false });
    document.addEventListener('click', handleClick);
    
    // Simulate automatic system update
    const timer = setTimeout(() => {
        const updateNotif = {
            id: 'update-' + Date.now(),
            title: 'Sistem Otomatik Güncellendi',
            message: 'AI Modelleri ve veritabanı indeksleri son müşteri verilerine göre optimize edildi.',
            timestamp: new Date().toLocaleTimeString(),
            type: 'SYSTEM' as any,
            isRead: false
        };
        // This is a simulation, in a real app we would call a store action
        console.log('System Auto-Update Triggered');
    }, 5000);

    return () => {
        document.removeEventListener('click', handleClick);
        clearTimeout(timer);
    };
  }, [contextMenu]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      setFilter(val);
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
      searchTimeoutRef.current = setTimeout(() => {
          if (!isDemoMode) searchCustomers(val);
      }, 500);
  };

  const handleContextMenu = (e: React.MouseEvent, customer: Customer) => {
    e.preventDefault();
    setContextMenu({ visible: true, x: e.pageX, y: e.pageY, customer });
  };

  const enrichedCustomers = useMemo(() => {
    return customers.map(c => {
      const customerTx = transactions
        .filter(t => t.customerId === c.id)
        .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      const lastVisitDate = customerTx.length > 0 ? new Date(customerTx[0].timestamp) : null;
      const daysSinceLastVisit = lastVisitDate ? Math.floor((new Date().getTime() - lastVisitDate.getTime()) / (1000 * 3600 * 24)) : -1;
      const hasActivePackage = c.packages && c.packages.some(p => p.remainingSessions > 0);
      return { ...c, lastVisitDate, daysSinceLastVisit, isDue: daysSinceLastVisit >= 21, isInactive: daysSinceLastVisit > 30 || daysSinceLastVisit === -1, hasActivePackage };
    });
  }, [customers, transactions]);

  // Use this memo to get the live data for the modal, ensuring updates (like new transactions) reflect immediately
  const displayCustomer = useMemo(() => {
      if (!showCardModal) return null;
      return enrichedCustomers.find(c => c.id === showCardModal.id) || showCardModal;
  }, [showCardModal, enrichedCustomers]);

  const filtered = enrichedCustomers.filter(c => {
    const matchesSearch = isDemoMode ? (c.fullName.toLowerCase().includes(filter.toLowerCase()) || c.phone.includes(filter)) : true;
    let matchesMode = true;
    if (filterMode === 'DUE_FOR_VISIT') matchesMode = c.isDue;
    if (filterMode === 'INACTIVE') matchesMode = c.isInactive;
    if (filterMode === 'NO_PACKAGE') matchesMode = !c.hasActivePackage;
    if (filterMode === 'BIRTHDAYS') {
        if (!c.birthDate) matchesMode = false;
        else {
            const currentMonth = new Date().getMonth() + 1;
            const [_, m] = c.birthDate.split('-').map(Number);
            matchesMode = m === currentMonth;
        }
    }
    return matchesSearch && matchesMode;
  });

  const dueCount = enrichedCustomers.filter(c => c.isDue).length;

  const sendWhatsApp = (customer: typeof enrichedCustomers[0], type: 'REMINDER' | 'PROMO' | 'BIRTHDAY') => {
    const phone = customer.phone.replace(/\D/g, '');
    let message = type === 'REMINDER' ? `Merhaba ${customer.fullName}, L'YSF Life Center ailesi olarak sizi özledik! 🌸` : `Merhaba ${customer.fullName}, VIP üyelerimize özel yeni sezon bakımlarımız başladı! 💖`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const toggleSelection = (id: string) => {
      const newSet = new Set(selectedCustomerIds);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedCustomerIds(newSet);
  };

  const selectAll = () => {
      if (selectedCustomerIds.size === filtered.length) setSelectedCustomerIds(new Set());
      else setSelectedCustomerIds(new Set(filtered.map(c => c.id)));
  };

  const handleBulkCopyNumbers = () => {
      const selected = filtered.filter(c => selectedCustomerIds.has(c.id));
      const numbers = selected.map(c => c.phone).join('\n');
      navigator.clipboard.writeText(numbers);
      alert(`${selected.length} kişinin telefon numarası kopyalandı!`);
  };

  const exportToCSV = () => {
    const headers = ["ID", "Ad Soyad", "Telefon", "Tier", "Son Ziyaret (Gün)", "Puan"];
    const rows = enrichedCustomers.map(c => [c.id, c.fullName, c.phone, c.tier, c.daysSinceLastVisit, c.dna.loyaltyPuan]);
    // Added \uFEFF for BOM to support UTF-8 characters properly in Excel
    const csvContent = "\uFEFF" + "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `LYSF_Musteri_Listesi.csv`);
    document.body.appendChild(link);
    link.click();
  };

  const handlePrint = () => window.print();

  const handleOpenEdit = (c: Customer | null) => {
      setEditItem(c);
      setTempCustomPrices(c?.specialPriceList || {});
      setShowModal(true);
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && showGalleryModal) {
        const file = e.target.files[0];
        setIsUploading(true);
        try {
            const url = await uploadMedia(file, `customers/${showGalleryModal.id}/gallery`);
            const updatedGallery = [...(showGalleryModal.gallery || []), url];
            const updatedCustomer = { ...showGalleryModal, gallery: updatedGallery };
            updateCustomer(updatedCustomer);
            setShowGalleryModal(updatedCustomer);
        } catch (error) {
            console.error("Error uploading media:", error);
            alert("Medya yüklenirken bir hata oluştu.");
        } finally {
            setIsUploading(false);
        }
    }
  };

  const handleDeletePhoto = (index: number) => {
      if (showGalleryModal) {
          const updatedGallery = showGalleryModal.gallery.filter((_, i) => i !== index);
          const updatedCustomer = { ...showGalleryModal, gallery: updatedGallery };
          updateCustomer(updatedCustomer);
          setShowGalleryModal(updatedCustomer);
      }
  };

  const updateStampCount = (customerId: string, type: 'skinCare' | 'nail', change: number) => {
      const customer = customers.find(c => c.id === customerId);
      if (!customer) return;
      const currentStamps = customer.loyaltyStamps || { skinCare: 0, nail: 0 };
      const currentVal = currentStamps[type] || 0;
      let newVal = currentVal + change;
      if (newVal < 0) newVal = 0;
      if (newVal > 6) newVal = 6;
      const updatedStamps = { ...currentStamps, [type]: newVal };
      const updatedCustomer = { ...customer, loyaltyStamps: updatedStamps };
      updateCustomer(updatedCustomer);
      setShowLoyaltyStampModal(updatedCustomer);
  };

  const resetStampCard = (customerId: string, type: 'skinCare' | 'nail') => {
      const customer = customers.find(c => c.id === customerId);
      if (!customer) return;
      const currentStamps = customer.loyaltyStamps || { skinCare: 0, nail: 0 };
      const updatedStamps = { ...currentStamps, [type]: 0 };
      const updatedCustomer = { ...customer, loyaltyStamps: updatedStamps };
      updateCustomer(updatedCustomer);
      setShowLoyaltyStampModal(updatedCustomer);
  };

  const handleStartCall = (customer: Customer) => {
      if(confirm(`${customer.fullName} ile görüntülü görüşme başlatılsın mı? (Müşteri online olmalıdır)`)) {
          initiateCall(customer.id, 'VIDEO');
          alert("Arama başlatıldı. Karşı tarafın yanıtlaması bekleniyor...");
      }
  };

  const [viewMode, setViewMode] = useState<'LIST' | 'SEGMENTS' | 'VIP_DASHBOARD' | 'REQUESTS'>('LIST');
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);

  const pendingRequests = useMemo(() => 
    notifications.filter(n => n && n.type === 'REGISTRATION_REQUEST' && !n.isRead),
  [notifications]);

  const handleRegistrationAction = async (notif: any, action: 'APPROVE' | 'REJECT') => {
    if (action === 'APPROVE') {
      try {
        // Handle both object and stringified data
        const userData = typeof notif.data === 'string' ? JSON.parse(notif.data) : (notif.data || {});
        
        await addCustomer({
          id: Math.random().toString(36).substr(2, 9),
          fullName: userData.fullName || userData.name || notif.title.replace('Yeni Kayıt: ', ''),
          phone: userData.phone || notif.message.match(/\d+/)?.[0] || '',
          email: userData.email || '',
          instagram: userData.instagram || '',
          address: userData.address || '',
          birthDate: userData.birthDate || '',
          tcNo: '',
          tier: MembershipTier.BRONZE,
          branchId: 'b1',
          dna: {
            totalSpent: 0,
            loyaltyPuan: 100, // Welcome points
            visitFrequency: 0,
            avgBasket: 0,
            preferences: [],
            sentimentScore: 100,
            spendingPattern: 0,
            churnRisk: 0,
            packagePropensity: 0,
            luxuryTrendScore: 0,
            nextVisitPrediction: ''
          },
          preferences: {
            drink: userData.drink || 'Su',
            temperature: '22°C',
            music: 'Zen',
            notes: userData.notes || ''
          },
          packages: [],
          history: [],
          consentSigned: false,
          signedDocuments: [],
          bodyAnalysis: [],
          gallery: [],
          loyaltyStamps: { skinCare: 0, nail: 0 },
          active: true,
          createdAt: new Date().toISOString()
        });
        showToast("Müşteri başarıyla onaylandı ve CRM'e eklendi.", "SUCCESS");
      } catch (e) {
        console.error("Error approving registration:", e);
        showToast("Onaylama sırasında bir hata oluştu.", "ERROR");
      }
    } else {
        showToast("Kayıt talebi reddedildi.", "INFO");
    }
    // Delete the notification instead of just marking as read to clean up
    deleteData(notif.id, 'NOTIFICATION');
  };

  const segments = useMemo(() => {
      const list = enrichedCustomers;
      return {
          champions: list.filter(c => c.daysSinceLastVisit <= 30 && (c.dna?.totalSpent || 0) > 20000 && (c.history?.length || 0) > 5),
          loyal: list.filter(c => (c.history?.length || 0) > 5),
          bigSpenders: list.filter(c => (c.dna?.totalSpent || 0) > 20000),
          new: list.filter(c => (c.history?.length || 0) <= 1 && c.daysSinceLastVisit <= 30 && c.daysSinceLastVisit !== -1),
          atRisk: list.filter(c => c.daysSinceLastVisit > 60 && c.daysSinceLastVisit <= 90 && (c.dna?.totalSpent || 0) > 5000),
          lost: list.filter(c => c.daysSinceLastVisit > 90),
          needsAttention: list.filter(c => c.isDue)
      };
  }, [enrichedCustomers]);

  const handleSegmentAction = async (segmentName: string, action: 'SMS' | 'WHATSAPP' | 'EXPORT' | 'AI_OFFER') => {
      const targetList = segments[segmentName as keyof typeof segments];
      if (!targetList || targetList.length === 0) return alert('Bu segmentte müşteri bulunmuyor.');

      if (action === 'EXPORT') {
          const headers = ["ID", "Ad Soyad", "Telefon", "Tier", "Son Ziyaret", "Harcama"];
          const rows = targetList.map(c => [c.id, c.fullName, c.phone, c.tier, c.daysSinceLastVisit, c.dna.totalSpent]);
          const csvContent = "\uFEFF" + "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
          const link = document.createElement("a");
          link.setAttribute("href", encodeURI(csvContent));
          link.setAttribute("download", `LYSF_Segment_${segmentName}.csv`);
          document.body.appendChild(link);
          link.click();
      } else if (action === 'AI_OFFER') {
          const offer = await generatePersonalizedOffer(segmentName, targetList.length);
          alert(`AI Önerisi (${segmentName}):\n\n"${offer}"\n\nBu mesaj kopyalandı ve gönderim paneline aktarıldı.`);
      } else {
          alert(`${targetList.length} kişiye ${action === 'SMS' ? 'SMS' : 'WhatsApp'} gönderimi için panel açılıyor... (Demo)`);
      }
  };

  const isBirthday = (birthDate?: string) => {
    if (!birthDate) return false;
    const today = new Date();
    const [year, month, day] = birthDate.split('-').map(Number);
    return today.getMonth() + 1 === month && today.getDate() === day;
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700 pb-20 print:p-0 relative">
      {/* HEADER & FILTERS */}
      <div className="flex flex-col xl:flex-row gap-6 items-start xl:items-center print:hidden justify-between w-full">
        <div className="flex flex-col md:flex-row gap-4 w-full xl:w-auto overflow-x-auto no-scrollbar pb-2 md:pb-0">
             <div className="relative flex-1 xl:w-80 group min-w-[280px]">
                <Filter className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-300 group-hover:text-slate-900 transition-colors" size={24} />
                <input placeholder={isDemoMode ? "Müşteri Ara..." : "Bulut Arama (İsim Giriniz)..."} value={filter} onChange={handleSearchChange} className="w-full pl-16 p-4 md:p-6 bg-white border border-slate-100 rounded-[2.5rem] outline-none font-black shadow-sm focus:ring-4 focus:ring-slate-100 transition-all text-base md:text-xl" />
                {isLoadingCustomers && <Loader2 className="absolute right-6 top-1/2 -translate-y-1/2 animate-spin text-slate-400" size={24} />}
            </div>
            <div className="flex gap-2 bg-white p-2 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-x-auto no-scrollbar w-full md:w-auto">
                <FilterButton label="Liste" active={viewMode === 'LIST'} onClick={() => setViewMode('LIST')} icon={User} />
                <FilterButton label="Segmentasyon" active={viewMode === 'SEGMENTS'} onClick={() => setViewMode('SEGMENTS')} icon={BrainCircuit} />
                <FilterButton label="VIP Dashboard" active={viewMode === 'VIP_DASHBOARD'} onClick={() => setViewMode('VIP_DASHBOARD')} icon={Star} />
                <FilterButton label={`Talepler (${pendingRequests.length})`} active={viewMode === 'REQUESTS'} onClick={() => setViewMode('REQUESTS')} icon={UserCheck} alert={pendingRequests.length > 0} />
            </div>
            {viewMode === 'LIST' && (
                <div className="flex gap-2 bg-white p-2 rounded-[2.5rem] border border-slate-100 shadow-sm overflow-x-auto no-scrollbar w-full md:w-auto">
                    <FilterButton label="Tümü" active={filterMode === 'ALL'} onClick={() => setFilterMode('ALL')} icon={User} />
                    <FilterButton label={`Bakım Alarmı (${dueCount})`} active={filterMode === 'DUE_FOR_VISIT'} onClick={() => setFilterMode('DUE_FOR_VISIT')} icon={CalendarClock} alert />
                    <FilterButton label="Uyuyanlar (30+ Gün)" active={filterMode === 'INACTIVE'} onClick={() => setFilterMode('INACTIVE')} icon={History} />
                    <FilterButton label="Paketsizler" active={filterMode === 'NO_PACKAGE'} onClick={() => setFilterMode('NO_PACKAGE')} icon={AlertCircle} />
                    <FilterButton label="Bu Ay Doğanlar" active={filterMode === 'BIRTHDAYS'} onClick={() => setFilterMode('BIRTHDAYS')} icon={Gift} />
                </div>
            )}
        </div>
        <div className="flex gap-2 md:gap-4 overflow-x-auto no-scrollbar w-full xl:w-auto pb-2 xl:pb-0">
            <button onClick={() => setIsSelectionMode(!isSelectionMode)} className={`p-4 md:p-6 rounded-[2.5rem] transition-all shadow-xl font-black text-xs md:text-sm uppercase flex items-center gap-2 whitespace-nowrap ${isSelectionMode ? 'bg-indigo-600 text-white' : 'bg-white text-slate-600 border border-slate-100 hover:border-indigo-200'}`}>{isSelectionMode ? <CheckSquare size={20} className="md:w-6 md:h-6"/> : <Square size={20} className="md:w-6 md:h-6"/>} Seç</button>
            <button onClick={exportToCSV} className="p-4 md:p-6 bg-emerald-50 text-emerald-600 rounded-[2.5rem] hover:bg-emerald-600 hover:text-white transition-all shadow-xl shrink-0"><FileSpreadsheet size={20} className="md:w-7 md:h-7" /></button>
            <button onClick={handlePrint} className="p-4 md:p-6 bg-slate-100 text-slate-600 rounded-[2.5rem] hover:bg-slate-900 hover:text-white transition-all shadow-xl shrink-0"><Printer size={20} className="md:w-7 md:h-7" /></button>
            {isManager && (
              <>
                <button onClick={() => setShowQuickModal(true)} className="bg-emerald-500 text-white px-4 md:px-8 py-4 md:py-7 rounded-[2.5rem] font-black flex items-center gap-2 md:gap-3 shadow-2xl hover:scale-105 transition-all text-sm md:text-lg whitespace-nowrap shrink-0"><Zap size={20} className="md:w-7 md:h-7" /> Hızlı Kayıt</button>
                <button onClick={() => handleOpenEdit(null)} className="bg-slate-900 text-white px-4 md:px-8 py-4 md:py-7 rounded-[2.5rem] font-black flex items-center gap-2 md:gap-3 shadow-2xl hover:scale-105 transition-all text-sm md:text-lg whitespace-nowrap shrink-0"><Plus size={20} className="md:w-7 md:h-7" /> Detaylı Kayıt</button>
              </>
            )}
        </div>
      </div>

      {viewMode === 'VIP_DASHBOARD' ? (
          <div className="space-y-10 animate-in fade-in zoom-in-95 duration-700">
              {/* VIP Hero Section */}
              <div className="relative h-[400px] rounded-[4rem] overflow-hidden group">
                  <img 
                    src="https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=2070&auto=format&fit=crop" 
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
                    alt="VIP Background"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 p-6 md:p-16 w-full flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                      <div className="max-w-2xl">
                          <div className="flex items-center gap-4 mb-4 md:mb-6">
                              <span className="px-4 py-1 bg-amber-500 text-white text-[10px] font-black uppercase tracking-[0.3em] rounded-full">Elite Tier</span>
                              <span className="text-white/60 text-xs font-bold uppercase tracking-widest hidden sm:inline">VIP Müşteri Yönetimi</span>
                          </div>
              <h2 className="text-4xl md:text-7xl font-bodoni text-white italic tracking-tighter leading-none mb-4 md:mb-6 uppercase">VIP <span className="gold-gradient">CONCIERGE</span></h2>
              <p className="text-sm md:text-xl text-slate-300 font-light leading-relaxed">Luxury management for your most esteemed clientel. Personalized, proactive, and peerless.</p>
          </div>
          <div className="flex gap-4 md:gap-6 w-full md:w-auto overflow-x-auto no-scrollbar pb-2 md:pb-0">
              <div className="glass-dark p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] text-center min-w-[120px] md:min-w-[160px]">
                  <p className="text-[8px] md:text-[10px] font-black text-amber-400 uppercase tracking-widest mb-2">VIP Count</p>
                  <p className="text-2xl md:text-4xl font-bodoni text-white">{enrichedCustomers.filter(c => c.tier === 'BLACK_VIP' || c.tier === 'PLATINUM').length}</p>
              </div>
              <div className="glass-dark p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] text-center min-w-[120px] md:min-w-[160px]">
                  <p className="text-[8px] md:text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">VIP Turnover</p>
                  <p className="text-2xl md:text-4xl font-bodoni text-white">{(enrichedCustomers.filter(c => c.tier === 'BLACK_VIP' || c.tier === 'PLATINUM').reduce((acc, c) => acc + (c.dna?.totalSpent || 0), 0) / 1000).toFixed(1)}K</p>
              </div>
          </div>
                  </div>
              </div>

              {/* VIP Customer Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-10">
                  {enrichedCustomers.filter(c => c.tier === 'BLACK_VIP' || c.tier === 'PLATINUM').map((customer, idx) => (
                      <motion.div 
                        key={customer.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-slate-900 rounded-[3rem] md:rounded-[4rem] p-6 md:p-10 border border-white/10 relative overflow-hidden group hover:border-amber-500/50 transition-all duration-500"
                      >
                          <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity"><Star size={120} className="text-amber-500" /></div>
                          
                          <div className="flex justify-between items-start mb-10">
                              <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-[2rem] flex items-center justify-center text-white shadow-2xl group-hover:rotate-12 transition-transform duration-500">
                                  <User size={40} />
                              </div>
                              <div className="text-right">
                                  <span className="px-4 py-1 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-full text-[10px] font-black uppercase tracking-widest">{customer.tier}</span>
                                  <p className="text-white font-black text-2xl mt-2 tracking-tighter">{(customer.dna?.totalSpent || 0).toLocaleString()} TL</p>
                              </div>
                          </div>

                          <h3 className="text-3xl font-black text-white italic tracking-tighter mb-2">{customer.fullName}</h3>
                          <p className="text-slate-400 text-sm font-bold tracking-widest mb-8">{customer.phone}</p>

                          <div className="grid grid-cols-2 gap-4 mb-10">
                              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Son Ziyaret</p>
                                  <p className="text-white font-bold text-sm">{customer.daysSinceLastVisit === -1 ? 'Ziyaret Yok' : `${customer.daysSinceLastVisit} Gün Önce`}</p>
                              </div>
                              <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                                  <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Sadakat Puanı</p>
                                  <p className="text-white font-bold text-sm">{customer.dna.loyaltyPuan} Puan</p>
                              </div>
                          </div>

                          <div className="flex gap-3">
                              <button onClick={() => setShowCardModal(customer)} className="flex-1 py-4 bg-white text-slate-900 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:bg-amber-400 transition-all">Detaylı Profil</button>
                              <button onClick={() => sendWhatsApp(customer as any, 'PROMO')} className="px-6 py-4 bg-white/10 text-white rounded-2xl hover:bg-white/20 transition-all"><MessageCircle size={20}/></button>
                              <button onClick={() => handleStartCall(customer as any)} className="px-6 py-4 bg-white/10 text-white rounded-2xl hover:bg-white/20 transition-all"><Video size={20}/></button>
                          </div>
                      </motion.div>
                  ))}
              </div>
          </div>
      ) : viewMode === 'SEGMENTS' ? (
          <div className="space-y-10 animate-in slide-in-from-bottom-10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <SegmentCard title="Şampiyonlar" count={segments.champions.length} icon={Trophy} color="bg-amber-50 text-amber-600 border-amber-100" desc="Sık gelen ve çok harcayanlar" onAction={(a) => handleSegmentAction('champions', a)} />
                  <SegmentCard title="Sadık Müşteriler" count={segments.loyal.length} icon={Heart} color="bg-rose-50 text-rose-600 border-rose-100" desc="Ziyaret sıklığı yüksek olanlar" onAction={(a) => handleSegmentAction('loyal', a)} />
                  <SegmentCard title="Büyük Harcayanlar" count={segments.bigSpenders.length} icon={Banknote} color="bg-emerald-50 text-emerald-600 border-emerald-100" desc="Toplam harcaması yüksek" onAction={(a) => handleSegmentAction('bigSpenders', a)} />
                  <SegmentCard title="Yeni Katılanlar" count={segments.new.length} icon={Sparkles} color="bg-indigo-50 text-indigo-600 border-indigo-100" desc="Son 30 günde katılanlar" onAction={(a) => handleSegmentAction('new', a)} />
                  <SegmentCard title="Risk Altında" count={segments.atRisk.length} icon={AlertTriangle} color="bg-orange-50 text-orange-600 border-orange-100" desc="60-90 gündür gelmeyenler" onAction={(a) => handleSegmentAction('atRisk', a)} />
                  <SegmentCard title="Kaybedilenler" count={segments.lost.length} icon={Ghost} color="bg-slate-50 text-slate-600 border-slate-100" desc="90+ gündür gelmeyenler" onAction={(a) => handleSegmentAction('lost', a)} />
                  <SegmentCard title="Bakım Zamanı" count={segments.needsAttention.length} icon={Clock} color="bg-cyan-50 text-cyan-600 border-cyan-100" desc="Periyodik bakım zamanı gelenler" onAction={(a) => handleSegmentAction('needsAttention', a)} />
              </div>
              
              <div className="bg-slate-900 rounded-[2rem] md:rounded-[3rem] p-6 md:p-12 text-white relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-6 md:p-12 opacity-10"><BrainCircuit size={120} className="md:w-[200px] md:h-[200px]" /></div>
                  <div className="relative z-10 max-w-2xl">
                      <h3 className="text-2xl md:text-3xl font-black italic tracking-tighter mb-2 md:mb-4">Yapay Zeka Önerisi</h3>
                      <p className="text-base md:text-lg text-slate-300 mb-6 md:mb-8">Şampiyonlar segmentindeki müşterilerinizin %40'ı son 2 haftada ziyaret etmedi. Onlara özel "VIP Bakım Paketi" teklifi sunarak geri kazanabilirsiniz.</p>
                      <button onClick={() => handleSegmentAction('champions', 'WHATSAPP')} className="px-6 md:px-8 py-3 md:py-4 bg-white text-slate-900 rounded-xl md:rounded-2xl font-black uppercase text-sm md:text-base tracking-widest hover:bg-emerald-400 transition-all shadow-xl">Kampanya Başlat</button>
                  </div>
              </div>
          </div>
      ) : viewMode === 'REQUESTS' ? (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-10">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-black italic tracking-tighter text-slate-900 uppercase">Kayıt Talepleri</h2>
                    <p className="text-slate-500 font-bold uppercase tracking-widest text-xs mt-2">Onay bekleyen müşteri başvuruları</p>
                </div>
            </div>

            {pendingRequests.length === 0 ? (
                <div className="bg-white rounded-[3rem] p-20 text-center border-2 border-dashed border-slate-100">
                    <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-300">
                        <UserCheck size={48} />
                    </div>
                    <p className="text-xl font-black italic text-slate-400">Bekleyen kayıt talebi bulunmuyor.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {pendingRequests.map((notif, idx) => (
                        <motion.div 
                            key={notif.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden group hover:border-indigo-200 transition-all"
                        >
                            <div className="p-8 space-y-6">
                                <div className="flex justify-between items-start">
                                    <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                                        <User size={32} />
                                    </div>
                                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 bg-slate-50 px-3 py-1 rounded-full">Yeni Başvuru</span>
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-slate-900 italic tracking-tighter leading-tight uppercase">{notif.title.replace('Yeni Kayıt: ', '')}</h3>
                                    <p className="text-slate-500 font-bold text-sm mt-1">{notif.message}</p>
                                    <p className="text-[10px] font-bold text-slate-400 mt-4 uppercase tracking-widest flex items-center gap-2">
                                        <Clock size={12} /> {new Date(notif.timestamp).toLocaleString('tr-TR')}
                                    </p>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button 
                                        onClick={() => handleRegistrationAction(notif, 'APPROVE')}
                                        className="flex-1 py-4 bg-emerald-500 text-white rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-emerald-600 transition-all shadow-lg flex items-center justify-center gap-2"
                                    >
                                        <CheckCircle2 size={16} /> ONAYLA
                                    </button>
                                    <button 
                                        onClick={() => handleRegistrationAction(notif, 'REJECT')}
                                        className="flex-1 py-4 bg-white border border-rose-100 text-rose-500 rounded-xl font-black uppercase text-[10px] tracking-widest hover:bg-rose-50 transition-all flex items-center justify-center gap-2"
                                    >
                                        <X size={16} /> REDDET
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
      ) : (
        <>
          {isSelectionMode && (
              <div className="sticky top-2 z-20 flex flex-col md:flex-row justify-between items-center bg-slate-900 text-white p-4 rounded-[2rem] shadow-2xl animate-in slide-in-from-top-5 mx-2 md:mx-4 gap-4 md:gap-0">
                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-start">
                      <button onClick={selectAll} className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-xl hover:bg-white/20 transition-all text-sm font-bold"><CheckCircle2 size={16}/> <span className="hidden sm:inline">{selectedCustomerIds.size === filtered.length ? 'Hepsini Bırak' : 'Hepsini Seç'}</span></button>
                      <span className="font-black text-base md:text-lg">{selectedCustomerIds.size} Seçildi</span>
                      <button onClick={() => setIsSelectionMode(false)} className="p-2 md:p-3 bg-white/10 rounded-full hover:bg-rose-500 transition-all md:hidden"><X size={16}/></button>
                  </div>
                  <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto no-scrollbar pb-2 md:pb-0">
                      <button onClick={handleBulkCopyNumbers} className="flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 bg-emerald-500 text-white rounded-xl font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-emerald-600 transition-all shadow-lg whitespace-nowrap"><Copy size={16}/> Numaraları Kopyala</button>
                      <button onClick={() => { if(selectedCustomerIds.size > 0) alert('Toplu mesaj özelliği için WhatsApp Business API entegrasyonu gerekmektedir.'); }} className="flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 bg-indigo-500 text-white rounded-xl font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-indigo-600 transition-all shadow-lg whitespace-nowrap"><Send size={16}/> Toplu Mesaj</button>
                      <button onClick={() => setIsSelectionMode(false)} className="p-3 bg-white/10 rounded-full hover:bg-rose-500 transition-all ml-4 hidden md:block"><X size={20}/></button>
                  </div>
              </div>
          )}

          {/* CUSTOMER CARDS */}
          <motion.div 
            layout
            className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-10"
          >
            {filtered.map((customer, idx) => (
              <motion.div 
                 key={customer.id} 
                 layout
                 initial={{ opacity: 0, scale: 0.9 }}
                 animate={{ opacity: 1, scale: 1 }}
                 transition={{ delay: idx * 0.02 }}
                 onContextMenu={(e) => handleContextMenu(e, customer)}
                 onClick={() => isSelectionMode && toggleSelection(customer.id)}
                 className={`bg-white rounded-[2.5rem] border-2 shadow-2xl overflow-hidden group transition-all duration-500 flex flex-col relative cursor-context-menu hover:-translate-y-3 hover:shadow-[0_40px_80px_-15px_rgba(0,0,0,0.1)] ${isSelectionMode && selectedCustomerIds.has(customer.id) ? 'border-amber-500 scale-[0.98]' : customer.isDue ? 'border-rose-100 ring-4 ring-rose-500/5' : 'border-slate-50 hover:border-amber-200'}`}
              >
                {/* Luxury Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-amber-50/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"></div>
    
                {isSelectionMode && <div className="absolute top-6 right-6 z-20"><div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${selectedCustomerIds.has(customer.id) ? 'bg-amber-500 border-amber-500 text-white shadow-lg' : 'bg-white border-slate-200 text-transparent'}`}><CheckCircle2 size={18} /></div></div>}
                
                {isManager && (
                  <div className="absolute top-8 right-16 z-20 flex gap-2">
                    {confirmingDelete?.id === customer.id ? (
                        <div className="flex gap-2 animate-in slide-in-from-right-4">
                            <button 
                                onClick={(e) => { e.stopPropagation(); deleteData(customer.id, 'CUSTOMER'); setConfirmingDelete(null); }}
                                className="p-3 bg-rose-500 text-white rounded-xl shadow-xl flex items-center gap-2 text-[10px] font-black"
                            >
                                <Trash2 size={14} /> SİL
                            </button>
                            <button 
                                onClick={(e) => { e.stopPropagation(); setConfirmingDelete(null); }}
                                className="p-3 bg-white text-slate-900 rounded-xl shadow-xl border border-slate-200"
                            >
                                <X size={14} />
                            </button>
                        </div>
                    ) : (
                        <button 
                            onClick={(e) => { e.stopPropagation(); setConfirmingDelete({id: customer.id, type: 'CUSTOMER'}); }}
                            className="p-3 bg-white/10 backdrop-blur-md text-rose-500 rounded-full border border-rose-100 hover:bg-rose-500 hover:text-white transition-all shadow-lg"
                        >
                            <Trash2 size={16} />
                        </button>
                    )}
                  </div>
                )}
                
                {customer.isDue ? (
                   <div className="absolute top-0 left-0 w-full bg-rose-500 text-white py-2 text-center text-[10px] font-black uppercase tracking-[0.3em] z-20 shadow-lg uppercase">⚠️ Bakım Zamanı Geçti ({customer.daysSinceLastVisit} Gün)</div>
                ) : (
                   customer.daysSinceLastVisit !== -1 && <div className="absolute top-8 right-8 bg-black/5 backdrop-blur-md text-slate-900 px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-2 z-10 border border-black/5"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Aktif</div>
                )}
                
                <div className="p-8 md:p-10 space-y-8 flex-1 mt-6 relative z-10">
                  <div className="flex justify-between items-start">
                    <button 
                        onClick={(e) => { e.stopPropagation(); setShowCardModal(customer); setCrmActiveTab('OVERVIEW'); }} 
                        className="group/avatar relative"
                    >
                      <div className={`w-20 h-20 md:w-24 md:h-24 rounded-full p-1 border-2 transition-all duration-700 group-hover/avatar:scale-105 group-hover/avatar:rotate-6 ${customer.tier === MembershipTier.BLACK_VIP ? 'border-slate-900 bg-slate-900 shadow-2xl' : customer.tier === MembershipTier.PLATINUM ? 'border-amber-400 bg-amber-500 shadow-amber-500/20' : 'border-slate-200 bg-slate-100 shadow-xl'}`}>
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
                           {customer.gallery?.length > 0 ? (
                             <img src={customer.gallery[0]} className="w-full h-full object-cover" />
                           ) : (
                             <User size={30} className={customer.tier === MembershipTier.BLACK_VIP ? 'text-slate-900' : 'text-slate-300'} />
                           )}
                        </div>
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-white p-1.5 rounded-full shadow-lg border border-slate-100 group-hover/avatar:scale-110 transition-all">
                        {customer.tier === MembershipTier.BLACK_VIP ? <Trophy size={14} className="text-slate-900" /> : <Star size={14} className="text-amber-500 fill-amber-500" />}
                      </div>
                    </button>
                    
                    <div className="text-right">
                       <span className={`loyalty-status-card px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border shadow-sm relative transition-all duration-500 ${
                         customer.tier === MembershipTier.BLACK_VIP ? 'bg-slate-900 border-slate-800 text-amber-400 shadow-amber-500/10' : 
                         customer.tier === MembershipTier.PLATINUM ? 'bg-amber-100 border-amber-300 text-amber-800' : 
                         customer.tier === MembershipTier.GOLD ? 'bg-amber-50 border-amber-200 text-amber-700' :
                         customer.tier === MembershipTier.SILVER ? 'bg-slate-100 border-slate-200 text-slate-700' :
                         'bg-amber-900/10 border-amber-800/20 text-amber-800'
                       }`}>
                         <Sparkles size={11} className="mr-1 inline-block text-amber-400 animate-pulse" />
                         {customer.tier}
                       </span>
                       <div className="mt-4 flex flex-col items-end gap-1">
                          <p className="text-3xl font-bodoni text-slate-900 italic tracking-tighter uppercase">₺{(customer.dna?.totalSpent || 0).toLocaleString()}</p>
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">TOPLAM CİRO</p>
                       </div>
                    </div>
                  </div>
    
                  <div className="space-y-2">
                    <h3 className="text-3xl font-bodoni text-slate-900 tracking-tighter leading-tight group-hover:text-amber-600 transition-colors uppercase">{customer.fullName}</h3>
                    <div className="flex items-center gap-2 text-slate-500">
                      <Phone size={14} className="text-amber-500" />
                      <span className="text-xs font-bold font-mono tracking-wider">{customer.phone}</span>
                    </div>
                  </div>
    
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-5 rounded-3xl bg-slate-50/50 border border-slate-100/50 hover:bg-white hover:shadow-xl transition-all duration-500 group/item">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 group-hover/item:text-amber-500 transition-colors">SADAKAT PUAN</p>
                      <div className="flex items-center gap-2">
                         <span className="text-xl font-bodoni text-slate-900">{customer.dna.loyaltyPuan}</span>
                         <Star size={12} className="text-amber-500 fill-amber-500 animate-spin-slow" />
                      </div>
                    </div>
                    <div className="p-5 rounded-3xl bg-slate-50/50 border border-slate-100/50 hover:bg-white hover:shadow-xl transition-all duration-500 group/item">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1 group-hover/item:text-amber-500 transition-colors">PAKETLER</p>
                      <div className="flex items-center gap-2">
                         <span className="text-xl font-bodoni text-slate-900">{customer.packages?.reduce((acc: number, p: any) => acc + p.remainingSessions, 0) || 0}</span>
                         <Package size={12} className="text-indigo-500" />
                      </div>
                    </div>
                  </div>
                </div>
    
                <div className="p-6 md:p-8 bg-slate-50/30 flex gap-3 border-t border-slate-100">
                  <button 
                    onClick={() => handleOpenEdit(customer)}
                    className="flex-1 py-4 bg-white border border-slate-200 text-slate-900 rounded-2xl font-black uppercase text-[10px] tracking-widest hover:border-slate-900 hover:shadow-xl transition-all flex items-center justify-center gap-2"
                  >
                    <Edit size={14} /> PROFİL
                  </button>
                  <button 
                    onClick={() => sendWhatsApp(customer as any, 'REMINDER')}
                    className="w-14 h-14 bg-emerald-500 text-white rounded-2xl flex items-center justify-center hover:bg-emerald-600 hover:shadow-[0_10px_20px_-5px_rgba(16,185,129,0.3)] hover:-translate-y-1 transition-all"
                  >
                    <MessageCircle size={20} />
                  </button>
                  <button 
                    onClick={() => initiateCall(customer.id, 'VIDEO')}
                    className="w-14 h-14 bg-slate-900 text-white rounded-2xl flex items-center justify-center hover:bg-black hover:shadow-[0_10px_20px_-5px_rgba(15,23,42,0.3)] hover:-translate-y-1 transition-all"
                  >
                    <Video size={20} />
                  </button>
                  {isManager && (
                    <button 
                      onClick={(e) => { e.stopPropagation(); if(confirm('Müşteriyi silmek istediğinize emin misiniz?')) deleteData(customer.id, 'CUSTOMER'); }}
                      className="w-14 h-14 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all border border-rose-100"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </>
      )}

      {contextMenu.visible && contextMenu.customer && (
        <div className="fixed z-[999] bg-slate-900 text-white p-2 rounded-3xl shadow-[0_32px_64px_-15px_rgba(0,0,0,0.5)] min-w-[240px] animate-in zoom-in-95 border border-white/10" style={{ top: contextMenu.y, left: contextMenu.x }}>
           <div className="px-5 py-4 border-b border-white/10 mb-2">
             <p className="font-black italic truncate text-lg tracking-tighter text-amber-400">{contextMenu.customer.fullName}</p>
             <p className="text-[10px] text-slate-400 uppercase tracking-[0.2em] font-bold">VIP Hızlı İşlemler</p>
           </div>
           
           <div className="space-y-1">
             <button onClick={() => sendWhatsApp(contextMenu.customer as any, 'REMINDER')} className="w-full text-left px-5 py-3 hover:bg-white/10 rounded-2xl flex items-center gap-4 text-sm font-bold transition-all text-emerald-400">
               <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center"><MessageCircle size={18} /></div>
               WhatsApp
             </button>
             
             <button onClick={() => handleStartCall(contextMenu.customer as any)} className="w-full text-left px-5 py-3 hover:bg-white/10 rounded-2xl flex items-center gap-4 text-sm font-bold transition-all text-indigo-400">
               <div className="w-8 h-8 rounded-lg bg-indigo-500/20 flex items-center justify-center"><Video size={18} /></div>
               Görüntülü Ara
             </button>
             
             <button onClick={() => { setShowCardModal(contextMenu.customer); setCrmActiveTab('OVERVIEW'); }} className="w-full text-left px-5 py-3 hover:bg-white/10 rounded-2xl flex items-center gap-4 text-sm font-bold transition-all text-white">
               <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center"><CreditCard size={18} /></div>
               Dijital Kart
             </button>
             
             <button onClick={() => { setShowLoyaltyStampModal(contextMenu.customer); }} className="w-full text-left px-5 py-3 hover:bg-white/10 rounded-2xl flex items-center gap-4 text-sm font-bold transition-all text-amber-400">
               <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center"><Stamp size={18} /></div>
               Damga Bas
             </button>
           </div>

           <div className="h-px bg-white/10 my-3 mx-2"></div>
           
           <button onClick={() => { handleOpenEdit(contextMenu.customer); }} className="w-full text-left px-5 py-3 hover:bg-white/10 rounded-2xl flex items-center gap-4 text-sm font-bold transition-all text-slate-300">
             <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center"><Edit size={18} /></div>
             Bilgileri Düzenle
           </button>

           {isManager && (
             <div className="mt-2 pt-2 border-t border-white/10">
               {confirmingDelete?.id === contextMenu.customer!.id ? (
                   <div className="px-5 py-4 bg-rose-500/20 rounded-2xl border border-rose-500/30 flex flex-col gap-3 animate-in zoom-in-95">
                       <p className="text-[10px] font-black text-rose-300 uppercase tracking-widest text-center">Emin misiniz?</p>
                       <div className="flex gap-2">
                           <button 
                                onClick={(e) => { 
                                    e.stopPropagation(); 
                                    deleteData(contextMenu.customer!.id, 'CUSTOMER'); 
                                    setContextMenu({...contextMenu, visible: false}); 
                                    setConfirmingDelete(null);
                                }} 
                                className="flex-1 py-3 bg-rose-500 text-white rounded-xl text-xs font-black"
                           >
                               EVET, SİL
                           </button>
                           <button 
                                onClick={(e) => { e.stopPropagation(); setConfirmingDelete(null); }} 
                                className="px-4 py-3 bg-white/10 text-white rounded-xl text-xs font-black"
                           >
                               HAYIR
                           </button>
                       </div>
                   </div>
               ) : (
                   <button 
                        onClick={(e) => { e.stopPropagation(); setConfirmingDelete({id: contextMenu.customer!.id, type: 'CUSTOMER'}); }} 
                        className="w-full text-left px-5 py-4 bg-rose-500 text-white rounded-2xl flex items-center gap-4 text-sm font-black transition-all hover:bg-rose-600 shadow-lg"
                    >
                        <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center"><Trash2 size={18} /></div>
                        MÜŞTERİYİ SİL
                    </button>
               )}
             </div>
           )}
        </div>
      )}

      <AnimatePresence>
        {showGalleryModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-slate-900 w-full max-w-5xl h-[80vh] rounded-[2rem] md:rounded-[3rem] border border-white/10 shadow-3xl flex flex-col relative overflow-hidden"
            >
                <div className="p-6 md:p-8 border-b border-white/10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-0 bg-slate-900/50 backdrop-blur-md z-10">
                    <div><h3 className="text-2xl md:text-3xl font-black text-white italic tracking-tighter flex items-center gap-2 md:gap-3"><Image className="text-rose-500 w-6 h-6 md:w-8 md:h-8"/> Gelişim Galerisi</h3><p className="text-slate-400 font-bold uppercase tracking-widest text-[10px] md:text-xs mt-1">{showGalleryModal.fullName} - Öncesi & Sonrası</p></div>
                    <div className="flex gap-2 md:gap-4 w-full md:w-auto justify-between md:justify-end"><label className={`px-4 md:px-6 py-2 md:py-3 bg-emerald-500 text-white rounded-xl md:rounded-2xl font-black uppercase text-[10px] md:text-xs tracking-widest transition-all ${isUploading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-emerald-600 cursor-pointer shadow-lg hover:scale-105 active:scale-95'} flex items-center gap-2`}><Camera size={16}/> <span className="hidden sm:inline">{isUploading ? 'Yükleniyor...' : 'Medya Ekle'}</span><span className="sm:hidden">{isUploading ? '...' : 'Ekle'}</span><input type="file" accept="image/*,video/*" className="hidden" onChange={handleGalleryUpload} disabled={isUploading}/></label><button onClick={() => setShowGalleryModal(null)} className="p-2 md:p-3 bg-white/10 text-white rounded-full hover:bg-rose-500 transition-all"><X size={20}/></button></div>
                </div>
                <div className="flex-1 overflow-y-auto p-8 bg-[#0b1120] no-scrollbar">
                    {(!showGalleryModal.gallery || showGalleryModal.gallery.length === 0) ? <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-4 opacity-50"><Image size={64} /><p className="font-black text-xl italic">Henüz medya yüklenmemiş.</p></div> : 
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">{showGalleryModal.gallery.map((mediaUrl, idx) => {
                            const isVideo = /\.(mp4|webm|ogg|mov)(?:\?|$)/i.test(mediaUrl) || mediaUrl.includes('video');
                            return (
                            <div key={idx} className="aspect-square rounded-[2rem] overflow-hidden relative group border border-white/5 bg-slate-800 shadow-xl">
                                {isVideo ? (
                                    <video src={mediaUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" muted loop playsInline onMouseOver={e => (e.target as HTMLVideoElement).play()} onMouseOut={e => (e.target as HTMLVideoElement).pause()} />
                                ) : (
                                    <img src={mediaUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                )}
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-sm">
                                    <button onClick={() => window.open(mediaUrl, '_blank')} className="p-3 bg-white/20 text-white rounded-full hover:bg-white/40 transition-all" title="Büyüt">
                                        <Eye size={20}/>
                                    </button>
                                    {confirmingPhotoIndex === idx ? (
                                        <div className="flex gap-2 animate-in zoom-in-95">
                                            <button onClick={(e) => { e.stopPropagation(); handleDeletePhoto(idx); setConfirmingPhotoIndex(null); }} className="p-3 bg-rose-500 text-white rounded-full hover:bg-rose-600 shadow-xl" title="Onayla">
                                                <CheckCircle2 size={20}/>
                                            </button>
                                            <button onClick={(e) => { e.stopPropagation(); setConfirmingPhotoIndex(null); }} className="p-3 bg-white/20 text-white rounded-full hover:bg-white/40" title="Vazgeç">
                                                <X size={20}/>
                                            </button>
                                        </div>
                                    ) : (
                                        <button onClick={(e) => { e.stopPropagation(); setConfirmingPhotoIndex(idx); }} className="p-3 bg-white/20 text-white rounded-full hover:bg-rose-500 transition-all" title="Sil">
                                            <Trash2 size={20}/>
                                        </button>
                                    )}
                                </div><div className="absolute bottom-4 left-4 bg-black/60 px-3 py-1 rounded-lg text-[9px] font-black text-white uppercase tracking-widest backdrop-blur-md border border-white/10">Medya #{idx + 1}</div>
                            </div>
                        )})}</div>
                    }
                </div>
            </motion.div>
          </div>
        )}
        {showLoyaltyStampModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/90 backdrop-blur-xl p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-slate-900 border border-white/10 w-full max-w-2xl rounded-[2rem] md:rounded-[4rem] p-6 md:p-12 shadow-3xl relative overflow-hidden max-h-[90vh] overflow-y-auto"
            >
                <button onClick={() => setShowLoyaltyStampModal(null)} className="absolute top-4 md:top-10 right-4 md:right-10 p-3 md:p-4 bg-white/10 text-white rounded-full hover:bg-rose-500 transition-all z-20"><X size={20}/></button>
                <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-amber-400 via-rose-500 to-indigo-600"></div>
                <div className="text-center mb-8 md:mb-12 mt-8 md:mt-0"><div className="w-16 h-16 md:w-24 md:h-24 mx-auto bg-amber-500/20 text-amber-500 rounded-[1.5rem] md:rounded-[2.5rem] flex items-center justify-center mb-4 md:mb-6 shadow-xl border border-amber-500/20"><Stamp size={32} className="md:w-12 md:h-12" /></div><h3 className="text-2xl md:text-4xl font-black italic tracking-tighter text-white">Damga Terminali</h3><p className="text-slate-400 font-bold uppercase tracking-widest mt-2 text-[10px] md:text-sm">{showLoyaltyStampModal.fullName}</p></div>
                <div className="space-y-6 md:space-y-8">
                    {['skinCare', 'nail'].map((cat: 'skinCare' | 'nail') => {
                        const current = showLoyaltyStampModal.loyaltyStamps?.[cat] || 0;
                        const isRewardAvailable = current === 6; 
                        return (
                            <div key={cat} className="bg-white/5 border border-white/10 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] relative overflow-hidden group hover:border-white/20 transition-all">
                                {isRewardAvailable && <div className="absolute inset-0 bg-emerald-500/10 z-0 pointer-events-none animate-pulse"></div>}
                                <div className="relative z-10">
                                    <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4 sm:gap-0"><h4 className="text-lg md:text-xl font-black uppercase text-white italic flex items-center gap-2">{cat === 'skinCare' ? <Sparkles className="text-amber-400" /> : <PenTool className="text-rose-400" />}{cat === 'skinCare' ? 'Cilt Bakımı' : 'Nail Art'}</h4><div className="flex items-center gap-2 md:gap-4 bg-black/30 p-1 md:p-2 rounded-full border border-white/10"><button onClick={() => updateStampCount(showLoyaltyStampModal.id, cat, -1)} className="w-8 h-8 md:w-10 md:h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-rose-500 text-white transition-all"><Minus size={14} className="md:w-4 md:h-4"/></button><span className="text-lg md:text-xl font-black text-white min-w-[24px] md:min-w-[30px] text-center">{current}</span><button onClick={() => updateStampCount(showLoyaltyStampModal.id, cat, 1)} className="w-8 h-8 md:w-10 md:h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-emerald-500 text-white transition-all"><Plus size={14} className="md:w-4 md:h-4"/></button></div></div>
                                    <div className="flex justify-between gap-1 sm:gap-3 mb-6">{[1, 2, 3, 4, 5, 6].map(idx => { const filled = idx <= current; const isGiftSlot = idx === 6; return (<div key={idx} className={`w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 rounded-full flex items-center justify-center border transition-all duration-500 ${filled ? (isGiftSlot ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-500/50' : 'bg-white text-black border-white') : (isGiftSlot ? 'border-dashed border-amber-500/50 text-amber-500' : 'border-white/20 bg-transparent text-white/20')}`}>{isGiftSlot ? <GiftIcon filled={filled} /> : (filled ? <CheckCircle2 size={16} className="sm:w-5 sm:h-5" /> : <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-current rounded-full"></div>)}</div>)})}</div>
                                    {isRewardAvailable ? <button onClick={() => resetStampCard(showLoyaltyStampModal.id, cat)} className="w-full py-4 bg-emerald-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-emerald-400 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"><Gift size={16}/> Ödülü Ver & Sıfırla</button> : <p className="text-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">Hediye için {6 - current} işlem kaldı.</p>}
                                </div>
                            </div>
                        )
                    })}
                </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showCardModal && displayCustomer && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/80 backdrop-blur-xl p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-6xl h-[90vh] md:h-[85vh] rounded-[2rem] md:rounded-[4rem] shadow-3xl overflow-hidden flex flex-col relative border border-white/20"
            >
              <button onClick={() => setShowCardModal(null)} className="absolute top-4 md:top-8 right-4 md:right-8 p-3 md:p-4 bg-slate-100 rounded-full hover:bg-slate-900 hover:text-white transition-all z-20"><X size={20}/></button>
              <div className="flex flex-col md:grid md:grid-cols-12 h-full">
                 <div className="w-full md:col-span-3 bg-slate-50 border-b md:border-b-0 md:border-r border-slate-100 p-6 md:p-8 flex flex-col shrink-0">
                    <div className="text-center mb-6 md:mb-10 flex flex-row md:flex-col items-center md:items-stretch gap-4 md:gap-0">
                        <div className="w-16 h-16 md:w-24 md:h-24 md:mx-auto bg-slate-900 text-white rounded-[1.5rem] md:rounded-[2.5rem] flex items-center justify-center text-2xl md:text-3xl font-black shadow-xl md:mb-4 shrink-0">{displayCustomer.fullName.charAt(0)}</div>
                        <div className="text-left md:text-center">
                            <h3 className="text-lg md:text-xl font-black text-slate-900 italic leading-tight">{displayCustomer.fullName}</h3>
                            <div className="mt-1 flex items-center justify-start md:justify-center">
                               <span className={`loyalty-status-card px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border shadow-sm ${
                                 displayCustomer.tier === MembershipTier.BLACK_VIP ? 'bg-slate-900 border-slate-800 text-amber-400' : 
                                 displayCustomer.tier === MembershipTier.PLATINUM ? 'bg-amber-100 border-amber-300 text-amber-800' : 
                                 displayCustomer.tier === MembershipTier.GOLD ? 'bg-amber-50 border-amber-200 text-amber-700' :
                                 'bg-slate-100 border-slate-200 text-slate-700'
                               }`}>
                                 <Crown size={12} className="mr-1 inline-block text-amber-400" />
                                 {displayCustomer.tier} Member
                               </span>
                             </div>
                        </div>
                    </div>
                    <div className="flex flex-row md:flex-col overflow-x-auto md:overflow-visible space-x-2 md:space-x-0 md:space-y-2 mb-4 md:mb-10 pb-2 md:pb-0 no-scrollbar">
                        {['OVERVIEW', 'HISTORY', 'APPOINTMENTS', 'ANALYSIS', 'WELLNESS', 'AI_PLANS', 'CONCIERGE', 'PREDICTIVE', 'NOTES', ...(isManager ? ['DANGER'] : [])].map(tab => (
                            <button key={tab} onClick={() => setCrmActiveTab(tab as any)} className={`whitespace-nowrap md:w-full text-left px-4 md:px-6 py-3 md:py-4 rounded-xl md:rounded-2xl font-black text-[10px] md:text-xs uppercase tracking-widest transition-all flex items-center justify-between shrink-0 ${crmActiveTab === tab ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:bg-white hover:text-slate-900'}`}>
                                {tab === 'OVERVIEW' ? 'Genel Bakış' : tab === 'HISTORY' ? 'İşlem Geçmişi' : tab === 'APPOINTMENTS' ? 'Randevular' : tab === 'ANALYSIS' ? 'Vücut Analizi' : tab === 'WELLNESS' ? 'Wellness Planı' : tab === 'AI_PLANS' ? 'AI Planlar' : tab === 'CONCIERGE' ? 'VIP Concierge' : tab === 'PREDICTIVE' ? 'AI Tahminler' : tab === 'DANGER' ? 'Tehlikeli Bölge' : 'Notlar'}
                                {crmActiveTab === tab && <div className="hidden md:block w-2 h-2 bg-emerald-500 rounded-full"></div>}
                            </button>
                        ))}
                    </div>
                    <div className="hidden md:block mt-auto bg-white p-6 rounded-3xl border border-slate-100 shadow-sm text-center"><QrCode className="mx-auto text-slate-900 mb-4" size={64} /><p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Dijital Kimlik</p></div>
                 </div>
                 <div className="w-full md:col-span-9 p-6 md:p-12 overflow-y-auto no-scrollbar bg-white flex-1">
                    {crmActiveTab === 'OVERVIEW' && (
                        <div className="space-y-10 animate-in slide-in-from-right-8">
                            <div className="flex items-center gap-4 mb-6 md:mb-8">
                                <h2 className="text-3xl md:text-4xl font-black italic tracking-tighter text-slate-900">Müşteri Profili</h2>
                                <span className={`px-3 md:px-4 py-1 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest border ${displayCustomer.active ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                                    {displayCustomer.active ? 'Aktif' : 'Pasif'}
                                </span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
                                <div className="bg-indigo-50 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-indigo-100">
                                    <p className="text-[10px] font-black uppercase text-indigo-400 tracking-widest mb-2">Toplam Harcama</p>
                                    <p className="text-3xl md:text-4xl font-black text-indigo-900 tracking-tighter">{(displayCustomer.dna.totalSpent || 0).toLocaleString()} TL</p>
                                </div>
                                <div className="bg-amber-50 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-amber-100">
                                    <p className="text-[10px] font-black uppercase text-amber-400 tracking-widest mb-2">Sadakat Puanı</p>
                                    <p className="text-3xl md:text-4xl font-black text-amber-900 tracking-tighter">{displayCustomer.dna.loyaltyPuan}</p>
                                </div>
                                <div className="bg-slate-900 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-white/10 relative overflow-hidden">
                                    <div className="absolute top-0 right-0 p-6 opacity-20"><Heart className="text-rose-500" /></div>
                                    <p className="text-[10px] font-black uppercase text-slate-500 tracking-widest mb-2">Müşteri Memnuniyeti</p>
                                    <p className="text-3xl md:text-4xl font-black text-white tracking-tighter">%{displayCustomer.dna.sentimentScore || 85}</p>
                                    <div className="mt-4 h-1 w-full bg-white/10 rounded-full overflow-hidden">
                                        <div className="h-full bg-rose-500" style={{ width: `${displayCustomer.dna.sentimentScore || 85}%` }}></div>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10">
                                <div className="space-y-6">
                                    <h4 className="text-xl font-black italic border-b border-slate-100 pb-4">Akıllı Analiz (AI)</h4>
                                    <div className="bg-indigo-900 text-white p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] shadow-2xl relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-6 md:p-8 opacity-10 group-hover:scale-110 transition-transform"><BrainCircuit size={80} className="md:w-[100px] md:h-[100px]" /></div>
                                        <div className="relative z-10">
                                            <div className="flex items-center gap-2 mb-4">
                                                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
                                                <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.3em] text-indigo-300">Canlı Analiz</span>
                                            </div>
                                            <h5 className="text-base md:text-lg font-black italic mb-4">Müşteri Karakteristiği</h5>
                                            <div className="space-y-3 md:space-y-4">
                                                <div className="flex justify-between items-center text-[10px] md:text-xs">
                                                    <span className="font-bold opacity-60">Sadakat Eğilimi</span>
                                                    <span className="font-black text-emerald-400">YÜKSEK (%92)</span>
                                                </div>
                                                <div className="flex justify-between items-center text-[10px] md:text-xs">
                                                    <span className="font-bold opacity-60">Harcama Potansiyeli</span>
                                                    <span className="font-black text-amber-400">PREMIUM</span>
                                                </div>
                                                <div className="flex justify-between items-center text-[10px] md:text-xs">
                                                    <span className="font-bold opacity-60">Churn Riski</span>
                                                    <span className="font-black text-rose-400">ÇOK DÜŞÜK (%4)</span>
                                                </div>
                                            </div>
                                            <div className="mt-6 md:mt-8 pt-4 md:pt-6 border-t border-white/10">
                                                <p className="text-[10px] md:text-xs font-medium italic text-indigo-200">"Bu müşteri kişiselleştirilmiş tekliflere %85 daha hızlı yanıt veriyor. Bir sonraki ziyareti için VIP paket önerisi hazırlayın."</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bg-emerald-50 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-emerald-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0 group cursor-pointer hover:bg-emerald-100 transition-all" onClick={() => setShowOnboarding(displayCustomer)}>
                                        <div className="flex items-center gap-4 md:gap-6">
                                            <div className="w-12 h-12 md:w-16 md:h-16 bg-emerald-500 text-white rounded-xl md:rounded-[1.5rem] flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform shrink-0">
                                                <UserCheck size={24} className="md:w-8 md:h-8" />
                                            </div>
                                            <div>
                                                <h5 className="text-base md:text-lg font-black text-emerald-900 italic">Onboarding Süreci</h5>
                                                <p className="text-[9px] md:text-xs font-bold text-emerald-600 uppercase tracking-widest">Müşteriyi Sisteme Dahil Et</p>
                                            </div>
                                        </div>
                                        <ArrowDown className="text-emerald-400 -rotate-90 hidden sm:block" size={24} />
                                    </div>
                                    
                                    <h4 className="text-xl font-black italic border-b border-slate-100 pb-4">İletişim Bilgileri</h4>
                                    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
                                        <div className="bg-white p-3 rounded-xl shadow-sm"><Phone size={20} className="text-slate-400"/></div>
                                        <div><p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Telefon</p><p className="font-bold text-slate-900">{displayCustomer.phone}</p></div>
                                    </div>
                                    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
                                        <div className="bg-white p-3 rounded-xl shadow-sm"><Coffee size={20} className="text-slate-400"/></div>
                                        <div><p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Favori İçecek</p><p className="font-bold text-slate-900">{displayCustomer.preferences.drink || 'Belirtilmemiş'}</p></div>
                                    </div>
                                </div>
                                <div className="bg-slate-900 rounded-[2rem] md:rounded-[3rem] p-6 md:p-8 text-white relative overflow-hidden"><Sparkles className="absolute top-0 right-0 p-6 md:p-8 text-white opacity-10" size={120} /><h4 className="text-lg md:text-xl font-black italic mb-4 md:mb-6 relative z-10">Üyelik Avantajları</h4><ul className="space-y-3 md:space-y-4 relative z-10"><li className="flex items-center gap-2 md:gap-3 text-xs md:text-sm font-medium opacity-80"><CheckCircle2 size={16} className="text-emerald-400"/> %{displayCustomer.tier === 'BLACK_VIP' ? '20' : displayCustomer.tier === 'PLATINUM' ? '15' : '5'} Daimi İndirim</li><li className="flex items-center gap-2 md:gap-3 text-xs md:text-sm font-medium opacity-80"><CheckCircle2 size={16} className="text-emerald-400"/> Ücretsiz İkramlar</li><li className="flex items-center gap-2 md:gap-3 text-xs md:text-sm font-medium opacity-80"><CheckCircle2 size={16} className="text-emerald-400"/> Öncelikli Randevu</li></ul></div>
                            </div>
                        </div>
                    )}
                    {crmActiveTab === 'HISTORY' && (
                        <div className="space-y-6 md:space-y-8 animate-in slide-in-from-right-8 h-full flex flex-col">
                            {/* Summary Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 shrink-0">
                                 <div className="bg-slate-50 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 flex flex-col justify-center">
                                     <p className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Toplam Harcama</p>
                                     <p className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter">
                                         {(displayCustomer.dna.totalSpent || 0).toLocaleString()} <span className="text-xs md:text-sm text-slate-400 font-bold">TL</span>
                                     </p>
                                 </div>
                                 <div className="bg-slate-50 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 flex flex-col justify-center">
                                     <p className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Toplam Ziyaret</p>
                                     <p className="text-2xl md:text-3xl font-black text-indigo-900 tracking-tighter">
                                         {transactions.filter(t => t.customerId === displayCustomer.id).length} <span className="text-xs md:text-sm text-slate-400 font-bold">Adet</span>
                                     </p>
                                 </div>
                                 <div className="bg-slate-50 p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 flex flex-col justify-center">
                                     <p className="text-[9px] md:text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Ortalama Sepet</p>
                                     <p className="text-2xl md:text-3xl font-black text-emerald-600 tracking-tighter">
                                         {transactions.filter(t => t.customerId === displayCustomer.id).length > 0 
                                            ? Math.round((displayCustomer.dna.totalSpent || 0) / transactions.filter(t => t.customerId === displayCustomer.id).length).toLocaleString() 
                                            : 0} <span className="text-xs md:text-sm text-slate-400 font-bold">TL</span>
                                     </p>
                                 </div>
                            </div>

                            <div className="flex items-center gap-3 md:gap-4 border-b border-slate-100 pb-4">
                                <History className="text-slate-900 w-5 h-5 md:w-6 md:h-6" />
                                <div className="flex-1 flex justify-between items-center"><h2 className="text-xl md:text-2xl font-black italic tracking-tighter text-slate-900">İşlem Dökümü</h2><button aria-label="Müşteriye İşlem Ekle" onClick={() => { setTxForm({ serviceName: services[0]?.name || 'Hizmet İşlemi', price: services[0]?.price || 500, staffId: staff[0]?.id || '', paymentType: 'CARD', notes: '' }); setShowAddTxModal(true); }} className="px-4 py-2 bg-emerald-500 text-white rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-emerald-600 transition-all shadow-md shrink-0"><Plus size={16} /> İşlem Ekle</button></div>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto pr-2 space-y-4 no-scrollbar">
                                {transactions.filter(t => t.customerId === displayCustomer.id).length === 0 ? (
                                    <div className="text-center py-20 text-slate-400 opacity-50 font-bold italic">
                                        Henüz kayıtlı işlem bulunmuyor.
                                    </div>
                                ) : (
                                    transactions.filter(t => t.customerId === displayCustomer.id).sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).map(tx => {
                                        const staffMember = staff.find(s => s.id === tx.staffId);
                                        return (
                                            <div key={tx.id} className="bg-white p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0 hover:shadow-lg transition-all group relative overflow-hidden">
                                                <div className="flex items-center gap-4 md:gap-6 relative z-10 w-full sm:w-auto">
                                                    <div className="w-12 h-12 md:w-16 md:h-16 bg-slate-50 rounded-xl md:rounded-2xl flex flex-col items-center justify-center text-slate-900 border border-slate-100 shadow-sm group-hover:bg-slate-900 group-hover:text-white transition-colors shrink-0">
                                                        <span className="text-[10px] md:text-xs font-black uppercase">{new Date(tx.timestamp).toLocaleString('tr-TR', {month:'short'})}</span>
                                                        <span className="text-lg md:text-xl font-black">{new Date(tx.timestamp).getDate()}</span>
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-black text-slate-900 italic text-base md:text-lg leading-tight mb-1 md:mb-2">{tx.items.map((i:any) => i.name || 'Hizmet').join(', ')}</p>
                                                        <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                                            <span className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg">
                                                                <Receipt size={10}/> {tx.paymentType === 'CASH' ? 'Nakit' : tx.paymentType === 'CARD' ? 'Kredi Kartı' : 'Havale'}
                                                            </span>
                                                            {staffMember && (
                                                                <span className="text-[9px] md:text-[10px] font-bold text-indigo-500 uppercase tracking-widest flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded-lg">
                                                                    <UserCheck size={10}/> {staffMember.name}
                                                                </span>
                                                            )}
                                                            <span className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                                                {new Date(tx.timestamp).toLocaleTimeString('tr-TR', {hour:'2-digit', minute:'2-digit'})}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-left sm:text-right relative z-10 shrink-0 w-full sm:w-auto pl-16 sm:pl-0">
                                                    <p className="text-xl md:text-2xl font-black text-slate-900">{tx.grossRevenue.toLocaleString()} <span className="text-xs md:text-sm font-bold text-slate-400">TL</span></p>
                                                    {tx.rating && (
                                                        <div className="flex justify-start sm:justify-end gap-1 mt-1">
                                                            {[...Array(tx.rating)].map((_, i) => <Star key={i} size={10} className="text-amber-400" fill="currentColor" />)}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    )}
                    {crmActiveTab === 'APPOINTMENTS' && (
                        <div className="space-y-8 animate-in slide-in-from-right-8 h-full flex flex-col">
                            <div className="flex items-center gap-4 border-b border-slate-100 pb-4">
                                <CalendarClock className="text-slate-900" size={24}/>
                                <h2 className="text-2xl font-black italic tracking-tighter text-slate-900">Randevu Geçmişi</h2>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto pr-2 space-y-4 no-scrollbar">
                                {appointments.filter(a => a.customerId === displayCustomer.id).length === 0 ? (
                                    <div className="text-center py-20 text-slate-400 opacity-50 font-bold italic">
                                        Henüz randevu kaydı bulunmuyor.
                                    </div>
                                ) : (
                                    appointments.filter(a => a.customerId === displayCustomer.id).sort((a,b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime()).map(app => {
                                        const service = services.find(s => s.id === app.serviceId);
                                        const staffMember = staff.find(s => s.id === app.staffId);
                                        const isPast = new Date(`${app.date}T${app.time}`) < new Date();
                                        
                                        return (
                                            <div key={app.id} className={`p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0 hover:shadow-lg transition-all group relative overflow-hidden ${isPast ? 'bg-slate-50 border-slate-100 opacity-80' : 'bg-white border-indigo-100 shadow-sm'}`}>
                                                <div className="flex items-center gap-4 md:gap-6 relative z-10 w-full sm:w-auto">
                                                    <div className={`w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl flex flex-col items-center justify-center border shadow-sm shrink-0 ${isPast ? 'bg-slate-100 text-slate-500 border-slate-200' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}`}>
                                                        <span className="text-[10px] md:text-xs font-black uppercase">{new Date(app.date).toLocaleString('tr-TR', {month:'short'})}</span>
                                                        <span className="text-lg md:text-xl font-black">{new Date(app.date).getDate()}</span>
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="font-black text-slate-900 italic text-base md:text-lg leading-tight mb-1 md:mb-2">{service?.name || 'Bilinmeyen Hizmet'}</p>
                                                        <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                                            <span className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-lg">
                                                                <Clock size={10}/> {app.time}
                                                            </span>
                                                            {staffMember && (
                                                                <span className="text-[9px] md:text-[10px] font-bold text-indigo-500 uppercase tracking-widest flex items-center gap-1 bg-indigo-50 px-2 py-1 rounded-lg">
                                                                    <UserCheck size={10}/> {staffMember.name}
                                                                </span>
                                                            )}
                                                            <span className={`text-[9px] md:text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${
                                                                app.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-600' :
                                                                app.status === 'CANCELLED' ? 'bg-rose-100 text-rose-600' :
                                                                app.status === 'CONFIRMED' ? 'bg-indigo-100 text-indigo-600' :
                                                                'bg-amber-100 text-amber-600'
                                                            }`}>
                                                                {app.status === 'COMPLETED' ? 'Tamamlandı' : app.status === 'CANCELLED' ? 'İptal' : app.status === 'CONFIRMED' ? 'Onaylı' : 'Bekliyor'}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                        </div>
                    )}
                    {crmActiveTab === 'ANALYSIS' && (
                        <div className="space-y-6 md:space-y-8 animate-in slide-in-from-right-8 h-full flex flex-col">
                            <h2 className="text-2xl md:text-3xl font-black italic tracking-tighter text-slate-900">Vücut Analizi</h2>
                            {!displayCustomer.bodyAnalysis || displayCustomer.bodyAnalysis.length === 0 ? (
                                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 opacity-50 space-y-4">
                                    <Activity size={48} className="md:w-16 md:h-16" />
                                    <p className="font-black text-lg md:text-xl italic">Analiz verisi bulunamadı.</p>
                                    <button onClick={() => { setShowCardModal(null); setShowDietModal(displayCustomer); }} className="px-4 py-2 md:px-6 md:py-3 bg-slate-900 text-white rounded-xl font-bold uppercase text-[10px] md:text-xs tracking-widest hover:scale-105 transition-transform">Analiz Ekle</button>
                                </div>
                            ) : (
                                <div className="flex-1 flex flex-col">
                                    <div className="h-[200px] md:h-[300px] w-full bg-slate-50 rounded-[1.5rem] md:rounded-[2rem] p-4 md:p-6 border border-slate-100 mb-6 md:mb-8">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <AreaChart data={[...displayCustomer.bodyAnalysis]}>
                                                <defs>
                                                    <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                                                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                                    </linearGradient>
                                                </defs>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                                <XAxis dataKey="date" tickFormatter={(t) => new Date(t).toLocaleDateString('tr-TR', {day:'numeric', month:'short'})} axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                                                <YAxis hide domain={['dataMin - 2', 'dataMax + 2']} />
                                                <Tooltip contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold'}} />
                                                <Area type="monotone" dataKey="weight" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorWeight)" name="Kilo" />
                                                <Area type="monotone" dataKey="fatPercentage" stroke="#f59e0b" strokeWidth={3} fill="none" name="Yağ %" />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="bg-slate-900 text-white p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
                                        <div>
                                            <p className="text-[9px] md:text-[10px] font-black uppercase opacity-60 tracking-widest mb-1">Son Ölçüm</p>
                                            <p className="text-2xl md:text-3xl font-black italic">{new Date(displayCustomer.bodyAnalysis[displayCustomer.bodyAnalysis.length-1].date).toLocaleDateString()}</p>
                                        </div>
                                        <div className="text-left sm:text-right">
                                            <p className="text-[9px] md:text-[10px] font-black uppercase opacity-60 tracking-widest mb-1">Mevcut Kilo</p>
                                            <p className="text-3xl md:text-4xl font-black text-emerald-400">{displayCustomer.bodyAnalysis[displayCustomer.bodyAnalysis.length-1].weight} kg</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {crmActiveTab === 'QUEST' && (
                        <div className="animate-in fade-in slide-in-from-bottom-4">
                            <WellnessQuest customerId={displayCustomer.id} />
                        </div>
                    )}

                    {crmActiveTab === 'BODY_MAP' && (
                        <div className="h-[600px] animate-in fade-in slide-in-from-bottom-4">
                            <BodyMap customerId={displayCustomer.id} />
                        </div>
                    )}

                    {crmActiveTab === 'WELLNESS' && (
                        <div className="space-y-6 md:space-y-8 animate-in slide-in-from-right-8 h-full flex flex-col">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
                                <h2 className="text-2xl md:text-3xl font-black italic tracking-tighter text-slate-900 flex items-center gap-2 md:gap-3"><Heart className="text-rose-500 w-6 h-6 md:w-8 md:h-8" /> Wellness Analizi</h2>
                                <button onClick={async () => {
                                    const advice = await generateWellnessAdvice(displayCustomer.fullName, displayCustomer.history?.map((h:any) => h.serviceName) || []);
                                    alert(`AI Wellness Tavsiyesi:\n\n${advice}`);
                                }} className="w-full sm:w-auto px-6 py-3 md:px-8 md:py-4 bg-slate-900 text-white rounded-xl md:rounded-2xl font-black uppercase text-[9px] md:text-[10px] tracking-[0.2em] hover:bg-indigo-600 transition-all flex items-center justify-center gap-2 md:gap-3 shadow-xl">
                                    <Sparkles size={16} className="text-amber-400" /> AI Tavsiyesi Al
                                </button>
                            </div>
                            {displayCustomer.wellnessPlan ? (
                                <div className="space-y-6 md:space-y-8 overflow-y-auto pr-2 md:pr-4 no-scrollbar pb-10">
                                    <div className="bg-gradient-to-br from-indigo-500 to-indigo-700 p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] text-white shadow-2xl relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 p-6 md:p-10 opacity-10 group-hover:scale-110 transition-transform duration-1000"><Sparkles className="w-20 h-20 md:w-32 md:h-32" /></div>
                                        <h3 className="text-xl md:text-2xl font-black italic mb-2 md:mb-4 relative z-10">{displayCustomer.wellnessPlan.wellnessPlanTitle}</h3>
                                        <p className="text-indigo-100 font-medium leading-relaxed relative z-10 text-sm md:text-base">{displayCustomer.wellnessPlan.introMessage}</p>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-8">
                                        <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-xl group hover:border-emerald-500 transition-all">
                                            <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-50 text-emerald-500 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform"><Sun className="w-5 h-5 md:w-6 md:h-6"/></div>
                                            <h4 className="text-[9px] md:text-[10px] font-black uppercase text-emerald-600 tracking-[0.2em] mb-2 md:mb-3">Günlük Rutin</h4>
                                            <p className="text-slate-700 font-medium text-xs md:text-sm leading-relaxed">{displayCustomer.wellnessPlan.dailyRoutineSuggestion}</p>
                                        </div>
                                        <div className="bg-white p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border border-slate-100 shadow-xl group hover:border-rose-500 transition-all">
                                            <div className="w-10 h-10 md:w-12 md:h-12 bg-rose-50 text-rose-500 rounded-xl md:rounded-2xl flex items-center justify-center mb-4 md:mb-6 group-hover:scale-110 transition-transform"><Apple className="w-5 h-5 md:w-6 md:h-6"/></div>
                                            <h4 className="text-[9px] md:text-[10px] font-black uppercase text-rose-600 tracking-[0.2em] mb-2 md:mb-3">Beslenme İpucu</h4>
                                            <p className="text-slate-700 font-medium text-xs md:text-sm leading-relaxed">{displayCustomer.wellnessPlan.nutritionTip}</p>
                                        </div>
                                    </div>

                                    <div className="bg-slate-50 p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] border border-slate-100">
                                        <h4 className="text-lg md:text-xl font-black italic text-slate-900 mb-6 md:mb-8 flex items-center gap-2 md:gap-3"><Zap size={20} className="text-amber-500" /> Önerilen Protokoller</h4>
                                        <div className="space-y-4">
                                            {displayCustomer.wellnessPlan.recommendedServices.map((rec: any, idx: number) => {
                                                const service = services.find(s => s.id === rec.serviceId);
                                                return (
                                                    <motion.div 
                                                        key={idx} 
                                                        whileHover={{ x: 10 }}
                                                        className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between shadow-sm group gap-4 sm:gap-0"
                                                    >
                                                        <div className="flex items-center gap-4 md:gap-6">
                                                            <div className="w-10 h-10 md:w-12 md:h-12 bg-slate-900 text-white rounded-xl md:rounded-2xl flex items-center justify-center font-black italic shrink-0">{idx + 1}</div>
                                                            <div>
                                                                <p className="font-black text-slate-900 italic">{service?.name || 'Özel Hizmet'}</p>
                                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{rec.reason}</p>
                                                            </div>
                                                        </div>
                                                        <button className="w-full sm:w-auto p-3 md:p-4 bg-slate-100 text-slate-400 rounded-xl md:rounded-2xl group-hover:bg-emerald-500 group-hover:text-white transition-all shadow-lg flex justify-center"><Plus className="w-5 h-5 md:w-6 md:h-6"/></button>
                                                    </motion.div>
                                                )
                                            })}
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 opacity-50 space-y-4 md:space-y-6">
                                    <div className="w-24 h-24 md:w-32 md:h-32 bg-slate-50 rounded-[2rem] md:rounded-[3rem] flex items-center justify-center animate-pulse"><Sparkles className="w-12 h-12 md:w-16 md:h-16" /></div>
                                    <div className="text-center">
                                        <p className="font-black text-xl md:text-2xl italic text-slate-900">Wellness Planı Hazır Değil</p>
                                        <p className="text-xs md:text-sm font-bold uppercase tracking-widest mt-2">AI Analizi Bekleniyor</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    {crmActiveTab === 'AI_PLANS' && (
                        <div className="space-y-6 md:space-y-8 animate-in slide-in-from-right-8 h-full flex flex-col overflow-y-auto no-scrollbar pb-10">
                            <h2 className="text-2xl md:text-3xl font-black italic tracking-tighter text-slate-900 flex items-center gap-2 md:gap-3"><BrainCircuit className="text-indigo-500 w-6 h-6 md:w-8 md:h-8" /> AI Kişiselleştirilmiş Planlar</h2>
                            
                            {/* Workout Plan */}
                            <div className="bg-indigo-50 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-indigo-100">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 md:mb-6 gap-4 sm:gap-0">
                                    <h3 className="text-lg md:text-xl font-black text-indigo-900 italic flex items-center gap-2"><Activity className="w-5 h-5 md:w-6 md:h-6"/> Antrenman Programı</h3>
                                    <button 
                                        onClick={async () => {
                                            const plan = await generateWorkoutPlan(displayCustomer.fullName, 'Orta', ['Kilo Verme ve Sıkılaşma']);
                                            setAiPlans({...aiPlans, workout: plan});
                                        }}
                                        className="w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-indigo-500 text-white rounded-xl font-bold uppercase text-[10px] md:text-xs tracking-widest hover:bg-indigo-600 transition-colors shadow-lg shadow-indigo-500/30"
                                    >
                                        Oluştur
                                    </button>
                                </div>
                                {aiPlans.workout ? (
                                    <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl text-xs md:text-sm font-medium text-slate-600 whitespace-pre-wrap shadow-sm overflow-x-auto">
                                        <pre>{safeStringify(aiPlans.workout)}</pre>
                                    </div>
                                ) : (
                                    <p className="text-indigo-400 text-xs md:text-sm font-bold italic opacity-60">Henüz bir antrenman planı oluşturulmadı.</p>
                                )}
                            </div>

                            {/* Nutrition Plan */}
                            <div className="bg-emerald-50 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-emerald-100">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 md:mb-6 gap-4 sm:gap-0">
                                    <h3 className="text-lg md:text-xl font-black text-emerald-900 italic flex items-center gap-2"><Apple className="w-5 h-5 md:w-6 md:h-6"/> Beslenme Programı</h3>
                                    <button 
                                        onClick={async () => {
                                            const plan = await generateNutritionPlan('Glutensiz', 'Kilo Verme');
                                            setAiPlans({...aiPlans, nutrition: plan});
                                        }}
                                        className="w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-emerald-500 text-white rounded-xl font-bold uppercase text-[10px] md:text-xs tracking-widest hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-500/30"
                                    >
                                        Oluştur
                                    </button>
                                </div>
                                {aiPlans.nutrition ? (
                                    <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl text-xs md:text-sm font-medium text-slate-600 whitespace-pre-wrap shadow-sm overflow-x-auto">
                                        <pre>{safeStringify(aiPlans.nutrition)}</pre>
                                    </div>
                                ) : (
                                    <p className="text-emerald-400 text-xs md:text-sm font-bold italic opacity-60">Henüz bir beslenme planı oluşturulmadı.</p>
                                )}
                            </div>

                            {/* Habit Suggestions */}
                            <div className="bg-amber-50 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-amber-100">
                                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 md:mb-6 gap-4 sm:gap-0">
                                    <h3 className="text-lg md:text-xl font-black text-amber-900 italic flex items-center gap-2"><Sun className="w-5 h-5 md:w-6 md:h-6"/> Alışkanlık Önerileri</h3>
                                    <button 
                                        onClick={async () => {
                                            const plan = await generateHabitSuggestions(displayCustomer.fullName, ['Daha enerjik olmak', 'Erken kalkmak']);
                                            setAiPlans({...aiPlans, habits: plan});
                                        }}
                                        className="w-full sm:w-auto px-4 py-2 md:px-6 md:py-3 bg-amber-500 text-white rounded-xl font-bold uppercase text-[10px] md:text-xs tracking-widest hover:bg-amber-600 transition-colors shadow-lg shadow-amber-500/30"
                                    >
                                        Oluştur
                                    </button>
                                </div>
                                {aiPlans.habits ? (
                                    <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl text-xs md:text-sm font-medium text-slate-600 whitespace-pre-wrap shadow-sm overflow-x-auto">
                                        <pre>{safeStringify(aiPlans.habits)}</pre>
                                    </div>
                                ) : (
                                    <p className="text-amber-400 text-xs md:text-sm font-bold italic opacity-60">Henüz alışkanlık önerisi alınmadı.</p>
                                )}
                            </div>
                        </div>
                    )}
                    {crmActiveTab === 'PREDICTIVE' && (
                        <div className="space-y-6 md:space-y-8 animate-in slide-in-from-right-8 h-full flex flex-col">
                            <h2 className="text-2xl md:text-3xl font-black italic tracking-tighter text-slate-900">AI Tahminler & Segmentasyon</h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center">
                                            <BrainCircuit size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900">Segmentasyon Analizi</h3>
                                            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Müşteri Davranış Profili</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="p-4 bg-slate-50 rounded-2xl">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-xs font-bold text-slate-600">Sadakat Skoru</span>
                                                <span className="text-xs font-black text-purple-600">{displayCustomer.dna?.loyaltyPuan || 0} / 100</span>
                                            </div>
                                            <div className="w-full bg-slate-200 rounded-full h-2">
                                                <div className="bg-purple-600 h-2 rounded-full" style={{ width: `${Math.min(100, displayCustomer.dna?.loyaltyPuan || 0)}%` }}></div>
                                            </div>
                                        </div>
                                        <div className="p-4 bg-slate-50 rounded-2xl">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-xs font-bold text-slate-600">Kayıp (Churn) Riski</span>
                                                <span className="text-xs font-black text-rose-600">{displayCustomer.dna?.churnRisk || 0}%</span>
                                            </div>
                                            <div className="w-full bg-slate-200 rounded-full h-2">
                                                <div className="bg-rose-500 h-2 rounded-full" style={{ width: `${displayCustomer.dna?.churnRisk || 0}%` }}></div>
                                            </div>
                                        </div>
                                        <div className="p-4 bg-slate-50 rounded-2xl">
                                            <div className="flex justify-between items-center mb-2">
                                                <span className="text-xs font-bold text-slate-600">Lüks Tüketim Eğilimi</span>
                                                <span className="text-xs font-black text-amber-600">{displayCustomer.dna?.luxuryTrendScore || 0}%</span>
                                            </div>
                                            <div className="w-full bg-slate-200 rounded-full h-2">
                                                <div className="bg-amber-500 h-2 rounded-full" style={{ width: `${displayCustomer.dna?.luxuryTrendScore || 0}%` }}></div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                            <TrendingUp size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-900">Gelecek Tahminleri</h3>
                                            <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">AI Öngörüleri</p>
                                        </div>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="p-4 border border-emerald-100 bg-emerald-50/50 rounded-2xl">
                                            <p className="text-xs font-bold text-emerald-800 mb-1">Tahmini Sonraki Ziyaret</p>
                                            <p className="text-sm text-emerald-600">{displayCustomer.dna?.nextVisitPrediction || 'Veri yetersiz'}</p>
                                        </div>
                                        <div className="p-4 border border-blue-100 bg-blue-50/50 rounded-2xl">
                                            <p className="text-xs font-bold text-blue-800 mb-1">Önerilen Paket Satışı</p>
                                            <p className="text-sm text-blue-600">Paket satın alma eğilimi: %{displayCustomer.dna?.packagePropensity || 0}</p>
                                        </div>
                                        <div className="p-4 border border-purple-100 bg-purple-50/50 rounded-2xl">
                                            <p className="text-xs font-bold text-purple-800 mb-1">AI Tavsiyesi</p>
                                            <p className="text-sm text-purple-600">
                                                {displayCustomer.dna?.churnRisk && displayCustomer.dna.churnRisk > 50 
                                                    ? 'Müşteri kayıp riski yüksek. Özel bir indirim veya ücretsiz bakım teklif edin.'
                                                    : displayCustomer.dna?.luxuryTrendScore && displayCustomer.dna.luxuryTrendScore > 70
                                                    ? 'VIP paket satışına uygun. Yeni premium hizmetleri tanıtın.'
                                                    : 'Düzenli iletişim kurun ve sadakat programını hatırlatın.'}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    {crmActiveTab === 'NOTES' && (
                        <div className="space-y-6 md:space-y-8 animate-in slide-in-from-right-8 h-full flex flex-col">
                            <h2 className="text-2xl md:text-3xl font-black italic tracking-tighter text-slate-900">Özel Notlar & Alerjiler</h2>
                            <div className="flex-1 flex flex-col gap-4">
                                <div>
                                    <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">Genel Notlar & Tercihler</label>
                                    <textarea 
                                        id="customer-notes"
                                        className="w-full h-32 bg-slate-50 border border-slate-100 rounded-[1.5rem] p-6 text-slate-700 font-medium outline-none resize-none focus:ring-4 focus:ring-slate-100 transition-all text-base leading-relaxed" 
                                        placeholder="Müşteri hakkında özel notlar, içecek tercihleri vb..." 
                                        defaultValue={displayCustomer.preferences?.notes || ''}
                                    ></textarea>
                                </div>
                                <div>
                                    <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">Alerjiler & Tıbbi Durumlar</label>
                                    <textarea 
                                        id="customer-allergies"
                                        className="w-full h-32 bg-rose-50 border border-rose-100 rounded-[1.5rem] p-6 text-rose-700 font-medium outline-none resize-none focus:ring-4 focus:ring-rose-100 transition-all text-base leading-relaxed" 
                                        placeholder="Alerjiler, cilt hassasiyetleri, kullanılan ilaçlar..." 
                                        defaultValue={displayCustomer.medicalHistory?.notes || ''}
                                    ></textarea>
                                </div>
                            </div>
                            <button 
                                onClick={() => { 
                                    const notes = (document.getElementById('customer-notes') as HTMLTextAreaElement).value;
                                    const allergies = (document.getElementById('customer-allergies') as HTMLTextAreaElement).value;
                                    updateCustomer({
                                        ...displayCustomer,
                                        preferences: { ...displayCustomer.preferences, notes },
                                        medicalHistory: { ...displayCustomer.medicalHistory, notes: allergies, allergies: displayCustomer.medicalHistory?.allergies || [], skinConditions: displayCustomer.medicalHistory?.skinConditions || [], medications: displayCustomer.medicalHistory?.medications || [] }
                                    });
                                    showToast("Notlar ve alerjiler başarıyla kaydedildi.", "SUCCESS");
                                }} 
                                className="w-full py-4 md:py-5 bg-slate-900 text-white rounded-[1.5rem] md:rounded-[2rem] font-black text-lg md:text-xl hover:bg-black transition-all"
                            >
                                KAYDET
                            </button>
                        </div>
                    )}
                    {crmActiveTab === 'DANGER' && (
                        <div className="space-y-8 animate-in slide-in-from-right-8 h-full flex flex-col">
                            <div className="bg-rose-50 p-10 rounded-[3rem] border-2 border-rose-100 relative overflow-hidden">
                                <div className="absolute top-0 right-0 p-10 opacity-5 rotate-12">
                                    <AlertTriangle size={160} />
                                </div>
                                <div className="relative z-10">
                                    <div className="flex items-center gap-6 mb-8">
                                        <div className="w-20 h-20 bg-rose-500 text-white rounded-[1.5rem] flex items-center justify-center shadow-2xl shadow-rose-200 animate-pulse">
                                            <AlertTriangle size={40} />
                                        </div>
                                        <div>
                                            <h2 className="text-3xl font-black italic tracking-tighter text-rose-900">Tehlikeli Bölge</h2>
                                            <p className="text-rose-600 font-bold text-xs uppercase tracking-[0.2em] mt-1 shrink-0">Geri dönüşü olmayan kritik işlemler</p>
                                        </div>
                                    </div>
                                    
                                    <div className="space-y-6">
                                        <div className="bg-white p-8 rounded-[2.5rem] border border-rose-100 flex flex-col gap-6">
                                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                                                <div>
                                                    <h4 className="font-black text-rose-900 uppercase text-sm tracking-widest mb-1">Müşteriyi Kalıcı Olarak Sil</h4>
                                                    <p className="text-slate-500 text-xs font-medium max-w-md">Bu işlem {displayCustomer.fullName} isimli müşteriye ait TÜM randevuları, işlem geçmişini, finansal kayıtları ve dijital kart verilerini kalıcı olarak yok edecektir.</p>
                                                </div>
                                                <div className="bg-rose-50 px-4 py-2 rounded-xl border border-rose-100">
                                                   <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest">Kritik İşlem</span>
                                                </div>
                                            </div>
                                            
                                            {isManager ? (
                                                <div className="pt-4 border-t border-rose-50 flex flex-col gap-6">
                                                    <div className="space-y-3">
                                                       <label className="text-[10px] font-black text-rose-500 uppercase tracking-widest block text-center">İşlemi onaylamak için "{displayCustomer.fullName}" yazın</label>
                                                       <input 
                                                          type="text" 
                                                          placeholder={displayCustomer.fullName}
                                                          value={deleteConfirmationText}
                                                          onChange={(e) => setDeleteConfirmationText(e.target.value)}
                                                          className="w-full p-4 bg-rose-50 border-2 border-rose-100 rounded-2xl text-center font-black text-rose-900 outline-none focus:ring-4 focus:ring-rose-500/10 placeholder:text-rose-200"
                                                       />
                                                    </div>
                                                    <motion.button 
                                                        whileTap={{ scale: 0.98 }}
                                                        disabled={deleteConfirmationText !== displayCustomer.fullName}
                                                        onClick={() => {
                                                            deleteData(displayCustomer.id, 'CUSTOMER');
                                                            setShowCardModal(null);
                                                            showToast("Müşteri başarıyla silindi ve tüm verileri imha edildi.", "INFO");
                                                            setDeleteConfirmationText('');
                                                        }}
                                                        className={`w-full py-6 rounded-2xl font-black uppercase text-sm tracking-[0.3em] transition-all shadow-xl flex items-center justify-center gap-3 ${deleteConfirmationText === displayCustomer.fullName ? 'bg-rose-500 text-white hover:bg-rose-600 shadow-rose-200 cursor-pointer' : 'bg-slate-100 text-slate-300 cursor-not-allowed shadow-none border border-slate-200'}`}
                                                    >
                                                        <Trash2 size={20} /> VERİYİ KALICI OLARAK İMHA ET
                                                    </motion.button>
                                                </div>
                                            ) : (
                                                <div className="p-4 bg-slate-100 text-slate-400 rounded-2xl text-center text-xs font-black uppercase tracking-widest border border-slate-200">
                                                    Yalnızca yönetici yetkisi ile erişilebilir
                                                </div>
                                            )}
                                        </div>

                                        <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6 group hover:border-emerald-200 transition-all shadow-sm">
                                            <div>
                                                <h4 className="font-black text-slate-900 uppercase text-sm tracking-widest mb-1">Müşteri Durumu</h4>
                                                <p className="text-slate-500 text-xs font-medium">Müşteriyi pasife alarak genel listelerden ve CRM görünümlerinden gizleyebilirsiniz.</p>
                                            </div>
                                            <button 
                                                onClick={() => {
                                                    updateCustomer({ ...displayCustomer, active: !displayCustomer.active });
                                                    showToast(`Müşteri ${displayCustomer.active ? 'pasife' : 'aktife'} alındı.`, "SUCCESS");
                                                }}
                                                className={`px-10 py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] transition-all shadow-xl hover:scale-105 active:scale-95 ${displayCustomer.active ? 'bg-slate-900 text-white hover:bg-black' : 'bg-emerald-500 text-white hover:bg-emerald-600'}`}
                                            >
                                                {displayCustomer.active ? 'PASİFE AL' : 'AKTİFE AL'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                    {crmActiveTab === 'CONCIERGE' && (
                        <div className="space-y-6 md:space-y-8 animate-in slide-in-from-right-8 h-full flex flex-col overflow-y-auto no-scrollbar pb-10">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-0">
                                <h2 className="text-2xl md:text-3xl font-black italic tracking-tighter text-slate-900 flex items-center gap-2 md:gap-3"><Star className="text-amber-500 w-6 h-6 md:w-8 md:h-8" /> VIP Concierge Servisi</h2>
                                <span className="px-3 py-1 md:px-4 md:py-1 bg-amber-100 text-amber-600 rounded-full text-[9px] md:text-[10px] font-black uppercase tracking-widest border border-amber-200">Premium Destek</span>
                            </div>

                            {/* New Request Form */}
                            <div className="bg-slate-900 p-6 md:p-8 rounded-[2rem] md:rounded-[3rem] border border-white/10">
                                <h3 className="text-white font-black italic text-lg md:text-xl mb-4 md:mb-6">Yeni Concierge Talebi</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <input 
                                        className="md:col-span-2 p-3 md:p-4 bg-white/5 border border-white/10 rounded-xl md:rounded-2xl text-white font-bold outline-none focus:border-amber-500 transition-all text-sm md:text-base"
                                        placeholder="Talep başlığı (Örn: Özel araç transferi, Doğum günü sürprizi...)"
                                        value={newConcierge.title}
                                        onChange={e => setNewConcierge({...newConcierge, title: e.target.value})}
                                    />
                                    <select 
                                        className="p-3 md:p-4 bg-white/5 border border-white/10 rounded-xl md:rounded-2xl text-white font-bold outline-none text-sm md:text-base"
                                        value={newConcierge.priority}
                                        onChange={e => setNewConcierge({...newConcierge, priority: e.target.value as any})}
                                    >
                                        <option value="LOW">Düşük Öncelik</option>
                                        <option value="MEDIUM">Orta Öncelik</option>
                                        <option value="HIGH">Yüksek Öncelik</option>
                                        <option value="URGENT">ACİL</option>
                                    </select>
                                </div>
                                <button 
                                    onClick={() => {
                                        if(!newConcierge.title) return;
                                        const req = {
                                            id: Math.random().toString(36).substr(2, 9),
                                            title: newConcierge.title,
                                            priority: newConcierge.priority,
                                            status: 'PENDING',
                                            createdAt: new Date().toISOString()
                                        };
                                        const updated = {
                                            ...displayCustomer,
                                            conciergeRequests: [...(displayCustomer.conciergeRequests || []), req]
                                        };
                                        updateCustomer(updated as any);
                                        setNewConcierge({ title: '', priority: 'MEDIUM' });
                                    }}
                                    className="w-full mt-4 py-3 md:py-4 bg-amber-500 text-slate-900 rounded-xl md:rounded-2xl font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-amber-400 transition-all shadow-lg shadow-amber-500/20"
                                >
                                    Talebi Oluştur
                                </button>
                            </div>

                            {/* Request List */}
                            <div className="space-y-4">
                                <h3 className="text-lg md:text-xl font-black italic text-slate-900">Aktif Talepler</h3>
                                {(!displayCustomer.conciergeRequests || displayCustomer.conciergeRequests.length === 0) ? (
                                    <div className="p-6 md:p-10 bg-slate-50 rounded-[1.5rem] md:rounded-[2rem] border border-dashed border-slate-200 text-center">
                                        <p className="text-slate-400 font-bold italic text-sm md:text-base">Henüz bir concierge talebi bulunmuyor.</p>
                                    </div>
                                ) : (
                                    displayCustomer.conciergeRequests.map((req: any) => (
                                        <div key={req.id} className="bg-white p-4 md:p-6 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between group hover:shadow-md transition-all gap-4 sm:gap-0">
                                            <div className="flex items-center gap-4 md:gap-6 w-full sm:w-auto">
                                                <div className={`w-10 h-10 md:w-12 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center shrink-0 ${
                                                    req.priority === 'URGENT' ? 'bg-rose-100 text-rose-600' : 
                                                    req.priority === 'HIGH' ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-600'
                                                }`}>
                                                    <AlertCircle className="w-5 h-5 md:w-6 md:h-6" />
                                                </div>
                                                <div className="flex-1">
                                                  <h4 className="font-black text-slate-900 italic text-sm md:text-base">{req.title}</h4>
                                                  <div className="flex items-center gap-2 md:gap-3 mt-1">
                                                      <span className="text-[8px] md:text-[9px] font-black uppercase tracking-widest text-slate-400">{new Date(req.createdAt).toLocaleDateString()}</span>
                                                      <span className={`text-[8px] md:text-[9px] font-black uppercase tracking-widest ${
                                                          req.status === 'COMPLETED' ? 'text-emerald-500' : 'text-amber-500'
                                                      }`}>{req.status}</span>
                                                  </div>
                                                </div>
                                            </div>
                                            <div className="flex gap-2 w-full sm:w-auto justify-end">
                                                {req.status !== 'COMPLETED' && (
                                                    <button 
                                                        onClick={() => {
                                                            const updated = {
                                                                ...displayCustomer,
                                                                conciergeRequests: displayCustomer.conciergeRequests?.map((r: any) => 
                                                                    r.id === req.id ? { ...r, status: 'COMPLETED' } : r
                                                                )
                                                            };
                                                            updateCustomer(updated as any);
                                                        }}
                                                        className="p-2 md:p-3 bg-emerald-50 text-emerald-600 rounded-lg md:rounded-xl hover:bg-emerald-500 hover:text-white transition-all"
                                                    >
                                                        <CheckCircle2 className="w-4 h-4 md:w-5 md:h-5" />
                                                    </button>
                                                )}
                                                <button 
                                                    onClick={() => {
                                                        const updated = {
                                                            ...displayCustomer,
                                                            conciergeRequests: displayCustomer.conciergeRequests?.filter((r: any) => r.id !== req.id)
                                                        };
                                                        updateCustomer(updated as any);
                                                    }}
                                                    className="p-2 md:p-3 bg-rose-50 text-rose-600 rounded-lg md:rounded-xl hover:bg-rose-500 hover:text-white transition-all"
                                                >
                                                    <Trash2 className="w-4 h-4 md:w-5 md:h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}
                 </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showOnboarding && (
          <OnboardingWizard 
            customer={showOnboarding}
            onComplete={(updated) => {
              updateCustomer(updated);
              setShowOnboarding(null);
              alert("Müşteri onboarding süreci başarıyla tamamlandı.");
            }}
            onClose={() => setShowOnboarding(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showQuickModal && (
          <div className="fixed inset-0 z-[160] flex items-center justify-center bg-slate-900/95 backdrop-blur-md p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] shadow-3xl overflow-hidden flex flex-col relative border border-white/20"
            >
              <div className="p-6 md:p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg text-white">
                    <Zap size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-black italic tracking-tighter text-slate-900 leading-none">
                      Hızlı Kayıt
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                      Saniyeler içinde müşteri ekle
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowQuickModal(false)} 
                  className="p-3 bg-white text-slate-500 rounded-full hover:bg-rose-500 hover:text-white transition-all shadow-sm border border-slate-100"
                >
                  <X size={20}/>
                </button>
              </div>

              <div className="p-6 md:p-8 space-y-6">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.target as HTMLFormElement);
                  const newCust: any = { 
                      id: `cust_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`, 
                      fullName: fd.get('name'), 
                      phone: fd.get('phone'), 
                      tcNo: '', 
                      tier: MembershipTier.BRONZE, 
                      branchId: 'b1', 
                      dna: { 
                          spendingPattern: 50, 
                          churnRisk: 10, 
                          packagePropensity: 50, 
                          luxuryTrendScore: 50, 
                          nextVisitPrediction: '', 
                          loyaltyPuan: 100, 
                          totalSpent: 0 
                      }, 
                      packages: [], 
                      history: [], 
                      consentSigned: false, 
                      signedDocuments: [], 
                      preferences: { music: '', drink: '', notes: '' }, 
                      bodyAnalysis: [], 
                      gallery: [], 
                      specialPriceList: {}, 
                      loyaltyStamps: { skinCare: 0, nail: 0 }, 
                      dietPassword: '',
                      birthDate: '',
                      gender: 'OTHER',
                      occupation: '',
                      email: '',
                      address: '',
                      instagram: '',
                      medicalHistory: {
                          allergies: [],
                          skinConditions: [],
                          medications: [],
                          notes: ''
                      }
                  };
                  addCustomer(newCust);
                  setShowQuickModal(false);
                  showToast("Müşteri hızlı kayıt ile eklendi!", "SUCCESS");
                }} className="space-y-6">
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Ad Soyad</label>
                    <input name="name" placeholder="Müşteri Adı Soyadı" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-emerald-500 focus:bg-white transition-all shadow-inner" required autoFocus/>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Telefon Gsm</label>
                    <input name="phone" placeholder="05XX XXX XX XX" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-emerald-500 focus:bg-white transition-all shadow-inner font-mono" required />
                  </div>

                  <button type="submit" className="w-full py-5 bg-emerald-500 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-emerald-600 transition-all flex justify-center items-center gap-2 shadow-xl shadow-emerald-500/20 mt-4">
                      Hızlı Başlat <Zap size={18} />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/95 backdrop-blur-md p-2 sm:p-4 md:p-8 overflow-y-auto">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="bg-white text-slate-900 w-full max-w-5xl max-h-[95vh] sm:max-h-[90vh] rounded-[2rem] sm:rounded-[3rem] shadow-4xl overflow-hidden flex flex-col relative border border-white/20 my-auto"
            >
              {/* Premium Header */}
              <div className="p-6 sm:p-8 md:p-10 border-b border-slate-100 flex justify-between items-center bg-white/80 backdrop-blur-md sticky top-0 z-20">
                <div className="flex items-center gap-4 sm:gap-6">
                  <div className="w-12 h-12 sm:w-16 sm:h-16 bg-slate-900 rounded-2xl sm:rounded-3xl flex items-center justify-center rotate-3 shadow-xl">
                    <User size={24} className="text-white sm:scale-125" />
                  </div>
                  <div>
                    <h3 className="text-2xl sm:text-4xl font-black italic tracking-tighter text-slate-900 leading-none">
                      {editItem ? 'Müşteri Profili' : 'Yeni Kayıt'}
                    </h3>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="px-2 py-0.5 bg-rose-500 text-[8px] sm:text-[10px] font-black text-white rounded-full uppercase tracking-widest">Elite OS</span>
                      <p className="text-[8px] sm:text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                        Müşteri İlişkileri Yönetimi
                      </p>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => setShowModal(false)} 
                  className="p-3 sm:p-4 bg-slate-100 text-slate-500 rounded-2xl sm:rounded-3xl hover:bg-rose-500 hover:text-white transition-all hover:rotate-90 duration-300 shadow-sm"
                >
                  <X size={20}/>
                </button>
              </div>

              {/* Form Content */}
              <div className="flex-1 overflow-y-auto p-6 sm:p-8 md:p-10 no-scrollbar bg-slate-50/30">
                <form id="customerForm" onSubmit={async (e) => {
                  e.preventDefault();
                  const fd = new FormData(e.target as HTMLFormElement);
                  const c: any = { 
                      id: editItem?.id || `cust_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`, 
                      fullName: fd.get('name'), 
                      phone: fd.get('phone'), 
                      tcNo: '123', 
                      tier: editItem?.tier || MembershipTier.BRONZE, 
                      branchId: 'b1', 
                      dna: { 
                          spendingPattern: 50, 
                          churnRisk: 10, 
                          packagePropensity: 50, 
                          luxuryTrendScore: 50, 
                          nextVisitPrediction: '', 
                          loyaltyPuan: Number(fd.get('loyaltyPuan')) || editItem?.dna?.loyaltyPuan || 0, 
                          totalSpent: editItem?.dna?.totalSpent || 0 
                      }, 
                      packages: editItem?.packages || [], 
                      history: editItem?.history || [], 
                      consentSigned: editItem?.consentSigned || false, 
                      signedDocuments: editItem?.signedDocuments || [], 
                      preferences: { music: 'Relax', drink: fd.get('drink') as string, notes: '' }, 
                      bodyAnalysis: editItem?.bodyAnalysis || [], 
                      gallery: editItem?.gallery || [], 
                      specialPriceList: tempCustomPrices, 
                      loyaltyStamps: editItem?.loyaltyStamps || { skinCare: 0, nail: 0 }, 
                      dietPassword: fd.get('dietPassword') as string,
                      birthDate: fd.get('birthDate') as string,
                      gender: fd.get('gender') as any,
                      occupation: fd.get('occupation') as string,
                      email: fd.get('email') as string,
                      address: fd.get('address') as string,
                      instagram: fd.get('instagram') as string,
                      medicalHistory: {
                          allergies: [],
                          skinConditions: [],
                          medications: [],
                          notes: fd.get('medicalNotes') as string
                      }
                  };
                  if (editItem) {
                    await updateCustomer(c);
                  } else {
                    await addCustomer(c);
                  }
                  setShowModal(false);
                }} className="space-y-12">
                  
                  {/* Section 1: Personal */}
                  <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-100 space-y-8">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                        <User size={20} />
                      </div>
                      <h4 className="text-sm font-black uppercase tracking-[0.3em] text-slate-900">Kişisel Bilgiler</h4>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="sm:col-span-2 space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Tam Ad Soyad</label>
                        <input name="name" defaultValue={editItem?.fullName} placeholder="Müşteri Adı Soyadı" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-slate-900 focus:bg-white transition-all shadow-inner" required />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Doğum Tarihi</label>
                        <input name="birthDate" type="date" defaultValue={editItem?.birthDate} className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-slate-900 focus:bg-white transition-all text-slate-700 shadow-inner" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Cinsiyet</label>
                        <select name="gender" defaultValue={editItem?.gender || 'FEMALE'} className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-slate-900 focus:bg-white transition-all appearance-none shadow-inner">
                          <option value="FEMALE">Kadın</option>
                          <option value="MALE">Erkek</option>
                          <option value="OTHER">Diğer</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Section 2: Contact */}
                  <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-100 space-y-8">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                        <Phone size={20} />
                      </div>
                      <h4 className="text-sm font-black uppercase tracking-[0.3em] text-slate-900">İletişim & Sosyal</h4>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Telefon Numarası</label>
                        <input name="phone" type="tel" defaultValue={editItem?.phone} placeholder="05xx xxx xx xx" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-slate-900 focus:bg-white transition-all shadow-inner" required />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">E-Posta Adresi</label>
                        <input name="email" type="email" defaultValue={editItem?.email} placeholder="ornek@email.com" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-slate-900 focus:bg-white transition-all shadow-inner" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Instagram Kullanıcı</label>
                        <input name="instagram" defaultValue={editItem?.instagram} placeholder="@kullaniciadi" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-slate-900 focus:bg-white transition-all shadow-inner" />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Favori İçecek</label>
                        <input name="drink" defaultValue={editItem?.preferences?.drink} placeholder="Örn: Filtre Kahve" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-slate-900 focus:bg-white transition-all shadow-inner" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Meslek</label>
                        <input name="occupation" defaultValue={editItem?.occupation} placeholder="Örn: Mühendis" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-slate-900 focus:bg-white transition-all shadow-inner" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Açık Adres</label>
                      <textarea name="address" defaultValue={editItem?.address} placeholder="Müşterinin adresi..." className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-medium text-sm outline-none focus:border-slate-900 focus:bg-white transition-all h-24 resize-none shadow-inner" />
                    </div>
                  </div>

                  {/* Section 3: System & Health */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-100 space-y-8">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center text-amber-600">
                          <Zap size={20} />
                        </div>
                        <h4 className="text-sm font-black uppercase tracking-[0.3em] text-slate-900">Sistem Ayarları</h4>
                      </div>
                      <div className="space-y-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Başlangıç Sadakat Puanı</label>
                          <input name="loyaltyPuan" type="number" defaultValue={editItem?.dna?.loyaltyPuan || 0} className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-2xl font-black text-2xl outline-none focus:border-slate-900 focus:bg-white transition-all text-rose-500 shadow-inner" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black uppercase text-rose-500 tracking-widest ml-1 flex items-center gap-2"><Lock size={12}/> Diyet Şifresi</label>
                          <input name="dietPassword" defaultValue={editItem?.dietPassword || '123456'} placeholder="Şifre Belirle" className="w-full p-4 bg-rose-50/50 border-2 border-transparent rounded-2xl font-black text-sm outline-none focus:border-rose-500 focus:bg-white transition-all text-rose-900 shadow-inner" />
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-100 space-y-8">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-rose-50 rounded-xl flex items-center justify-center text-rose-600">
                          <AlertCircle size={20} />
                        </div>
                        <h4 className="text-sm font-black uppercase tracking-[0.3em] text-slate-900">Sağlık Notları</h4>
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Alerjiler & Kronik Durumlar</label>
                        <textarea name="medicalNotes" defaultValue={editItem?.medicalHistory?.notes} placeholder="Alerjiler, hassas cilt, kronik rahatsızlıklar..." className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-medium text-sm outline-none focus:border-slate-900 focus:bg-white transition-all h-44 resize-none shadow-inner" />
                      </div>
                    </div>
                  </div>

                  {/* Section 4: Special Pricing */}
                  <div className="bg-white rounded-[2rem] p-6 sm:p-8 shadow-sm border border-slate-100 space-y-8">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
                        <Banknote size={20} />
                      </div>
                      <h4 className="text-sm font-black uppercase tracking-[0.3em] text-slate-900">Kişiye Özel Fiyat Listesi</h4>
                    </div>
                    <div className="bg-slate-50/50 rounded-[2rem] p-4 sm:p-6 border border-slate-100">
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 max-h-64 overflow-y-auto pr-2 no-scrollbar">
                        {services.map(service => (
                          <div key={service.id} className="flex items-center justify-between bg-white p-3 sm:p-4 rounded-2xl border border-slate-100 shadow-sm hover:border-emerald-200 transition-colors group">
                            <div className="overflow-hidden mr-2">
                              <p className="font-black text-[10px] text-slate-900 truncate uppercase tracking-tighter">{service.name}</p>
                              <p className="text-[9px] text-slate-400 font-bold">Liste: {service.price} TL</p>
                            </div>
                            <div className="relative shrink-0">
                              <input 
                                type="number" 
                                placeholder="Özel" 
                                className="w-20 sm:w-24 p-2 pl-2 sm:pl-3 rounded-xl border-2 border-slate-100 text-right font-black text-xs outline-none focus:border-emerald-500 focus:bg-emerald-50 transition-all" 
                                value={tempCustomPrices[service.id] || ''} 
                                onChange={(e) => { 
                                  const val = e.target.value ? Number(e.target.value) : undefined; 
                                  const newPrices = { ...tempCustomPrices }; 
                                  if (val !== undefined) newPrices[service.id] = val; 
                                  else delete newPrices[service.id]; 
                                  setTempCustomPrices(newPrices); 
                                }} 
                              />
                              <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[8px] font-black text-slate-300 pointer-events-none group-focus-within:text-emerald-500">TL</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Premium Footer */}
                  <div className="p-4 sm:p-6 md:p-10 border-t border-slate-100 bg-white/80 backdrop-blur-md flex flex-col sm:flex-row gap-3 sm:gap-4 sticky bottom-0 z-10">
                    <button 
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="w-full sm:flex-1 py-4 sm:py-5 bg-white text-slate-500 rounded-2xl sm:rounded-3xl font-black text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.3em] border-2 border-slate-100 hover:bg-slate-50 hover:border-slate-200 transition-all"
                    >
                      İşlemi İptal Et
                    </button>
                    <button 
                      type="submit"
                      className="w-full sm:flex-[2] py-4 sm:py-5 bg-slate-900 text-white rounded-2xl sm:rounded-3xl font-black text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.3em] shadow-xl sm:shadow-2xl hover:bg-rose-500 transition-all flex items-center justify-center gap-2 sm:gap-3 group"
                    >
                      <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 group-hover:scale-125 transition-transform" />
                      Müşteri Kaydını Tamamla
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      <style>{`@keyframes pulse-subtle { 0%, 100% { opacity: 1; transform: scale(1); } 50% { opacity: .9; transform: scale(1.02); } } .animate-pulse-subtle { animation: pulse-subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; } @media print { body { background: white !important; } .print\\:hidden { display: none !important; } #root { height: auto !important; overflow: visible !important; } aside { display: none !important; } main { padding: 0 !important; width: 100% !important; margin: 0 !important; } .grid { display: block !important; } .bg-white { border: none !important; shadow: none !important; margin-bottom: 2rem; page-break-inside: avoid; } }`}</style>

      {showAddTxModal && displayCustomer && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/80 backdrop-blur-xl p-4">
          <div className="bg-slate-900 text-white w-full max-w-lg rounded-[2.5rem] p-8 border border-white/10 shadow-3xl relative">
            <button aria-label="Kapat" onClick={() => setShowAddTxModal(false)} className="absolute top-6 right-6 p-3 bg-white/10 rounded-full hover:bg-rose-500 text-white transition-all"><X size={18}/></button>
            <h3 className="text-2xl font-black italic text-white mb-1">Müşteriye İşlem Ekle</h3>
            <p className="text-xs text-slate-400 font-bold mb-6 uppercase tracking-wider">{displayCustomer.fullName} - Yeni Satış / İşlem</p>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Hizmet / İşlem Adı</label>
                <input type="text" aria-label="Hizmet Adı" value={txForm.serviceName} onChange={e => setTxForm({...txForm, serviceName: e.target.value})} className="w-full p-3.5 bg-white/10 rounded-xl font-bold text-white border border-white/10 outline-none" placeholder="Örn: Saç Kesimi + Bakım" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-amber-400 mb-1 block">İşlem Tutarı (TL)</label>
                <input type="number" aria-label="İşlem Tutarı" value={txForm.price} onChange={e => setTxForm({...txForm, price: Number(e.target.value)})} className="w-full p-3.5 bg-white/10 rounded-xl font-black text-amber-400 text-xl border border-amber-500/30 outline-none" />
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">İşlemi Yapan Personel</label>
                <select aria-label="Personel Seç" value={txForm.staffId} onChange={e => setTxForm({...txForm, staffId: e.target.value})} className="w-full p-3.5 bg-slate-800 rounded-xl font-bold text-white border border-white/10 outline-none">
                  {staff.map(s => <option key={s.id} value={s.id}>{s.name} ({s.role})</option>)}
                </select>
              </div>
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 mb-1 block">Ödeme Tipi</label>
                <select aria-label="Ödeme Tipi" value={txForm.paymentType} onChange={e => setTxForm({...txForm, paymentType: e.target.value})} className="w-full p-3.5 bg-slate-800 rounded-xl font-bold text-white border border-white/10 outline-none">
                  <option value="CARD">Kredi Kartı</option>
                  <option value="CASH">Nakit</option>
                  <option value="TRANSFER">Havale / EFT</option>
                </select>
              </div>
              <button
                aria-label="İşlemi Kaydet"
                onClick={async () => {
                  if (!txForm.price || txForm.price <= 0) {
                    showToast('Lütfen geçerli bir tutar giriniz!', 'ERROR');
                    return;
                  }
                  await addTransaction({
                    customerId: displayCustomer.id,
                    staffId: txForm.staffId || (staff[0]?.id ?? ''),
                    items: [{ name: txForm.serviceName || 'Hizmet İşlemi', price: Number(txForm.price), quantity: 1 }],
                    grossRevenue: Number(txForm.price),
                    total: Number(txForm.price),
                    paymentType: txForm.paymentType,
                    notes: txForm.serviceName || 'Hizmet İşlemi',
                    rating: 5,
                    timestamp: new Date().toISOString()
                  });
                  setShowAddTxModal(false);
                }}
                className="w-full mt-4 py-4 bg-emerald-500 text-white font-black rounded-2xl text-sm uppercase tracking-wider hover:bg-emerald-600 transition-all shadow-xl"
              >
                İşlemi Kaydet ve Sadakat Puanı Yükle
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const InputLarge = ({ label, name, defaultValue }: any) => (
    <div className="space-y-4">
        <label className="text-[10px] font-black uppercase text-slate-400 tracking-[0.4em] mb-2 block">{label}</label>
        <input name={name} defaultValue={defaultValue} className="w-full p-5 bg-slate-50 border-2 border-transparent rounded-[2rem] font-bold text-lg outline-none focus:border-slate-900 focus:bg-white transition-all shadow-inner" required />
    </div>
);

const FilterButton = ({ label, active, onClick, icon: Icon, alert }: any) => (
    <button 
        onClick={onClick}
        className={`px-6 py-3 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest flex items-center gap-2 whitespace-nowrap transition-all ${active ? 'bg-slate-900 text-white shadow-lg scale-105' : 'bg-white text-slate-500 hover:text-slate-900'}`}
    >
        {Icon && <Icon size={14} className={alert ? 'text-rose-500 animate-pulse' : ''} />}
        {label}
    </button>
);

const GiftIcon = ({ filled }: { filled: boolean }) => (
    <Gift size={20} className={filled ? "animate-bounce" : ""} />
);

const SegmentCard = ({ title, count, icon: Icon, color, desc, onAction }: any) => (
    <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl hover:shadow-2xl transition-all group relative overflow-hidden">
        <div className={`absolute top-0 right-0 w-24 h-24 rounded-bl-[3rem] opacity-10 transition-colors ${color.split(' ')[0].replace('text', 'bg')}`}></div>
        <div className="relative z-10">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${color}`}>
                <Icon size={28} />
            </div>
            <h3 className="text-2xl font-black text-slate-900 tracking-tighter italic mb-2">{title}</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6 h-8">{desc}</p>
            <div className="flex flex-col md:flex-row items-start md:items-end justify-between">
                <p className="text-4xl font-black text-slate-900 tracking-tighter">{count}</p>
                <div className="flex gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity md:translate-y-4 md:group-hover:translate-y-0 duration-300 mt-4 md:mt-0">
                    <button onClick={() => onAction('SMS')} className="p-3 bg-slate-100 hover:bg-slate-900 hover:text-white rounded-xl transition-colors" title="SMS"><MessageCircle size={16}/></button>
                    <button onClick={() => onAction('WHATSAPP')} className="p-3 bg-emerald-50 hover:bg-emerald-500 hover:text-white text-emerald-600 rounded-xl transition-colors" title="WhatsApp"><Send size={16}/></button>
                    <button onClick={() => onAction('AI_OFFER')} className="p-3 bg-rose-50 hover:bg-rose-500 hover:text-white text-rose-600 rounded-xl transition-colors" title="AI Teklif"><BrainCircuit size={16}/></button>
                    <button onClick={() => onAction('EXPORT')} className="p-3 bg-indigo-50 hover:bg-indigo-500 hover:text-white text-indigo-600 rounded-xl transition-colors" title="Excel"><FileSpreadsheet size={16}/></button>
                </div>
            </div>
        </div>
    </div>
);
