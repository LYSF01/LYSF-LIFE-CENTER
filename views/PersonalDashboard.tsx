import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
    User, TrendingUp, Calendar, Zap, Heart, Sparkles, 
    ChevronRight, Award, Target, Activity, Clock, 
    Star, ShieldCheck, Bell, Settings, LogOut,
    Weight, Ruler, Flame, Droplets, Smartphone, QrCode, Share2
} from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';

export const PersonalDashboard: React.FC = () => {
    const navigate = useNavigate();
    const { currentUser, customers, appointments, generateAIResponse, showToast } = useSalon();
    const authUser = currentUser as any;
    const user = customers.find(c => c.id === authUser?.uid || (c as any).uid === authUser?.uid) || authUser;
    const [motivation, setMotivation] = useState<string>("Yükleniyor...");
    const [activeTab, setActiveTab] = useState<'overview' | 'progress' | 'sessions'>('overview');
    const [showWallet, setShowWallet] = useState(false);
    const [showEvolutionNotif, setShowEvolutionNotif] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setShowEvolutionNotif(true), 1500);
        return () => clearTimeout(timer);
    }, []);

    // Real Data
    const loyaltyPoints = user?.dna?.loyaltyPuan || 0;
    const totalSpent = user?.dna?.totalSpent || 0;
    const sessionCount = user?.history?.length || appointments.filter(a => a.customerId === (user?.id || user?.uid)).length || 0;
    const activePackages = user?.packages?.length || 0;
    const nextVisit = user?.dna?.nextVisitPrediction || 'Yakında';

    useEffect(() => {
        const fetchMotivation = async () => {
            const prompt = `
                Müşteri adı: ${user?.fullName || 'Değerli Misafirimiz'}
                L'YSF Life Center'ın "Love Your Self First" felsefesine uygun, 
                lüks, ilham verici ve isme özel kısa bir günlük motivasyon mesajı oluştur.
                Maksimum 15 kelime olsun.
            `;
            const response = await generateAIResponse(prompt, "Sen lüks bir wellness merkezinin motivasyon koçusun.");
            setMotivation(response);
        };
        fetchMotivation();
    }, [user]);

    // Mock data for charts (could be real if bodyAnalysis is populated)
    const progressData = user?.bodyAnalysis?.length ? 
        user.bodyAnalysis.map((ba: any) => ({
            date: ba.date.split('T')[0],
            weight: ba.weight,
            fat: ba.fatPercentage
        })) : [
        { date: '01/03', weight: 72.5, fat: 24.2 },
        { date: '05/03', weight: 71.8, fat: 23.8 },
        { date: '10/03', weight: 71.2, fat: 23.5 },
        { date: '15/03', weight: 70.5, fat: 23.1 },
        { date: '20/03', weight: 69.8, fat: 22.8 },
    ];

    const stats = [
        { label: 'TOPLAM SEANS', value: sessionCount, icon: Clock, color: 'text-indigo-500', bg: 'bg-indigo-50' },
        { label: 'SADAKAT PUANI', value: loyaltyPoints, icon: Star, color: 'text-amber-500', bg: 'bg-amber-50' },
        { label: 'TOPLAM HARCAMA', value: `${totalSpent.toLocaleString()} TL`, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50' },
        { label: 'AKTİF PAKETLER', value: activePackages, icon: Zap, color: 'text-rose-500', bg: 'bg-rose-50' },
    ];

    return (
        <div className="w-full relative">
            <AnimatePresence>
                {showEvolutionNotif && (
                    <motion.div
                        initial={{ opacity: 0, y: -50, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -50, scale: 0.9 }}
                        className="fixed top-8 left-1/2 -translate-x-1/2 z-[200] w-full max-w-md"
                    >
                        <div className="bg-slate-900 text-white p-6 rounded-[2rem] shadow-2xl border border-white/10 flex items-center gap-6 relative overflow-hidden">
                            <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/10 to-transparent"></div>
                            <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shrink-0 animate-pulse">
                                <Zap size={24} className="text-white" />
                            </div>
                            <div className="flex-1">
                                <h4 className="text-sm font-black italic tracking-tight">SİSTEM EVRİMİ TAMAMLANDI</h4>
                                <p className="text-[10px] text-slate-400 font-medium leading-relaxed mt-1">
                                    AI motorumuz 4 yeni özellik ekledi ve performans iyileştirmeleri yaptı.
                                </p>
                            </div>
                            <button 
                                onClick={() => setShowEvolutionNotif(false)}
                                className="text-slate-500 hover:text-white transition-colors"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="max-w-7xl mx-auto">
                {/* Header Section */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
                    <div className="flex items-center gap-8">
                        <div className="relative">
                            <div className="w-32 h-32 rounded-[2.5rem] bg-slate-900 flex items-center justify-center text-white text-4xl font-black italic shadow-2xl overflow-hidden border-4 border-white">
                                {currentUser?.photoURL ? (
                                    <img src={currentUser.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                                ) : (
                                    currentUser?.displayName?.charAt(0) || 'L'
                                )}
                            </div>
                            <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-emerald-500 rounded-2xl border-4 border-white flex items-center justify-center text-white shadow-lg">
                                <ShieldCheck size={20}/>
                            </div>
                        </div>
                        <div>
                            <h1 className="text-5xl font-black italic tracking-tighter text-slate-900">
                                Merhaba, {currentUser?.displayName?.split(' ')[0] || 'Misafirimiz'}
                            </h1>
                            <div className="flex items-center gap-4 mt-2">
                                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white px-3 py-1 rounded-full shadow-sm border border-slate-100">{user?.tier || 'BRONZE'} ÜYE</span>
                                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-3 py-1 rounded-full">HESAP DOĞRULANDI</span>
                            </div>
                            
                            {/* Tier Progress Bar */}
                            <div className="mt-6 max-w-sm">
                                <div className="flex justify-between text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">
                                    <span>{totalSpent.toLocaleString()} TL Harcama</span>
                                    <span>Sonraki Seviye</span>
                                </div>
                                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                    <div 
                                        className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full" 
                                        style={{ width: `${Math.min(100, (totalSpent / 50000) * 100)}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                    {/* AI Motivation Card */}
                    <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="bg-slate-900 p-10 rounded-[3rem] text-white relative overflow-hidden shadow-3xl max-w-md group"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/30 to-transparent opacity-50 group-hover:opacity-100 transition-opacity duration-700"></div>
                        <div className="absolute -top-12 -right-12 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl"></div>
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-indigo-500/20 rounded-xl">
                                    <Sparkles className="text-amber-400" size={20}/>
                                </div>
                                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-300">GÜNLÜK AI MOTİVASYON</span>
                            </div>
                            <p className="text-xl font-black italic leading-relaxed tracking-tight">
                                "{motivation}"
                            </p>
                            <div className="mt-6 flex items-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                                <div className="w-8 h-px bg-slate-800"></div>
                                <span>LOVE YOUR SELF FIRST</span>
                            </div>
                        </div>
                    </motion.div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                    {stats.map((stat, i) => (
                        <motion.div 
                            key={i} 
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 flex items-center gap-6 hover:shadow-2xl transition-all hover:-translate-y-1"
                        >
                            <div className={`p-4 ${stat.bg} ${stat.color} rounded-2xl`}>
                                <stat.icon size={28}/>
                            </div>
                            <div>
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{stat.label}</p>
                                <p className="text-2xl font-black text-slate-900 tracking-tight">{stat.value}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                    {/* Left & Center: Progress & Charts */}
                    <div className="lg:col-span-2 space-y-12">
                        {/* Progress Chart */}
                        <div className="bg-white p-12 rounded-[4rem] shadow-3xl border border-slate-100">
                            <div className="flex justify-between items-center mb-12">
                                <div>
                                    <h3 className="text-3xl font-black italic tracking-tighter">Gelişim Takibi</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">SON 30 GÜNLÜK VERİLER</p>
                                </div>
                                <div className="flex gap-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">KİLO</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">YAĞ %</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="h-[400px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={progressData}>
                                        <defs>
                                            <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                                                <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                                            </linearGradient>
                                            <linearGradient id="colorFat" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 700, fill: '#94a3b8' }} />
                                        <Tooltip 
                                            contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', fontWeight: 700 }}
                                        />
                                        <Area type="monotone" dataKey="weight" stroke="#6366f1" strokeWidth={4} fillOpacity={1} fill="url(#colorWeight)" />
                                        <Area type="monotone" dataKey="fat" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorFat)" />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        </div>

                        {/* Measurements Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                            {[
                                { label: 'KİLO', value: '69.8', unit: 'kg', icon: Weight, color: 'text-indigo-500' },
                                { label: 'BOY', value: '178', unit: 'cm', icon: Ruler, color: 'text-emerald-500' },
                                { label: 'YAĞ ORANI', value: '22.8', unit: '%', icon: Flame, color: 'text-rose-500' },
                                { label: 'SU ORANI', value: '58.2', unit: '%', icon: Droplets, color: 'text-blue-500' },
                            ].map((m, i) => (
                                <div key={i} className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-slate-100 text-center hover:shadow-2xl transition-all">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-slate-50 ${m.color}`}>
                                        <m.icon size={24}/>
                                    </div>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{m.label}</p>
                                    <div className="flex items-baseline justify-center gap-1">
                                        <span className="text-2xl font-black text-slate-900">{m.value}</span>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase">{m.unit}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right: Appointments & Quick Actions */}
                    <div className="space-y-12">
                        {/* Upcoming Session */}
                        <div className="bg-white p-10 rounded-[3rem] shadow-3xl border border-slate-100">
                            <h3 className="text-2xl font-black italic tracking-tighter mb-8">Sıradaki Seans</h3>
                            <div className="p-8 bg-slate-900 rounded-[2.5rem] text-white relative overflow-hidden group">
                                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-transparent"></div>
                                <div className="relative z-10">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="p-3 bg-white/10 rounded-2xl"><Calendar size={24}/></div>
                                        <span className="text-[10px] font-black bg-emerald-500 px-3 py-1 rounded-full shadow-lg shadow-emerald-500/20">ONAYLANDI</span>
                                    </div>
                                    <h4 className="text-xl font-black italic mb-2 group-hover:text-indigo-300 transition-colors">G5 Bölgesel İncelme</h4>
                                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">YARIN • 14:30</p>
                                    <div className="mt-8 pt-8 border-t border-white/10 flex items-center justify-between">
                                        <div className="flex -space-x-3">
                                            {[1,2,3].map(i => (
                                                <div key={i} className="w-8 h-8 rounded-full border-2 border-slate-900 bg-slate-800 flex items-center justify-center text-[10px] font-black">
                                                    {i}
                                                </div>
                                            ))}
                                        </div>
                                        <button className="text-[10px] font-black uppercase tracking-widest text-indigo-400 hover:text-white transition-all">DETAYLAR</button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-white p-10 rounded-[3rem] shadow-3xl border border-slate-100">
                            <h3 className="text-2xl font-black italic tracking-tighter mb-8">Hızlı İşlemler</h3>
                            <div className="space-y-4">
                                {[
                                    { id: 'appointment', label: 'YENİ RANDEVU', icon: Calendar, color: 'bg-indigo-50 text-indigo-500' },
                                    { id: 'wallet', label: 'DİJİTAL KARTIM', icon: Award, color: 'bg-amber-50 text-amber-500' },
                                    { id: 'analysis', label: 'WELLNESS ANALİZİ', icon: Activity, color: 'bg-emerald-50 text-emerald-500' },
                                    { id: 'support', label: 'DESTEK / AI BOT', icon: Bell, color: 'bg-rose-50 text-rose-500' },
                                ].map((action, i) => (
                                    <button 
                                        key={i} 
                                        onClick={() => {
                                            if (action.id === 'wallet') setShowWallet(true);
                                            else if (action.id === 'appointment') navigate('/appointments');
                                        }}
                                        className="w-full p-6 bg-slate-50 hover:bg-slate-100 rounded-2xl flex items-center justify-between group transition-all"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`p-3 rounded-xl ${action.color}`}><action.icon size={20}/></div>
                                            <span className="text-xs font-black uppercase tracking-widest text-slate-900">{action.label}</span>
                                        </div>
                                        <ChevronRight size={16} className="text-slate-300 group-hover:translate-x-1 transition-all"/>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Loyalty Progress */}
                        <div className="bg-gradient-to-br from-amber-400 to-amber-600 p-10 rounded-[3rem] text-white shadow-3xl relative overflow-hidden group cursor-pointer" onClick={() => setShowWallet(true)}>
                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
                            <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700"></div>
                            <div className="relative z-10">
                                <h3 className="text-2xl font-black italic tracking-tighter mb-2">Sadakat Kartı</h3>
                                <p className="text-[10px] font-black uppercase tracking-widest text-amber-100 mb-8">10. SEANS HEDİYE!</p>
                                
                                <div className="grid grid-cols-5 gap-3 mb-8">
                                    {[1,2,3,4,5,6,7,8,9,10].map(i => {
                                        const pointsNeeded = i * 100;
                                        const isCompleted = loyaltyPoints >= pointsNeeded;
                                        return (
                                            <div key={i} className={`aspect-square rounded-xl border-2 flex items-center justify-center transition-all duration-500 ${isCompleted ? 'bg-white text-amber-600 border-white scale-110 shadow-lg' : 'bg-transparent border-white/30 text-white/30'}`}>
                                                {isCompleted ? <ShieldCheck size={16}/> : i}
                                            </div>
                                        );
                                    })}
                                </div>
                                
                                <p className="text-xs font-bold text-center">
                                    {loyaltyPoints >= 1000 ? 'Tebrikler! Hediye seansınız hazır.' : `Hediye seans için son ${Math.max(0, 10 - Math.floor(loyaltyPoints / 100))} adım!`}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Digital Wallet Modal */}
            <AnimatePresence>
                {showWallet && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/90 backdrop-blur-xl p-4">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="w-full max-w-md"
                        >
                        {/* Apple Wallet Style Card */}
                        <div className="bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-3xl border border-white/10 relative">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-transparent"></div>
                            
                            {/* Card Header */}
                            <div className="p-8 flex justify-between items-center border-b border-white/5 relative z-10">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-slate-900 font-black italic">L</div>
                                    <div>
                                        <h4 className="text-lg font-black italic text-white leading-none">L'YSF Life Center</h4>
                                        <p className="text-[8px] font-black text-indigo-400 uppercase tracking-widest mt-1">LOYALTY PASS</p>
                                    </div>
                                </div>
                                <button onClick={() => setShowWallet(false)} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white transition-colors">
                                    <LogOut size={20} className="rotate-90"/>
                                </button>
                            </div>

                            {/* Card Body */}
                            <div className="p-10 relative z-10">
                                <div className="flex justify-between mb-10">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">MÜŞTERİ</p>
                                        <h5 className="text-xl font-black text-white italic">{user?.fullName}</h5>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">ÜYELİK TİPİ</p>
                                        <h5 className="text-xl font-black text-amber-400 italic">PLATINUM</h5>
                                    </div>
                                </div>

                                <div className="flex justify-between mb-12">
                                    <div>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">PUAN BAKİYESİ</p>
                                        <div className="flex items-center gap-2">
                                            <Star className="text-amber-400" size={20}/>
                                            <h5 className="text-3xl font-black text-white">{loyaltyPoints}</h5>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">SON ZİYARET</p>
                                        <h5 className="text-lg font-black text-white">10.03.2024</h5>
                                    </div>
                                </div>

                                {/* QR Code Area */}
                                <div className="bg-white p-6 rounded-[2rem] flex flex-col items-center gap-4 shadow-inner">
                                    <QrCode size={120} className="text-slate-900"/>
                                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">HIZLI GİRİŞ İÇİN OKUTUN</p>
                                </div>
                            </div>

                            {/* Card Footer */}
                            <div className="p-8 bg-white/5 flex gap-4 relative z-10">
                                <button className="flex-1 py-4 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-100 transition-all">
                                    <Smartphone size={16}/> APPLE WALLET
                                </button>
                                <button className="flex-1 py-4 bg-slate-800 text-white rounded-2xl font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-700 transition-all">
                                    <Share2 size={16}/> PAYLAŞ
                                </button>
                            </div>
                        </div>
                        
                        <p className="text-center mt-8 text-slate-500 text-[10px] font-black uppercase tracking-widest">
                            BU KART L'YSF LIFE CENTER AYRICALIKLARINI KAPSAR
                        </p>
                    </motion.div>
                </div>
            )}
            </AnimatePresence>
        </div>
    );
};

const CheckCircle2 = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 6 9 17l-5-5"/>
    </svg>
);
