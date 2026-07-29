import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, Sparkles, Calendar, Users, Package, DollarSign, Command, 
  X, ArrowRight, User, Layout, ArrowUpRight, ClipboardList, 
  Dumbbell, ShieldCheck, HeartPulse, Palette, Film, Settings, 
  Store, Newspaper, ChevronRight, Loader2
} from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { useNavigate } from 'react-router-dom';
import { MembershipTier } from '../types';

const NAVIGATION_TARGETS = [
  { path: "/dashboard", label: "Yönetici Paneli (Dashboard)", category: "Paneller", icon: Layout },
  { path: "/sales", label: "Kasa & Satış Terminali", category: "Paneller", icon: DollarSign },
  { path: "/customers", label: "Müşteri CRM & İlişkileri", category: "Yönetim", icon: Users },
  { path: "/appointments", label: "Randevu Takvimi & Planlama", category: "Yönetim", icon: Calendar },
  { path: "/inventory", label: "Ürün Envanteri & Stok", category: "Yönetim", icon: Package },
  { path: "/ai-advice", label: "AI Bütünsel Sağlık & Öneri", category: "Yapay Zeka", icon: Sparkles },
  { path: "/dietitian-cockpit", label: "Diyetisyen Kokpiti & Seansları", category: "Paneller", icon: Dumbbell },
  { path: "/smart-cabin", label: "Akıllı Kabin Odası", category: "Otonom", icon: ShieldCheck },
  { path: "/wellness-center", label: "Lüks Yaşam & Wellness", category: "Paneller", icon: HeartPulse },
  { path: "/perfume-test", label: "İmza Parfüm Karakter Testi", category: "Hizmetler", icon: Palette },
  { path: "/content-studio", label: "AI Sosyal Medya İçerik Stüdyosu", category: "Yapay Zeka", icon: Film },
  { path: "/ai-marketing", label: "Akıllı Pazarlama & Kampanyalar", category: "Yapay Zeka", icon: Newspaper },
  { path: "/skin-analyses", label: "Cilt Teşhis & Analiz Raporları", category: "Yönetim", icon: ClipboardList },
  { path: "/store", label: "Lüks Mağaza & Alışveriş", category: "Hizmetler", icon: Store },
  { path: "/settings", label: "Sistem Ayarları", category: "Sistem", icon: Settings }
];

export const AICommandCenter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const { generateAIResponse, customers, appointments, products } = useSalon();
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      setResult(null);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  const handleCommand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    
    setIsProcessing(true);
    setResult(null);
    
    try {
      const prompt = `
        Kullanıcı şu komutu verdi: "${query}"
        Sen L'YSF Life Center'ın akıllı asistanısın. 
        Eğer komut bir sayfaya gitmek istiyorsa (örneğin "müşteriler", "takvim", "stok", "finans"), JSON olarak {"action": "navigate", "path": "/path"} dön.
        Eğer komut bir bilgi istiyorsa (örneğin "kaç müşteri var"), JSON olarak {"action": "answer", "message": "Cevap"} dön.
        Mevcut veriler: ${customers.length} müşteri, ${appointments.length} randevu, ${products?.length || 0} ürün.
        Sadece JSON dön.
      `;
      
      const response = await generateAIResponse(prompt, "Sen bir yönlendirme ve bilgi asistanısın.");
      const cleaned = response.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(cleaned);
      
      if (parsed.action === 'navigate') {
        setIsOpen(false);
        navigate(parsed.path);
        setQuery('');
      } else if (parsed.action === 'answer') {
        setResult(parsed.message);
      }
    } catch (error) {
      setResult("Komut anlaşılamadı veya otonom yönlendirme sağlanamadı. Lütfen tam arama sonuçlarını kullanın veya tekrar deneyin.");
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredViews = useMemo(() => {
    if (!query.trim()) return NAVIGATION_TARGETS.slice(0, 6);
    const lowQuery = query.toLowerCase();
    return NAVIGATION_TARGETS.filter(v => 
      v.label.toLowerCase().includes(lowQuery) || 
      v.category.toLowerCase().includes(lowQuery)
    );
  }, [query]);

  const filteredCustomers = useMemo(() => {
    if (!query.trim()) return (customers || []).slice(0, 4);
    const lowQuery = query.toLowerCase();
    return (customers || []).filter(c => 
      c.fullName.toLowerCase().includes(lowQuery) || 
      (c.phone && c.phone.includes(lowQuery)) ||
      (c.email && c.email.toLowerCase().includes(lowQuery))
    );
  }, [query, customers]);

  const getInitials = (name: string) => {
    if (!name) return "LS";
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2);
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <div 
            className="fixed inset-0 z-[200] flex items-start justify-center pt-[10vh] bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto"
            onClick={() => setIsOpen(false)}
          >
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              transition={{ duration: 0.2 }}
              className="bg-[#0b0c0d] rounded-[2rem] shadow-2xl w-full max-w-4xl overflow-hidden border border-[#c5a059]/30 flex flex-col my-8 font-sans"
              onClick={e => e.stopPropagation()}
            >
              {/* Search Form Header */}
              <form onSubmit={handleCommand} className="flex items-center p-6 border-b border-white/5 bg-gradient-to-r from-[#111215] to-[#0c0d0f] gap-4 relative">
                <div className="p-3 bg-[#c5a059]/10 rounded-xl text-[#c5a059] border border-[#c5a059]/10">
                  <Search size={22} className="animate-pulse" />
                </div>
                
                <input 
                  ref={inputRef}
                  type="text"
                  placeholder="L'YSF Hızlı Arama... Herhangi bir müşteri adı, telefon numarası veya sayfa adı yazın..."
                  className="flex-1 bg-transparent text-[#faf9f6] placeholder-slate-500 font-light text-base md:text-lg focus:outline-none"
                  value={query}
                  onChange={e => {
                    setQuery(e.target.value);
                    if (result) setResult(null);
                  }}
                />

                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-1 text-slate-400 bg-white/5 border border-white/10 px-2.5 py-1 rounded-lg text-xs font-mono">
                    <Command size={11} /> <span>+ K</span>
                  </div>
                  <button 
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-2 hover:bg-white/5 text-slate-400 hover:text-white rounded-lg transition-all"
                  >
                    <X size={18} />
                  </button>
                </div>
              </form>

              {/* Processing Spinner */}
              {isProcessing && (
                <div className="p-12 text-center text-slate-400 flex flex-col items-center justify-center bg-[#0d0e11] border-b border-white/5 animate-fade-in">
                  <Loader2 className="animate-spin text-[#c5a059] mb-4" size={32} />
                  <p className="font-light text-xs animate-pulse tracking-wide">Yapay Zeka asistanı isteğinizi otonom olarak işliyor...</p>
                </div>
              )}

              {/* AI Reply Display */}
              {result && !isProcessing && (
                <div className="p-6 bg-[#c5a059]/5 border-b border-[#c5a059]/10 animate-fade-in">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-[#c5a059]/10 text-[#c5a059] flex items-center justify-center shrink-0 border border-[#c5a059]/20">
                      <Sparkles size={18} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-xs font-bold text-[#c5a059] uppercase tracking-widest mb-1.5">L'YSF Yapay Zeka Yanıtı</h4>
                      <p className="text-slate-300 text-sm font-light leading-relaxed whitespace-pre-wrap">{result}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Grid content */}
              <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/5 bg-[#0a0a0c]">
                {/* Views & Actions Search Column */}
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest flex items-center gap-1.5">
                      <Layout size={12} className="text-[#c5a059]" />
                      Sistem Görünümleri {query.trim() && `(${filteredViews.length})`}
                    </span>
                    {!query.trim() && <span className="text-[9px] text-[#c5a059]/60 font-medium tracking-wider uppercase">Sık Kullanılanlar</span>}
                  </div>

                  {filteredViews.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 font-light text-xs">
                      Eşleşen sistem görünümü bulunamadı.
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-[45vh] overflow-y-auto pr-1">
                      {filteredViews.map((target) => {
                        const IconComponent = target.icon;
                        return (
                          <button
                            key={target.path}
                            type="button"
                            onClick={() => {
                              setIsOpen(false);
                              navigate(target.path);
                            }}
                            className="w-full flex items-center justify-between p-3.5 bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 hover:border-[#c5a059]/25 rounded-2xl transition-all group text-left"
                          >
                            <div className="flex items-center gap-3">
                              <div className="p-2.5 bg-white/5 rounded-xl text-slate-400 group-hover:text-[#c5a059] group-hover:bg-[#c5a059]/10 border border-white/5 transition-all">
                                <IconComponent size={16} />
                              </div>
                              <div>
                                <span className="text-[9px] font-bold text-[#c5a059]/60 uppercase tracking-widest block mb-0.5">{target.category}</span>
                                <span className="text-[13px] font-medium text-slate-200 group-hover:text-white transition-all">{target.label}</span>
                              </div>
                            </div>
                            <ChevronRight size={14} className="text-slate-500 group-hover:text-[#c5a059] group-hover:translate-x-1 transition-all" />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Customers Search Column */}
                <div className="p-6 space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[10px] text-slate-400 uppercase font-black tracking-widest flex items-center gap-1.5">
                      <Users size={12} className="text-[#c5a059]" />
                      Müşteri & Danışan Kayıtları {query.trim() && `(${filteredCustomers.length})`}
                    </span>
                    {!query.trim() && <span className="text-[9px] text-[#c5a059]/60 font-medium tracking-wider uppercase">Son Eklenenler</span>}
                  </div>

                  {filteredCustomers.length === 0 ? (
                    <div className="p-8 text-center text-slate-500 font-light text-xs">
                      Eşleşen müşteri bulunamadı.
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-[45vh] overflow-y-auto pr-1">
                      {filteredCustomers.map((customer) => (
                        <button
                          key={customer.id}
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            navigate(`/customers?id=${customer.id}`);
                          }}
                          className="w-full flex items-center justify-between p-3.5 bg-white/[0.02] hover:bg-white/[0.06] border border-white/5 hover:border-[#c5a059]/25 rounded-2xl transition-all group text-left"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1b1c22] to-[#0c0d10] border border-white/15 flex items-center justify-center text-slate-300 font-bold text-xs group-hover:border-[#c5a059]/30 tracking-tight transition-all">
                              {getInitials(customer.fullName)}
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[13px] font-semibold text-slate-200 group-hover:text-white transition-all">{customer.fullName}</span>
                                <span className={`px-1.5 py-0.5 text-[8.5px] font-bold rounded uppercase border ${
                                  customer.tier === MembershipTier.BLACK_VIP || customer.tier === MembershipTier.PLATINUM || customer.tier === MembershipTier.GOLD
                                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/10'
                                    : 'bg-white/5 text-slate-400 border-white/5'
                                }`}>
                                  {customer.tier}
                                </span>
                              </div>
                              <span className="text-[10px] text-slate-500 block mt-0.5">{customer.phone} {customer.email ? `• ${customer.email}` : ''}</span>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {customer.dna?.loyaltyPuan !== undefined && (
                              <span className="text-[10px] font-mono text-[#c5a059] bg-[#c5a059]/5 px-2 py-0.5 rounded border border-[#c5a059]/10">
                                {customer.dna.loyaltyPuan} P
                              </span>
                            )}
                            <ArrowUpRight size={14} className="text-slate-500 group-hover:text-[#c5a059] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Action/Tip Footer */}
              <div className="p-4 bg-[#0a0a0c] border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 px-6">
                <span className="flex items-center gap-1.5">
                  <Sparkles size={12} className="text-[#c5a059]" />
                  Doğal dilde sormak veya komut çalıştırmak için yazıp <kbd className="bg-white/5 border border-white/10 px-1 py-0.5 rounded text-[10px] font-mono">Enter</kbd> tuşuna basın.
                </span>
                <span className="text-[11px] hover:text-[#c5a059] transition-all cursor-pointer" onClick={() => setIsOpen(false)}>
                  Kapatmak için [ESC] tuşuna basın
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
