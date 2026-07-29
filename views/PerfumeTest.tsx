import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Droplets, Heart, Zap, Star, ChevronRight, Loader2, Info, ShoppingBag, Share2, RefreshCw, ShieldCheck } from 'lucide-react';
import { useSalon } from '../store/SalonContext';

export const PerfumeTest: React.FC = () => {
    const { generateAIResponse, showToast } = useSalon();
    const [step, setStep] = useState(0);
    const [answers, setAnswers] = useState<string[]>([]);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);

    const questions = [
        {
            id: 'mood',
            text: 'Bugün kendinizi nasıl hissediyorsunuz?',
            options: [
                { label: 'Enerjik & Dinamik', icon: Zap, value: 'energetic' },
                { label: 'Sakin & Huzurlu', icon: Heart, value: 'calm' },
                { label: 'Gizemli & Çekici', icon: Star, value: 'mysterious' },
                { label: 'Profesyonel & Odaklı', icon: Sparkles, value: 'focused' }
            ]
        },
        {
            id: 'style',
            text: 'Giyim tarzınız hangisine daha yakın?',
            options: [
                { label: 'Klasik & Zarif', value: 'classic' },
                { label: 'Modern & Minimalist', value: 'modern' },
                { label: 'Bohem & Özgür', value: 'boho' },
                { label: 'Sportif & Rahat', value: 'sporty' }
            ]
        },
        {
            id: 'environment',
            text: 'En çok hangi ortamda bulunmaktan keyif alırsınız?',
            options: [
                { label: 'Lüks bir akşam yemeği', value: 'luxury' },
                { label: 'Doğada bir yürüyüş', value: 'nature' },
                { label: 'Modern bir sanat galerisi', value: 'art' },
                { label: 'Şehrin kalbinde bir kafe', value: 'city' }
            ]
        }
    ];

    const handleAnswer = (value: string) => {
        const newAnswers = [...answers, value];
        setAnswers(newAnswers);
        if (step < questions.length - 1) {
            setStep(step + 1);
        } else {
            runAnalysis(newAnswers);
        }
    };

    const runAnalysis = async (finalAnswers: string[]) => {
        setIsAnalyzing(true);
        try {
            const prompt = `
                Müşteri cevapları: ${finalAnswers.join(', ')}
                Bu kişiliğe ve ruh haline uygun bir "L'YSF Signature" parfüm önerisi oluştur.
                Özellikle "Baccarat Rouge 540" esintili, lüks ve kalıcı bir koku profili çiz.
                
                Yanıtı şu JSON formatında ver:
                {
                    "perfumeName": "L'YSF Signature No. X",
                    "notes": ["Üst Nota", "Kalp Nota", "Alt Nota"],
                    "description": "Kısa ve etkileyici bir açıklama",
                    "matchPercentage": 0-100,
                    "characterType": "Örn: Modern Aristokrat"
                }
            `;
            const response = await generateAIResponse(prompt, "Sen dünyanın en iyi parfümörlerinden birisin.");
            const parsed = JSON.parse(response);
            setResult(parsed);
        } catch (error) {
            console.error("Perfume Analysis Error:", error);
            setResult({
                perfumeName: "L'YSF Signature Gold",
                notes: ["Safran", "Yasemin", "Amberwood"],
                description: "Zarafetin ve gücün mükemmel dengesi. Baccarat esintileriyle büyüleyici bir iz bırakın.",
                matchPercentage: 98,
                characterType: "Lüks Tutkunu"
            });
        }
        setIsAnalyzing(false);
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white p-8 md:p-16 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-indigo-500/10 via-transparent to-rose-500/10"></div>
            
            <div className="max-w-4xl mx-auto relative z-10">
                <div className="text-center mb-16">
                    <h1 className="text-6xl font-black italic tracking-tighter mb-4 flex items-center justify-center gap-6">
                        AI Signature <Droplets className="text-indigo-400 animate-pulse" size={48}/>
                    </h1>
                    <p className="text-indigo-300 font-bold uppercase tracking-[0.4em]">Kişiye Özel Koku Analizi</p>
                </div>

                <AnimatePresence mode="wait">
                    {!result && !isAnalyzing ? (
                        <motion.div 
                            key="question"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="bg-white/5 backdrop-blur-xl p-12 rounded-[4rem] border border-white/10 shadow-3xl"
                        >
                            <div className="mb-12">
                                <div className="flex justify-between items-center mb-4">
                                    <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">SORU {step + 1} / {questions.length}</span>
                                    <div className="flex gap-2">
                                        {questions.map((_, i) => (
                                            <div key={i} className={`w-8 h-1 rounded-full ${i <= step ? 'bg-indigo-500' : 'bg-white/10'}`}></div>
                                        ))}
                                    </div>
                                </div>
                                <h2 className="text-4xl font-black italic tracking-tight leading-tight">{questions[step].text}</h2>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {questions[step].options.map((option, i) => (
                                    <button 
                                        key={i}
                                        onClick={() => handleAnswer(option.value)}
                                        className="p-8 bg-white/5 hover:bg-white/10 border border-white/10 rounded-3xl text-left group transition-all flex items-center justify-between"
                                    >
                                        <div className="flex items-center gap-6">
                                            {option.icon && <option.icon className="text-indigo-400 group-hover:scale-110 transition-transform" size={32}/>}
                                            <span className="text-xl font-bold">{option.label}</span>
                                        </div>
                                        <ChevronRight className="text-white/20 group-hover:text-white group-hover:translate-x-1 transition-all" size={24}/>
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    ) : isAnalyzing ? (
                        <motion.div 
                            key="loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-32"
                        >
                            <Loader2 className="animate-spin text-indigo-400 mx-auto mb-8" size={80}/>
                            <h2 className="text-4xl font-black italic tracking-widest animate-pulse">KOKU MOLEKÜLLERİ ANALİZ EDİLİYOR...</h2>
                            <p className="text-slate-400 font-bold mt-4 uppercase tracking-[0.3em]">Sizin için mükemmel imzayı oluşturuyoruz</p>
                        </motion.div>
                    ) : (
                        <motion.div 
                            key="result"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-white text-slate-900 p-16 rounded-[4rem] shadow-3xl relative overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-12 opacity-5">
                                <Droplets size={200}/>
                            </div>
                            
                            <div className="relative z-10">
                                <div className="flex justify-between items-start mb-12">
                                    <div>
                                        <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest bg-indigo-50 px-4 py-2 rounded-full">EŞLEŞME: %{result.matchPercentage}</span>
                                        <h2 className="text-5xl font-black italic tracking-tighter mt-6">{result.perfumeName}</h2>
                                        <p className="text-slate-400 font-bold uppercase tracking-widest mt-2">{result.characterType}</p>
                                    </div>
                                    <div className="w-24 h-24 bg-slate-900 rounded-3xl flex items-center justify-center text-white shadow-2xl">
                                        <Star size={40}/>
                                    </div>
                                </div>

                                <p className="text-xl font-medium text-slate-600 leading-relaxed italic mb-12">
                                    "{result.description}"
                                </p>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                                    {result.notes.map((note: string, i: number) => (
                                        <div key={i} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 text-center">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                                {i === 0 ? 'ÜST NOTA' : i === 1 ? 'KALP NOTA' : 'ALT NOTA'}
                                            </p>
                                            <p className="text-lg font-black text-slate-900">{note}</p>
                                        </div>
                                    ))}
                                </div>

                                <div className="flex flex-col md:flex-row gap-6">
                                    <button className="flex-1 py-6 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-600 transition-all flex items-center justify-center gap-4 shadow-2xl shadow-slate-900/20">
                                        <ShoppingBag size={20}/> ŞİMDİ SATIN AL
                                    </button>
                                    <button className="flex-1 py-6 bg-slate-100 text-slate-900 rounded-2xl font-black uppercase tracking-widest hover:bg-slate-200 transition-all flex items-center justify-center gap-4">
                                        <Share2 size={20}/> SONUCU PAYLAŞ
                                    </button>
                                    <button 
                                        onClick={() => { setStep(0); setAnswers([]); setResult(null); }}
                                        className="p-6 bg-slate-100 text-slate-400 rounded-2xl hover:text-indigo-500 transition-all"
                                    >
                                        <RefreshCw size={24}/>
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="mt-16 flex items-center justify-center gap-8 text-white/40">
                    <div className="flex items-center gap-2">
                        <ShieldCheck size={16}/>
                        <span className="text-[10px] font-black uppercase tracking-widest">L'YSF EXCLUSIVE</span>
                    </div>
                    <div className="w-1 h-1 bg-white/20 rounded-full"></div>
                    <div className="flex items-center gap-2">
                        <Sparkles size={16}/>
                        <span className="text-[10px] font-black uppercase tracking-widest">BACCARAT INSPIRED</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
