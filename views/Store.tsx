
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Star, Heart, ArrowRight, Sparkles, Gift, ShieldCheck, Globe } from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { useLanguage } from '../store/LanguageContext';

export const Store: React.FC = () => {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('ALL');

  const categories = [
    { id: 'ALL', label: 'TÜMÜ' },
    { id: 'PERFUME', label: 'PARFÜM' },
    { id: 'FASHION', label: 'MODA' },
    { id: 'GIFT', label: 'HEDİYE KARTLARI' }
  ];

  const products = [
    {
      id: 'p1',
      name: "L'YSF Signature No.1",
      category: 'PERFUME',
      price: '12.500 TL',
      image: 'https://picsum.photos/seed/perfume1/800/1000',
      tag: 'BESTSELLER',
      description: 'Baccarat esintili, kalıcı ve büyüleyici bir imza koku.'
    },
    {
      id: 'p2',
      name: "Silk VIP Lounge Set",
      category: 'FASHION',
      price: '45.000 TL',
      image: 'https://picsum.photos/seed/fashion1/800/1000',
      tag: 'LIMITED',
      description: 'Saf ipekten üretilmiş, ev konforunda lüks şıklık.'
    },
    {
      id: 'g1',
      name: "The Royal Experience",
      category: 'GIFT',
      price: '25.000 TL',
      image: 'https://picsum.photos/seed/gift1/800/1000',
      tag: 'GIFT CARD',
      description: 'Tam gün VIP bakım, diyetisyen menüsü ve özel şoför hizmeti.'
    },
    {
      id: 'p3',
      name: "Gold Infused Serum",
      category: 'PERFUME',
      price: '8.900 TL',
      image: 'https://picsum.photos/seed/serum1/800/1000',
      tag: 'NEW',
      description: '24 ayar altın parçacıklı, hücre yenileyici gece serumu.'
    }
  ];

  const filteredProducts = activeCategory === 'ALL' ? products : products.filter(p => p.category === activeCategory);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white py-20 px-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-20">
          <div className="max-w-2xl">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10 text-[#c5a059] text-[10px] font-black uppercase tracking-[0.3em] mb-6"
            >
              <ShoppingBag size={14} /> L'YSF E-Boutique
            </motion.div>
            <h1 className="text-7xl font-black italic tracking-tighter mb-6">{t('store.title')}</h1>
            <p className="text-xl text-slate-400 font-medium leading-relaxed">{t('store.subtitle')}</p>
          </div>
          
          <div className="flex gap-3 bg-white/5 p-2 rounded-[2rem] border border-white/10">
            {categories.map(cat => (
              <button 
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-8 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${activeCategory === cat.id ? 'bg-[#c5a059] text-black shadow-2xl shadow-[#c5a059]/20' : 'text-slate-500 hover:text-white'}`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Coming Soon Banner */}
        <div className="mb-20 p-12 bg-gradient-to-r from-[#c5a059]/20 via-[#c5a059]/5 to-transparent rounded-[4rem] border border-[#c5a059]/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#c5a059]/10 rounded-full blur-3xl -mr-48 -mt-48 group-hover:bg-[#c5a059]/20 transition-all duration-1000"></div>
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12">
            <div className="max-w-xl">
              <div className="flex items-center gap-3 text-[#c5a059] mb-4">
                <Globe size={20} className="animate-spin-slow" />
                <span className="text-xs font-black uppercase tracking-[0.3em]">Global Shipping Soon</span>
              </div>
              <h2 className="text-4xl font-black italic tracking-tight mb-4 uppercase">Dünya Çapında Lüks Kapınızda</h2>
              <p className="text-slate-400 font-medium">L'YSF Store çok yakında Baccarat esintili parfümleri ve özel tasarım koleksiyonlarıyla tüm dünyaya açılıyor. VIP üyelerimiz için öncelikli erişim aktif olacaktır.</p>
            </div>
            <div className="flex gap-4">
              <div className="px-8 py-10 bg-white/5 backdrop-blur-md rounded-[2.5rem] border border-white/10 text-center min-w-[140px]">
                <p className="text-3xl font-black italic text-[#c5a059]">12</p>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mt-2">GÜN KALDI</p>
              </div>
              <button className="px-12 py-6 bg-white text-black font-black uppercase tracking-widest rounded-[2rem] hover:bg-[#c5a059] transition-all flex items-center gap-3">
                Haberdar Et <ArrowRight size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {filteredProducts.map((product, idx) => (
            <motion.div 
              key={product.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="group cursor-pointer"
            >
              <div className="relative aspect-[4/5] rounded-[3rem] overflow-hidden mb-6 border border-white/10">
                <img src={product.image} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" alt={product.name} />
                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-all" />
                
                <div className="absolute top-6 left-6">
                  <span className="px-4 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-[9px] font-black uppercase tracking-widest text-white">
                    {product.tag}
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6 translate-y-12 group-hover:translate-y-0 opacity-0 group-hover:opacity-100 transition-all duration-500">
                  <button className="w-full py-4 bg-white text-black font-black uppercase tracking-widest rounded-2xl shadow-2xl">
                    Yakında İncele
                  </button>
                </div>
              </div>
              
              <div className="px-4">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-black italic uppercase tracking-tight group-hover:text-[#c5a059] transition-colors">{product.name}</h3>
                  <p className="text-sm font-black text-[#c5a059]">{product.price}</p>
                </div>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">{product.description}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Gift Card Section */}
        <div className="mt-40 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="relative">
            <div className="absolute -inset-4 bg-[#c5a059]/20 blur-3xl rounded-full opacity-50"></div>
            <div className="relative bg-gradient-to-br from-white/10 to-white/5 p-12 rounded-[4rem] border border-white/20 aspect-video flex flex-col justify-between overflow-hidden group">
              <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:opacity-20 transition-all">
                <Gift size={200} />
              </div>
              <div className="flex justify-between items-start">
                <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
                  <Sparkles className="text-[#c5a059]" size={32} />
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/40">GIFT AN EXPERIENCE</p>
                  <p className="text-2xl font-black italic text-[#c5a059]">L'YSF VIP</p>
                </div>
              </div>
              <div>
                <p className="text-4xl font-black italic tracking-tighter mb-2">EXPERIENCE CARD</p>
                <p className="text-xs font-medium text-white/40 uppercase tracking-widest">Valid at all L'YSF Life Centers</p>
              </div>
            </div>
          </div>
          <div className="space-y-8">
            <h2 className="text-5xl font-black italic tracking-tighter uppercase">Deneyimi Hediye Edin</h2>
            <p className="text-lg text-slate-400 font-medium leading-relaxed">Sevdiklerinize sadece bir hediye değil, unutulmaz bir L'YSF deneyimi sunun. Gold baskılı fiziksel kartlar veya anında iletilen dijital sertifikalarla lüksü paylaşın.</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-6 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-4">
                <div className="w-10 h-10 bg-[#c5a059]/10 text-[#c5a059] rounded-xl flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest">Ömür Boyu Geçerli</p>
              </div>
              <div className="p-6 bg-white/5 rounded-2xl border border-white/10 flex items-center gap-4">
                <div className="w-10 h-10 bg-[#c5a059]/10 text-[#c5a059] rounded-xl flex items-center justify-center">
                  <Star size={20} />
                </div>
                <p className="text-[10px] font-black uppercase tracking-widest">Kişiye Özel Tasarım</p>
              </div>
            </div>
            <button className="px-12 py-6 bg-[#c5a059] text-black font-black uppercase tracking-widest rounded-[2rem] hover:scale-105 transition-all shadow-2xl shadow-[#c5a059]/20">
              Hediye Kartı Oluştur
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
