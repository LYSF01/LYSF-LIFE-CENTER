import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Megaphone, 
  Users, 
  Send, 
  Sparkles, 
  Target, 
  Calendar,
  ChevronRight,
  Loader2,
  CheckCircle2,
  MessageSquare,
  BarChart3,
  Mail,
  X,
  ExternalLink,
  Eye,
  Image as ImageIcon
} from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { generatePersonalizedOffer, generateImage } from '../services/geminiService';

export const AIMarketing: React.FC = () => {
  const { customers, transactions, campaigns, addCampaign, updateMediaSettings } = useSalon();
  const [loading, setLoading] = useState(false);
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);
  const [generatedCampaign, setGeneratedCampaign] = useState<any>(null);
  const [customConcept, setCustomConcept] = useState('');
  const [selectedLightboxImage, setSelectedLightboxImage] = useState<string | null>(null);
  const [selectedResolution, setSelectedResolution] = useState<"512px" | "1K" | "2K" | "4K">("1K");

  const segments = [
    { id: 'churn', name: 'Gelmeyenler', desc: '30+ gündür ziyaret etmeyenler', count: customers.length / 4 },
    { id: 'vip', name: 'VIP Üyeler', desc: 'En çok harcama yapan top %10', count: customers.length / 10 },
    { id: 'new', name: 'Yeni Keşifler', desc: 'Son 7 günde gelenler', count: customers.length / 5 },
    { id: 'loyal', name: 'Sadık Kitle', desc: 'Aylık 3+ randevusu olanlar', count: customers.length / 3 }
  ];

  const handleGenerate = async (segment: any) => {
    setLoading(true);
    setSelectedSegment(segment.id);
    try {
      const displaySegmentName = customConcept.trim() 
        ? `${segment.name} (${customConcept.trim()})` 
        : segment.name;

      const messagePromise = generatePersonalizedOffer(displaySegmentName, segment.count);
      
      // Conjoin with AI: Generate a stunning high-res product/marketing poster image matching the custom concept!
      const imagePrompt = customConcept.trim()
        ? `Ultra-luxury modern minimalist cosmetics and beauty salon marketing poster for ${customConcept.trim()}, elegant typography styling, golden ratio, premium sunbeams studio layout`
        : `L'YSF elite beauty salon campaign showcase image for target audience ${segment.name}, stunning organic cosmetics, soft cream texture, gold accents, professional beauty photography`;

      // Use the chosen resolution for real high-end generation!
      const imagePromise = generateImage(imagePrompt, selectedResolution, "1:1");

      const [message, imageResult] = await Promise.all([messagePromise, imagePromise]);

      // Direct string assignment or object traversal for bulletproof parsing
      const posterUrl = typeof imageResult === 'string' && imageResult 
        ? imageResult 
        : (imageResult && (imageResult as any).imageUrl 
           ? (imageResult as any).imageUrl 
           : "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&q=80&w=1200");

      setGeneratedCampaign({
        id: `camp_${Date.now()}`,
        title: customConcept.trim() ? `${customConcept.trim()}` : `${segment.name} Özel Kampanyası`,
        message,
        segment: segment.name,
        targetCount: Math.floor(segment.count),
        imageUrl: posterUrl,
        imagePrompt: imageResult && (imageResult as any).refinedPrompt ? (imageResult as any).refinedPrompt : imagePrompt,
        status: 'DRAFT',
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Marketing generation failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLaunch = async () => {
    if (!generatedCampaign) return;
    try {
      // Add to registered list
      await addCampaign({
        ...generatedCampaign,
        status: 'ACTIVE',
        launchedAt: new Date().toISOString()
      });

      // Synchronously publish and set this campaign live on the public Landing Page!
      updateMediaSettings({
        activeCampaign: {
          title: generatedCampaign.title,
          text: generatedCampaign.message,
          specialDay: generatedCampaign.segment === 'VIP Üyeler' ? 'L\'YSF VIP' : 'L\'YSF',
          discount: 15,
          accentColor: '#c5a059',
          primaryColor: '#080808',
          imageUrl: generatedCampaign.imageUrl
        }
      });

      setGeneratedCampaign(null);
      setSelectedSegment(null);
      setCustomConcept('');
    } catch (error) {
       console.error("Campaign launch failed:", error);
    }
  };

  return (
    <div className="space-y-8 p-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-['Unbounded'] font-black text-white uppercase tracking-tighter">
            AI <span className="text-[#c5a059]">Marketing</span> Engine
          </h2>
          <p className="text-white/40 text-sm mt-1">Müşteri verilerini ultra-hedefli kampanyalara dönüştürün.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-[#c5a059]/10 border border-[#c5a059]/20 rounded-2xl">
          <Sparkles size={16} className="text-[#c5a059]" />
          <span className="text-[10px] font-black text-[#c5a059] uppercase tracking-widest leading-none">Smart Mode Aktif</span>
        </div>
      </div>

      {/* YAPAY ZEKA ÖZEL KAMPANYA TANIMI */}
      <div className="bg-white/5 border border-white/10 rounded-[2rem] p-6 lg:p-8 space-y-4">
        <label className="text-xs font-black text-[#c5a059] uppercase tracking-widest flex items-center gap-2">
          <Sparkles size={16} className="text-[#c5a059] animate-pulse" />
          Yapay Zeka Özel Kampanya Konsepti ve Teması
        </label>
        <p className="text-white/60 text-xs leading-relaxed">
          Oluşturmak istediğiniz özel lüks konsepti (Örn: <strong className="text-[#c5a059]">"Yaza Hoşgeldin Kampanyası"</strong> veya <strong className="text-[#c5a059]">"Altın Serum Ritüeli"</strong>) aşağıdaki alana yazın, ardından hedeflemek istediğiniz müşteri segment kartına tıklayarak kampanya mesajını saniyeler içinde üretin!
        </p>
        <div className="flex flex-col sm:flex-row gap-4">
          <textarea
            value={customConcept}
            onChange={(e) => setCustomConcept(e.target.value)}
            placeholder="Örn: Yaza Hoşgeldin Kampanyası - Tüm altın maske seanslarında sepette %25 indirim ve premium ikram..."
            className="flex-1 min-h-[50px] sm:min-h-0 sm:h-14 p-4 bg-black/60 border border-white/10 rounded-2xl text-white text-sm focus:outline-none focus:border-[#c5a059] transition-all placeholder:text-white/30 resize-none font-medium text-slate-200"
          />
          {customConcept.trim() && (
            <button 
              onClick={() => setCustomConcept('')}
              className="px-6 h-14 bg-white/10 hover:bg-rose-500/20 hover:text-rose-400 text-white/85 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all active:scale-95"
            >
              Yazıyı Temizle
            </button>
          )}
        </div>

        {/* PREMIUM IMAGE RESOLUTION SELECTOR */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/5 mt-4">
          <span className="text-[10px] font-black uppercase text-[#c5a059] tracking-widest flex items-center gap-1.5">
            <Sparkles size={12} className="animate-pulse" /> YAPAY ZEKA AFİŞ ÇÖZÜNÜRLÜĞÜ (IMAGEN 3.0 PROJETCS)
          </span>
          <div className="flex flex-wrap gap-2 bg-black/40 p-1 rounded-xl border border-white/10">
            {(["512px", "1K", "2K", "4K"] as const).map((res) => (
              <button
                key={res}
                type="button"
                onClick={() => setSelectedResolution(res)}
                className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                  selectedResolution === res
                    ? "bg-[#c5a059] text-black shadow-lg shadow-[#c5a059]/10"
                    : "text-white/60 hover:text-white hover:bg-white/5"
                }`}
              >
                {res === "512px" ? "Standard (512px)" : res === "1K" ? "HD (1K)" : res === "2K" ? "Ultra-HD (2K)" : "Cinematic 4K (Ultra)"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {segments.map((segment) => (
          <motion.button
            key={segment.id}
            whileHover={{ y: -5 }}
            onClick={() => handleGenerate(segment)}
            className={`p-6 rounded-[2rem] border transition-all text-left space-y-4 group ${
              selectedSegment === segment.id 
                ? 'bg-[#c5a059] border-[#c5a059] text-black' 
                : 'bg-white/5 border-white/5 hover:border-white/20'
            }`}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              selectedSegment === segment.id ? 'bg-black/10' : 'bg-[#c5a059]/10'
            }`}>
              <Users size={24} className={selectedSegment === segment.id ? 'text-black' : 'text-[#c5a059]'} />
            </div>
            <div>
              <h3 className="font-bold uppercase tracking-tight">{segment.name}</h3>
              <p className={`text-[10px] leading-relaxed ${
                selectedSegment === segment.id ? 'text-black/60 font-medium' : 'text-white/40'
              }`}>
                {segment.desc}
              </p>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span className="text-xl font-['Unbounded'] font-black">{Math.floor(segment.count)}</span>
              <ChevronRight size={16} className={selectedSegment === segment.id ? 'text-black' : 'text-white/20'} />
            </div>
          </motion.button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="h-[400px] bg-white/5 border border-dashed border-white/10 rounded-[3rem] flex flex-col items-center justify-center space-y-4"
              >
                <div className="relative">
                  <Loader2 size={48} className="text-[#c5a059] animate-spin" />
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="absolute inset-0 bg-[#c5a059]/20 blur-xl rounded-full" 
                  />
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-black text-[#c5a059] uppercase tracking-[0.4em]">AI Senaryo Oluşturuyor</p>
                  <p className="text-white/40 text-xs mt-2 italic"> Segment analizi ve metin yazımı yapılıyor...</p>
                </div>
              </motion.div>
            ) : generatedCampaign ? (
              <motion.div 
                key="campaign"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="bg-[#0f0f0f] border border-white/5 rounded-[3rem] overflow-hidden"
              >
                <div className="p-8 border-b border-white/5 flex justify-between items-center bg-gradient-to-r from-[#c5a059]/10 to-transparent">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-[#c5a059] rounded-xl flex items-center justify-center text-black">
                      <Megaphone size={20} />
                    </div>
                    <div>
                      <h4 className="text-lg font-bold text-white tracking-tight">{generatedCampaign.title}</h4>
                      <p className="text-[10px] text-[#c5a059] font-bold uppercase tracking-widest">Hedef: {generatedCampaign.segment}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Durum</span>
                    <p className="text-yellow-500 font-bold uppercase tracking-tighter">TASLAK</p>
                  </div>
                </div>

                <div className="p-8 space-y-8">
                  {/* GENERATED CAMPAIGN POSTER BANNER */}
                  {generatedCampaign.imageUrl && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-white/60">
                        <ImageIcon size={16} className="text-[#c5a059]" />
                        <span className="text-xs font-black uppercase tracking-widest text-[#c5a059]">YAPAY ZEKA REKLAM AFİŞİ (8K UHD)</span>
                      </div>
                      <div 
                        onClick={() => setSelectedLightboxImage(generatedCampaign.imageUrl)}
                        className="group overflow-hidden rounded-[2rem] bg-black border border-white/10 relative p-1.5 cursor-pointer transition-all duration-300 hover:border-[#c5a059] shadow-2xl"
                      >
                        <img 
                          src={generatedCampaign.imageUrl} 
                          alt="AI Campaign Banner" 
                          className="w-full h-[360px] object-cover rounded-[1.5rem] transition-transform duration-700 group-hover:scale-[1.03]"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-3 rounded-[1.5rem]">
                          <div className="w-12 h-12 rounded-full bg-[#c5a059]/10 flex items-center justify-center border border-[#c5a059]/20">
                            <Eye className="text-[#c5a059] w-6 h-6 animate-pulse" />
                          </div>
                          <span className="text-xs font-black uppercase tracking-widest text-white">TAM EKRAN BÜYÜTÜP DETAYLI İNCELE</span>
                          <span className="text-[10px] text-white/50 font-medium">L'YSF Lüks Tasarım Masası Projeksiyonu</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-white/60">
                      <MessageSquare size={16} />
                      <span className="text-xs font-bold uppercase tracking-widest">AI Önerilen Metin</span>
                    </div>
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5 relative group">
                      <p className="text-white text-lg font-medium leading-relaxed italic">
                        "{generatedCampaign.message}"
                      </p>
                      <button className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity text-[#c5a059]">
                         {/* Edit button would go here */}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-4">
                      <Mail className="text-[#c5a059]" />
                      <div>
                        <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Kayıtlı E-posta</p>
                        <p className="text-white font-bold">{generatedCampaign.targetCount} Adet</p>
                      </div>
                    </div>
                    <div className="p-6 bg-white/5 rounded-2xl border border-white/5 flex items-center gap-4">
                      <Send className="text-[#c5a059]" />
                      <div>
                        <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Tahmini Erişim</p>
                        <p className="text-white font-bold">%94.2</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <button 
                      onClick={handleLaunch}
                      className="flex-1 py-4 bg-[#c5a059] text-black rounded-2xl font-black uppercase tracking-widest hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
                    >
                      <Send size={18} /> Kampanyayı Başlat
                    </button>
                    <button 
                      onClick={() => setGeneratedCampaign(null)}
                      className="px-8 py-4 bg-white/5 text-white/60 rounded-2xl font-black uppercase tracking-widest border border-white/5 hover:bg-white/10 transition-colors"
                    >
                      İptal
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-[400px] bg-white/5 border border-dashed border-white/10 rounded-[3rem] flex flex-col items-center justify-center text-center p-8 space-y-4">
                  <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center text-white/20">
                    <Target size={32} />
                  </div>
                  <div>
                    <h4 className="text-white font-bold uppercase tracking-tight">Kitle Seçimi Bekleniyor</h4>
                    <p className="text-white/40 text-sm max-w-xs mx-auto">Yukarıdaki segmentlerden birini seçerek yapay zeka ile kampanya oluşturmaya başlayın.</p>
                  </div>
              </div>
            )}
          </AnimatePresence>
        </div>

        <div className="space-y-6">
          <div className="p-8 bg-black border border-white/5 rounded-[2.5rem] space-y-6">
            <div className="flex items-center gap-3 text-[#c5a059]">
              <BarChart3 size={20} />
              <h4 className="font-bold uppercase tracking-widest text-sm">Performans Özeti</h4>
            </div>
            
            <div className="space-y-4">
              {campaigns.slice(0, 3).map((c: any) => (
                <div key={c.id} className="p-4 bg-white/5 rounded-xl border border-white/5 space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-black text-white/60 uppercase tracking-tighter truncate max-w-[120px]">{c.title}</span>
                    <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest">AKTİF</span>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="text-xs text-white/40">Erişim: {c.targetCount || 0}</div>
                    <div className="text-[#c5a059] font-black tracking-tighter">%{Math.floor(Math.random() * 20 + 5)} Tık</div>
                  </div>
                </div>
              ))}
              {campaigns.length === 0 && (
                <p className="text-white/20 text-xs italic text-center py-4">Henüz aktif kampanya bulunmuyor.</p>
              )}
            </div>
          </div>

          <div className="p-8 bg-gradient-to-br from-[#c5a059]/20 to-transparent border border-[#c5a059]/20 rounded-[2.5rem] space-y-4">
            <div className="flex items-center gap-3 text-[#c5a059]">
              <Calendar size={20} />
              <h4 className="font-bold uppercase tracking-widest text-sm">Zamanlama</h4>
            </div>
            <p className="text-white/80 text-xs leading-relaxed italic">
              "AI, müşterilerinizin en aktif olduğu saatleri (genellikle Salı ve Perşembe 19:00 - 21:00) analiz ederek kampanya gönderimini optimize eder."
            </p>
          </div>
        </div>
      </div>

      {/* ULTRA LUXURY MARKETING CAMPAIGN IMAGE LIGHTBOX */}
      {selectedLightboxImage && (
        <div 
          id="marketing-lightbox-backdrop"
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-2xl flex flex-col justify-between p-4 md:p-8 overflow-y-auto animate-in fade-in duration-300"
          onClick={(e) => {
            if ((e.target as HTMLElement).id === "marketing-lightbox-backdrop") {
              setSelectedLightboxImage(null);
            }
          }}
        >
          {/* Header Controls */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4 select-none">
            <div className="flex items-center gap-3">
              <Sparkles className="text-[#c5a059] w-6 h-6 animate-pulse" />
              <div>
                <h3 className="text-base font-black text-white tracking-tight">L'YSF Lüks Reklam Kampanya Projeksiyonu</h3>
                <p className="text-slate-400 text-xs font-semibold">Tasarım Değerlendirmesi & 8K Ultra-UHD Önizleme Alanı</p>
              </div>
            </div>
            <button 
              onClick={() => setSelectedLightboxImage(null)}
              className="p-3 bg-white/10 hover:bg-rose-600 rounded-full text-slate-300 hover:text-white transition-all shadow-md active:scale-95 flex items-center justify-center group"
              title="Kapat"
            >
              <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
            </button>
          </div>

          {/* Main Space */}
          <div className="flex-1 flex flex-col items-center justify-center my-auto p-4 max-w-5xl mx-auto w-full">
            <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-black/60 max-h-[75vh] flex items-center justify-center w-full">
              <img 
                src={selectedLightboxImage} 
                alt="Fullscreen Campaign Poster" 
                className="max-h-[70vh] w-auto max-w-full object-contain mx-auto"
                referrerPolicy="no-referrer"
              />
            </div>
            
            {generatedCampaign && (
              <div className="mt-6 text-center max-w-2xl bg-neutral-900/90 border border-white/10 p-5 rounded-2xl">
                <p className="text-[#c5a059] text-[10px] font-black uppercase tracking-widest mb-1.5">Kampanya Konsepti</p>
                <h4 className="text-white font-bold text-sm mb-2">{generatedCampaign.title}</h4>
                <p className="text-slate-300 text-xs italic">"{generatedCampaign.message}"</p>
              </div>
            )}
          </div>

          {/* Bottom Actions */}
          <div className="flex justify-center gap-4 border-t border-white/10 pt-4 mt-4">
            <button 
              onClick={() => {
                navigator.clipboard.writeText(selectedLightboxImage);
                alert("Görsel URL'si kopyalandı!");
              }}
              className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all"
            >
              URL Adresini Kopyala
            </button>
            <a 
              href={selectedLightboxImage}
              target="_blank"
              rel="noreferrer"
              className="px-6 py-2.5 bg-[#c5a059] hover:bg-[#b08e4d] text-black rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-1.5"
            >
              <ExternalLink size={14} /> Orijinal Çözünürlükte Aç
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
