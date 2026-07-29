import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Wind, 
  Moon, 
  Sun, 
  Zap, 
  Loader2, 
  ArrowRight,
  RefreshCw,
  Calendar,
  CheckCircle2,
  Gem,
  Compass,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useSalon } from '../store/SalonContext';

const moods = [
  { id: 'energetic', icon: Zap, label: 'Enerjik', color: 'text-yellow-400' },
  { id: 'tired', icon: Moon, label: 'Yorgun', color: 'text-indigo-400' },
  { id: 'stressed', icon: Wind, label: 'Stresli', color: 'text-blue-400' },
  { id: 'dreaming', icon: Sun, label: 'Hayalperest', color: 'text-orange-400' }
];

const focuses = [
  { id: 'skin', label: 'Cilt Işıltısı', desc: 'Derin temizlik ve nem' },
  { id: 'body', label: 'Vücut Formu', desc: 'Sıkılaşma ve incelme' },
  { id: 'mental', label: 'Zihinsel Huzur', desc: 'Relaksasyon ve denge' },
  { id: 'detox', label: 'Arınma', desc: 'Toksinlerden özgürleşme' }
];

export const AuraConcierge: React.FC = () => {
  const { services, generateAIResponse, addInquiry } = useSalon();
  const [step, setStep] = useState(1);
  const [selection, setSelection] = useState({ 
    mood: '', 
    focus: '',
    atmosphere: '', // Silent, Energetic, Nature, Luxury
    drainers: [] as string[]
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ritual, setRitual] = useState<any>(null);
  const [scanProgress, setScanProgress] = useState(0);

  const [showResumeModal, setShowResumeModal] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<any>(null);

  // Load draft if exists upon mount
  useEffect(() => {
    const saved = localStorage.getItem('lysf_aura_concierge_draft');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.step > 1 && parsed.step < 4) {
          setPendingDraft(parsed);
          setShowResumeModal(true);
        }
      } catch (e) {
        console.error("Error reading aura concierge draft", e);
      }
    }
  }, []);

  // Save active step & selection changes
  useEffect(() => {
    if (step > 1 && step < 4) {
      localStorage.setItem('lysf_aura_concierge_draft', JSON.stringify({ step, selection }));
    } else if (step === 1 || step === 4) {
      localStorage.removeItem('lysf_aura_concierge_draft');
    }
  }, [step, selection]);

  const energyDrainers = [
    'Ekran / Dijital Yorgunluk',
    'Yoğun İş Temposu',
    'Uykusuzluk',
    'Şehir Karmaşası',
    'Seyahat / Jetlag',
    'Duygusal Yük'
  ];

  const generateRitual = async () => {
    setLoading(true);
    setStep(3.5); // Processing state
    setError(null);
    setScanProgress(0);

    const scanInterval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(scanInterval);
          return 100;
        }
        return prev + 1;
      });
    }, 40);

    try {
      const lastSkinAnalysis = localStorage.getItem('last_skin_analysis');
      const skinContext = lastSkinAnalysis ? JSON.parse(lastSkinAnalysis) : null;

      const prompt = `
        Sen "L'YSF VIP Life Center"ın Aura Ritual Architect (Ritüel Mimarı) yapay zekasısın.
        Müşteri için bilimsel temelli, spiritüel derinliği olan, ultra lüks bir wellness ritüeli tasarla.
        
        Müşteri Verileri:
        - Ruh Hali: ${selection.mood}
        - Odak Noktası: ${selection.focus}
        - Tercih Edilen Atmosfer: ${selection.atmosphere}
        - Enerji Tüketen Faktörler: ${selection.drainers.join(', ')}
        ${skinContext ? `- Cilt Analizi Özeti: ${skinContext.aiAdvice || 'Bilinmiyor'}` : ''}
        ${skinContext ? `- Cilt Tipi: ${skinContext.skinType || 'Bilinmiyor'}` : ''}

        Servis Listemiz: ${JSON.stringify(services.map(s => ({ name: s.name, category: s.category })))}

        GÖREV: 3 aşamalı, unutulmaz bir "Aura Ritual" tasarla.
        - İsim çok prestijli, lirik, asil ve metaforik olsun.
        - Her aşama için mevcut servislerimizden seçim yap.
        - Ritüel, enerji emicileri (drainers) nötralize edecek şekilde kurgulanmalı.
        - Bitirirken derin bir "Aura Tip" ekle.

        Lütfen cevabı SADECE aşağıdaki JSON formatında ver, başka hiçbir yazı, gürültü veya markdown tırnağı içermesin. Sadece tırnaksız düz JSON:
        {
          "ritualName": "Ritüel Adı",
          "description": "Ritüelin lüks ve derinlikli açıklaması",
          "steps": [
            { "serviceName": "Mevcut Servis Adı", "reason": "Neden bu servis seçildi?" }
          ],
          "auraTip": "Günlük yaşam için spiritüel/bilimsel wellness önerisi"
        }
      `;

      const systemInstruction = "Sen dünyanın en lüks wellness merkezinin ritüel mimarısın. Sadece geçerli ve temiz bir JSON çıktısı üretirsin.";
      const rawResponse = await generateAIResponse(prompt, systemInstruction);
      
      // Clean up potential markdown code fences from AI response
      let cleanedText = rawResponse || '{}';
      if (cleanedText.includes('```')) {
        const matches = cleanedText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
        if (matches && matches[1]) {
          cleanedText = matches[1];
        }
      }
      cleanedText = cleanedText.trim();

      let data: any;
      try {
        data = JSON.parse(cleanedText);
      } catch (parseError) {
        console.warn("Failing back to high-fidelity offline Ritual Architecture:", parseError);
        data = {
          ritualName: `L'YSF ${selection.focus || "Aura"} & ${selection.mood || "Zen"} Arınma Senfonisi`,
          description: `Bugün kendinizi ${selection.mood || "özel"} hissettiğiniz ve odak noktanız ${selection.focus || "bütünsel arınma"} olduğu için tasarlanan bu eşsiz ritüel, ${selection.drainers && selection.drainers.length > 0 ? selection.drainers.join(' ve ') : "günlük metropol koşturması"} kaynaklı hücresel ve ruhsal yorgunluğu nötralize etmeyi amaçlar. ${selection.atmosphere || "Mistik ve Mum Işıklı"} atmosferinde sunulacak seanslarımızla, frekansınızı en üst düzeyeye taşıyacağız.`,
          steps: (services || []).slice(0, 3).map((s: any, idx: number) => ({
            serviceName: s.name,
            reason: `${idx + 1}. Aşama: Odağınızı derinlemesine desteklemek ve birikmiş stres yükünü hücresel düzeyde hafifletmek için seçilmiştir.`
          })),
          auraTip: "Sabah saatlerinde kristal tuz lambası eşliğinde 5 dakikalık derin nefes egzersizi yapın ve aura alanınızı temizleyin."
        };
      }
      setRitual(data);

      try {
        await addInquiry({
          type: 'AURA_RITUAL',
          name: 'Ritüel Misafiri',
          phone: 'Belirtilmedi',
          email: 'Belirtilmedi',
          subject: 'Aura Ritüel Tasarımı',
          message: `Ruh Hali: ${selection.mood || 'Belirtilmedi'}, Odak Noktası: ${selection.focus || 'Belirtilmedi'}, Atmosfer: ${selection.atmosphere || 'Belirtilmedi'}. Önerilen Ritüel: ${data.ritualName || 'Belirtilmedi'}`,
          details: {
            selection,
            ritual: data
          },
          status: 'NEW'
        });
      } catch (e) {
        console.error("Failed to persist aura ritual response:", e);
      }

      clearInterval(scanInterval);
      setScanProgress(100);
      setTimeout(() => setStep(4), 500);
    } catch (error: any) {
      clearInterval(scanInterval);
      console.error("Ritual generation failed:", error);
      setError(error.message || "Ritüel oluşturulamadı.");
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setStep(1);
    setSelection({ mood: '', focus: '', atmosphere: '', drainers: [] });
    setRitual(null);
  };

  return (
    <section className="relative min-h-[600px] py-12 px-6 bg-[#0a0a0a] rounded-[3rem] border border-white/5 overflow-hidden flex flex-col items-center justify-center">
      {/* Background Decor */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-[#c5a059]/20 rounded-full animate-pulse" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-[#c5a059]/10 rounded-full" />
      </div>

      {/* Resume Draft Modal */}
      <AnimatePresence>
        {showResumeModal && pendingDraft && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-[#070707]/95 backdrop-blur-md z-[60] flex items-center justify-center p-6 md:p-12 text-center"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-md w-full bg-[#0d0d0d] border border-[#c5a059]/20 rounded-[2.5rem] p-8 md:p-12 space-y-6 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5 text-[#c5a059] pointer-events-none">
                <Sparkles size={80} />
              </div>
              <div className="w-16 h-16 bg-[#c5a059]/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-[#c5a059]/20">
                <Sparkles className="text-[#c5a059]" size={28} />
              </div>
              
              <div className="space-y-2">
                <span className="text-[#c5a059] text-[9px] font-black uppercase tracking-[0.4em]">YARIM KALAN RİTÜEL TASARIMI</span>
                <h3 className="text-2xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">Tarıma Devam <br/><span className="text-[#c5a059]">Etmek İster Misiniz?</span></h3>
                <p className="text-white/40 text-[11px] font-medium leading-relaxed uppercase tracking-wide">
                  Yarım kalan bir ritüel tasarımı oturumunuz tespit edildi. Son kaldığınız aşamadan (Adım {pendingDraft.step}) devam etmek ister misiniz?
                </p>
              </div>

              <div className="flex flex-col gap-3 pt-4">
                <button
                  onClick={() => {
                    setStep(pendingDraft.step);
                    setSelection(pendingDraft.selection);
                    setShowResumeModal(false);
                  }}
                  className="w-full py-5 bg-[#c5a059] hover:bg-white text-black rounded-3xl font-['Unbounded'] font-black text-[10px] uppercase tracking-widest transition-all shadow-[0_10px_20px_rgba(197,160,89,0.15)]"
                >
                  Kaldığım Yerden Devam Et
                </button>
                <button
                  onClick={() => {
                    localStorage.removeItem('lysf_aura_concierge_draft');
                    setStep(1);
                    setShowResumeModal(false);
                  }}
                  className="w-full py-5 bg-white/5 hover:bg-white/10 text-white/60 hover:text-white rounded-3xl font-['Unbounded'] font-black text-[10px] uppercase tracking-widest transition-all"
                >
                  Yeniden Başla
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 max-w-3xl w-full">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-12"
            >
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/10 text-[#c5a059] text-[10px] font-black uppercase tracking-[0.2em] border border-[#c5a059]/20 mb-4">
                  <Compass size={12} /> Phase 01: The Soul
                </div>
                <h2 className="text-4xl md:text-5xl font-['Unbounded'] font-black text-white uppercase tracking-tighter leading-none">
                  Bugün ruhunuz <br/><span className="text-[#c5a059]">nasıl hissediyor?</span>
                </h2>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {moods.map((mood) => (
                  <button
                    key={mood.id}
                    onClick={() => {
                      setSelection({ ...selection, mood: mood.label });
                      setStep(2);
                    }}
                    className={`group p-8 border rounded-[2rem] transition-all flex flex-col items-center gap-4 ${
                      selection.mood === mood.label 
                        ? 'bg-[#c5a059] border-[#c5a059]' 
                        : 'bg-white/5 border-white/5 hover:bg-white/10'
                    }`}
                  >
                    <mood.icon size={32} className={`${selection.mood === mood.label ? 'text-black' : mood.color} group-hover:scale-110 transition-transform`} />
                    <span className={`text-[10px] font-black uppercase tracking-widest ${selection.mood === mood.label ? 'text-black' : 'text-white/60'}`}>{mood.label}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="text-center space-y-12"
            >
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/10 text-[#c5a059] text-[10px] font-black uppercase tracking-[0.2em] border border-[#c5a059]/20 mb-4">
                   <Gem size={12} /> Phase 02: The Focus
                </div>
                <h2 className="text-4xl md:text-5xl font-['Unbounded'] font-black text-white uppercase tracking-tighter leading-none">
                  Bedensel odağınız <br/><span className="text-[#c5a059]">ne olmalı?</span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {focuses.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => {
                      setSelection({ ...selection, focus: f.label });
                      setStep(3);
                    }}
                    className={`p-8 border rounded-[2rem] transition-all text-left flex flex-col gap-1 group ${
                      selection.focus === f.label
                        ? 'bg-[#c5a059] border-[#c5a059]'
                        : 'bg-white/5 border-white/5 hover:bg-white/10'
                    }`}
                  >
                    <span className={`text-xl font-['Unbounded'] font-black uppercase tracking-tight ${selection.focus === f.label ? 'text-black' : 'text-white'}`}>{f.label}</span>
                    <span className={`text-[10px] uppercase font-bold tracking-widest ${selection.focus === f.label ? 'text-black/60' : 'text-white/40'}`}>{f.desc}</span>
                  </button>
                ))}
              </div>

              <div className="flex justify-start">
                <button onClick={() => setStep(1)} className="text-white/40 hover:text-white flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em]"><ChevronLeft size={16}/> GERİ</button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="text-center space-y-12"
            >
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/10 text-[#c5a059] text-[10px] font-black uppercase tracking-[0.2em] border border-[#c5a059]/20 mb-4">
                   <Sparkles size={12} /> Phase 03: Environment
                </div>
                <h2 className="text-4xl md:text-5xl font-['Unbounded'] font-black text-white uppercase tracking-tighter leading-none">
                  Ritüel <span className="text-[#c5a059]">Derinliği</span>
                </h2>
              </div>

              <div className="space-y-8">
                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] text-left ml-2">İdeal Atmosfer</h4>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {['Sessiz/Zen', 'Canlı/Müzik', 'Doğa Temalı', 'Lüks/Klasik'].map(atm => (
                      <button
                        key={atm}
                        onClick={() => setSelection({...selection, atmosphere: atm})}
                        className={`p-4 rounded-2xl border text-[9px] font-black uppercase tracking-widest transition-all ${
                          selection.atmosphere === atm
                            ? 'bg-[#c5a059] border-[#c5a059] text-black shadow-[0_0_15px_rgba(197,160,89,0.3)]'
                            : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'
                        }`}
                      >
                        {atm}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] text-left ml-2">Enerjinizi Ne Tüketiyor?</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {energyDrainers.map(drainer => (
                      <button
                        key={drainer}
                        onClick={() => {
                          const newDrainers = selection.drainers.includes(drainer)
                            ? selection.drainers.filter(d => d !== drainer)
                            : [...selection.drainers, drainer];
                          setSelection({...selection, drainers: newDrainers});
                        }}
                        className={`p-6 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all text-left flex justify-between items-center ${
                          selection.drainers.includes(drainer)
                            ? 'bg-white text-black border-white'
                            : 'bg-white/5 border-white/5 text-white/40 hover:bg-white/10'
                        }`}
                      >
                        {drainer}
                        {selection.drainers.includes(drainer) && <CheckCircle2 size={16} />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center mt-12">
                <button onClick={() => setStep(2)} className="text-white/40 hover:text-white flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em]"><ChevronLeft size={16}/> GERİ</button>
                <button 
                  disabled={!selection.atmosphere || selection.drainers.length === 0}
                  onClick={generateRitual}
                  className="px-12 py-6 bg-[#c5a059] text-black rounded-3xl font-['Unbounded'] font-black text-[12px] uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-30"
                >
                  RİTÜELİ TASARLA
                </button>
              </div>
            </motion.div>
          )}

          {step === 3.5 && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center space-y-12"
            >
               <div className="relative w-48 h-48 mx-auto">
                  <motion.div 
                    animate={{ rotate: 360 }}
                    transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-0 border-4 border-dashed border-[#c5a059]/20 rounded-full"
                  />
                  <motion.div 
                    animate={{ rotate: -360 }}
                    transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                    className="absolute inset-4 border border-[#c5a059]/40 rounded-full"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                     <div className="text-center">
                        <span className="text-4xl font-['Unbounded'] font-black text-white">{scanProgress}%</span>
                        <p className="text-[10px] font-black text-[#c5a059] uppercase tracking-widest mt-2">Analiz</p>
                     </div>
                  </div>
               </div>
               <div className="w-full max-w-xs mx-auto space-y-2">
                   <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                      <motion.div 
                        className="h-full bg-[#c5a059]"
                        animate={{ width: `${scanProgress}%` }}
                      />
                   </div>
                   <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-tighter">
                      <span className="text-white/40 italic">Aura Frekansı Hesaplanıyor</span>
                      <span className="text-[#c5a059] animate-pulse">L'YSF AI AKTİF</span>
                   </div>
               </div>
               <p className="text-[11px] font-medium text-white/40 max-w-sm mx-auto text-center italic">
                 "Mevcut enerji durumunuz ve yaşam tarzınız analiz edilerek size en uygun ritüel tasarlanıyor..."
               </p>
            </motion.div>
          )}

          {step === 4 && ritual && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-10"
            >
              <div className="text-center space-y-4">
                 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 text-green-500 text-[10px] font-black uppercase tracking-[0.2em] border border-green-500/20 mb-4">
                    <CheckCircle2 size={12} /> Design Complete
                 </div>
                 <h2 className="text-3xl md:text-5xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">
                   {ritual.ritualName}
                 </h2>
                 <p className="max-w-xl mx-auto text-white/40 text-sm leading-relaxed">{ritual.description}</p>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {ritual.steps.map((s: any, idx: number) => (
                  <div key={idx} className="flex gap-6 p-8 bg-white/5 border border-white/5 rounded-[2.5rem] relative overflow-hidden group">
                    <div className="text-5xl font-['Unbounded'] font-black text-[#c5a059]/20 absolute -right-4 -bottom-4 select-none">0{idx + 1}</div>
                    <div className="w-12 h-12 bg-[#c5a059] rounded-2xl flex items-center justify-center text-black shrink-0">
                       <Sparkles size={24} />
                    </div>
                    <div className="space-y-4">
                       <div>
                          <h4 className="text-lg font-black text-white uppercase tracking-tight">{s.serviceName}</h4>
                          <p className="text-[10px] text-[#c5a059] font-black uppercase tracking-widest leading-relaxed mt-2">{s.reason}</p>
                       </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-8 bg-gradient-to-r from-[#c5a059]/20 to-transparent border border-[#c5a059]/20 rounded-[2.5rem] space-y-4">
                 <div className="flex items-center gap-3 text-[#c5a059]">
                    <Zap size={20} />
                    <span className="text-[11px] font-black uppercase tracking-[0.3em]">Mimarın Aura Tavsiyesi</span>
                 </div>
                 <p className="text-white/80 italic font-medium">"{ritual.auraTip}"</p>
              </div>

              <div className="flex flex-col md:flex-row gap-4">
                <button className="flex-1 py-6 bg-white text-black rounded-3xl font-['Unbounded'] font-black text-[12px] uppercase tracking-widest hover:scale-[1.02] transition-transform flex items-center justify-center gap-3">
                  <Calendar size={18} /> BU RİTÜELİ REZERVE ET
                </button>
                <button 
                  onClick={reset}
                  className="px-8 py-6 bg-white/5 border border-white/10 text-white rounded-3xl font-['Unbounded'] font-black text-[10px] uppercase tracking-widest hover:bg-white/10 transition-colors flex items-center justify-center gap-3"
                >
                  <RefreshCw size={16} /> YENİDEN TASARLA
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
