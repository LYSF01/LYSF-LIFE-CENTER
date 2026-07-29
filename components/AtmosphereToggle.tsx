
import React from 'react';
import { Moon, Sun, Sparkles } from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { motion } from 'motion/react';

export const AtmosphereToggle: React.FC = () => {
  const { atmosphere, toggleAtmosphere } = useSalon();

  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleAtmosphere}
      aria-label={atmosphere === 'luxury-dark' ? 'Tema değiştir: Ferah Aydınlık temaya geç' : 'Tema değiştir: Lüks Karanlık temaya geç'}
      className={`flex items-center gap-3 px-4 py-2 rounded-full border transition-all duration-500 shadow-sm ${
        atmosphere === 'luxury-dark' 
          ? 'bg-slate-900 border-slate-800 text-amber-400' 
          : 'bg-white border-slate-100 text-slate-600'
      }`}
    >
      <div className="relative w-5 h-5">
        {atmosphere === 'luxury-dark' ? (
          <Moon size={20} className="animate-in zoom-in spin-in-90 duration-500" />
        ) : (
          <Sun size={20} className="animate-in zoom-in spin-in-90 duration-500" />
        )}
      </div>
      <span className="text-[10px] font-black uppercase tracking-widest">
        {atmosphere === 'luxury-dark' ? 'Lüks Karanlık' : 'Ferah Aydınlık'}
      </span>
      <Sparkles size={14} className={atmosphere === 'luxury-dark' ? 'text-amber-500' : 'text-indigo-400'} />
    </motion.button>
  );
};
