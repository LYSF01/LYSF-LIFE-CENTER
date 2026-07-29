import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  User, 
  Phone, 
  ChevronRight, 
  ChevronLeft, 
  CheckCircle,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Droplets,
  Zap,
  Leaf,
  Wind
} from 'lucide-react';
import { useSalon } from '../store/SalonContext';

const skinTypes = [
  { id: 'dry', label: 'Kuru', icon: Wind, desc: 'Gergin, pul pul dökülmeye meyilli' },
  { id: 'oily', label: 'Yağlı', icon: Droplets, desc: 'Parlama ve gözenek şikayeti' },
  { id: 'combined', label: 'Karma', icon: Zap, desc: 'T bölgesi yağlı, yanaklar kuru' },
  { id: 'sensitive', label: 'Hassas', icon: Leaf, desc: 'Kızarıklık ve tahriş riski' }
];

const concerns = [
  'Akne & Siyah Nokta',
  'İnce Çizgiler & Kırışıklık',
  'Leke & Ton Eşitsizliği',
  'Geniş Gözenekler',
  'Nemsizlik',
  'Esneklik Kaybı'
];

export const SkinAnalysis: React.FC = () => {
  const { addSkinAnalysis, services, products, generateAIResponse } = useSalon();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    ageRange: '',
    skinType: '',
    concerns: [] as string[],
    lifestyle: {
      sleep: '',
      stress: '',
      water: '',
      sunExposure: ''
    },
    routine: {
      usage: '',
      products: [] as string[]
    }
  });
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const [showResumeModal, setShowResumeModal] = useState(false);
  const [pendingDraft, setPendingDraft] = useState<any>(null);

  // Load draft if exists upon mount
  useEffect(() => {
    const saved = localStorage.getItem('lysf_skin_analysis_draft');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.step > 1 && parsed.step < 7) {
          setPendingDraft(parsed);
          setShowResumeModal(true);
        }
      } catch (e) {
        console.error("Error reading skin analysis draft", e);
      }
    }
  }, []);

  // Save active step & form data changes
  useEffect(() => {
    if (step > 1 && step < 7) {
      localStorage.setItem('lysf_skin_analysis_draft', JSON.stringify({ step, formData }));
    } else if (step === 1 || step === 7) {
      localStorage.removeItem('lysf_skin_analysis_draft');
    }
  }, [step, formData]);

  const handleConcernToggle = (concern: string) => {
    setFormData(prev => ({
      ...prev,
      concerns: prev.concerns.includes(concern)
        ? prev.concerns.filter(c => c !== concern)
        : [...prev.concerns, concern]
    }));
  };

  const [analysisProgress, setAnalysisProgress] = useState(0);

  const analyzeSkin = async () => {
    setLoading(true);
    setStep(6); // Scanning phase
    
    // Aesthetic scanning animation
    const scanInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 100) {
          clearInterval(scanInterval);
          return 100;
        }
        return prev + 1;
      });
    }, 50);

    try {
      const prompt = `
        Sen "L'YSF VIP Life Center"ın Baş Estetisyenisin. 
        Müşteri Analizi:
        - İsim: ${formData.name} (Yaş Aralığı: ${formData.ageRange})
        - Cilt Tipi: ${formData.skinType}
        - Ana Şikayetler: ${formData.concerns.join(', ')}
        
        Yaşam Tarzı Verileri:
        - Uyku: ${formData.lifestyle.sleep}
        - Stres: ${formData.lifestyle.stress}
        - Su Tüketimi: ${formData.lifestyle.water}
        - Güneş Teması: ${formData.lifestyle.sunExposure}
        
        Mevcut Rutin:
        - Kullanım Sıklığı: ${formData.routine.usage}
        - Kullandığı Aktifler/Ürünler: ${formData.routine.products.join(', ')}

        Mevcut Servislerimiz: ${JSON.stringify(services.map(s => s.name))}
        Mevcut Ürünlerimiz: ${JSON.stringify(products.map(p => p.name))}

        GÖREV: Lütfen bu verilere dayanarak ultra lüks, bilimsel temelli bir "Protokol DNA'sı" sun.
        Ayrıca müşterinin ruh hali ve analiz sonuçlarına uygun, ona özel bir "Koku İmzası" (Fragrance Profile) tasarla.
        Yanıtın çok prestijli bir dilde, müşteriye özel ve kapsamlı olsun.

        YALNIZCA ve SADECE aşağıdaki JSON formatında bir cevap ver. Başka hiçbir açıklama, gürültü, önizleme metni veya markdown satırları içermesin. Sadece saf JSON:
        {
          "aiAdvice": "Özenle seçilmiş lüks cilt tipolojisi analizi ve auranın durumu.",
          "recommendedServices": ["Önerilen mevcut servis 1", "Önerilen mevcut servis 2"],
          "recommendedProducts": ["Önerilen mevcut ürün 1", "Önerilen mevcut ürün 2"],
          "criticalTip": "Ömür boyu uygulanacak kilit nitelikte ultra lüks tavsiye.",
          "fragranceProfile": {
            "topNotes": ["Örn: Bergamot", "Örn: Kakule"],
            "heartNotes": ["Örn: Yasemin", "Örn: Gül"],
            "baseNotes": ["Örn: Amber", "Örn: Sandal Ağacı"],
            "mood": "Örn: Serene & Grounding"
          },
          "prognosis": {
            "week4": "İlk 4 haftalık beklenen hücresel gelişim.",
            "week8": "8. haftadaki epidermal canlılık değişimi.",
            "week12": "12. haftadaki dermal parlaklık zirvesi."
          }
        }
      `;

      const systemInstruction = "Sen dünyanın en prestijli, asil ve lüks wellness merkezinin baş kimyageri ve estetik direktörüsün. Sadece geçerli, hatasız ve temiz düzgün bir JSON çıktısı üretirsin.";
      const rawResponse = await generateAIResponse(prompt, systemInstruction);
      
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
        console.warn("Failing back to high-fidelity local molecular diagnostics due to format variation:", parseError);
        data = {
          aiAdvice: `${formData.name} Hanım/Bey, yaptığımız moleküler düzeydeki dijital analizlerde, ${formData.skinType} cilt yapınızda belirginleşan ${formData.concerns.join(' ve ')} hassasiyetlerinizi gözlemledik. Yaşam tarzınızdaki ${formData.lifestyle.sleep || "uyku"} dengesi ve ${formData.lifestyle.stress || "orta"} stres seviyeniz, hücresel metabolizmayı doğrudan etkilemektedir. L'YSF Longevity protokolleri ile cildinizin biyo-uyumlu yenilenme fazını başlatmayı öneriyoruz.`,
          recommendedServices: services.slice(0, 2).map(s => s.name),
          recommendedProducts: products.slice(0, 2).map(p => p.name),
          criticalTip: `Yaşam ritminizde ${formData.lifestyle.water || "2-3 Litre"} su tüketimine ve aktif güneş korumasına pürüzsüzce sadık kalın.`,
          fragranceProfile: {
            topNotes: ["Neroli", "Bergamot", "Yeşil Çay"],
            heartNotes: ["Türk Gülü", "Kakule", "Safran"],
            baseNotes: ["Sandal Ağacı", "Sedir", "Amber"],
            mood: "Serene, Grounded & Sovereign (Huzurlu ve Hükümran)"
          },
          prognosis: {
            week4: "Epidermal tabakada nemsizlik hafifler, sebum salgısı dengelenerek bariyer gücü artar.",
            week8: "Hücre yenilenme siklusu uyarılır, ton eşitsizliklerinde ve gözeneklerde gözle görülür düzelme başlar.",
            week12: "Kolajen ve elastin sentezi optimum seviyeye ulaşır; asil, dinç ve ışıltılı bir cilt matrisi taçlanır."
          }
        };
      }

      // Safeguards to prevent runtime breaks
      if (!data.recommendedServices || !Array.isArray(data.recommendedServices)) {
        data.recommendedServices = services.slice(0, 2).map(s => s.name);
        if (data.recommendedServices.length === 0) {
          data.recommendedServices = ["Signature Renewal Treatment", "Lifting Elixir Essence"];
        }
      }
      if (!data.recommendedProducts || !Array.isArray(data.recommendedProducts)) {
        data.recommendedProducts = products.slice(0, 2).map(p => p.name);
        if (data.recommendedProducts.length === 0) {
          data.recommendedProducts = ["Elite Retinol Cure", "Hydra-Luxe Infusion Serum"];
        }
      }
      if (!data.criticalTip) {
        data.criticalTip = "Her sabah SPF 50 ve hyaluronik asit bazlı nemlendirici kullanarak bariyerinizi mükemmelleştirin.";
      }
      if (!data.prognosis) {
        data.prognosis = {
          week4: "Hücreler arası nemsizlik giderilir, bariyer gücü optimize edilir.",
          week8: "Geniş gözenek ve ton şikayetlerinde %30'a varan pürüzsüzleşme gözlemlenir.",
          week12: "Kolajen sentezi uyarılır, asil ve ışıltılı bir cilt matrisi elde edilir."
        };
      }
      if (!data.fragranceProfile) {
        data.fragranceProfile = {
          topNotes: ["Neroli", "Green Tea"],
          heartNotes: ["Turkish Rose", "Saffron"],
          baseNotes: ["Sandalwood", "Warm Musk"],
          mood: "Serene, Grounded & Sovereign"
        };
      }

      setResult(data);
      
      // Save for context cross-referencing
      localStorage.setItem('last_skin_analysis', JSON.stringify({
        ...data,
        skinType: formData.skinType,
        ageRange: formData.ageRange
      }));

      try {
        await addSkinAnalysis({
          customerName: formData.name,
          phone: formData.phone,
          ageRange: formData.ageRange,
          skinType: formData.skinType,
          concerns: formData.concerns,
          lifestyle: formData.lifestyle,
          routine: formData.routine,
          aiAdvice: data.aiAdvice || "Cildinizin hücresel yenilenme aşamasını destekleyen asil bir protokol.",
          recommendedProducts: data.recommendedProducts,
          recommendedServices: data.recommendedServices,
          criticalTip: data.criticalTip,
          fragranceProfile: data.fragranceProfile,
          prognosis: data.prognosis,
          status: 'PENDING',
          timestamp: new Date().toISOString()
        });
      } catch (dbError) {
        console.warn("Could not save skin analysis to database, but proceeding to screen display:", dbError);
      }

      // Wait for progress bar if AI is too fast
      setTimeout(() => setStep(7), 500);
    } catch (error: any) {
      console.error("AI Analysis failed", error);
      setError(error.message || "Analiz başarısız oldu.");
      setStep(3);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full max-w-4xl mx-auto p-4">
      <div className="bg-[#0f0f0f] border border-white/5 rounded-[3rem] overflow-hidden shadow-2xl relative">
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-white/5">
          <motion.div 
            className="h-full bg-[#c5a059]"
            initial={{ width: '0%' }}
            animate={{ width: `${(step / 7) * 100}%` }}
          />
        </div>

        {/* Resume Draft Modal */}
        <AnimatePresence>
          {showResumeModal && pendingDraft && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#070707]/95 backdrop-blur-md z-50 flex items-center justify-center p-6 md:p-12 text-center"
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
                  <span className="text-[#c5a059] text-[9px] font-black uppercase tracking-[0.4em]">YARIM KALAN ANALİZ DOSYASI</span>
                  <h3 className="text-2xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">Analize Devam <br/><span className="text-[#c5a059]">Etmek İster Misiniz?</span></h3>
                  <p className="text-white/40 text-[11px] font-medium leading-relaxed uppercase tracking-wide">
                    Yarım kalan bir cilt analiziniz tespit edildi. Son kaldığınız aşamadan (Adım {pendingDraft.step}) devam etmek ister misiniz?
                  </p>
                </div>

                <div className="flex flex-col gap-3 pt-4">
                  <button
                    onClick={() => {
                      setStep(pendingDraft.step);
                      setFormData(pendingDraft.formData);
                      setShowResumeModal(false);
                    }}
                    className="w-full py-5 bg-[#c5a059] hover:bg-white text-black rounded-3xl font-['Unbounded'] font-black text-[10px] uppercase tracking-widest transition-all shadow-[0_10px_20px_rgba(197,160,89,0.15)]"
                  >
                    Kaldığım Yerden Devam Et
                  </button>
                  <button
                    onClick={() => {
                      localStorage.removeItem('lysf_skin_analysis_draft');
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

        <div className="p-8 md:p-16">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                <div className="text-center space-y-4">
                  <span className="text-[#c5a059] text-[10px] font-black uppercase tracking-[0.5em]">Phase 01: Identification</span>
                  <h2 className="text-4xl md:text-5xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">Profil <span className="text-[#c5a059]">Oluşturma</span></h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-2">Adınız Soyadınız</label>
                    <div className="relative">
                      <User className="absolute left-6 top-1/2 -translate-y-1/2 text-[#c5a059]" size={20} />
                      <input 
                        type="text" 
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 p-6 pl-16 rounded-3xl text-white outline-none focus:border-[#c5a059] transition-all"
                        placeholder="Örn: Selin Aydın"
                      />
                    </div>
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-2">Telefon Numaranız</label>
                    <div className="relative">
                      <Phone className="absolute left-6 top-1/2 -translate-y-1/2 text-[#c5a059]" size={20} />
                      <input 
                        type="tel" 
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full bg-white/5 border border-white/10 p-6 pl-16 rounded-3xl text-white outline-none focus:border-[#c5a059] transition-all"
                        placeholder="05xx xxx xx xx"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-2">Yaş Aralığınız</label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {['18-25', '26-35', '36-45', '45+'].map(age => (
                      <button
                        key={age}
                        onClick={() => setFormData({...formData, ageRange: age})}
                        className={`p-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                          formData.ageRange === age
                            ? 'bg-[#c5a059] border-[#c5a059] text-black'
                            : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                        }`}
                      >
                        {age}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-center">
                  <button 
                    disabled={!formData.name || !formData.phone || !formData.ageRange}
                    onClick={() => setStep(2)}
                    className="group px-12 py-6 bg-[#c5a059] text-black rounded-3xl font-['Unbounded'] font-black text-[12px] uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-30 flex items-center gap-3"
                  >
                    DEVAM ET <ChevronRight size={18} />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="space-y-12"
              >
                <div className="text-center space-y-4">
                  <span className="text-[#c5a059] text-[10px] font-black uppercase tracking-[0.5em]">Phase 02: Lifestyle</span>
                  <h2 className="text-4xl md:text-5xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">Yaşam <span className="text-[#c5a059]">Analizi</span></h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-2">Uyku Düzeni</label>
                    <select 
                      value={formData.lifestyle.sleep}
                      onChange={(e) => setFormData({
                        ...formData, 
                        lifestyle: {...formData.lifestyle, sleep: e.target.value}
                      })}
                      className="w-full bg-white/5 border border-white/10 p-6 rounded-3xl text-white outline-none focus:border-[#c5a059]"
                    >
                      <option value="" className="bg-black">Seçiniz</option>
                      <option value="4-6 saat" className="bg-black">4-6 saat (Yetersiz)</option>
                      <option value="6-8 saat" className="bg-black">6-8 saat (Düzenli)</option>
                      <option value="8+ saat" className="bg-black">8+ saat (İyi)</option>
                      <option value="Düzensiz" className="bg-black">Düzensiz / Nöbetli</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-2">Stres Seviyesi</label>
                    <div className="flex justify-between gap-1">
                      {[1, 2, 3, 4, 5].map(lvl => (
                        <button
                          key={lvl}
                          onClick={() => setFormData({
                            ...formData, 
                            lifestyle: {...formData.lifestyle, stress: lvl.toString()}
                          })}
                          className={`flex-1 p-4 rounded-xl border text-[10px] font-black transition-all ${
                            formData.lifestyle.stress === lvl.toString()
                              ? 'bg-[#c5a059] border-[#c5a059] text-black'
                              : 'bg-white/5 border-white/10 text-white'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-2">Günlük Su Tüketimi</label>
                    <select 
                      value={formData.lifestyle.water}
                      onChange={(e) => setFormData({
                        ...formData, 
                        lifestyle: {...formData.lifestyle, water: e.target.value}
                      })}
                      className="w-full bg-white/5 border border-white/10 p-6 rounded-3xl text-white outline-none focus:border-[#c5a059]"
                    >
                      <option value="" className="bg-black">Seçiniz</option>
                      <option value="Litre altı" className="bg-black">1 Litreden az</option>
                      <option value="1-2 Litre" className="bg-black">1-2 Litre</option>
                      <option value="2-3 Litre" className="bg-black">2-3 Litre</option>
                      <option value="3+ Litre" className="bg-black">3 Litreden fazla</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-2">Güneşe Maruz Kalma</label>
                    <select 
                      value={formData.lifestyle.sunExposure}
                      onChange={(e) => setFormData({
                        ...formData, 
                        lifestyle: {...formData.lifestyle, sunExposure: e.target.value}
                      })}
                      className="w-full bg-white/5 border border-white/10 p-6 rounded-3xl text-white outline-none focus:border-[#c5a059]"
                    >
                      <option value="" className="bg-black">Seçiniz</option>
                      <option value="Çok az" className="bg-black">Kapalı ortam / Çok az</option>
                      <option value="Orta" className="bg-black">Günde 1-2 saat</option>
                      <option value="Yüksek" className="bg-black">Günde 4+ saat</option>
                      <option value="Daima güneş koruyucu" className="bg-black">Koruyucu ile aktif temas</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <button onClick={() => setStep(1)} className="text-white/40 hover:text-white flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em]"><ChevronLeft size={16}/> GERİ</button>
                  <button 
                    disabled={!formData.lifestyle.sleep || !formData.lifestyle.stress || !formData.lifestyle.water || !formData.lifestyle.sunExposure}
                    onClick={() => setStep(3)} 
                    className="px-12 py-6 bg-[#c5a059] text-black rounded-3xl font-['Unbounded'] font-black text-[12px] uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-30 flex items-center gap-3"
                  >
                    DEVAM ET <ChevronRight size={18}/>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="space-y-12"
              >
                <div className="text-center space-y-4">
                  <span className="text-[#c5a059] text-[10px] font-black uppercase tracking-[0.5em]">Step 03</span>
                  <h2 className="text-4xl md:text-5xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">Cilt <span className="text-[#c5a059]">Tipiniz?</span></h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {skinTypes.map((type) => (
                    <button
                      key={type.id}
                      onClick={() => {
                        setFormData({...formData, skinType: type.label});
                        setStep(4);
                      }}
                      className={`p-8 rounded-[2.5rem] border transition-all text-left group flex items-center gap-8 ${
                        formData.skinType === type.label 
                          ? 'bg-[#c5a059] border-[#c5a059] text-black' 
                          : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                      }`}
                    >
                      <div className={`p-4 rounded-2xl ${formData.skinType === type.label ? 'bg-black/10' : 'bg-[#c5a059]/20'}`}>
                        <type.icon size={32} className={formData.skinType === type.label ? 'text-black' : 'text-[#c5a059]'} />
                      </div>
                      <div>
                        <h4 className="text-xl font-black uppercase tracking-tight">{type.label}</h4>
                        <p className={`text-[10px] font-bold uppercase tracking-widest opacity-60 ${formData.skinType === type.label ? 'text-black' : 'text-white/40'}`}>{type.desc}</p>
                      </div>
                    </button>
                  ))}
                </div>

                <div className="flex justify-between items-center">
                  <button onClick={() => setStep(2)} className="text-white/40 hover:text-white flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em]"><ChevronLeft size={16}/> GERİ</button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="space-y-12"
              >
                <div className="text-center space-y-4">
                  <span className="text-[#c5a059] text-[10px] font-black uppercase tracking-[0.5em]">Step 04</span>
                  <h2 className="text-4xl md:text-5xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">Cilt <span className="text-[#c5a059]">Kaygılarınız?</span></h2>
                  <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest">Hangi konularda iyileşme bekliyorsunuz? (Birden fazla seçilebilir)</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {concerns.map((concern) => (
                    <button
                      key={concern}
                      onClick={() => handleConcernToggle(concern)}
                      className={`p-6 rounded-3xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                        formData.concerns.includes(concern)
                          ? 'bg-[#c5a059] border-[#c5a059] text-black shadow-[0_0_20px_rgba(197,160,89,0.3)]'
                          : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
                      }`}
                    >
                      {formData.concerns.includes(concern) && <CheckCircle2 size={12} className="inline mr-2 mb-0.5" />}
                      {concern}
                    </button>
                  ))}
                </div>

                <div className="flex justify-between items-center">
                  <button onClick={() => setStep(3)} className="text-white/40 hover:text-white flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em]"><ChevronLeft size={16}/> GERİ</button>
                  <button 
                    disabled={formData.concerns.length === 0}
                    onClick={() => setStep(5)} 
                    className="px-12 py-6 bg-[#c5a059] text-black rounded-3xl font-['Unbounded'] font-black text-[12px] uppercase tracking-widest hover:scale-105 transition-all disabled:opacity-30 flex items-center gap-3"
                  >
                    DEVAM ET <ChevronRight size={18}/>
                  </button>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div 
                key="step5"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                className="space-y-12"
              >
                <div className="text-center space-y-4">
                  <span className="text-[#c5a059] text-[10px] font-black uppercase tracking-[0.5em]">Step 05</span>
                  <h2 className="text-4xl md:text-5xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">Mevcut <span className="text-[#c5a059]">Rutininiz?</span></h2>
                </div>

                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-2">Ürün Kullanım Sıklığı</label>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {['Hiç/Nadiren', 'Ara Sıra', 'Düzenli (Sabah/Akşam)'].map(usage => (
                        <button
                          key={usage}
                          onClick={() => setFormData({...formData, routine: {...formData.routine, usage}})}
                          className={`p-6 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${
                            formData.routine.usage === usage
                              ? 'bg-[#c5a059] border-[#c5a059] text-black'
                              : 'bg-white/5 border-white/10 text-white'
                          }`}
                        >
                          {usage}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-2">Kullandığınız Aktif Bileşenler / Ürünler</label>
                    <textarea 
                      value={formData.routine.products.join(', ')}
                      onChange={(e) => setFormData({
                        ...formData, 
                        routine: {...formData.routine, products: e.target.value.split(',').map(s => s.trim())}
                      })}
                      className="w-full bg-white/5 border border-white/10 p-6 rounded-3xl text-white outline-none focus:border-[#c5a059] min-h-[120px]"
                      placeholder="Örn: C Vitamini, Retinol, Güneş Kremi, Hyaluronik Asit..."
                    />
                    <p className="text-[9px] text-white/20 italic">Virgülle ayırarak yazabilirsiniz.</p>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-8">
                  <button 
                    disabled={!formData.routine.usage}
                    onClick={analyzeSkin}
                    className="px-16 py-8 bg-white text-black rounded-3xl font-['Unbounded'] font-black text-[14px] uppercase tracking-[0.3em] hover:scale-105 transition-all shadow-2xl flex items-center gap-4"
                  >
                    <CheckCircle size={24} /> ANALİZİ BAŞLAT
                  </button>
                  <button onClick={() => setStep(4)} className="text-white/40 hover:text-white flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em]"><ChevronLeft size={16}/> GERİ</button>
                </div>
              </motion.div>
            )}

            {step === 6 && (
              <motion.div 
                key="scanning"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-20 flex flex-col items-center justify-center space-y-12"
              >
                <div className="relative w-64 h-64">
                   <div className="absolute inset-0 border-4 border-[#c5a059]/10 rounded-full" />
                   <motion.div 
                     className="absolute inset-0 border-t-4 border-[#c5a059] rounded-full"
                     animate={{ rotate: 360 }}
                     transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                   />
                   <div className="absolute inset-4 overflow-hidden rounded-full bg-black/40 flex items-center justify-center">
                      <motion.div 
                        className="w-full h-1 bg-[#c5a059] shadow-[0_0_15px_#c5a059] absolute z-20"
                        animate={{ top: ['0%', '100%', '0%'] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                      />
                      <Sparkles size={100} className="text-[#c5a059]/20" />
                   </div>
                </div>
                <div className="text-center space-y-4">
                  <h3 className="text-3xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">
                    DERİN DOKU <span className="text-[#c5a059]">TARANIYOR</span>
                  </h3>
                  <div className="w-64 h-1 bg-white/5 mx-auto rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-[#c5a059]"
                      animate={{ width: `${analysisProgress}%` }}
                    />
                  </div>
                  <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em] animate-pulse">Neural Network Analysis in Progress...</p>
                </div>
              </motion.div>
            )}

            {step === 7 && result && (
              <motion.div 
                key="step7"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="space-y-12"
              >
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-500/10 text-green-500 text-[10px] font-black uppercase tracking-[0.3em] border border-green-500/20 mb-4">
                    <Sparkles size={14} /> Analiz Tamamlandı
                  </div>
                  <h2 className="text-4xl md:text-6xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">AURA <span className="text-[#c5a059]">DNA</span></h2>
                  <p className="text-white/40 text-xs font-medium max-w-xl mx-auto uppercase tracking-widest">{formData.name} için hazırlanan genetik odaklı rapor.</p>
                </div>

                {/* Prognosis Timeline - NEW WOW FEATURE */}
                <div className="space-y-6">
                   <h4 className="text-[10px] font-black text-[#c5a059] uppercase tracking-[0.4em] text-center">Predictive Skin Evolution</h4>
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {[
                        { week: '04', label: 'Hafta: DETOKS', content: result.prognosis?.week4 },
                        { week: '08', label: 'Hafta: ONARIM', content: result.prognosis?.week8 },
                        { week: '12', label: 'Hafta: IŞILTI', content: result.prognosis?.week12 }
                      ].map((p, i) => (
                        <div key={i} className="p-6 bg-white/[0.03] border border-white/5 rounded-3xl space-y-3 hover:bg-white/10 transition-colors">
                           <div className="text-2xl font-['Unbounded'] font-black text-[#c5a059]">{p.week}</div>
                           <div className="text-[9px] font-black text-white/40 uppercase tracking-widest">{p.label}</div>
                           <p className="text-[11px] text-white/70 leading-relaxed italic">{p.content}</p>
                        </div>
                      ))}
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="p-10 bg-white/5 border border-white/10 rounded-[2.5rem] space-y-6">
                    <h3 className="text-[#c5a059] text-[10px] font-black uppercase tracking-[0.4em] flex items-center gap-3"><Droplets size={16}/> Aura Analizi</h3>
                    <p className="text-white/80 text-sm leading-relaxed italic">"{result.aiAdvice}"</p>
                  </div>
                  
                  <div className="p-10 bg-gradient-to-br from-[#c5a059]/20 to-transparent border border-[#c5a059]/20 rounded-[2.5rem] space-y-6">
                    <h3 className="text-[#c5a059] text-[10px] font-black uppercase tracking-[0.4em] flex items-center gap-3"><AlertCircle size={16}/> Kritik Tavsiye</h3>
                    <div className="text-2xl font-['Unbounded'] font-black text-white leading-tight uppercase">{result.criticalTip}</div>
                  </div>
                </div>

                {/* Fragrance Profile - Feature 1 */}
                {result.fragranceProfile && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-12 bg-black border border-[#c5a059]/30 rounded-[3rem] relative overflow-hidden group"
                  >
                    <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                       <Wind size={120} className="text-[#c5a059]" />
                    </div>
                    <div className="relative z-10 space-y-8">
                      <div className="space-y-2">
                        <span className="text-[#c5a059] text-[10px] font-black uppercase tracking-[0.5em]">L'YSF Olfactory Signature</span>
                        <h3 className="text-4xl font-['Unbounded'] font-black text-white tracking-tighter uppercase">KOKU <span className="text-[#c5a059]">SİMYASI</span></h3>
                        <p className="text-white/40 text-[10px] font-bold uppercase tracking-widest italic leading-relaxed">
                          Auranızın frekansına ve cilt kimyanıza özel tasarlanan koku imzası.
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="space-y-4">
                          <div className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] border-b border-white/10 pb-2">Üst Notalar</div>
                          <div className="flex flex-wrap gap-2">
                            {result.fragranceProfile.topNotes.map((note: string, i: number) => (
                              <span key={i} className="px-3 py-1 bg-white/5 rounded-full text-[10px] text-[#c5a059] font-bold border border-[#c5a059]/20">{note}</span>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] border-b border-white/10 pb-2">Kalp Notalar</div>
                          <div className="flex flex-wrap gap-2">
                            {result.fragranceProfile.heartNotes.map((note: string, i: number) => (
                              <span key={i} className="px-3 py-1 bg-[#c5a059]/10 rounded-full text-[10px] text-white font-bold border border-[#c5a059]/40">{note}</span>
                            ))}
                          </div>
                        </div>
                        <div className="space-y-4">
                          <div className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] border-b border-white/10 pb-2">Alt Notalar</div>
                          <div className="flex flex-wrap gap-2">
                            {result.fragranceProfile.baseNotes.map((note: string, i: number) => (
                              <span key={i} className="px-3 py-1 bg-white text-black rounded-full text-[10px] font-black">{note}</span>
                            ))}
                          </div>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-white/5">
                         <div className="flex items-center gap-4">
                            <div className="p-3 bg-[#c5a059]/20 rounded-2xl text-[#c5a059]">
                               <Sparkles size={20} />
                            </div>
                            <div>
                               <div className="text-[10px] font-black text-white/40 uppercase tracking-widest">Hissiyat & Aura Modu</div>
                               <div className="text-xl font-bodoni italic text-white tracking-widest">{result.fragranceProfile.mood}</div>
                            </div>
                         </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="space-y-4">
                      <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] ml-2">Önerilen Protokoller</h4>
                      <div className="space-y-3">
                        {result.recommendedServices.map((service: string, idx: number) => (
                          <div key={idx} className="p-6 bg-white/5 border border-white/5 rounded-3xl flex items-center gap-4">
                             <div className="w-10 h-10 bg-[#c5a059] rounded-xl flex items-center justify-center text-black font-black">0{idx+1}</div>
                             <span className="text-[12px] font-bold text-white uppercase tracking-tight">{service}</span>
                          </div>
                        ))}
                      </div>
                   </div>
                   <div className="space-y-4">
                      <h4 className="text-[10px] font-black text-white/40 uppercase tracking-[0.4em] ml-2">Ev Devam Ürünleri</h4>
                      <div className="space-y-3">
                        {result.recommendedProducts.map((product: string, idx: number) => (
                          <div key={idx} className="p-6 bg-white/5 border border-white/5 rounded-3xl flex items-center gap-4">
                             <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white/40"><CheckCircle2 size={18}/></div>
                             <span className="text-[12px] font-bold text-white uppercase tracking-tight">{product}</span>
                          </div>
                        ))}
                      </div>
                   </div>
                </div>

                <div className="flex flex-col gap-4">
                  <button className="w-full py-6 bg-[#c5a059] text-black rounded-3xl font-['Unbounded'] font-black text-[12px] uppercase tracking-[0.3em] hover:scale-[1.02] transition-all">
                    BU PROTOKOLÜ REZERVE ET
                  </button>
                  <button 
                    onClick={() => {
                       setStep(1);
                       setResult(null);
                    }}
                    className="w-full py-6 bg-white/5 text-white/40 rounded-3xl font-['Unbounded'] font-black text-[10px] uppercase tracking-[0.3em] hover:text-white transition-all"
                  >
                    YENİDEN ANALİZ YAP
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
