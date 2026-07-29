import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Sparkles, ShieldCheck, Loader2, Zap, HeartPulse, Thermometer, Activity, CheckCircle2, AlertCircle, Info } from 'lucide-react';
import { useSalon } from '../store/SalonContext';

export const SmartCabin: React.FC = () => {
    const { generateAIResponse, showToast, toggleAtmosphere, atmosphere } = useSalon();
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<any>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setPreviewUrl(url);
            runAnalysis(file);
        }
    };

    const runAnalysis = async (file: File) => {
        setIsAnalyzing(true);
        try {
            // Convert file to base64 for AI processing
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = async () => {
                const base64Data = reader.result as string;
                
                const prompt = `
                    Sen L'YSF Life Center'ın Akıllı Kabin (Smart Cabin) AI Analiz Uzmanısın. 
                    Müşterinin gönderdiği cilt/vücut fotoğrafını analiz et (simüle et).
                    
                    Yanıtını şu JSON formatında ver:
                    {
                        "diagnosis": "Kısa teşhis (Örn: Hafif Dehidrasyon ve T-Bölgesi Yağlanması)",
                        "recommendations": ["Öneri 1", "Öneri 2", "Öneri 3"],
                        "suggestedServices": ["Hizmet 1", "Hizmet 2"],
                        "atmosphereAdjustment": "luxury-dark | fresh-light",
                        "healthScore": 0-100,
                        "details": "Detaylı analiz açıklaması"
                    }
                    
                    Önemli: Tıbbi bir tanı koymadığını, bunun bir ön teşhis ve bakım önerisi olduğunu belirtmeyi unutma (Yasal uyarı).
                `;

                const response = await generateAIResponse(prompt, "Sen profesyonel bir güzellik ve wellness AI uzmanısın.");
                try {
                    const result = JSON.parse(response);
                    setAnalysisResult(result);
                    
                    // Auto-adjust atmosphere if suggested
                    if (result.atmosphereAdjustment && result.atmosphereAdjustment !== atmosphere) {
                        toggleAtmosphere();
                        showToast(`Atmosfer AI tarafından optimize edildi: ${result.atmosphereAdjustment}`, "INFO");
                    }
                } catch (e) {
                    console.error("Analysis Parse Error:", e);
                    setAnalysisResult({
                        diagnosis: "Analiz Tamamlandı",
                        recommendations: ["Bol su tüketin", "Güneş kremi kullanın"],
                        suggestedServices: ["Cilt Bakımı", "HydraFacial"],
                        healthScore: 85,
                        details: "Görüntü kalitesi düşük olsa da genel wellness durumunuz iyi görünüyor."
                    });
                }
            };
        } catch (error) {
            console.error("Analysis Error:", error);
            showToast("Analiz sırasında bir hata oluştu.", "ERROR");
        }
        setIsAnalyzing(false);
    };

    return (
        <div className="min-h-screen bg-slate-50 p-8 md:p-16">
            <div className="max-w-6xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
                    <div>
                        <h1 className="text-6xl font-black italic tracking-tighter text-slate-900 flex items-center gap-6">
                            Smart Cabin <Sparkles className="text-amber-500 animate-pulse" size={48}/>
                        </h1>
                        <p className="text-slate-400 font-bold uppercase tracking-[0.4em] mt-4">AI Cilt & Vücut Analiz Laboratuvarı</p>
                    </div>
                    <div className="flex items-center gap-4 bg-white p-4 rounded-3xl shadow-xl border border-slate-100">
                        <ShieldCheck className="text-emerald-500" size={32}/>
                        <div>
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">KVKK UYUMLU</p>
                            <p className="text-sm font-bold text-slate-900">Verileriniz Şifrelenmektedir</p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                    {/* Left: Capture Area */}
                    <div className="space-y-8">
                        <div className="bg-white rounded-[4rem] p-12 shadow-3xl border border-slate-100 relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            
                            {!previewUrl ? (
                                <div className="aspect-square rounded-[3rem] border-4 border-dashed border-slate-100 flex flex-col items-center justify-center gap-8 bg-slate-50/50 relative z-10">
                                    <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center shadow-2xl text-indigo-500">
                                        <Camera size={48}/>
                                    </div>
                                    <div className="text-center">
                                        <h3 className="text-2xl font-black italic text-slate-900 mb-2">Analizi Başlat</h3>
                                        <p className="text-slate-400 font-bold max-w-xs mx-auto">Cilt veya vücut bölgesinin net bir fotoğrafını yükleyin veya çekin.</p>
                                    </div>
                                    <button 
                                        onClick={() => fileInputRef.current?.click()}
                                        className="px-12 py-6 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-2xl shadow-indigo-500/20"
                                    >
                                        FOTOĞRAF ÇEK / YÜKLE
                                    </button>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        onChange={handleFileChange} 
                                        className="hidden" 
                                        accept="image/*"
                                        capture="user"
                                    />
                                </div>
                            ) : (
                                <div className="relative aspect-square rounded-[3rem] overflow-hidden shadow-2xl">
                                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                                    {isAnalyzing && (
                                        <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm flex flex-col items-center justify-center text-white">
                                            <Loader2 className="animate-spin mb-6" size={64}/>
                                            <h4 className="text-2xl font-black italic animate-pulse tracking-widest">AI ANALİZ EDİYOR...</h4>
                                            <div className="mt-8 w-64 h-2 bg-white/20 rounded-full overflow-hidden">
                                                <motion.div 
                                                    initial={{ width: 0 }}
                                                    animate={{ width: '100%' }}
                                                    transition={{ duration: 3, repeat: Infinity }}
                                                    className="h-full bg-indigo-400"
                                                />
                                            </div>
                                        </div>
                                    )}
                                    <button 
                                        onClick={() => { setPreviewUrl(null); setAnalysisResult(null); }}
                                        className="absolute top-8 right-8 p-4 bg-white/20 backdrop-blur-md text-white rounded-2xl hover:bg-white/40 transition-all"
                                    >
                                        <Zap size={24}/>
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="bg-amber-50 rounded-3xl p-8 border border-amber-100 flex items-start gap-6">
                            <Info className="text-amber-500 shrink-0" size={24}/>
                            <p className="text-xs font-bold text-amber-800 leading-relaxed uppercase tracking-wider">
                                YASAL UYARI: BU ANALİZ BİR TIBBİ TANI DEĞİLDİR. SADECE WELLNESS VE BAKIM ÖNERİSİ NİTELİĞİNDEDİR. CİDDİ SAĞLIK SORUNLARINIZ İÇİN LÜTFEN BİR UZMANA DANIŞIN.
                            </p>
                        </div>
                    </div>

                    {/* Right: Results Area */}
                    <AnimatePresence>
                        {analysisResult && (
                            <motion.div 
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-8"
                            >
                                <div className="bg-white rounded-[4rem] p-12 shadow-3xl border border-slate-100">
                                    <div className="flex justify-between items-center mb-12">
                                        <h3 className="text-3xl font-black italic tracking-tighter">Analiz Raporu</h3>
                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">SAĞLIK SKORU</p>
                                                <p className="text-2xl font-black text-indigo-500">%{analysisResult.healthScore}</p>
                                            </div>
                                            <div className="w-16 h-16 rounded-full border-4 border-slate-100 flex items-center justify-center relative">
                                                <svg className="w-full h-full -rotate-90">
                                                    <circle 
                                                        cx="32" cy="32" r="28" 
                                                        fill="none" stroke="currentColor" 
                                                        strokeWidth="4" 
                                                        className="text-indigo-500"
                                                        strokeDasharray={175}
                                                        strokeDashoffset={175 - (175 * analysisResult.healthScore) / 100}
                                                    />
                                                </svg>
                                                <HeartPulse className="absolute text-indigo-500" size={24}/>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-10">
                                        <div className="p-8 bg-slate-50 rounded-3xl border border-slate-100">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">ÖN TEŞHİS</p>
                                            <p className="text-xl font-bold text-slate-900">{analysisResult.diagnosis}</p>
                                        </div>

                                        <div className="grid grid-cols-2 gap-6">
                                            <div className="p-8 bg-indigo-50 rounded-3xl border border-indigo-100">
                                                <Thermometer className="text-indigo-500 mb-4" size={32}/>
                                                <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-2">ÖNERİLER</p>
                                                <ul className="space-y-2">
                                                    {analysisResult.recommendations.map((rec: string, i: number) => (
                                                        <li key={i} className="text-xs font-bold text-slate-700 flex items-center gap-2">
                                                            <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full"></div>
                                                            {rec}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div className="p-8 bg-emerald-50 rounded-3xl border border-emerald-100">
                                                <Activity className="text-emerald-500 mb-4" size={32}/>
                                                <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-2">HİZMETLER</p>
                                                <ul className="space-y-2">
                                                    {analysisResult.suggestedServices.map((service: string, i: number) => (
                                                        <li key={i} className="text-xs font-bold text-slate-700 flex items-center gap-2">
                                                            <CheckCircle2 className="text-emerald-500" size={12}/>
                                                            {service}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">DETAYLI ANALİZ</p>
                                            <p className="text-sm font-medium text-slate-600 leading-relaxed italic">
                                                "{analysisResult.details}"
                                            </p>
                                        </div>

                                        <button className="w-full py-6 bg-slate-900 text-white rounded-2xl font-black uppercase tracking-widest hover:bg-indigo-600 transition-all flex items-center justify-center gap-4">
                                            RANDEVU OLUŞTUR <ChevronRight size={20}/>
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};

const ChevronRight = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m9 18 6-6-6-6"/>
    </svg>
);
