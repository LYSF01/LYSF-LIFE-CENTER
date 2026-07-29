
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Maximize, Minimize, MapPin, Info, ChevronRight, ChevronLeft, Sparkles, Eye, Camera } from 'lucide-react';
import { useSalon } from '../store/SalonContext';

export const VirtualTour: React.FC = () => {
  const { atmosphere } = useSalon();
  const isDark = atmosphere === 'luxury-dark';
  const [currentScene, setCurrentScene] = useState(0);

  const scenes = [
    {
      id: 0,
      title: "Lobi & Karşılama",
      description: "Füme aynalar ve gold detaylarla bezenmiş, lüksün ilk adımı.",
      image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&q=80&w=1920",
      hotspots: [
        { x: '45%', y: '60%', label: 'VIP Wellness Bar', info: 'Özel detoks içeceklerimizin hazırlandığı alan.' },
        { x: '70%', y: '40%', label: 'Gold Avize', info: 'Özel tasarım, el yapımı kristal avize.' }
      ]
    },
    {
      id: 1,
      title: "VIP Bakım Odası",
      description: "Tamamen izole, huzur ve teknolojinin buluştuğu özel alan.",
      image: "https://images.unsplash.com/photo-1560750588-73207b1ef5b8?auto=format&fit=crop&q=80&w=1920",
      hotspots: [
        { x: '30%', y: '50%', label: 'Akıllı Yatak', info: 'Vücut ısısına duyarlı, masaj özellikli bakım yatağı.' }
      ]
    },
    {
      id: 2,
      title: "Nail Art Stüdyosu",
      description: "Sanatın tırnaklarla buluştuğu, konforlu ve şık stüdyo.",
      image: "https://images.unsplash.com/photo-1632345031435-8727f6897d53?auto=format&fit=crop&q=80&w=1920",
      hotspots: [
        { x: '50%', y: '70%', label: 'Ergonomik Koltuklar', info: 'Uzun süren işlemlerde maksimum konfor için tasarlandı.' }
      ]
    }
  ];

  const [activeHotspot, setActiveHotspot] = useState<any>(null);

  return (
    <div className="py-12">
      <div className="flex justify-between items-center mb-12">
        <div>
          <h2 className={`text-4xl font-black italic tracking-tighter flex items-center gap-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <Eye className="text-amber-500" size={40} /> 360° Sanal Tur
          </h2>
          <p className="text-slate-500 font-medium mt-2 uppercase tracking-widest text-xs">L'YSF lüksünü dijital dünyada keşfedin</p>
        </div>
        <div className="flex gap-4">
          <button className={`p-4 rounded-2xl border transition-all ${isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-100 text-slate-900'}`}>
            <Camera size={20} />
          </button>
          <button className={`p-4 rounded-2xl border transition-all ${isDark ? 'bg-white/5 border-white/10 text-white' : 'bg-white border-slate-100 text-slate-900'}`}>
            <Maximize size={20} />
          </button>
        </div>
      </div>

      <div className={`relative rounded-[4rem] overflow-hidden border aspect-[21/9] group transition-all duration-700 ${isDark ? 'border-white/10 shadow-black' : 'border-slate-100 shadow-2xl'}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentScene}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 1.5 }}
            className="absolute inset-0"
          >
            <img 
              src={scenes[currentScene].image} 
              className="w-full h-full object-cover brightness-75 group-hover:scale-105 transition-transform duration-[10s] ease-linear" 
              referrerPolicy="no-referrer"
            />
            
            {/* Hotspots */}
            {scenes[currentScene].hotspots.map((hs, i) => (
              <div 
                key={i} 
                className="absolute cursor-pointer group/hs"
                style={{ left: hs.x, top: hs.y }}
                onClick={() => setActiveHotspot(hs)}
              >
                <div className="relative">
                  <div className="w-8 h-8 bg-amber-500 rounded-full animate-ping opacity-50 absolute inset-0" />
                  <div className="w-8 h-8 bg-white text-black rounded-full flex items-center justify-center relative z-10 shadow-2xl group-hover/hs:bg-amber-500 transition-colors">
                    <Info size={16} />
                  </div>
                  
                  {/* Label */}
                  <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 bg-black/80 backdrop-blur-md text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest whitespace-nowrap opacity-0 group-hover/hs:opacity-100 transition-opacity">
                    {hs.label}
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </AnimatePresence>

        {/* Overlay Info */}
        <div className="absolute bottom-12 left-12 right-12 flex justify-between items-end">
          <div className="max-w-md">
            <motion.div
              key={`info-${currentScene}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-black/40 backdrop-blur-xl p-8 rounded-[2.5rem] border border-white/10"
            >
              <span className="text-amber-500 text-[10px] font-black uppercase tracking-[0.3em] mb-2 block">L'YSF Deneyimi</span>
              <h3 className="text-3xl font-black text-white italic mb-2">{scenes[currentScene].title}</h3>
              <p className="text-slate-300 text-sm font-medium leading-relaxed">{scenes[currentScene].description}</p>
            </motion.div>
          </div>

          <div className="flex gap-4">
            <button 
              onClick={() => setCurrentScene(prev => (prev > 0 ? prev - 1 : scenes.length - 1))}
              className="w-16 h-16 bg-white/10 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-amber-500 hover:text-black transition-all border border-white/10"
            >
              <ChevronLeft size={24} />
            </button>
            <button 
              onClick={() => setCurrentScene(prev => (prev < scenes.length - 1 ? prev + 1 : 0))}
              className="w-16 h-16 bg-white/10 backdrop-blur-md text-white rounded-full flex items-center justify-center hover:bg-amber-500 hover:text-black transition-all border border-white/10"
            >
              <ChevronRight size={24} />
            </button>
          </div>
        </div>

        {/* Hotspot Modal */}
        <AnimatePresence>
          {activeHotspot && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-8">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="bg-white rounded-[3rem] p-10 max-w-md w-full relative shadow-2xl"
              >
                <button onClick={() => setActiveHotspot(null)} className="absolute top-6 right-6 p-3 bg-slate-100 rounded-full text-slate-400 hover:bg-rose-500 hover:text-white transition-all">
                  <Maximize size={20} className="rotate-45" />
                </button>
                <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mb-6">
                  <Sparkles size={32} />
                </div>
                <h4 className="text-2xl font-black text-slate-900 italic mb-4">{activeHotspot.label}</h4>
                <p className="text-slate-500 font-medium leading-relaxed mb-8">{activeHotspot.info}</p>
                <button onClick={() => setActiveHotspot(null)} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black italic uppercase tracking-widest hover:bg-amber-500 hover:text-black transition-all">
                  Keşfetmeye Devam Et
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Scene Thumbnails */}
      <div className="mt-12 flex justify-center gap-6">
        {scenes.map((scene, idx) => (
          <button
            key={scene.id}
            onClick={() => setCurrentScene(idx)}
            className={`group relative w-40 aspect-video rounded-2xl overflow-hidden border-2 transition-all ${currentScene === idx ? 'border-amber-500 scale-110 shadow-xl' : 'border-transparent opacity-60 hover:opacity-100'}`}
          >
            <img src={scene.image} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-[8px] font-black text-white uppercase tracking-widest">{scene.title}</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};
