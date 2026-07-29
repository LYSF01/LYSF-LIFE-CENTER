
import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Heart, Zap, Flame, User, MessageCircle, MapPin, TrendingUp, Star } from 'lucide-react';

interface TrendingRitual {
  id: string;
  name: string;
  location: string;
  intensity: 'High' | 'Deep' | 'Balanced';
  time: string;
  likes: number;
}

export const AuraLiveFeed: React.FC = () => {
  const [rituals, setRituals] = useState<TrendingRitual[]>([
    { id: '1', name: 'Golden Hour Restoration', location: 'Nişantaşı Cabins', intensity: 'Deep', time: '2 dk önce', likes: 24 },
    { id: '2', name: 'Neural Focus Path', location: 'Zorlu Suite', intensity: 'High', time: '12 dk önce', likes: 18 },
    { id: '3', name: 'Ocean Mist Detox', location: 'Ataköy Lounge', intensity: 'Balanced', time: '25 dk önce', likes: 42 },
    { id: '4', name: 'Diamond Glow Evolution', location: 'Etiler VIP', intensity: 'Deep', time: '1 saat önce', likes: 56 },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      // Rotate rituals to simulate live feed
      setRituals(prev => {
        const next = [...prev];
        const last = next.pop()!;
        return [last, ...next];
      });
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-gradient-to-br from-indigo-900 to-black rounded-[3rem] p-10 shadow-2xl border border-white/10 overflow-hidden relative group">
      <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:scale-110 transition-transform duration-1000">
         <Zap size={200} className="text-indigo-400" />
      </div>

      <div className="relative z-10">
        <div className="flex justify-between items-center mb-10">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md">
                 <Flame size={24} className="text-orange-500 animate-pulse" />
              </div>
              <h3 className="text-2xl font-black text-white tracking-tighter italic">Enerji Akışı</h3>
            </div>
            <p className="text-[10px] font-black text-white/30 uppercase tracking-[0.4em]">Çevrenizdeki Popüler Ritüeller</p>
          </div>
          <div className="flex items-center gap-3 text-indigo-400">
             <div className="w-2 h-2 bg-indigo-500 rounded-full animate-ping" />
             <span className="text-[10px] font-black uppercase tracking-widest">Canlı İzleme</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <AnimatePresence mode="popLayout">
            {rituals.map((r, i) => (
              <motion.div
                key={r.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="p-6 bg-white/[0.03] border border-white/5 rounded-3xl hover:bg-white/10 transition-all cursor-pointer group/item overflow-hidden relative"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-indigo-500/20 flex items-center justify-center">
                       <User size={18} className="text-indigo-400" />
                    </div>
                    <div>
                      <div className="text-[11px] font-black text-white leading-tight uppercase tracking-tight">{r.name}</div>
                      <div className="flex items-center gap-1 text-[8px] font-bold text-white/40 uppercase">
                         <MapPin size={8} /> {r.location}
                      </div>
                    </div>
                  </div>
                  <div className={`px-2 py-1 rounded-md text-[8px] font-black uppercase ${
                    r.intensity === 'High' ? 'bg-orange-500' : 
                    r.intensity === 'Deep' ? 'bg-indigo-500' : 'bg-green-500'
                  } text-white`}>
                    {r.intensity}
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="text-[8px] font-bold text-white/20 uppercase tracking-widest">{r.time}</div>
                  <div className="flex items-center gap-3">
                     <div className="flex items-center gap-1 text-white/40 group-hover/item:text-rose-500 transition-colors">
                        <Heart size={12} fill={r.likes > 40 ? "currentColor" : "none"} />
                        <span className="text-[10px] font-black">{r.likes}</span>
                     </div>
                     <MessageCircle size={12} className="text-white/20" />
                  </div>
                </div>

                {/* Aesthetic detail */}
                <div className="absolute -right-2 -bottom-2 p-4 opacity-0 group-hover/item:opacity-10 transition-opacity">
                   <Star size={40} className="text-white" />
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <button className="w-full mt-8 py-5 border border-white/10 rounded-2xl text-[10px] font-black text-white/40 uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all flex items-center justify-center gap-3">
           TÜM TRENDLERİ KEŞFET <TrendingUp size={16} />
        </button>
      </div>
    </div>
  );
};
