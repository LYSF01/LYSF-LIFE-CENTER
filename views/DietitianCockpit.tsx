import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSalon, safeStringify } from '../store/SalonContext';
import { UserRole, Customer, DietDay, ChatMessage, DietMeal, WellnessMood, WellnessEntry } from '../types';
import * as aiService from '../geminiService';
import { uploadMedia } from '../services/storageService';
import { 
  Apple, Search, MessageCircle, Edit, Save, 
  Send, Image as ImageIcon, Phone, Eye, EyeOff, 
  UserCheck, ShieldCheck, ChevronRight, Lock, Unlock, FileText, Activity, Scale,
  Video, Mic, MicOff, VideoOff, PhoneOff, Clock, Calendar, X, Settings, TrendingUp,
  Trash2, Copy, RefreshCw, Droplets, Plus, Minus, User, Flame, Utensils, Zap, Camera,
  FilePlus, ClipboardList, Moon, Sun, HeartPulse, Brain, Smile, Loader2
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend, BarChart, Bar } from 'recharts';


const TEMPLATES = {
  BLANK: {
    name: 'Boş Şablon',
    days: ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'].map(d => ({
      dayName: d,
      meals: { 
        breakfast: { title: 'Kahvaltı', content: '', calories: 0, isCheat: false }, 
        lunch: { title: 'Öğle', content: '', calories: 0, isCheat: false }, 
        dinner: { title: 'Akşam', content: '', calories: 0, isCheat: false }, 
        snacks: [] 
      },
      waterTarget: 2.5,
      notes: ''
    }))
  },
  DETOX: {
    name: 'Hızlı Ödem Atıcı (Detoks)',
    days: ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'].map(d => ({
      dayName: d,
      meals: { 
        breakfast: { title: 'Kahvaltı', content: 'Yeşil Smoothie (Ispanak, Elma, Salatalık, Limon)', calories: 250, isCheat: false }, 
        lunch: { title: 'Öğle', content: 'Mevsim Salatası + 100gr Lor Peyniri', calories: 350, isCheat: false }, 
        dinner: { title: 'Akşam', content: 'Kabak Detoksu (Yoğurtlu, Cevizli)', calories: 300, isCheat: false }, 
        snacks: [{ title: 'Ara Öğün', content: '1 fincan Yeşil Çay + 2 Kuru Kayısı', calories: 80, isCheat: false }] 
      },
      waterTarget: 3.0,
      notes: 'Sabah uyanınca 1 bardak ılık suya yarım limon sıkıp içiniz.'
    }))
  },
  BALANCED: {
    name: 'Dengeli Yaşam (Standart)',
    days: ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'].map(d => ({
      dayName: d,
      meals: { 
        breakfast: { title: 'Kahvaltı', content: '1 Haşlanmış Yumurta, 1 Dilim Peynir, Yeşillik, 1 Dilim Tam Buğday Ekmeği', calories: 350, isCheat: false }, 
        lunch: { title: 'Öğle', content: '6 YK Sebze Yemeği + 1 Kase Yoğurt', calories: 450, isCheat: false }, 
        dinner: { title: 'Akşam', content: 'Izgara Tavuk/Köfte + Bol Salata', calories: 500, isCheat: false }, 
        snacks: [{ title: 'Ara Öğün', content: '1 Porsiyon Meyve + 10 Çiğ Badem', calories: 150, isCheat: false }] 
      },
      waterTarget: 2.5,
      notes: 'Yemeklerden hemen sonra su içmeyiniz, 30 dk bekleyiniz.'
    }))
  }
};

export const DietitianCockpit: React.FC = () => {
  const navigate = useNavigate();
  const { customers, currentRole, updateDietPlan, sendDietMessage, updateCustomer, initiateCall, endCall, activeCall, addWellnessEntry, showToast } = useSalon();
  
  // State
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'PLAN' | 'CHAT' | 'WELLNESS' | 'GALLERY'>('PLAN');
  
  // Wellness Form State
  const [wellnessForm, setWellnessForm] = useState<Omit<WellnessEntry, 'id' | 'date'>>({
      sleepHours: 7,
      stressLevel: 5,
      activityMinutes: 30,
      waterIntake: 2,
      mood: WellnessMood.NEUTRAL,
      notes: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  
  // Chat States
  const [chatInput, setChatInput] = useState('');
  const chatScrollRef = useRef<HTMLDivElement>(null);
  
  // Call & Schedule States
  const [showCallMenu, setShowCallMenu] = useState(false);
  const [scheduleTime, setScheduleTime] = useState('');
  
  // Diet Plan Editor State
  const [dietPlan, setDietPlan] = useState<DietDay[]>([]);
  const [showTemplateMenu, setShowTemplateMenu] = useState(false);

  // AI States
  const [aiLoading, setAiLoading] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<{
      summary: string;
      insights: string[];
      status: string;
      recommendation: string;
  } | null>(null);
  const [chatSuggestions, setChatSuggestions] = useState<string[]>([]);
  const [isUploadingGallery, setIsUploadingGallery] = useState(false);
  const [isUploadingChat, setIsUploadingChat] = useState(false);

  const selectedCustomer = customers.find(c => c.id === selectedCustomerId);
  
  const isManager = currentRole === UserRole.MANAGER;
  const canAccess = [UserRole.MANAGER, UserRole.EXPERT, UserRole.RECEPTIONIST].includes(currentRole);

  useEffect(() => {
    if (selectedCustomer) {
      if (selectedCustomer.dietPlan && selectedCustomer.dietPlan.length > 0) {
        setDietPlan(selectedCustomer.dietPlan);
      } else {
        loadTemplate('BLANK');
      }
    }
  }, [selectedCustomer]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [selectedCustomer?.dietChatHistory, activeTab]);

  const loadTemplate = (type: 'BLANK' | 'DETOX' | 'BALANCED') => {
    // Deep copy to prevent reference issues
    setDietPlan(JSON.parse(safeStringify(TEMPLATES[type].days)));
    setShowTemplateMenu(false);
  };

  if (!canAccess) {
    return <div className="p-20 text-center text-slate-400 font-black">Erişim Yetkiniz Yok.</div>;
  }

  const handleSavePlan = () => {
    if (selectedCustomerId) {
      updateDietPlan(selectedCustomerId, dietPlan);
      alert("Diyet programı müşteriye iletildi!");
    }
  };

  const handleCopyPreviousDay = (currentIndex: number) => {
      if (currentIndex === 0) return;
      const prevDay = dietPlan[currentIndex - 1];
      const newPlan = [...dietPlan];
      
      // Deep copy meals to avoid reference issues
      newPlan[currentIndex] = {
          ...newPlan[currentIndex],
          meals: JSON.parse(safeStringify(prevDay.meals)),
          waterTarget: prevDay.waterTarget,
          notes: prevDay.notes
      };
      setDietPlan(newPlan);
  };

  // Helper to update specific meal details
  const updateMealDetail = (dayIndex: number, mealType: 'breakfast' | 'lunch' | 'dinner', field: keyof DietMeal, value: any) => {
      const newPlan = [...dietPlan];
      const meal = newPlan[dayIndex].meals[mealType];
      newPlan[dayIndex].meals[mealType] = { ...meal, [field]: value };
      setDietPlan(newPlan);
  };

  const updateDayDetail = (dayIndex: number, field: keyof DietDay, value: any) => {
      const newPlan = [...dietPlan];
      newPlan[dayIndex] = { ...newPlan[dayIndex], [field]: value };
      setDietPlan(newPlan);
  };

  const addSnack = (dayIndex: number) => {
      const newPlan = [...dietPlan];
      newPlan[dayIndex].meals.snacks.push({ title: 'Ara Öğün', content: '', calories: 0, isCheat: false });
      setDietPlan(newPlan);
  };

  const updateSnack = (dayIndex: number, snackIndex: number, field: keyof DietMeal, value: any) => {
      const newPlan = [...dietPlan];
      newPlan[dayIndex].meals.snacks[snackIndex] = { ...newPlan[dayIndex].meals.snacks[snackIndex], [field]: value };
      setDietPlan(newPlan);
  };

  const removeSnack = (dayIndex: number, snackIndex: number) => {
      const newPlan = [...dietPlan];
      newPlan[dayIndex].meals.snacks.splice(snackIndex, 1);
      setDietPlan(newPlan);
  };

  const handleSendMessage = () => {
    if (!selectedCustomerId || !chatInput.trim()) return;
    sendDietMessage(selectedCustomerId, {
      sender: isManager ? 'MANAGER' : 'DIETITIAN',
      content: chatInput,
      type: 'TEXT'
    });
    setChatInput('');
  };

  const handleChatImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && selectedCustomerId) {
      const file = e.target.files[0];
      setIsUploadingChat(true);
      try {
        const url = await uploadMedia(file, `customers/${selectedCustomerId}/dietChat`);
        const isVideo = /\.(mp4|webm|ogg|mov)(?:\?|$)/i.test(url) || url.includes('video');
        sendDietMessage(selectedCustomerId, {
          sender: isManager ? 'MANAGER' : 'DIETITIAN',
          content: url,
          type: isVideo ? 'VIDEO' as any : 'IMAGE'
        });
      } catch (error) {
        console.error("Error uploading media:", error);
        alert("Medya yüklenirken bir hata oluştu.");
      } finally {
        setIsUploadingChat(false);
        e.target.value = ''; 
      }
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0] && selectedCustomer) {
          const file = e.target.files[0];
          setIsUploadingGallery(true);
          try {
              const url = await uploadMedia(file, `customers/${selectedCustomer.id}/gallery`);
              const updatedGallery = [...(selectedCustomer.gallery || []), url];
              updateCustomer({ ...selectedCustomer, gallery: updatedGallery });
          } catch (error) {
              console.error("Error uploading media:", error);
              alert("Medya yüklenirken bir hata oluştu.");
          } finally {
              setIsUploadingGallery(false);
              e.target.value = ''; // Reset input
          }
      }
  };

  const handleDeleteGalleryImage = (index: number) => {
      if (selectedCustomer && window.confirm("Bu fotoğrafı silmek istediğinize emin misiniz?")) {
          const updatedGallery = selectedCustomer.gallery.filter((_, i) => i !== index);
          updateCustomer({ ...selectedCustomer, gallery: updatedGallery });
      }
  };

  // --- CALL LOGIC (NOW CONNECTED TO GLOBAL SYSTEM) ---
  const startCall = (type: 'VIDEO' | 'AUDIO') => {
      if (!selectedCustomerId) return;
      setShowCallMenu(false);
      
      // 1. Sisteme çağrıyı başlat (Müşteri ekranına düşer)
      initiateCall(selectedCustomerId, type);
      
      // 2. Chat'e bilgi düş
      sendDietMessage(selectedCustomerId, {
          sender: isManager ? 'MANAGER' : 'DIETITIAN',
          content: `${type === 'VIDEO' ? 'Görüntülü' : 'Sesli'} görüşme başlatıldı.`,
          type: 'CALL_REQUEST'
      });
  };

  const handleEndCall = () => {
      // Global çağrıyı sonlandır
      endCall();
      
      if (selectedCustomerId) {
        sendDietMessage(selectedCustomerId, {
            sender: isManager ? 'MANAGER' : 'DIETITIAN',
            content: `Görüşme sonlandı. (${new Date().toLocaleTimeString()})`,
            type: 'TEXT'
        });
      }
  };

  const sendAppointmentRequest = () => {
      if (!selectedCustomerId || !scheduleTime) return;
      sendDietMessage(selectedCustomerId, {
          sender: isManager ? 'MANAGER' : 'DIETITIAN',
          content: `📅 Online Görüşme Randevusu\n⏰ Saat: ${scheduleTime}\n\nLütfen belirtilen saatte uygulama üzerinden çevrimiçi olunuz.`,
          type: 'TEXT'
      });
      setScheduleTime('');
      setShowCallMenu(false);
  };

  const handleWellnessSubmit = () => {
      if (!selectedCustomerId) return;
      
      addWellnessEntry(selectedCustomerId, {
          ...wellnessForm,
          date: new Date().toISOString()
      });
      
      showToast("Wellness verisi eklendi!", "SUCCESS");
      setWellnessForm({
          sleepHours: 7,
          stressLevel: 5,
          activityMinutes: 30,
          waterIntake: 2,
          mood: WellnessMood.NEUTRAL,
          notes: ''
      });
  };

  const handleAIAnalysis = async () => {
      if (!selectedCustomer) return;
      setAiLoading(true);
      try {
          const result = await aiService.analyzeDietProgress(selectedCustomer);
          setAiAnalysis(result);
          showToast("AI Analizi Tamamlandı", "SUCCESS");
      } catch (error) {
          console.error("AI Analysis Error:", error);
          showToast("AI Analizi Başarısız", "ERROR");
      } finally {
          setAiLoading(false);
      }
  };

  const handleAIDietSuggestion = async () => {
      if (!selectedCustomer) return;
      const goal = prompt("Diyet hedefi nedir? (Örn: Kilo verme, Kas kazanımı, Detoks)", "Kilo verme");
      if (!goal) return;

      setAiLoading(true);
      try {
          const result = await aiService.getDietPlanSuggestion(selectedCustomer, goal);
          if (result && result.days) {
              setDietPlan(result.days);
              showToast("AI Diyet Önerisi Yüklendi", "SUCCESS");
          }
      } catch (error) {
          console.error("AI Suggestion Error:", error);
          showToast("AI Önerisi Alınamadı", "ERROR");
      } finally {
          setAiLoading(false);
      }
  };

  const handleGetChatSuggestions = async () => {
      if (!selectedCustomer) return;
      setAiLoading(true);
      try {
          const lastMessages = selectedCustomer.dietChatHistory?.slice(-5) || [];
          const result = await aiService.getChatReplySuggestion(selectedCustomer, lastMessages);
          setChatSuggestions(result.suggestions || []);
      } catch (error) {
          console.error("Chat Suggestion Error:", error);
      } finally {
          setAiLoading(false);
      }
  };

  const filteredCustomers = customers.filter(c => 
    c.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-200px)] flex gap-6 animate-in fade-in duration-500 relative">
      
      {/* ACTIVE CALL OVERLAY (DIETITIAN SIDE) */}
      {activeCall && selectedCustomer && activeCall.customerId === selectedCustomer.id && (
          <div className="fixed inset-0 z-[999] bg-slate-900 flex flex-col items-center justify-center text-white animate-in zoom-in-95 duration-500">
              <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
              {activeCall.type === 'VIDEO' && (
                  <div className="absolute inset-0 bg-gradient-to-b from-slate-800 to-black opacity-50">
                      <div className="w-full h-full flex items-center justify-center">
                          <UserCheck size={120} className="opacity-20"/>
                      </div>
                  </div>
              )}
              
              <div className="relative z-10 flex flex-col items-center gap-8">
                  <div className="w-32 h-32 rounded-full bg-slate-800 border-4 border-slate-700 flex items-center justify-center shadow-2xl overflow-hidden relative">
                      <span className="text-4xl font-black">{selectedCustomer.fullName.charAt(0)}</span>
                      {activeCall.status === 'RINGING' && <div className="absolute inset-0 border-4 border-emerald-500 rounded-full animate-ping"></div>}
                  </div>
                  
                  <div className="text-center space-y-2">
                      <h2 className="text-4xl font-black tracking-tighter">{selectedCustomer.fullName}</h2>
                      <p className="text-emerald-400 font-bold uppercase tracking-widest animate-pulse">
                          {activeCall.status === 'RINGING' ? 'Aranıyor...' : 'Canlı Bağlantı'}
                      </p>
                  </div>

                  <div className="flex items-center gap-6 mt-10">
                      <button className="p-6 rounded-full bg-white/10 hover:bg-white/20 transition-all backdrop-blur-md"><MicOff size={24}/></button>
                      {activeCall.type === 'VIDEO' && <button className="p-6 rounded-full bg-white/10 hover:bg-white/20 transition-all backdrop-blur-md"><VideoOff size={24}/></button>}
                      <button onClick={handleEndCall} className="p-8 rounded-full bg-rose-500 hover:bg-rose-600 transition-all shadow-xl hover:scale-110 active:scale-95">
                          <PhoneOff size={32} fill="white" />
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* LEFT SIDEBAR: Patient List */}
      <div className="w-80 bg-white rounded-[2.5rem] border border-slate-100 shadow-xl flex flex-col overflow-hidden">
        <div className="p-6 bg-slate-50 border-b border-slate-100">
           <div className="flex justify-between items-center mb-4">
               <h3 className="text-xl font-black italic text-slate-900 flex items-center gap-2">
                 <Apple className="text-emerald-500" /> Danışanlar
               </h3>
               <button 
                  onClick={() => navigate('/system-management')} 
                  className="px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-500 hover:text-indigo-600 hover:border-indigo-200 transition-all shadow-sm flex items-center gap-2 text-[10px] font-black uppercase tracking-widest"
               >
                  <Settings size={14} /> Rehber
               </button>
           </div>
           <div className="relative">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
             <input 
               value={searchTerm} 
               onChange={e => setSearchTerm(e.target.value)} 
               placeholder="İsim Ara..." 
               className="w-full pl-10 pr-4 py-3 rounded-xl bg-white border border-slate-200 text-sm font-bold outline-none focus:border-emerald-500 transition-all"
             />
           </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2 no-scrollbar">
           {filteredCustomers.map(c => (
             <button 
               key={c.id} 
               onClick={() => setSelectedCustomerId(c.id)}
               className={`w-full p-4 rounded-2xl flex items-center justify-between transition-all group ${selectedCustomerId === c.id ? 'bg-emerald-500 text-white shadow-lg' : 'bg-white hover:bg-slate-50 border border-transparent hover:border-slate-100'}`}
             >
               <div className="text-left">
                 <p className="font-black text-sm">{c.fullName}</p>
                 <p className={`text-[10px] font-bold uppercase tracking-widest ${selectedCustomerId === c.id ? 'text-emerald-100' : 'text-slate-400'}`}>{c.tier}</p>
               </div>
               {c.dietChatHistory && c.dietChatHistory.some(m => !m.isRead && m.sender === 'CUSTOMER') && (
                 <div className="w-3 h-3 bg-rose-500 rounded-full animate-pulse border-2 border-white"></div>
               )}
             </button>
           ))}
        </div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 bg-white rounded-[2.5rem] border border-slate-100 shadow-xl flex flex-col overflow-hidden relative">
        {!selectedCustomer ? (
          <div className="flex-1 flex flex-col items-center justify-center opacity-30">
             <Apple size={80} className="mb-4" />
             <p className="text-2xl font-black italic">Bir Danışan Seçin</p>
          </div>
        ) : (
          <>
            {/* Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50 backdrop-blur-md">
               <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center font-black text-lg">
                    {selectedCustomer.fullName.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-slate-900 italic">{selectedCustomer.fullName}</h2>
                    <p className="text-xs font-bold text-slate-50 flex items-center gap-2">
                       {selectedCustomer.phone} 
                       {isManager && <span className="px-2 py-0.5 bg-slate-200 rounded text-[9px]">MANAGER VIEW</span>}
                    </p>
                  </div>
               </div>
               
               <div className="flex bg-white p-1 rounded-xl shadow-sm border border-slate-100 items-center">
                  <button 
                    onClick={() => setActiveTab('PLAN')} 
                    className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'PLAN' ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}
                  >
                    <FileText size={14}/> Program
                  </button>
                  <button 
                    onClick={() => setActiveTab('WELLNESS')} 
                    className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'WELLNESS' ? 'bg-amber-500 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}
                  >
                    <Activity size={14}/> Wellness & Analiz
                  </button>
                  <button 
                    onClick={() => setActiveTab('GALLERY')} 
                    className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'GALLERY' ? 'bg-rose-500 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}
                  >
                    <ImageIcon size={14}/> Galeri
                  </button>
                  <button 
                    onClick={() => setActiveTab('CHAT')} 
                    className={`px-6 py-2 rounded-lg text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${activeTab === 'CHAT' ? 'bg-emerald-500 text-white shadow-md' : 'text-slate-400 hover:bg-slate-50'}`}
                  >
                    <MessageCircle size={14}/> İletişim
                  </button>
                  <div className="w-px h-6 bg-slate-200 mx-2"></div>
                  <button 
                    onClick={() => navigate('/customers')} 
                    className="px-4 py-2 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-all"
                    title="Detaylı CRM Profili"
                  >
                    <User size={18}/>
                  </button>
               </div>
            </div>

            {/* TAB CONTENT: PLAN EDITOR */}
            {activeTab === 'PLAN' && (
              <div className="flex-1 overflow-y-auto p-8 bg-slate-50">
                 <div className="max-w-7xl mx-auto space-y-8">
                    <div className="flex justify-between items-center bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
                       <h3 className="text-2xl font-black italic text-slate-700 flex items-center gap-3">
                           <Apple className="text-emerald-500"/> Haftalık Beslenme Programı
                       </h3>
                       <div className="flex gap-2 relative">
                           <button 
                               onClick={handleAIDietSuggestion} 
                               disabled={aiLoading}
                               className="px-6 py-4 bg-emerald-50 text-emerald-600 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-emerald-100 transition-all flex items-center gap-2 border border-emerald-100 disabled:opacity-50"
                           >
                               <Zap size={16} className={aiLoading ? "animate-pulse" : ""} /> {aiLoading ? "AI Hazırlıyor..." : "AI Önerisi"}
                           </button>

                           <button onClick={() => setShowTemplateMenu(!showTemplateMenu)} className="px-6 py-4 bg-indigo-50 text-indigo-600 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-100 transition-all flex items-center gap-2 border border-indigo-100">
                              <ClipboardList size={16} /> Şablon Yükle
                           </button>
                           
                           {showTemplateMenu && (
                               <div className="absolute top-16 right-0 bg-white border border-slate-100 shadow-2xl rounded-2xl p-2 w-64 z-20 animate-in fade-in zoom-in-95">
                                   <p className="px-4 py-2 text-[10px] font-black uppercase text-slate-400 tracking-widest">Hazır Programlar</p>
                                   <button onClick={() => loadTemplate('BLANK')} className="w-full text-left px-4 py-3 hover:bg-slate-50 rounded-xl text-sm font-bold text-slate-600 flex items-center gap-2"><FilePlus size={14}/> Boş Şablon</button>
                                   <button onClick={() => loadTemplate('DETOX')} className="w-full text-left px-4 py-3 hover:bg-emerald-50 rounded-xl text-sm font-bold text-emerald-600 flex items-center gap-2"><LeafIcon/> Hızlı Ödem Atıcı</button>
                                   <button onClick={() => loadTemplate('BALANCED')} className="w-full text-left px-4 py-3 hover:bg-amber-50 rounded-xl text-sm font-bold text-amber-600 flex items-center gap-2"><Scale size={14}/> Dengeli Yaşam</button>
                               </div>
                           )}

                           <button onClick={() => loadTemplate('BLANK')} className="px-6 py-4 bg-rose-50 text-rose-500 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-rose-100 hover:text-rose-600 transition-all flex items-center gap-2">
                              <Trash2 size={16} /> Temizle
                           </button>
                           <button onClick={handleSavePlan} className="px-8 py-4 bg-emerald-500 text-white rounded-2xl font-black shadow-xl hover:bg-emerald-600 transition-all flex items-center gap-2 active:scale-95">
                              <Save size={18} /> KAYDET VE GÖNDER
                           </button>
                       </div>
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-6 pb-20">
                       {dietPlan.map((day, dayIdx) => (
                         <div key={dayIdx} className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all relative group">
                            
                            {/* Copy Previous Day Button */}
                            {dayIdx > 0 && (
                                <button 
                                    onClick={() => handleCopyPreviousDay(dayIdx)}
                                    className="absolute top-6 right-16 p-2 bg-slate-50 text-slate-400 rounded-lg hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                                    title="Önceki günü kopyala"
                                >
                                    <Copy size={14}/>
                                </button>
                            )}

                            <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-50">
                               <span className="font-black text-xl text-slate-800 italic">{day.dayName}</span>
                               <div className="flex items-center gap-2 bg-indigo-50 px-2 py-1 rounded-xl">
                                   <Droplets size={12} className="text-indigo-500"/>
                                   <input 
                                     type="number" 
                                     step="0.5"
                                     value={day.waterTarget} 
                                     onChange={(e) => updateDayDetail(dayIdx, 'waterTarget', Number(e.target.value))}
                                     className="w-10 bg-transparent text-center text-xs font-black text-indigo-700 outline-none"
                                   />
                                   <span className="text-[10px] font-bold text-indigo-400">LT</span>
                               </div>
                            </div>
                            
                            <div className="space-y-4">
                               {/* Main Meals */}
                               {[
                                 { type: 'breakfast' as const, label: 'Kahvaltı', color: 'amber' },
                                 { type: 'lunch' as const, label: 'Öğle', color: 'emerald' },
                                 { type: 'dinner' as const, label: 'Akşam', color: 'indigo' }
                               ].map((meal, mIdx) => (
                                 <div key={mIdx} className="relative group/input bg-slate-50 rounded-2xl p-3 border border-slate-100 focus-within:bg-white focus-within:shadow-md transition-all">
                                     <div className="flex justify-between items-center mb-2">
                                        <span className={`text-[10px] font-black uppercase text-${meal.color}-500 tracking-widest flex items-center gap-1`}>
                                            <Utensils size={10}/> {meal.label}
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <label className="flex items-center gap-1 cursor-pointer" title="Kaçamak Öğün">
                                                <input 
                                                    type="checkbox" 
                                                    checked={day.meals[meal.type].isCheat} 
                                                    onChange={(e) => updateMealDetail(dayIdx, meal.type, 'isCheat', e.target.checked)}
                                                    className="hidden"
                                                />
                                                <Flame size={12} className={day.meals[meal.type].isCheat ? "text-rose-500 fill-rose-500" : "text-slate-300 hover:text-rose-400"} />
                                            </label>
                                            <div className="flex items-center bg-white rounded-lg px-2 border border-slate-100">
                                                <input 
                                                    type="number" 
                                                    placeholder="kcal"
                                                    value={day.meals[meal.type].calories || ''}
                                                    onChange={(e) => updateMealDetail(dayIdx, meal.type, 'calories', Number(e.target.value))}
                                                    className="w-10 text-[9px] font-bold text-right outline-none"
                                                />
                                                <span className="text-[8px] text-slate-400 ml-1">cal</span>
                                            </div>
                                        </div>
                                     </div>
                                     <textarea 
                                       value={day.meals[meal.type].content}
                                       onChange={(e) => updateMealDetail(dayIdx, meal.type, 'content', e.target.value)}
                                       className="w-full bg-transparent text-sm font-medium resize-none h-16 outline-none text-slate-700 placeholder:text-slate-300"
                                       placeholder={`${meal.label} içeriği...`}
                                     />
                                 </div>
                               ))}

                               {/* Snacks Section */}
                               <div className="space-y-2">
                                   <div className="flex justify-between items-center">
                                       <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Ara Öğünler</span>
                                       <button onClick={() => addSnack(dayIdx)} className="w-5 h-5 bg-slate-100 rounded-full flex items-center justify-center text-slate-500 hover:bg-emerald-500 hover:text-white transition-all"><Plus size={12}/></button>
                                   </div>
                                   {day.meals.snacks.map((snack, sIdx) => (
                                       <div key={sIdx} className="flex gap-2 items-start bg-slate-50 p-2 rounded-xl border border-slate-100">
                                           <div className="flex-1">
                                               <input 
                                                   value={snack.content}
                                                   onChange={(e) => updateSnack(dayIdx, sIdx, 'content', e.target.value)}
                                                   placeholder="Ara öğün..."
                                                   className="w-full bg-transparent text-xs font-bold outline-none text-slate-700"
                                               />
                                               <div className="flex items-center gap-2 mt-1">
                                                   <input 
                                                       type="number" 
                                                       placeholder="kcal"
                                                       value={snack.calories || ''}
                                                       onChange={(e) => updateSnack(dayIdx, sIdx, 'calories', Number(e.target.value))}
                                                       className="w-10 text-[9px] bg-white px-1 rounded border border-slate-100 outline-none"
                                                   />
                                               </div>
                                           </div>
                                           <button onClick={() => removeSnack(dayIdx, sIdx)} className="text-slate-300 hover:text-rose-500"><X size={12}/></button>
                                       </div>
                                   ))}
                               </div>

                               {/* Daily Notes */}
                               <div className="pt-4 border-t border-slate-100">
                                   <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 flex items-center gap-1"><FileText size={10}/> Günlük Not</p>
                                   <textarea 
                                       value={day.notes}
                                       onChange={(e) => updateDayDetail(dayIdx, 'notes', e.target.value)}
                                       className="w-full bg-amber-50 rounded-xl p-3 text-xs font-medium text-amber-900 placeholder:text-amber-300 outline-none resize-none h-16 border border-amber-100"
                                       placeholder="Örn: Sabah aç karnına limonlu su içiniz..."
                                   />
                               </div>
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>
              </div>
            )}

            {/* TAB CONTENT: WELLNESS */}
            {activeTab === 'WELLNESS' && (
              <div className="flex-1 overflow-y-auto p-12 bg-slate-50">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-3xl font-black italic text-slate-800 flex items-center gap-3">
                        <Activity className="text-emerald-500"/> Wellness & Vücut Analizi
                    </h3>
                    <div className="flex gap-3">
                        <button 
                            onClick={handleAIAnalysis}
                            disabled={aiLoading}
                            className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold uppercase text-xs tracking-widest shadow-xl flex items-center gap-2 hover:bg-indigo-700 transition-all disabled:opacity-50"
                        >
                            <Brain size={16} className={aiLoading ? "animate-pulse" : ""} /> {aiLoading ? "AI Analiz Ediyor..." : "AI Analizi"}
                        </button>
                        <button 
                            onClick={() => navigate('/customers')} 
                            className="px-6 py-3 bg-slate-900 text-white rounded-xl font-bold uppercase text-xs tracking-widest shadow-xl flex items-center gap-2"
                        >
                            <Plus size={16}/> Yeni Ölçüm Ekle
                        </button>
                    </div>
                 </div>

                 {/* AI ANALYSIS RESULT */}
                 {aiAnalysis && (
                     <div className="mb-10 p-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[2.5rem] text-white shadow-2xl animate-in slide-in-from-top-4 duration-500 relative overflow-hidden">
                         <div className="absolute top-0 right-0 p-8 opacity-10">
                             <Brain size={120} />
                         </div>
                         <div className="relative z-10">
                             <div className="flex justify-between items-start mb-6">
                                 <div>
                                     <h4 className="text-2xl font-black italic mb-2">AI Gelişim Raporu</h4>
                                     <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${
                                         aiAnalysis.status === 'POSITIVE' ? 'bg-emerald-400 text-emerald-900' : 
                                         aiAnalysis.status === 'CRITICAL' ? 'bg-rose-400 text-rose-900' : 'bg-amber-400 text-amber-900'
                                     }`}>
                                         Durum: {aiAnalysis.status}
                                     </div>
                                 </div>
                                 <button onClick={() => setAiAnalysis(null)} className="p-2 hover:bg-white/20 rounded-full transition-all">
                                     <X size={20} />
                                 </button>
                             </div>
                             
                             <p className="text-lg font-medium mb-6 leading-relaxed opacity-90">{aiAnalysis.summary}</p>
                             
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                 <div className="space-y-4">
                                     <h5 className="text-xs font-black uppercase tracking-widest text-indigo-200">Önemli Bulgular</h5>
                                     <ul className="space-y-2">
                                         {aiAnalysis.insights.map((insight, idx) => (
                                             <li key={idx} className="flex items-start gap-3 text-sm font-bold">
                                                 <ChevronRight size={16} className="mt-0.5 text-indigo-300" />
                                                 {insight}
                                             </li>
                                         ))}
                                     </ul>
                                 </div>
                                 <div className="bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/10">
                                     <h5 className="text-xs font-black uppercase tracking-widest text-indigo-200 mb-3">Diyetisyen Tavsiyesi</h5>
                                     <p className="text-sm font-bold italic leading-relaxed">{aiAnalysis.recommendation}</p>
                                 </div>
                             </div>
                         </div>
                     </div>
                 )}

                 {/* WELLNESS INPUT FORM */}
                 <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm mb-10">
                     <h4 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2"><Plus size={16}/> Günlük Wellness Verisi Ekle</h4>
                     <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-6">
                         <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1"><Moon size={12}/> Uyku (Saat)</label>
                             <input type="number" value={wellnessForm.sleepHours} onChange={e => setWellnessForm({...wellnessForm, sleepHours: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-indigo-500"/>
                         </div>
                         <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1"><Brain size={12}/> Stres (1-10)</label>
                             <input type="number" min="1" max="10" value={wellnessForm.stressLevel} onChange={e => setWellnessForm({...wellnessForm, stressLevel: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-rose-500"/>
                         </div>
                         <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1"><Activity size={12}/> Aktivite (Dk)</label>
                             <input type="number" value={wellnessForm.activityMinutes} onChange={e => setWellnessForm({...wellnessForm, activityMinutes: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-emerald-500"/>
                         </div>
                         <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1"><Droplets size={12}/> Su (Lt)</label>
                             <input type="number" step="0.5" value={wellnessForm.waterIntake} onChange={e => setWellnessForm({...wellnessForm, waterIntake: Number(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-blue-500"/>
                         </div>
                         <div className="space-y-2">
                             <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1"><Smile size={12}/> Ruh Hali</label>
                             <select value={wellnessForm.mood} onChange={e => setWellnessForm({...wellnessForm, mood: e.target.value as WellnessMood})} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-700 outline-none focus:border-amber-500">
                                 {Object.values(WellnessMood).map(m => <option key={m} value={m}>{m}</option>)}
                             </select>
                         </div>
                     </div>
                     <button onClick={handleWellnessSubmit} className="w-full py-4 bg-slate-900 text-white rounded-xl font-black uppercase text-xs tracking-widest hover:bg-emerald-500 transition-colors shadow-lg">Veriyi Kaydet</button>
                 </div>

                 {/* WELLNESS CHARTS */}
                 {selectedCustomer.wellnessLog && selectedCustomer.wellnessLog.length > 0 && (
                     <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
                         {/* Sleep & Stress Chart */}
                         <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 h-[350px]">
                             <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2"><Moon size={14}/> Uyku & Stres Analizi</h4>
                             <ResponsiveContainer width="100%" height="85%">
                                 <AreaChart data={[...selectedCustomer.wellnessLog].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())}>
                                     <defs>
                                         <linearGradient id="colorSleep" x1="0" y1="0" x2="0" y2="1">
                                             <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                                             <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                         </linearGradient>
                                         <linearGradient id="colorStress" x1="0" y1="0" x2="0" y2="1">
                                             <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3}/>
                                             <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                                         </linearGradient>
                                     </defs>
                                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                     <XAxis dataKey="date" tickFormatter={(t) => new Date(t).toLocaleDateString('tr-TR', {day:'numeric', month:'short'})} axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                                     <Tooltip contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold'}} />
                                     <Area type="monotone" dataKey="sleepHours" name="Uyku (Saat)" stroke="#6366f1" fillOpacity={1} fill="url(#colorSleep)" strokeWidth={3} />
                                     <Area type="monotone" dataKey="stressLevel" name="Stres (1-10)" stroke="#f43f5e" fillOpacity={1} fill="url(#colorStress)" strokeWidth={3} />
                                     <Legend />
                                 </AreaChart>
                             </ResponsiveContainer>
                         </div>

                         {/* Activity Chart */}
                         <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 h-[350px]">
                             <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2"><Activity size={14}/> Aktivite Düzeyi (Dk)</h4>
                             <ResponsiveContainer width="100%" height="85%">
                                 <BarChart data={[...selectedCustomer.wellnessLog].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())}>
                                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                     <XAxis dataKey="date" tickFormatter={(t) => new Date(t).toLocaleDateString('tr-TR', {day:'numeric', month:'short'})} axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                                     <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold'}} />
                                     <Bar dataKey="activityMinutes" name="Aktivite (Dk)" fill="#10b981" radius={[10, 10, 0, 0]} barSize={20} />
                                     <Legend />
                                 </BarChart>
                             </ResponsiveContainer>
                         </div>
                     </div>
                 )}
                 
                 {(!selectedCustomer.bodyAnalysis || selectedCustomer.bodyAnalysis.length === 0) ? (
                    <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100">
                        <Scale size={48} className="mx-auto text-slate-300 mb-4"/>
                        <p className="text-slate-400 font-bold italic">Kayıtlı vücut analiz verisi bulunamadı.</p>
                    </div>
                 ) : (
                    <div className="space-y-8">
                        {/* CHART SECTION: WEIGHT & MUSCLE */}
                        <div className="bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 relative h-[400px]">
                            <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-6 ml-2 flex items-center gap-2"><Scale size={14}/> Kilo & Kas Değişimi</h4>
                            <ResponsiveContainer width="100%" height="85%">
                                <LineChart data={[...selectedCustomer.bodyAnalysis]}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                    <XAxis 
                                        dataKey="date" 
                                        tickFormatter={(t) => new Date(t).toLocaleDateString('tr-TR', {day:'numeric', month:'short'})} 
                                        axisLine={false} 
                                        tickLine={false} 
                                        tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} 
                                    />
                                    <YAxis hide domain={['dataMin - 2', 'dataMax + 2']} />
                                    <Tooltip 
                                        contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold'}}
                                    />
                                    <Legend />
                                    <Line type="monotone" dataKey="weight" name="Kilo (kg)" stroke="#334155" strokeWidth={4} dot={{r:4}} activeDot={{r:6}} />
                                    <Line type="monotone" dataKey="muscleMass" name="Kas Kütlesi (kg)" stroke="#10b981" strokeWidth={4} dot={{r:4}} activeDot={{r:6}} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Son Ölçüm Kartı */}
                        <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-xl grid grid-cols-2 md:grid-cols-4 gap-8">
                            {[
                                { label: 'GÜNCEL KİLO', val: selectedCustomer.bodyAnalysis[selectedCustomer.bodyAnalysis.length-1].weight, unit: 'kg', color: 'text-white' },
                                { label: 'YAĞ ORANI', val: selectedCustomer.bodyAnalysis[selectedCustomer.bodyAnalysis.length-1].fatPercentage, unit: '%', color: 'text-amber-400' },
                                { label: 'KAS KÜTLESİ', val: selectedCustomer.bodyAnalysis[selectedCustomer.bodyAnalysis.length-1].muscleMass, unit: 'kg', color: 'text-emerald-400' },
                                { label: 'VÜCUT KİTLE İNDEKSİ', val: selectedCustomer.bodyAnalysis[selectedCustomer.bodyAnalysis.length-1].bmi, unit: 'BMI', color: 'text-indigo-400' },
                            ].map((stat, i) => (
                                <div key={i} className="text-center">
                                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2">{stat.label}</p>
                                    <p className={`text-5xl font-black italic ${stat.color}`}>{stat.val} <span className="text-sm opacity-50">{stat.unit}</span></p>
                                </div>
                            ))}
                        </div>

                        {/* Geçmiş Liste */}
                        <div className="bg-white rounded-[3rem] shadow-sm border border-slate-100 overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr>
                                        <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Tarih</th>
                                        <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Kilo</th>
                                        <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Yağ %</th>
                                        <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Kas</th>
                                        <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">BMI</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {[...selectedCustomer.bodyAnalysis].reverse().map((rec, i) => (
                                        <tr key={i} className="hover:bg-slate-50 transition-colors">
                                            <td className="p-6 font-bold text-slate-700">{new Date(rec.date).toLocaleDateString('tr-TR')}</td>
                                            <td className="p-6 font-black text-slate-900">{rec.weight}</td>
                                            <td className="p-6 font-bold text-slate-600">{rec.fatPercentage}</td>
                                            <td className="p-6 font-bold text-slate-600">{rec.muscleMass}</td>
                                            <td className="p-6 font-bold text-slate-600">{rec.bmi}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                 )}
              </div>
            )}

            {/* TAB CONTENT: GALLERY */}
            {activeTab === 'GALLERY' && (
              <div className="flex-1 overflow-y-auto p-12 bg-slate-50">
                 <div className="flex justify-between items-center mb-8">
                    <h3 className="text-3xl font-black italic text-slate-800 flex items-center gap-3">
                        <ImageIcon className="text-emerald-500"/> Gelişim Galerisi
                    </h3>
                    <label className={`px-6 py-3 bg-slate-900 text-white rounded-xl font-bold uppercase text-xs tracking-widest shadow-xl flex items-center gap-2 transition-all ${isUploadingGallery ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:bg-black'}`}>
                        {isUploadingGallery ? <RefreshCw size={16} className="animate-spin"/> : <Camera size={16}/>} 
                        {isUploadingGallery ? 'Yükleniyor...' : 'Medya Ekle'}
                        <input type="file" accept="image/*,video/*" className="hidden" onChange={handleGalleryUpload} disabled={isUploadingGallery} />
                    </label>
                 </div>

                 {(!selectedCustomer.gallery || selectedCustomer.gallery.length === 0) ? (
                    <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100">
                        <ImageIcon size={48} className="mx-auto text-slate-300 mb-4"/>
                        <p className="text-slate-400 font-bold italic">Henüz medya yüklenmedi.</p>
                    </div>
                 ) : (
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {selectedCustomer.gallery.map((mediaUrl, idx) => {
                            const isVideo = /\.(mp4|webm|ogg|mov)(?:\?|$)/i.test(mediaUrl) || mediaUrl.includes('video');
                            return (
                            <div key={idx} className="aspect-square rounded-[2rem] overflow-hidden relative group border border-slate-200 bg-white shadow-md">
                                {isVideo ? (
                                    <video src={mediaUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" muted loop playsInline onMouseOver={e => (e.target as HTMLVideoElement).play()} onMouseOut={e => (e.target as HTMLVideoElement).pause()} />
                                ) : (
                                    <img src={mediaUrl} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                )}
                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4 backdrop-blur-sm">
                                    <button onClick={() => window.open(mediaUrl, '_blank')} className="p-3 bg-white/20 text-white rounded-full hover:bg-emerald-500 transition-all" title="Büyüt"><Eye size={20}/></button>
                                    <button onClick={(e) => { e.stopPropagation(); handleDeleteGalleryImage(idx); }} className="p-3 bg-white/20 text-white rounded-full hover:bg-rose-500 transition-all" title="Sil"><Trash2 size={20}/></button>
                                </div>
                                <div className="absolute bottom-4 left-4 bg-black/60 px-3 py-1 rounded-lg text-[9px] font-black text-white uppercase tracking-widest backdrop-blur-md">
                                    #{idx + 1}
                                </div>
                            </div>
                        )})}
                    </div>
                 )}
              </div>
            )}

            {/* TAB CONTENT: CHAT */}
            {activeTab === 'CHAT' && (
              <div className="flex-1 flex flex-col bg-[#e5ddd5] relative overflow-hidden">
                 {/* Chat Area */}
                 <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/subtle-white-feathers.png')] opacity-50 pointer-events-none"></div>
                 
                 <div className="flex-1 overflow-y-auto p-6 space-y-4 relative z-10 min-h-0" ref={chatScrollRef}>
                    {!selectedCustomer.dietChatHistory || selectedCustomer.dietChatHistory.length === 0 ? (
                       <div className="text-center py-20 text-slate-500 opacity-60 font-bold italic">
                          Henüz mesajlaşma başlamadı.
                       </div>
                    ) : (
                       selectedCustomer.dietChatHistory.map(msg => {
                          const isMe = msg.sender !== 'CUSTOMER';
                          // Manager, Personelin mesajlarını görür ve kimin attığını bilir.
                          const displayName = msg.sender === 'MANAGER' ? 'Yönetici' : (msg.sender === 'DIETITIAN' ? 'Diyetisyen' : selectedCustomer.fullName);
                          
                          return (
                            <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                               <div className={`max-w-[70%] p-4 rounded-2xl shadow-sm relative ${isMe ? 'bg-emerald-500 text-white rounded-tr-none' : 'bg-white text-slate-800 rounded-tl-none'}`}>
                                  <p className={`text-[9px] font-black uppercase tracking-widest mb-1 opacity-50 ${isMe ? 'text-emerald-100' : 'text-slate-400'}`}>{displayName}</p>
                                  
                                  {msg.type === 'IMAGE' ? (
                                    <img src={msg.content} className="rounded-lg max-w-full h-auto cursor-pointer hover:opacity-90 transition-opacity" onClick={() => window.open(msg.content, '_blank')} />
                                  ) : msg.type === 'VIDEO' ? (
                                    <video src={msg.content} className="rounded-lg max-w-full h-auto" controls playsInline />
                                  ) : msg.type === 'CALL_REQUEST' ? (
                                    <div className="flex items-center gap-3 bg-slate-100/20 p-3 rounded-xl border border-white/10">
                                       <Phone size={20} className="text-white animate-pulse"/> 
                                       <span className="font-bold text-sm italic">{msg.content}</span>
                                    </div>
                                  ) : (
                                    <p className="text-sm font-bold leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                                  )}
                                  
                                  <p className={`text-[8px] mt-2 text-right opacity-50 ${isMe ? 'text-emerald-100' : 'text-slate-400'}`}>
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </p>
                               </div>
                            </div>
                          );
                       })
                    )}
                 </div>

                 {/* AI CHAT SUGGESTIONS */}
                 <div className="px-6 py-2 bg-white/80 backdrop-blur-md border-t border-slate-200 relative z-10">
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2">
                        <button 
                            onClick={handleGetChatSuggestions}
                            disabled={aiLoading}
                            className="flex-shrink-0 p-2 bg-indigo-100 text-indigo-600 rounded-full hover:bg-indigo-200 transition-all disabled:opacity-50"
                            title="AI Önerileri Al"
                        >
                            <Brain size={16} className={aiLoading ? "animate-pulse" : ""} />
                        </button>
                        {chatSuggestions.map((suggestion, idx) => (
                            <button 
                                key={idx}
                                onClick={() => {
                                    setChatInput(suggestion);
                                    setChatSuggestions([]);
                                }}
                                className="flex-shrink-0 px-4 py-2 bg-white border border-slate-200 rounded-full text-xs font-bold text-slate-600 hover:border-emerald-500 hover:text-emerald-600 transition-all shadow-sm whitespace-nowrap"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                 </div>

                 {/* Input Area */}
                 <div className="p-4 bg-white border-t border-slate-200 relative z-30 flex items-center gap-4 shadow-[0_-5px_20px_rgba(0,0,0,0.05)]"> 
                    <div className="relative">
                        <button onClick={() => setShowCallMenu(!showCallMenu)} className={`p-3 rounded-full transition-all shadow-sm shrink-0 ${showCallMenu ? 'bg-slate-900 text-white' : 'bg-white text-slate-500 hover:bg-emerald-500 hover:text-white'}`} title="İletişim Seçenekleri">
                           {showCallMenu ? <X size={20} /> : <Phone size={20}/>}
                        </button>
                        
                        {/* Call Menu Popover */}
                        {showCallMenu && (
                            <div className="absolute bottom-16 left-0 bg-white border border-slate-200 shadow-2xl rounded-2xl p-2 w-64 animate-in slide-in-from-bottom-4 zoom-in-95 z-[100]">
                                <p className="text-[9px] font-black uppercase text-slate-400 mb-2 px-2 tracking-widest">İletişim Yöntemi</p>
                                <button onClick={() => startCall('AUDIO')} className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl text-left transition-colors">
                                    <div className="bg-emerald-100 text-emerald-600 p-2 rounded-lg"><Phone size={16}/></div>
                                    <span className="text-sm font-bold text-slate-700">Sesli Arama Başlat</span>
                                </button>
                                <button onClick={() => startCall('VIDEO')} className="w-full flex items-center gap-3 p-3 hover:bg-slate-50 rounded-xl text-left transition-colors">
                                    <div className="bg-indigo-100 text-indigo-600 p-2 rounded-lg"><Video size={16}/></div>
                                    <span className="text-sm font-bold text-slate-700">Görüntülü Ara</span>
                                </button>
                                <div className="h-px bg-slate-100 my-1"></div>
                                <div className="p-2 bg-amber-50 rounded-xl border border-amber-100 mt-1">
                                    <p className="text-[9px] font-black uppercase text-amber-600 mb-2 flex items-center gap-1"><Calendar size={10}/> İleri Tarihli Randevu</p>
                                    <div className="flex gap-2">
                                        <input 
                                            type="time" 
                                            value={scheduleTime}
                                            onChange={(e) => setScheduleTime(e.target.value)}
                                            className="w-full bg-white border border-amber-200 rounded-lg px-2 py-1 text-xs font-bold outline-none"
                                        />
                                        <button onClick={sendAppointmentRequest} className="bg-amber-500 text-white rounded-lg px-3 py-1 hover:bg-amber-600"><Send size={12}/></button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <label className={`p-3 bg-white text-slate-500 rounded-full transition-all shadow-sm shrink-0 ${isUploadingChat ? 'opacity-50 cursor-not-allowed' : 'hover:bg-emerald-500 hover:text-white cursor-pointer'}`} title="Medya Gönder">
                       {isUploadingChat ? <Loader2 size={20} className="animate-spin"/> : <ImageIcon size={20}/>}
                       <input type="file" accept="image/*,video/*" className="hidden" onChange={handleChatImageUpload} disabled={isUploadingChat} />
                    </label>
                    <input 
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleSendMessage()}
                      placeholder="Mesaj yazın..." 
                      className="flex-1 p-4 rounded-full border border-slate-300 outline-none focus:border-emerald-500 transition-all font-medium text-slate-700 bg-slate-50" 
                    />
                    <button onClick={handleSendMessage} className="p-4 bg-emerald-500 text-white rounded-full hover:bg-emerald-600 transition-all shadow-lg active:scale-95 shrink-0">
                       <Send size={20} />
                    </button>
                 </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const LeafIcon = () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>
);