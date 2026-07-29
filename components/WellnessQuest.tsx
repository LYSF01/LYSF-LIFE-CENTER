import React from 'react';
import { useSalon } from '../store/SalonContext';
import { 
  Trophy, Star, Medal, Crown, 
  MapPin, Flag, CheckCircle2, Lock, 
  Unlock, Sparkles, ArrowRight
} from 'lucide-react';

export const WellnessQuest: React.FC<{ customerId: string }> = ({ customerId }) => {
  const { customers } = useSalon();
  const customer = customers.find(c => c.id === customerId);

  if (!customer) return null;

  // Mock levels and progress
  const levels = [
    { id: 1, name: 'Başlangıç', points: 0, icon: Flag, color: 'text-slate-400', bg: 'bg-slate-100' },
    { id: 2, name: 'Glow Getter', points: 1000, icon: Sparkles, color: 'text-emerald-500', bg: 'bg-emerald-100' },
    { id: 3, name: 'Zen Master', points: 5000, icon: Star, color: 'text-indigo-500', bg: 'bg-indigo-100' },
    { id: 4, name: 'Elite Member', points: 10000, icon: Crown, color: 'text-amber-500', bg: 'bg-amber-100' },
    { id: 5, name: 'Legend', points: 25000, icon: Trophy, color: 'text-rose-500', bg: 'bg-rose-100' },
  ];

  const currentPoints = customer.dna?.loyaltyPuan || 0;
  const currentLevelIndex = levels.findIndex(l => l.points > currentPoints) - 1;
  const activeLevel = currentLevelIndex >= 0 ? levels[currentLevelIndex] : levels[0];
  const nextLevel = levels[currentLevelIndex + 1] || levels[levels.length - 1];
  
  const progressPercent = Math.min(100, Math.max(0, ((currentPoints - activeLevel.points) / (nextLevel.points - activeLevel.points)) * 100));

  return (
    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-100 relative overflow-hidden">
      <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
        <activeLevel.icon size={120} className={activeLevel.color} />
      </div>

      <div className="flex items-center justify-between mb-8 relative z-10">
        <div>
          <h3 className="text-2xl font-black text-slate-900 tracking-tight">Wellness Quest</h3>
          <p className="text-sm font-medium text-slate-500">Sadakat Yolculuğu</p>
        </div>
        <div className={`px-4 py-2 rounded-xl font-black text-sm uppercase tracking-widest ${activeLevel.bg} ${activeLevel.color}`}>
          {activeLevel.name}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-12 relative z-10">
        <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">
          <span>{currentPoints.toLocaleString()} Puan</span>
          <span>Hedef: {nextLevel.points.toLocaleString()}</span>
        </div>
        <div className="h-4 bg-slate-100 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-1000 ease-out ${activeLevel.bg.replace('bg-', 'bg-gradient-to-r from-').replace('100', '400')} to-${activeLevel.color.replace('text-', '')}`}
            style={{ width: `${progressPercent}%` }}
          ></div>
        </div>
      </div>

      {/* Map / Timeline */}
      <div className="relative z-10 flex items-center justify-between">
        {levels.map((level, index) => {
          const isUnlocked = currentPoints >= level.points;
          const isCurrent = activeLevel.id === level.id;

          return (
            <div key={level.id} className="flex flex-col items-center gap-4 relative group">
              {index < levels.length - 1 && (
                <div className={`absolute top-6 left-1/2 w-full h-1 -z-10 ${isUnlocked && currentPoints >= levels[index+1].points ? 'bg-emerald-200' : 'bg-slate-100'}`}></div>
              )}
              
              <div 
                className={`w-12 h-12 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${
                  isCurrent ? `bg-white border-${activeLevel.color.replace('text-', '')} scale-125 shadow-lg` : 
                  isUnlocked ? 'bg-emerald-500 border-emerald-200 text-white' : 
                  'bg-slate-100 border-slate-50 text-slate-300'
                }`}
              >
                {isUnlocked ? <level.icon size={isCurrent ? 24 : 18} /> : <Lock size={16} />}
              </div>
              
              <div className={`text-center transition-opacity duration-300 ${isCurrent ? 'opacity-100' : 'opacity-60 group-hover:opacity-100'}`}>
                <p className={`text-[10px] font-black uppercase tracking-widest ${isCurrent ? 'text-slate-900' : 'text-slate-400'}`}>
                  {level.name}
                </p>
                <p className="text-[10px] font-bold text-slate-300">{level.points > 0 ? `${level.points / 1000}k` : '0'}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Current Mission */}
      <div className="mt-12 bg-slate-50 rounded-2xl p-6 border border-slate-100 relative z-10">
        <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Flag size={16} className="text-rose-500" />
          Aktif Görevler
        </h4>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm border border-slate-100">
            <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 size={16} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold text-slate-800">Haftalık Detoks</p>
              <p className="text-[10px] text-slate-400">3/5 Gün Tamamlandı</p>
            </div>
            <span className="text-xs font-black text-emerald-500">+500 Puan</span>
          </div>
          <div className="flex items-center gap-3 p-3 bg-white rounded-xl shadow-sm border border-slate-100 opacity-60">
            <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center">
              <Lock size={16} />
            </div>
            <div className="flex-1">
              <p className="text-xs font-bold text-slate-800">Arkadaşını Getir</p>
              <p className="text-[10px] text-slate-400">Henüz başlamadı</p>
            </div>
            <span className="text-xs font-black text-slate-400">+1000 Puan</span>
          </div>
        </div>
      </div>
    </div>
  );
};
