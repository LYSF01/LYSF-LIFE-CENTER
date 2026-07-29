import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, ArrowRight, Sparkles, Clock, User, Share2, Heart, 
  Wifi, WifiOff, RefreshCw, Plus, Trash2, Calendar, Smile, Droplet, 
  TrendingUp, Activity, CheckCircle, Flame, Moon, BookOpenCheck 
} from 'lucide-react';
import { useLanguage } from '../store/LanguageContext';
import { 
  JournalEntry, getLocalJournalEntries, saveLocalJournalEntry, 
  deleteLocalJournalEntry, syncJournalEntriesToFirebase 
} from '../services/journalDbService';
import { ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

export const Journal: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'explore' | 'diary'>('explore');

  // Diary state
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [syncStatusMessage, setSyncStatusMessage] = useState<string>('');
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  // New entry form state
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState('Güzellik Rutini');
  const [newMood, setNewMood] = useState('Dengeli');
  const [newWaterIntake, setNewWaterIntake] = useState(4);
  const [newSleepQuality, setNewSleepQuality] = useState(4);
  const [newSkinSatisfaction, setNewSkinSatisfaction] = useState(4);
  const [newDeepBreathingCount, setNewDeepBreathingCount] = useState(10);
  const [clientEmail, setClientEmail] = useState('');

  // Filtering / Viewing
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  // Static articles
  const articles = [
    {
      id: '1',
      title: "2026 Tırnak Trendleri: Sessiz Lüksün Yükselişi",
      category: "GÜZELLİK",
      author: "L'YSF Editorial",
      date: "11 Mart 2026",
      readTime: "5 dk",
      image: "https://picsum.photos/seed/nails1/1200/800",
      excerpt: "Bu yıl podyumlarda ve VIP salonlarda gördüğümüz en büyük değişim, gösterişten uzak ama son derece kaliteli 'Quiet Luxury' akımı."
    },
    {
      id: '2',
      title: "Cilt Bakımında Altın Kurallar: Gece Rutini",
      category: "WELLNESS",
      author: "Dr. Selin Yılmaz",
      date: "10 Mart 2026",
      readTime: "8 dk",
      image: "https://picsum.photos/seed/skin1/1200/800",
      excerpt: "Hücre yenilenmesinin zirve yaptığı gece saatlerinde cildinizi nasıl desteklemelisiniz? Uzman görüşleriyle altın kurallar."
    },
    {
      id: '3',
      title: "Baccarat Esintili Parfümlerin Gizemli Dünyası",
      category: "LIFESTYLE",
      author: "Koku Uzmanı Mert",
      date: "08 Mart 2026",
      readTime: "6 dk",
      image: "https://picsum.photos/seed/perfume2/1200/800",
      excerpt: "Neden bazı kokular bizi anında lüks bir atmosfere taşır? İmza parfümlerin arkasındaki bilim ve sanat."
    }
  ];

  // Load entries and setup sync on mount
  useEffect(() => {
    const loadEntries = async () => {
      try {
        const localData = await getLocalJournalEntries();
        setEntries(localData);
      } catch (err) {
        console.error("Failed to load local journal entries:", err);
      }
    };
    
    loadEntries();

    // Connection online / offline listeners
    const updateOnlineStatus = () => {
      setIsOnline(navigator.onLine);
    };

    const handleAutoSync = async () => {
      setIsOnline(true);
      setIsSyncing(true);
      await syncJournalEntriesToFirebase((status) => {
        setSyncStatusMessage(status);
      });
      setIsSyncing(false);
      // Reload list to get synced state ticks
      const updated = await getLocalJournalEntries();
      setEntries(updated);
    };

    window.addEventListener('online', handleAutoSync);
    window.addEventListener('offline', updateOnlineStatus);

    // Initial silent sync attempt
    if (navigator.onLine) {
      handleAutoSync();
    }

    return () => {
      window.removeEventListener('online', handleAutoSync);
      window.removeEventListener('offline', updateOnlineStatus);
    };
  }, []);

  // Trigger Manual Sync
  const triggerManualSync = async () => {
    setIsSyncing(true);
    setSyncStatusMessage("Senkronizasyon başlatılıyor...");
    const res = await syncJournalEntriesToFirebase((status) => {
      setSyncStatusMessage(status);
    });
    setIsSyncing(false);
    
    // Reload local DB records
    const updated = await getLocalJournalEntries();
    setEntries(updated);
  };

  // Submit new entry
  const handleSubmitEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) {
      alert("Lütfen günlük başlığı ve içeriği doldurunuz.");
      return;
    }

    const entryId = "journal_" + Date.now();
    const entry: JournalEntry = {
      id: entryId,
      title: newTitle,
      content: newContent,
      category: newCategory,
      mood: newMood,
      waterIntake: newWaterIntake,
      sleepQuality: newSleepQuality,
      skinSatisfaction: newSkinSatisfaction,
      deepBreathingCount: newDeepBreathingCount,
      createdAt: new Date().toISOString(),
      clientEmail: clientEmail.trim() || undefined,
      synced: false
    };

    try {
      await saveLocalJournalEntry(entry);
      
      // Reset fields
      setNewTitle('');
      setNewContent('');
      setClientEmail('');
      
      // Refresh list
      const updated = await getLocalJournalEntries();
      setEntries(updated);

      setSyncStatusMessage("Kayıt yerel hafızaya (IndexedDB) eklendi.");

      // Attempt background synchronization
      if (navigator.onLine) {
        setIsSyncing(true);
        await syncJournalEntriesToFirebase((status) => {
          setSyncStatusMessage(status);
        });
        setIsSyncing(false);
        const syncedList = await getLocalJournalEntries();
        setEntries(syncedList);
      } else {
        setSyncStatusMessage("Çevrimdışısınız. Kayıt yerel bellekte saklandı; internet geldiğinde eşitlenecektir.");
      }
    } catch (err) {
      console.error(err);
      alert("Hata oluştu, yerel kayıt alınamadı.");
    }
  };

  // Delete Entry
  const handleDeleteEntry = async (id: string) => {
    if (window.confirm("Bu günlük girişini silmek istediğinize emin misiniz?")) {
      try {
        await deleteLocalJournalEntry(id);
        const updated = await getLocalJournalEntries();
        setEntries(updated);
        setSyncStatusMessage("Kayıt başarıyla silindi.");
        if (selectedEntry?.id === id) setSelectedEntry(null);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Filter and search entries
  const filteredEntries = entries.filter(e => {
    const matchesSearch = e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          e.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'All' || e.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate mood counts
  const moodData = React.useMemo(() => {
    const counts: Record<string, number> = {
      'Dengeli': 0,
      'Canlı': 0,
      'Arınmış': 0,
      'Huzurlu': 0,
      'Yorgun': 0
    };
    entries.forEach(e => {
      if (counts[e.mood] !== undefined) {
        counts[e.mood]++;
      }
    });

    return Object.keys(counts)
      .map(key => ({ name: key, value: counts[key] }))
      .filter(item => item.value > 0);
  }, [entries]);

  // Mood color maps
  const MOOD_COLORS: Record<string, string> = {
    'Dengeli': '#10B981', // green
    'Canlı': '#F59E0B',   // amber
    'Arınmış': '#EC4899', // pink
    'Huzurlu': '#3B82F6', // blue
    'Yorgun': '#6B7280'   // gray
  };

  // Category labels and translation helpers
  const categoriesList = [
    'Güzellik Rutini',
    'Ruh Hali',
    'Zihinsel Denge',
    'Bedensel Detoks',
    'Koku Deneyimi'
  ];

  return (
    <div className="min-h-screen bg-[#060708] text-white py-12 px-4 md:px-8 font-sans">
      <div className="max-w-7xl mx-auto">
        
        {/* Upper Navigation/Cover Header */}
        <div className="text-center mb-16 mt-6">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#c5a059]/10 rounded-full border border-[#c5a059]/20 text-[#c5a059] text-[10px] font-black uppercase tracking-[0.3em] mb-4"
          >
            <BookOpen size={14} /> L'YSF Wellness Portal
          </motion.div>
          <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter mb-4 text-[#faf9f6]">
            {activeTab === 'explore' ? t('journal.title') : "Self-Care & Günlük"}
          </h1>
          <p className="text-base md:text-lg text-slate-400 font-light max-w-2xl mx-auto">
            {activeTab === 'explore' 
              ? t('journal.subtitle') 
              : "Bedeniniz ve zihninizle olan lüks diyaloğunuz. İnternetiniz kesilse bile yazmaya devam edebilirsiniz; çevrimiçi olduğunuzda otomatik eşitlenir."
            }
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex justify-center mb-16">
          <div className="bg-[#111215] border border-white/5 rounded-2xl p-1.5 flex gap-2 w-full max-w-md shadow-inner">
            <button
              onClick={() => setActiveTab('explore')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs uppercase font-extrabold tracking-widest transition-all ${
                activeTab === 'explore' 
                  ? 'bg-gradient-to-r from-[#c5a059] to-[#b38f4a] text-black shadow-lg' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              L'YSF Dergisi (Keşfet)
            </button>
            <button
              onClick={() => setActiveTab('diary')}
              className={`flex-1 py-3 px-4 rounded-xl text-xs uppercase font-extrabold tracking-widest transition-all flex items-center justify-center gap-2 ${
                activeTab === 'diary' 
                  ? 'bg-gradient-to-r from-[#c5a059] to-[#b38f4a] text-black shadow-lg' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Smile size={14} className="shrink-0" />
              Kişisel Günlüğüm
            </button>
          </div>
        </div>

        {/* ACTIVE TAB: EXPLORE (PREMIUM EDITORIAL ARTICLES) */}
        {activeTab === 'explore' && (
          <div className="space-y-24">
            {/* Featured Article */}
            <div className="group cursor-pointer">
              <div className="relative aspect-[21/9] rounded-[2.5rem] overflow-hidden border border-white/5 mb-8 shadow-2xl">
                <img 
                  src={articles[0].image} 
                  className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
                  alt={articles[0].title} 
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-black/30 to-transparent" />
                <div className="absolute bottom-6 left-6 right-6 md:bottom-12 md:left-12 md:right-12">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="px-3 py-1 bg-[#c5a059] text-black text-[9px] font-black uppercase tracking-widest rounded-full">EDİTÖRÜN SEÇİMİ</span>
                    <span className="text-white/60 text-xs font-semibold flex items-center gap-1.5"><Clock size={13} /> {articles[0].readTime}</span>
                  </div>
                  <h2 className="text-3xl md:text-5xl font-black italic tracking-tighter mb-4 max-w-4xl group-hover:text-[#c5a059] transition-colors">{articles[0].title}</h2>
                  <p className="text-sm md:text-base text-white/70 font-light max-w-2xl mb-6">{articles[0].excerpt}</p>
                  <button className="flex items-center gap-2 text-white text-xs font-bold uppercase tracking-wider group-hover:gap-4 transition-all">
                    Devamını Oku <ArrowRight size={14} className="text-[#c5a059]" />
                  </button>
                </div>
              </div>
            </div>

            {/* Article Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {articles.slice(1).map((article, idx) => (
                <motion.div 
                  key={article.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="group cursor-pointer"
                >
                  <div className="relative aspect-video rounded-[2rem] overflow-hidden border border-white/5 mb-6 shadow-xl">
                    <img 
                      src={article.image} 
                      className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" 
                      alt={article.title} 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-[#c5a059] text-[9px] font-black uppercase tracking-widest">{article.category}</span>
                      <div className="flex gap-3 text-white/30">
                        <Share2 size={16} className="hover:text-white transition-colors" />
                        <Heart size={16} className="hover:text-rose-500 transition-colors" />
                      </div>
                    </div>
                    <h3 className="text-2xl font-black italic tracking-tighter group-hover:text-[#c5a059] transition-colors">{article.title}</h3>
                    <p className="text-slate-400 text-sm font-light leading-relaxed">{article.excerpt}</p>
                    <div className="flex items-center gap-4 pt-4 border-t border-white/5 text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 bg-white/10 rounded-full flex items-center justify-center shrink-0">
                          <User size={12} className="text-white/50" />
                        </div>
                        <span className="font-semibold text-white/50 text-[10px] uppercase tracking-widest">{article.author}</span>
                      </div>
                      <span className="text-white/20 text-[10px] tracking-widest">•</span>
                      <span className="text-white/30 text-[10px] font-semibold uppercase tracking-widest">{article.date}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Newsletter Subscription */}
            <div className="p-10 md:p-16 bg-[#111215] rounded-[3rem] border border-white/5 text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
                <div className="grid grid-cols-10 gap-2 p-2">
                  {Array.from({ length: 40 }).map((_, i) => (
                    <Sparkles key={i} size={16} />
                  ))}
                </div>
              </div>
              <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                <h2 className="text-3xl md:text-4xl font-black italic tracking-tighter uppercase text-[#faf9f6]">L'YSF VIP Bülten</h2>
                <p className="text-sm text-slate-400 font-light leading-relaxed">En yeni tırnak trendleri, otonom wellness pratikleri ve VIP etkinlik çağrıları haftalık olarak ayrıcalıklı bültenimizde.</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input 
                    type="email" 
                    placeholder="E-posta adresiniz" 
                    className="flex-grow bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:ring-1 focus:ring-[#c5a059] transition-all text-sm font-light text-slate-200"
                  />
                  <button className="px-8 py-4 bg-gradient-to-r from-[#c5a059] to-[#b38f4a] text-black font-extrabold text-xs uppercase tracking-wider rounded-2xl hover:scale-[1.02] active:scale-95 transition-all shadow-xl shadow-[#c5a059]/10 shrink-0">
                    Abone Ol
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ACTIVE TAB: LOCAL-FIRST DIARY PORTAL */}
        {activeTab === 'diary' && (
          <div className="space-y-10 animate-fade-in">
            
            {/* Sync & Connectivity Center Header Card */}
            <div className="bg-[#111215] border border-white/5 rounded-3xl p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
              <div className="flex items-center gap-4">
                <div className={`p-4 rounded-2xl flex items-center justify-center border ${
                  isOnline 
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                    : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
                }`}>
                  {isOnline ? <Wifi size={24} className="animate-pulse" /> : <WifiOff size={24} />}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-lg text-[#faf9f6]">
                      {isOnline ? "Bulut Senkronizasyonu Aktif" : "Yerel Hafıza Modu (Offline)"}
                    </h3>
                    <span className={`h-2 w-2 rounded-full ${isOnline ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`} />
                  </div>
                  <p className="text-xs text-slate-400 font-light mt-0.5">
                    {isOnline 
                      ? "Defteriniz bulut sunucularımız ile otonom olarak eşitleniyor." 
                      : "Verileriniz tarayıcınızın güvenli IndexedDB yerel belleğinde tutuluyor. İnternetiniz geldiğinde otomatik sevk edilecektir."
                    }
                  </p>
                </div>
              </div>

              {/* Sync Actions & Status Messages */}
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                {syncStatusMessage && (
                  <span className="text-[11px] text-slate-400 bg-white/5 border border-white/5 px-3 py-1.5 rounded-xl font-medium tracking-tight animate-pulse text-center">
                    {syncStatusMessage}
                  </span>
                )}
                
                <button
                  onClick={triggerManualSync}
                  disabled={isSyncing}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-white/5 to-white/10 hover:from-[#c5a059]/20 hover:to-[#b38f4a]/20 hover:text-[#c5a059] border border-white/10 rounded-2xl text-xs font-black uppercase tracking-widest transition-all disabled:opacity-50"
                >
                  <RefreshCw size={13} className={isSyncing ? "animate-spin" : ""} />
                  Eşitlemeyi Başlat
                </button>
              </div>
            </div>

            {/* Layout Split: Form, Previous entries and Visualizations */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: Form & Analytics (Size 7) */}
              <div className="lg:col-span-7 space-y-8">
                
                {/* Form to Write Journal */}
                <div className="bg-[#0b0c0d] border border-white/5 rounded-3xl p-6 md:p-8 shadow-2xl relative">
                  <div className="absolute top-6 right-6 p-2 bg-[#c5a059]/10 rounded-xl border border-[#c5a059]/10 text-[#c5a059]">
                    <Sparkles size={16} />
                  </div>
                  
                  <h2 className="text-xl font-extrabold text-[#faf9f6] mb-2 flex items-center gap-2">
                    Yeni Bir Sayfa Açın
                  </h2>
                  <p className="text-xs text-slate-500 font-light mb-6">Detaylı günlüğünüz, güzellik ve bütünsel sağlık serüveninizi kaydetmek için harika bir adımdır.</p>

                  <form onSubmit={handleSubmitEntry} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Title */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#c5a059]">Günün Teması / Başlık</label>
                        <input
                          type="text"
                          required
                          value={newTitle}
                          onChange={e => setNewTitle(e.target.value)}
                          placeholder="Bugünkü L'YSF seansı, hisleriniz..."
                          className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-3.5 outline-none focus:border-[#c5a059]/40 transition-all text-xs"
                        />
                      </div>

                      {/* Category */}
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase tracking-widest text-[#c5a059]">Kategori</label>
                        <select
                          value={newCategory}
                          onChange={e => setNewCategory(e.target.value)}
                          className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-3.5 outline-none focus:border-[#c5a059]/40 transition-all text-xs text-white"
                        >
                          {categoriesList.map(cat => (
                            <option key={cat} value={cat} className="bg-[#111215] text-white py-1">{cat}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Client association email input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex justify-between">
                        <span>Danışan E-postası (Opsiyonel)</span>
                        <span className="text-[9px] text-[#c5a059]">Doğrudan CRM profiline işlenir</span>
                      </label>
                      <input
                        type="email"
                        value={clientEmail}
                        onChange={e => setClientEmail(e.target.value)}
                        placeholder="Müşteri kaydıyla eşleşecek e-posta..."
                        className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-3.5 outline-none focus:border-[#c5a059]/40 transition-all text-xs"
                      />
                    </div>

                    {/* Wellness Sliders Grid */}
                    <div className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl space-y-4">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 block pb-2 border-b border-white/5">Wellness & Bütünsel Takipçiler</span>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                        {/* Sleep Quality */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-[11px] text-slate-300 flex items-center gap-1"><Moon size={12} className="text-indigo-400" /> Uyku Kalitesi</span>
                            <span className="font-bold text-[#c5a059]">{newSleepQuality} / 5</span>
                          </div>
                          <input 
                            type="range" 
                            min="1" 
                            max="5" 
                            value={newSleepQuality} 
                            onChange={e => setNewSleepQuality(Number(e.target.value))}
                            className="w-full accent-[#c5a059]" 
                          />
                        </div>

                        {/* Skin Satisfaction */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-[11px] text-slate-300 flex items-center gap-1"><Sparkles size={12} className="text-pink-400" /> Cilt Memnuniyeti</span>
                            <span className="font-bold text-[#c5a059]">{newSkinSatisfaction} / 5</span>
                          </div>
                          <input 
                            type="range" 
                            min="1" 
                            max="5" 
                            value={newSkinSatisfaction} 
                            onChange={e => setNewSkinSatisfaction(Number(e.target.value))}
                            className="w-full accent-[#c5a059]" 
                          />
                        </div>

                        {/* Water Intake Counter */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-[11px] text-slate-300 flex items-center gap-1"><Droplet size={12} className="text-sky-400" /> Su Tüketimi (Bardak)</span>
                            <span className="font-bold text-[#c5a059]">{newWaterIntake} bardak</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              type="button" 
                              onClick={() => setNewWaterIntake(Math.max(0, newWaterIntake - 1))}
                              className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 active:scale-95 text-xs font-black"
                            >-</button>
                            <div className="flex-1 text-center font-mono text-xs font-bold text-slate-200">
                              {newWaterIntake}
                            </div>
                            <button 
                              type="button" 
                              onClick={() => setNewWaterIntake(newWaterIntake + 1)}
                              className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 active:scale-95 text-xs font-black"
                            >+</button>
                          </div>
                        </div>

                        {/* Breath Exercise */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-[11px] text-slate-300 flex items-center gap-1"><Flame size={12} className="text-rose-400" /> Derin Nefes Pratiği (Döngü)</span>
                            <span className="font-bold text-[#c5a059]">{newDeepBreathingCount} nefes</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button 
                              type="button" 
                              onClick={() => setNewDeepBreathingCount(Math.max(0, newDeepBreathingCount - 5))}
                              className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 active:scale-95 text-xs font-black"
                            >-5</button>
                            <div className="flex-1 text-center font-mono text-xs font-bold text-slate-200">
                              {newDeepBreathingCount}
                            </div>
                            <button 
                              type="button" 
                              onClick={() => setNewDeepBreathingCount(newDeepBreathingCount + 5)}
                              className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 active:scale-95 text-xs font-black"
                            >+5</button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Mood Selector */}
                    <div className="space-y-2.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#c5a059]">Bugünkü Ruh Haliniz / Rezonans</label>
                      <div className="flex flex-wrap gap-2.5">
                        {['Dengeli', 'Canlı', 'Arınmış', 'Huzurlu', 'Yorgun'].map((moodOption) => {
                          const isSelected = newMood === moodOption;
                          const color = MOOD_COLORS[moodOption];
                          return (
                            <button
                              key={moodOption}
                              type="button"
                              onClick={() => setNewMood(moodOption)}
                              className={`px-4 py-2.5 rounded-2xl text-xs font-bold tracking-wide border flex items-center gap-2 transition-all ${
                                isSelected 
                                  ? 'bg-[#c5a059]/10 text-[#c5a059] border-[#c5a059]/40 shadow-lg' 
                                  : 'bg-white/5 text-slate-400 border-white/5 hover:border-white/10 hover:bg-white/10'
                              }`}
                              style={{ borderColor: isSelected ? color : '' }}
                            >
                              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
                              {moodOption}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Content text field */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase tracking-widest text-[#c5a059]">Günlük Yazısı / Özgür Metin</label>
                      <textarea
                        required
                        value={newContent}
                        onChange={e => setNewContent(e.target.value)}
                        placeholder="Zihninizi serbest bırakın, bugünün öz şefkat bültenini buraya fısıldayın..."
                        rows={5}
                        className="w-full bg-white/5 border border-white/5 rounded-2xl px-5 py-4 outline-none focus:border-[#c5a059]/40 transition-all text-xs leading-relaxed resize-none text-slate-200"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-4 bg-gradient-to-r from-[#c5a059] to-[#b38f4a] hover:from-[#d6b16d] hover:to-[#c5a059] text-black font-extrabold text-xs uppercase tracking-widest rounded-2xl shadow-xl shadow-[#c5a059]/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                      <Plus size={16} /> Günlüğü Kaydet
                    </button>
                  </form>
                </div>

                {/* Wellness Analytics Dashboard */}
                {entries.length > 0 && (
                  <div className="bg-[#111215] border border-white/5 rounded-3xl p-6 shadow-xl space-y-6">
                    <div className="flex justify-between items-center px-1">
                      <div>
                        <h3 className="font-extrabold text-[#faf9f6] text-base flex items-center gap-2">
                          <TrendingUp size={16} className="text-[#c5a059]" />
                          Wellness & Ruh Hali Analizi
                        </h3>
                        <p className="text-[10px] text-slate-400 font-light mt-0.5">Sık kaydettiğiniz ruh halleri ve sağlıklı yaşam verilerinizin dağılımı.</p>
                      </div>
                      
                      <span className="px-2.5 py-1 bg-white/5 rounded-lg border border-white/5 text-[9px] text-[#c5a059] font-bold tracking-widest uppercase">
                        {entries.length} Giriş
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center">
                      
                      {/* Mood distribution Recharts chart */}
                      <div className="space-y-2">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block text-center">Ruh Hali Modları</span>
                        <div className="h-44 w-full flex items-center justify-center">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={moodData}
                                cx="50%"
                                cy="50%"
                                innerRadius={42}
                                outerRadius={62}
                                paddingAngle={4}
                                dataKey="value"
                              >
                                {moodData.map((entry, index) => (
                                  <Cell key={`cell-${index}`} fill={MOOD_COLORS[entry.name] || '#c5a059'} />
                                ))}
                              </Pie>
                              <Tooltip 
                                contentStyle={{ backgroundColor: '#111215', border: '1px solid rgba(255,255,255,0.05)', borderRadius: '12px' }}
                                itemStyle={{ color: '#faf9f6', fontSize: '11px' }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                        
                        <div className="flex flex-wrap justify-center gap-2 text-[10px]">
                          {moodData.map(mood => (
                            <div key={mood.name} className="flex items-center gap-1 bg-white/5 px-2 py-1 rounded">
                              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: MOOD_COLORS[mood.name] }} />
                              <span className="font-bold text-slate-300">{mood.name} ({mood.value})</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Bar chart of other metrics */}
                      <div className="space-y-2 h-full justify-between flex flex-col">
                        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400 block text-center">Ortalamalarım</span>
                        
                        <div className="space-y-3.5 pt-4">
                          {/* Sleep average */}
                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-xs text-slate-300">
                              <span>Ortalama Uyku Kalitesi</span>
                              <span className="font-extrabold text-[#c5a059]">
                                {(entries.reduce((acc, curr) => acc + (curr.sleepQuality || 0), 0) / entries.length).toFixed(1)} / 5
                              </span>
                            </div>
                            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                              <div 
                                className="bg-indigo-400 h-full rounded-full" 
                                style={{ width: `${((entries.reduce((acc, curr) => acc + (curr.sleepQuality || 0), 0) / entries.length) / 5) * 100}%` }}
                              />
                            </div>
                          </div>

                          {/* Skin satisfaction average */}
                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-xs text-slate-300">
                              <span>Cilt Memnuniyeti Skoru</span>
                              <span className="font-extrabold text-[#c5a059]">
                                {(entries.reduce((acc, curr) => acc + (curr.skinSatisfaction || 0), 0) / entries.length).toFixed(1)} / 5
                              </span>
                            </div>
                            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                              <div 
                                className="bg-pink-400 h-full rounded-full" 
                                style={{ width: `${((entries.reduce((acc, curr) => acc + (curr.skinSatisfaction || 0), 0) / entries.length) / 5) * 100}%` }}
                              />
                            </div>
                          </div>

                          {/* Water Intake average */}
                          <div className="space-y-1">
                            <div className="flex justify-between items-center text-xs text-slate-300">
                              <span>Ortalama Su Tüketimi</span>
                              <span className="font-extrabold text-[#c5a059]">
                                {(entries.reduce((acc, curr) => acc + (curr.waterIntake || 0), 0) / entries.length).toFixed(1)} bdk
                              </span>
                            </div>
                            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                              <div 
                                className="bg-sky-400 h-full rounded-full" 
                                style={{ width: `${Math.min(100, ((entries.reduce((acc, curr) => acc + (curr.waterIntake || 0), 0) / entries.length) / 10) * 100)}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="p-3 bg-[#c5a059]/5 border border-[#c5a059]/10 rounded-xl text-[10px] text-[#c5a059] flex items-center gap-2 mt-4">
                          <Activity size={14} className="shrink-0" />
                          <span>Günlük yazma alışkanlığı hücre yenilenmenizi ve cilt tonunuzu düzenler.</span>
                        </div>
                      </div>

                    </div>
                  </div>
                )}
              </div>

              {/* Right Column: List of diaries (Size 5) */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Search & Filter bar */}
                <div className="p-4 bg-[#111215] border border-white/5 rounded-2xl flex flex-col sm:flex-row gap-2.5 shadow-md">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Günlüklerde arayın..."
                    className="flex-1 bg-white/5 text-xs px-4 py-2.5 rounded-xl outline-none focus:bg-white/10"
                  />
                  <select
                    value={filterCategory}
                    onChange={e => setFilterCategory(e.target.value)}
                    className="bg-white/5 text-xs px-3 py-2.5 rounded-xl outline-none text-slate-300 border-none w-full sm:w-auto"
                  >
                    <option value="All" className="bg-[#111215]">Tüm Kategoriler</option>
                    {categoriesList.map(cat => (
                      <option key={cat} value={cat} className="bg-[#111215]">{cat}</option>
                    ))}
                  </select>
                </div>

                {/* Vertical timeline matching design pattern */}
                <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">
                  {filteredEntries.length === 0 ? (
                    <div className="p-12 text-center border border-dashed border-white/15 rounded-3xl flex flex-col items-center justify-center bg-white/[0.01]">
                      <BookOpenCheck size={36} className="text-slate-600 mb-3" />
                      <p className="text-xs text-slate-400 font-medium">Kayıtlı günlük yazısı bulunamadı.</p>
                      <p className="text-[10px] text-slate-500 font-light mt-1">Sol taraftaki panelden yeni bir kayıt oluşturabilirsiniz.</p>
                    </div>
                  ) : (
                    filteredEntries.map((item) => {
                      const dateStr = new Date(item.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
                      const moodColor = MOOD_COLORS[item.mood] || '#c5a059';
                      return (
                        <div 
                          key={item.id}
                          className="bg-gradient-to-b from-[#111215] to-[#0c0d0f] border border-white/5 hover:border-[#c5a059]/25 p-5 rounded-2xl shadow-xl transition-all group flex flex-col justify-between hover:-translate-y-0.5"
                        >
                          <div className="space-y-3">
                            <div className="flex justify-between items-start gap-2">
                              <div>
                                <span className="text-[10px] font-mono text-slate-400 block mb-0.5">{dateStr}</span>
                                <h3 className="font-extrabold text-[#faf9f6] text-sm group-hover:text-[#c5a059] transition-all line-clamp-1">{item.title}</h3>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <span className={`px-2 py-0.5 text-[8px] font-black rounded uppercase border flex items-center gap-1`}
                                      style={{ color: moodColor, borderColor: `${moodColor}20`, backgroundColor: `${moodColor}08` }}>
                                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: moodColor }} />
                                  {item.mood}
                                </span>
                              </div>
                            </div>

                            <p className="text-[11px] text-slate-400 font-light line-clamp-3 leading-relaxed whitespace-pre-wrap">{item.content}</p>
                            
                            {/* Tags under the content */}
                            <div className="flex flex-wrap gap-2.5 pt-3 border-t border-white/5 text-[9px] text-slate-500 font-bold">
                              <span className="text-[#c5a059] uppercase tracking-wider">{item.category}</span>
                              {item.waterIntake !== undefined && (
                                <span className="flex items-center gap-0.5"><Droplet size={10} className="text-sky-400" /> {item.waterIntake} Bardak Su</span>
                              )}
                              {item.sleepQuality !== undefined && (
                                <span className="flex items-center gap-0.5"><Moon size={10} className="text-indigo-400" /> Uyku {item.sleepQuality}/5</span>
                              )}
                              {item.clientEmail && (
                                <span className="flex items-center gap-0.5 px-1.5 py-0.5 bg-white/5 rounded text-[8.5px] text-slate-400 font-light border border-white/5">
                                  {item.clientEmail}
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Quick interactions */}
                          <div className="flex items-center justify-between pt-3 mt-3 border-t border-white/5">
                            {/* Synced verification ticker */}
                            <span className={`text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${
                              item.synced ? 'text-emerald-400' : 'text-amber-500 animate-pulse'
                            }`}>
                              <CheckCircle size={10} />
                              {item.synced ? "Bulutla Eşitlendi" : "Bekliyor"}
                            </span>

                            <div className="flex gap-2">
                              <button
                                onClick={() => setSelectedEntry(item)}
                                className="px-3 py-1.5 bg-white/5 hover:bg-[#c5a059]/10 hover:text-[#c5a059] text-slate-400 text-[10px] font-extrabold uppercase tracking-widest rounded-lg transition-all"
                              >
                                Oku
                              </button>
                              <button
                                onClick={() => handleDeleteEntry(item.id)}
                                className="p-1.5 hover:bg-rose-500/10 text-slate-500 hover:text-rose-500 rounded-lg transition-all"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    })
                  )}
                </div>

              </div>

            </div>
          </div>
        )}

        {/* DETAILS/READER MODAL POPUP */}
        <AnimatePresence>
          {selectedEntry && (
            <div 
              className="fixed inset-0 z-[210] flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
              onClick={() => setSelectedEntry(null)}
            >
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-[#0b0c0d] border border-[#c5a059]/30 rounded-[2rem] w-full max-w-xl overflow-hidden shadow-2xl flex flex-col font-sans"
                onClick={e => e.stopPropagation()}
              >
                {/* Modal Header */}
                <div className="p-6 bg-gradient-to-r from-[#111215] to-[#0c0d0f] border-b border-white/5 flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">
                      {new Date(selectedEntry.createdAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <h3 className="text-lg font-black text-[#faf9f6] mt-1">{selectedEntry.title}</h3>
                  </div>
                  <button 
                    onClick={() => setSelectedEntry(null)}
                    className="p-1 px-2.5 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-all text-xs font-black uppercase"
                  >
                    Kapat
                  </button>
                </div>

                {/* Modal Body with full details */}
                <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                  
                  {/* Category, Mood badges */}
                  <div className="flex flex-wrap gap-2">
                    <span className="px-2.5 py-1 bg-white/5 rounded-xl border border-white/5 text-[9px] font-black uppercase text-[#c5a059] tracking-wider">
                      {selectedEntry.category}
                    </span>
                    <span 
                      className="px-2.5 py-1 rounded-xl border text-[9px] font-black uppercase tracking-wider flex items-center gap-1"
                      style={{ 
                        color: MOOD_COLORS[selectedEntry.mood], 
                        borderColor: `${MOOD_COLORS[selectedEntry.mood]}35`, 
                        backgroundColor: `${MOOD_COLORS[selectedEntry.mood]}08` 
                      }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: MOOD_COLORS[selectedEntry.mood] }} />
                      Ruh Hali: {selectedEntry.mood}
                    </span>

                    {selectedEntry.clientEmail && (
                      <span className="px-2.5 py-1 bg-white/5 rounded-xl border border-white/5 text-[9px] font-black uppercase text-slate-400 tracking-wider">
                        E-posta: {selectedEntry.clientEmail}
                      </span>
                    )}

                    <span className={`px-2.5 py-1 rounded-xl border text-[9px] font-black uppercase tracking-wider flex items-center gap-1 ${
                      selectedEntry.synced ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/10' : 'bg-amber-500/10 text-amber-500 border-amber-500/10'
                    }`}>
                      {selectedEntry.synced ? "Bulut Sunucusu Yedekli" : "Yerel Bellek"}
                    </span>
                  </div>

                  {/* Wellness scores */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 bg-white/[0.01] border border-white/5 p-4 rounded-2xl text-center">
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-slate-500 uppercase font-bold block">Su Tüketimi</span>
                      <span className="text-xs font-mono font-black text-slate-200">{selectedEntry.waterIntake || 0} bdk</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-slate-500 uppercase font-bold block">Uyku</span>
                      <span className="text-xs font-mono font-black text-slate-200">{selectedEntry.sleepQuality || 0}/5 yıldız</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-slate-500 uppercase font-bold block">CiltSkoru</span>
                      <span className="text-xs font-mono font-black text-slate-200">{selectedEntry.skinSatisfaction || 0}/5 yıldız</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-slate-500 uppercase font-bold block">Derin Nefes</span>
                      <span className="text-xs font-mono font-black text-slate-200">{selectedEntry.deepBreathingCount || 0} döngü</span>
                    </div>
                  </div>

                  {/* Narrative text contents */}
                  <div className="space-y-2">
                    <span className="text-[9px] font-black uppercase tracking-widest text-[#c5a059]">Kayıt Detayları</span>
                    <p className="text-slate-300 font-light text-xs md:text-sm leading-relaxed whitespace-pre-wrap bg-white/5 p-4 rounded-2xl border border-white/5">
                      {selectedEntry.content}
                    </p>
                  </div>
                </div>

                {/* Modal Footer */}
                <div className="p-4 bg-[#0a0a0c] border-t border-white/5 text-center">
                  <span className="text-[10px] text-slate-500 font-medium">Bütünsel Güzellik & Sağlık Rehberi • L'YSF Life Center</span>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
};
