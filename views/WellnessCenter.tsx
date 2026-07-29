
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSalon } from '../store/SalonContext';
import { 
  Heart, 
  Target, 
  Users, 
  TrendingUp, 
  Calendar, 
  MessageSquare, 
  Sparkles, 
  CheckCircle2, 
  Clock, 
  ChevronRight,
  Plus,
  Search,
  Filter,
  X,
  Zap,
  Activity
} from 'lucide-react';

export const WellnessCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'plans' | 'tracking' | 'community'>('plans');
  const { showToast } = useSalon();
  const [showNewPlanModal, setShowNewPlanModal] = useState(false);
  const [showPlanDetails, setShowPlanDetails] = useState<any>(null);
  const [showNewDiscussionModal, setShowNewDiscussionModal] = useState(false);

  return (
    <div className="relative min-h-screen -m-8 p-8 overflow-hidden">
      {/* Atmospheric Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-rose-500/10 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="relative z-10 space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <h1 className="text-6xl font-black italic tracking-tighter text-slate-900 leading-none">Wellness Merkezi</h1>
            <p className="text-slate-400 font-bold uppercase tracking-[0.4em] mt-4 flex items-center gap-3">
              <Sparkles size={16} className="text-indigo-500" /> Kişiselleştirilmiş Deneyim & Topluluk
            </p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex bg-white/40 backdrop-blur-xl p-2 rounded-[2rem] shadow-xl border border-white/20"
          >
            {['plans', 'tracking', 'community'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-500 ${
                  activeTab === tab 
                    ? 'bg-slate-900 text-white shadow-2xl scale-105' 
                    : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                }`}
              >
                {tab === 'plans' ? 'Planlar' : tab === 'tracking' ? 'Takip' : 'Topluluk'}
              </button>
            ))}
          </motion.div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -30, filter: 'blur(10px)' }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          >
            {activeTab === 'plans' && <WellnessPlans onNewPlan={() => setShowNewPlanModal(true)} onStartPlan={(plan) => setShowPlanDetails(plan)} />}
            {activeTab === 'tracking' && <ProgressTracking />}
            {activeTab === 'community' && <CommunityForums onNewDiscussion={() => setShowNewDiscussionModal(true)} />}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* New Plan Modal */}
      <AnimatePresence>
        {showNewPlanModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[3rem] p-12 w-full max-w-2xl shadow-2xl border border-white/20 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none"><Sparkles size={200} /></div>
              
              <button onClick={() => setShowNewPlanModal(false)} className="absolute top-8 right-8 p-3 hover:bg-slate-100 rounded-full transition-colors">
                <X size={24} className="text-slate-400" />
              </button>

              <h3 className="text-4xl font-black italic text-slate-900 mb-2">Yeni Wellness Planı</h3>
              <p className="text-slate-500 mb-10 font-medium">AI destekli kişiselleştirilmiş planınızı oluşturun.</p>

              <div className="space-y-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Odak Noktası</label>
                  <div className="grid grid-cols-2 gap-4">
                    {['Kilo Verme', 'Kas Kazanımı', 'Zihinsel Denge', 'Detoks'].map(goal => (
                      <button key={goal} className="p-6 rounded-2xl border border-slate-100 hover:border-indigo-500 hover:bg-indigo-50 transition-all text-left group">
                        <p className="font-black text-slate-900 italic group-hover:text-indigo-600">{goal}</p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Yaşam Tarzı Notları</label>
                  <textarea 
                    className="w-full p-6 bg-slate-50 border border-slate-100 rounded-3xl h-32 resize-none focus:ring-8 focus:ring-indigo-500/10 outline-none font-medium text-slate-700 transition-all"
                    placeholder="Örn: Haftada 3 gün spor yapıyorum, uyku düzenim bozuk..."
                  />
                </div>

                <button 
                  onClick={() => {
                    showToast('AI Planınız oluşturuluyor...', 'INFO');
                    setTimeout(() => {
                      showToast('Yeni plan başarıyla oluşturuldu!', 'SUCCESS');
                      setShowNewPlanModal(false);
                    }, 2000);
                  }}
                  className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs hover:bg-indigo-600 transition-all shadow-2xl flex items-center justify-center gap-4"
                >
                  <Zap size={20} className="text-amber-400" />
                  AI İle Planı Oluştur
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Plan Details / Start Plan Modal */}
      <AnimatePresence>
        {showPlanDetails && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[3rem] p-0 w-full max-w-3xl shadow-2xl border border-white/20 relative overflow-hidden"
            >
              <div className="h-64 relative">
                <img src={showPlanDetails.image} className="w-full h-full object-cover" alt="" />
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
                <button onClick={() => setShowPlanDetails(null)} className="absolute top-8 right-8 p-3 bg-white/20 backdrop-blur-md hover:bg-white/40 rounded-full transition-colors">
                  <X size={24} className="text-white" />
                </button>
              </div>

              <div className="p-12 -mt-20 relative z-10">
                <div className="bg-white rounded-[2.5rem] p-10 shadow-2xl border border-slate-100">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h3 className="text-4xl font-black italic text-slate-900 mb-2">{showPlanDetails.title}</h3>
                      <div className="flex items-center gap-6 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                        <span className="flex items-center gap-2"><Clock size={14} className="text-indigo-500" /> {showPlanDetails.duration}</span>
                        <span className="flex items-center gap-2"><Activity size={14} className="text-rose-500" /> {showPlanDetails.intensity}</span>
                      </div>
                    </div>
                    <div className="px-6 py-2 bg-indigo-500 text-white rounded-full text-[10px] font-black uppercase tracking-widest">
                      {showPlanDetails.category}
                    </div>
                  </div>

                  <div className="space-y-6 mb-10">
                    <p className="text-slate-500 font-medium leading-relaxed">
                      Bu program, vücudunuzun doğal dengesini geri kazanması ve enerjinizi maksimize etmeniz için AI tarafından özel olarak optimize edilmiştir. 
                      Program süresince size özel beslenme tavsiyeleri ve aktivite önerileri sunulacaktır.
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Odak</p>
                        <p className="font-bold text-slate-900 italic">Metabolik Sağlık</p>
                      </div>
                      <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Zorluk</p>
                        <p className="font-bold text-slate-900 italic">{showPlanDetails.intensity}</p>
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => {
                      showToast(`${showPlanDetails.title} programı başlatıldı!`, 'SUCCESS');
                      setShowPlanDetails(null);
                    }}
                    className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs hover:bg-emerald-500 transition-all shadow-2xl flex items-center justify-center gap-4"
                  >
                    <Sparkles size={20} className="text-amber-400" />
                    Programı Hemen Başlat
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* New Discussion Modal */}
      <AnimatePresence>
        {showNewDiscussionModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[3rem] p-12 w-full max-w-2xl shadow-2xl border border-white/20 relative overflow-hidden"
            >
              <button onClick={() => setShowNewDiscussionModal(false)} className="absolute top-8 right-8 p-3 hover:bg-slate-100 rounded-full transition-colors">
                <X size={24} className="text-slate-400" />
              </button>

              <h3 className="text-4xl font-black italic text-slate-900 mb-2">Yeni Tartışma Başlat</h3>
              <p className="text-slate-500 mb-10 font-medium">Toplulukla deneyimlerinizi paylaşın veya soru sorun.</p>

              <div className="space-y-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Başlık</label>
                  <input 
                    type="text"
                    className="w-full p-6 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-8 focus:ring-indigo-500/10 outline-none font-bold italic text-slate-700 transition-all"
                    placeholder="Tartışma başlığı..."
                  />
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Kategori</label>
                  <select className="w-full p-6 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-8 focus:ring-indigo-500/10 outline-none font-bold italic text-slate-700 transition-all appearance-none">
                    <option>Sağlıklı Yaşam</option>
                    <option>Yoga & Meditasyon</option>
                    <option>Güzellik & Bakım</option>
                  </select>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Mesajınız</label>
                  <textarea 
                    className="w-full p-6 bg-slate-50 border border-slate-100 rounded-3xl h-32 resize-none focus:ring-8 focus:ring-indigo-500/10 outline-none font-medium text-slate-700 transition-all"
                    placeholder="Neler paylaşmak istersiniz?"
                  />
                </div>

                <button 
                  onClick={() => {
                    showToast('Tartışma başarıyla başlatıldı!', 'SUCCESS');
                    setShowNewDiscussionModal(false);
                  }}
                  className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black uppercase tracking-[0.2em] text-xs hover:bg-indigo-600 transition-all shadow-2xl flex items-center justify-center gap-4"
                >
                  <MessageSquare size={20} />
                  Tartışmayı Yayınla
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const WellnessPlans = ({ onNewPlan, onStartPlan }: { onNewPlan: () => void, onStartPlan: (plan: any) => void }) => {
  const { showToast } = useSalon();
  const plans = [
    {
      id: 1,
      title: "Detoks & Yenilenme",
      category: "Beslenme",
      duration: "21 Gün",
      intensity: "Orta",
      status: "Aktif",
      progress: 65,
      image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=800",
      color: "emerald"
    },
    {
      id: 2,
      title: "Zihin & Beden Dengesi",
      category: "Yoga",
      duration: "30 Gün",
      intensity: "Düşük",
      status: "Önerilen",
      progress: 0,
      image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=800",
      color: "indigo"
    },
    {
      id: 3,
      title: "Metabolik Hızlandırma",
      category: "Fitness",
      duration: "14 Gün",
      intensity: "Yüksek",
      status: "Tamamlandı",
      progress: 100,
      image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&q=80&w=800",
      color: "rose"
    }
  ];

  return (
    <div className="space-y-12">
      {/* AI Personalized Suggestion Banner */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden group"
      >
        <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-110 transition-transform duration-1000"><Sparkles size={200} /></div>
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Zap className="text-amber-400" size={24} />
              <span className="text-[10px] font-black uppercase tracking-[0.3em]">AI Kişiselleştirilmiş Öneri</span>
            </div>
            <h2 className="text-4xl font-black italic tracking-tighter leading-tight">
              Bugün için özel detoks <br /> seansınız hazır!
            </h2>
            <p className="text-indigo-100 font-medium max-w-xl">
              Son vücut analizinize ve uyku verilerinize dayanarak, metabolizmanızı hızlandıracak özel bir rutin hazırladık.
            </p>
          </div>
          <button 
            onClick={() => showToast('AI Önerisi başlatılıyor...', 'SUCCESS')}
            className="px-12 py-6 bg-white text-indigo-600 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-indigo-50 transition-all shadow-2xl hover:scale-105 active:scale-95"
          >
            Hemen İncele
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
      {plans.map((plan, i) => (
        <motion.div 
          key={plan.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-white/60 backdrop-blur-md rounded-[3.5rem] overflow-hidden shadow-2xl border border-white/40 group hover:shadow-indigo-500/10 transition-all duration-700 flex flex-col"
        >
          <div className="h-72 relative overflow-hidden">
            <img src={plan.image} alt={plan.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="absolute top-8 right-8 px-6 py-2 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-[0.2em] text-slate-900 shadow-2xl">
              {plan.category}
            </div>
          </div>
          <div className="p-12 flex-1 flex flex-col">
            <div className="flex justify-between items-start mb-8">
              <div>
                <h3 className="text-3xl font-black italic text-slate-900 mb-2 leading-tight">{plan.title}</h3>
                <div className="flex items-center gap-6 text-slate-400 text-[10px] font-black uppercase tracking-widest">
                  <span className="flex items-center gap-2"><Clock size={14} className="text-indigo-500" /> {plan.duration}</span>
                  <span className="flex items-center gap-2"><Sparkles size={14} className="text-rose-500" /> {plan.intensity}</span>
                </div>
              </div>
            </div>

            <div className="space-y-6 mb-10 mt-auto">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">İlerleme Durumu</span>
                <span className="text-sm font-black text-slate-900 italic">{plan.progress}%</span>
              </div>
              <div className="h-3 w-full bg-slate-100/50 rounded-full overflow-hidden border border-slate-100">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${plan.progress}%` }}
                  transition={{ duration: 1.5, ease: "circOut" }}
                  className={`h-full relative ${
                    plan.color === 'emerald' ? 'bg-emerald-500' : 
                    plan.color === 'indigo' ? 'bg-indigo-500' : 
                    'bg-rose-500'
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                </motion.div>
              </div>
            </div>

            <button 
              onClick={() => {
                if (plan.status === 'Aktif') {
                  showToast('Programa devam ediliyor...', 'INFO');
                } else if (plan.status === 'Önerilen') {
                  onStartPlan(plan);
                }
              }}
              className={`w-full py-6 rounded-[2rem] font-black uppercase tracking-[0.2em] text-[10px] transition-all duration-500 flex items-center justify-center gap-4 shadow-xl ${
              plan.status === 'Aktif' 
                ? 'bg-slate-900 text-white hover:bg-indigo-600 shadow-indigo-500/20' 
                : plan.status === 'Önerilen' 
                  ? 'bg-white text-slate-900 border border-slate-100 hover:border-indigo-500 hover:text-indigo-600' 
                  : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}>
              {plan.status === 'Aktif' ? 'Programa Devam Et' : plan.status === 'Önerilen' ? 'Hemen Başla' : 'Tamamlandı'}
              <ChevronRight size={18} />
            </button>
          </div>
        </motion.div>
      ))}
      
      <motion.button 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.3 }}
        onClick={onNewPlan}
        className="bg-white/40 backdrop-blur-md border-2 border-dashed border-slate-200 rounded-[3.5rem] p-12 flex flex-col items-center justify-center gap-6 group hover:bg-white hover:border-indigo-500 transition-all duration-700 shadow-xl"
      >
        <div className="p-8 bg-white rounded-[2rem] shadow-2xl group-hover:bg-indigo-500 group-hover:text-white transition-all duration-500 group-hover:rotate-90">
          <Plus size={40} />
        </div>
        <div className="text-center">
          <p className="font-black text-slate-900 uppercase tracking-[0.2em] text-xs mb-2">Yeni Plan</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">AI Destekli Oluştur</p>
        </div>
      </motion.button>
    </div>
  </div>
);
};

const ProgressTracking = () => {
  const stats = [
    { label: "Aktif Günler", value: "18", unit: "Gün", icon: Calendar, color: "indigo" },
    { label: "Yakılan Kalori", value: "12,450", unit: "kcal", icon: TrendingUp, color: "rose" },
    { label: "Wellness Skoru", value: "92", unit: "/100", icon: Sparkles, color: "emerald" },
    { label: "Tamamlanan Görevler", value: "45", unit: "Görev", icon: CheckCircle2, color: "amber" }
  ];

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white/60 backdrop-blur-md p-10 rounded-[3rem] shadow-2xl border border-white/40 flex items-center justify-between group hover:shadow-indigo-500/10 transition-all duration-500"
          >
            <div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">{stat.label}</p>
              <p className="text-4xl font-black text-slate-900 italic tracking-tighter">{stat.value} <span className="text-sm font-bold text-slate-400 not-italic tracking-normal">{stat.unit}</span></p>
            </div>
            <div className={`p-5 rounded-[1.5rem] shadow-xl ${
              stat.color === 'indigo' ? 'bg-indigo-500 text-white shadow-indigo-500/20' :
              stat.color === 'rose' ? 'bg-rose-500 text-white shadow-rose-500/20' :
              stat.color === 'emerald' ? 'bg-emerald-500 text-white shadow-emerald-500/20' :
              'bg-amber-500 text-white shadow-amber-500/20'
            } group-hover:scale-110 group-hover:rotate-12 transition-all duration-500`}>
              <stat.icon size={28} />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="bg-white/60 backdrop-blur-md rounded-[4rem] p-16 shadow-2xl border border-white/40 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:scale-110 transition-transform duration-1000"><TrendingUp size={200} /></div>
          <h3 className="text-3xl font-black italic text-slate-900 mb-12 flex items-center gap-6">
            <TrendingUp className="text-indigo-500" /> Haftalık Performans
          </h3>
          <div className="h-80 flex items-end justify-between gap-6">
            {[65, 80, 45, 90, 70, 85, 95].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-6">
                <div className="w-full relative group h-full flex flex-col justify-end">
                  <motion.div 
                    initial={{ height: 0 }}
                    animate={{ height: `${h}%` }}
                    transition={{ duration: 1, delay: i * 0.1, ease: "circOut" }}
                    className="w-full bg-indigo-500/10 rounded-[1.5rem] relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-indigo-600 to-indigo-400 transform translate-y-full group-hover:translate-y-0 transition-transform duration-700" />
                    <div className="absolute top-4 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity font-black text-white text-[10px]">{h}%</div>
                  </motion.div>
                </div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
                  {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][i]}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white/60 backdrop-blur-md rounded-[4rem] p-16 shadow-2xl border border-white/40 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:scale-110 transition-transform duration-1000"><Target size={200} /></div>
          <h3 className="text-3xl font-black italic text-slate-900 mb-12 flex items-center gap-6">
            <Target className="text-rose-500" /> Hedef Takibi
          </h3>
          <div className="space-y-10">
            {[
              { label: "Kilo Kontrolü", current: 72, target: 68, color: "rose", unit: "kg" },
              { label: "Su Tüketimi", current: 2.5, target: 3, color: "indigo", unit: "L" },
              { label: "Uyku Düzeni", current: 7.5, target: 8, color: "emerald", unit: "saat" }
            ].map((goal, i) => (
              <div key={i} className="space-y-4">
                <div className="flex justify-between items-end">
                  <div>
                    <span className="text-lg font-black text-slate-900 italic block">{goal.label}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Günlük Hedef</span>
                  </div>
                  <span className="text-sm font-black text-slate-900 italic">{goal.current} <span className="text-slate-400 not-italic">/ {goal.target} {goal.unit}</span></span>
                </div>
                <div className="h-4 w-full bg-slate-100/50 rounded-full overflow-hidden border border-slate-100 p-1">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min((goal.current / goal.target) * 100, 100)}%` }}
                    transition={{ duration: 1.5, ease: "circOut" }}
                    className={`h-full rounded-full relative ${
                      goal.color === 'rose' ? 'bg-rose-500 shadow-lg shadow-rose-500/30' :
                      goal.color === 'indigo' ? 'bg-indigo-500 shadow-lg shadow-indigo-500/30' :
                      'bg-emerald-500 shadow-lg shadow-emerald-500/30'
                    }`}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
                  </motion.div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const CommunityForums = ({ onNewDiscussion }: { onNewDiscussion: () => void }) => {
  const { showToast } = useSalon();
  const forums = [
    {
      title: "Sağlıklı Yaşam Sırları",
      description: "Günlük rutinler ve beslenme ipuçları hakkında her şey.",
      members: 1240,
      posts: 450,
      icon: Heart,
      color: "rose"
    },
    {
      title: "Yoga & Meditasyon",
      description: "Zihinsel denge ve esneklik üzerine deneyim paylaşımları.",
      members: 850,
      posts: 230,
      icon: Sparkles,
      color: "indigo"
    },
    {
      title: "Güzellik & Bakım",
      description: "Cilt bakımı ve estetik dünyasındaki yenilikler.",
      members: 2100,
      posts: 890,
      icon: Sparkles,
      color: "emerald"
    }
  ];

  return (
    <div className="space-y-12">
      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-8">
        <div className="flex-1 relative group">
          <Search className="absolute left-8 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" size={24} />
          <input 
            type="text" 
            placeholder="Toplulukta veya forumlarda ara..." 
            className="w-full pl-20 pr-10 py-7 bg-white/60 backdrop-blur-md rounded-[2.5rem] border border-white/40 shadow-2xl focus:ring-8 focus:ring-indigo-500/10 outline-none font-black italic text-lg transition-all"
          />
        </div>
        <button 
          onClick={onNewDiscussion}
          className="px-12 py-7 bg-indigo-500 text-white rounded-[2.5rem] shadow-2xl flex items-center gap-4 font-black uppercase tracking-widest text-xs hover:bg-indigo-600 transition-all hover:scale-105 active:scale-95"
        >
          <Plus size={20} /> Yeni Tartışma
        </button>
        <button 
          onClick={() => showToast('Filtreleme seçenekleri yakında aktif olacak.', 'INFO')}
          className="px-12 py-7 bg-slate-900 text-white rounded-[2.5rem] shadow-2xl flex items-center gap-4 font-black uppercase tracking-widest text-xs hover:bg-indigo-600 transition-all hover:scale-105 active:scale-95"
        >
          <Filter size={20} /> Filtrele
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {forums.map((forum, i) => (
          <motion.div 
            key={i}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white/60 backdrop-blur-md rounded-[3.5rem] p-12 shadow-2xl border border-white/40 group hover:shadow-indigo-500/10 transition-all duration-700 flex flex-col"
          >
            <div className={`w-20 h-20 rounded-[2rem] shadow-xl ${
              forum.color === 'rose' ? 'bg-rose-500 text-white shadow-rose-500/20' :
              forum.color === 'indigo' ? 'bg-indigo-500 text-white shadow-indigo-500/20' :
              'bg-emerald-500 text-white shadow-emerald-500/20'
            } flex items-center justify-center mb-10 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500`}>
              <forum.icon size={36} />
            </div>
            <h3 className="text-3xl font-black italic text-slate-900 mb-4 leading-tight">{forum.title}</h3>
            <p className="text-slate-500 font-medium text-sm mb-10 flex-1 leading-relaxed">{forum.description}</p>
            
            <div className="flex items-center justify-between pt-10 border-t border-slate-100/50">
              <div className="flex items-center gap-8">
                <div className="flex flex-col">
                  <span className="text-lg font-black text-slate-900 italic">{forum.members}</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Üye</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-lg font-black text-slate-900 italic">{forum.posts}</span>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Konu</span>
                </div>
              </div>
              <button 
                onClick={() => {
                  showToast('Topluluk tartışmasına katılındı.', 'SUCCESS');
                }}
                className="p-5 bg-slate-900 text-white rounded-2xl hover:bg-indigo-600 transition-all shadow-2xl hover:scale-110 active:scale-90"
              >
                <MessageSquare size={24} />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Recent Discussions */}
      <div className="bg-white/60 backdrop-blur-md rounded-[4rem] p-16 shadow-2xl border border-white/40 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-12 opacity-5 group-hover:scale-110 transition-transform duration-1000"><MessageSquare size={200} /></div>
        <h3 className="text-3xl font-black italic text-slate-900 mb-12 flex items-center gap-6">
          <MessageSquare className="text-indigo-500" /> Son Tartışmalar
        </h3>
        <div className="space-y-4">
            { [
              { title: "Yüz yogası hakkında deneyimleriniz neler?", category: "Yoga & Meditasyon", time: "2 saat önce", replies: 12 },
              { title: "Detoks kampı sonrası beslenme düzeni", category: "Sağlıklı Yaşam", time: "5 saat önce", replies: 24 },
              { title: "Yeni başlayanlar için meditasyon teknikleri", category: "Yoga & Meditasyon", time: "1 gün önce", replies: 8 },
              { title: "Cilt bakımında hyaluronik asit kullanımı", category: "Güzellik & Bakım", time: "2 gün önce", replies: 45 }
            ].map((topic, i) => (
              <motion.div 
                key={i}
                whileHover={{ x: 10 }}
                onClick={() => showToast(`${topic.title} tartışması açılıyor...`, 'INFO')}
                className="flex items-center justify-between p-8 rounded-[2.5rem] hover:bg-white transition-all cursor-pointer group border border-transparent hover:border-slate-100 hover:shadow-xl"
              >
              <div className="flex items-center gap-8">
                <div className="w-16 h-16 rounded-full bg-slate-100 border-4 border-white shadow-xl overflow-hidden">
                  <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${topic.title}`} alt="avatar" />
                </div>
                <div>
                  <h4 className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors italic">{topic.title}</h4>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">{topic.category}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">• {topic.time}</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-10">
                <div className="hidden md:flex items-center gap-3 text-slate-400">
                  <MessageSquare size={18} className="group-hover:text-indigo-500 transition-colors" />
                  <span className="text-sm font-black text-slate-900 italic">{topic.replies}</span>
                </div>
                <div className="p-3 bg-slate-50 rounded-full group-hover:bg-slate-900 group-hover:text-white transition-all">
                  <ChevronRight size={20} />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};
