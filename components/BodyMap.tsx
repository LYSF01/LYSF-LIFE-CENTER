import React, { useState } from 'react';
import { useSalon } from '../store/SalonContext';
import { 
  Plus, X, AlertCircle, CheckCircle2, 
  MapPin, Edit, Trash2
} from 'lucide-react';

interface BodyPoint {
  id: string;
  x: number;
  y: number;
  note: string;
  severity: 'Low' | 'Medium' | 'High';
  type: 'Skin' | 'Muscle' | 'Joint';
}

export const BodyMap: React.FC<{ customerId: string }> = ({ customerId }) => {
  const [points, setPoints] = useState<BodyPoint[]>([]);
  const [selectedPoint, setSelectedPoint] = useState<BodyPoint | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newNote, setNewNote] = useState('');
  const [newSeverity, setNewSeverity] = useState<'Low' | 'Medium' | 'High'>('Low');

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!isAdding) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    const newPoint: BodyPoint = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      x,
      y,
      note: newNote || 'Yeni Not',
      severity: newSeverity,
      type: 'Skin' // Default
    };

    setPoints([...points, newPoint]);
    setIsAdding(false);
    setNewNote('');
  };

  const handleDelete = (id: string) => {
    setPoints(points.filter(p => p.id !== id));
    setSelectedPoint(null);
  };

  return (
    <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-100 relative overflow-hidden h-full flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-2xl font-black text-slate-900 tracking-tight">Vücut Haritası</h3>
          <p className="text-sm font-medium text-slate-500">Bakım Bölgeleri & Notlar</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsAdding(!isAdding)}
            className={`p-3 rounded-xl transition-all ${isAdding ? 'bg-rose-500 text-white shadow-lg scale-110' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
          >
            {isAdding ? <X size={20} /> : <Plus size={20} />}
          </button>
        </div>
      </div>

      {isAdding && (
        <div className="absolute top-24 left-8 right-8 z-20 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-200 animate-in fade-in slide-in-from-top-4">
          <input 
            type="text" 
            placeholder="Not ekleyin..." 
            className="w-full p-3 bg-slate-50 rounded-xl border border-slate-200 mb-3 text-sm font-bold"
            value={newNote}
            onChange={e => setNewNote(e.target.value)}
          />
          <div className="flex gap-2">
            {['Low', 'Medium', 'High'].map(s => (
              <button 
                key={s}
                onClick={() => setNewSeverity(s as any)}
                className={`flex-1 py-2 rounded-lg text-xs font-black uppercase tracking-widest ${newSeverity === s ? (s === 'High' ? 'bg-rose-500 text-white' : s === 'Medium' ? 'bg-amber-500 text-white' : 'bg-emerald-500 text-white') : 'bg-slate-100 text-slate-400'}`}
              >
                {s}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 mt-2 text-center font-bold uppercase tracking-widest">Harita üzerinde bir noktaya tıklayın</p>
        </div>
      )}

      <div className="flex-1 relative bg-slate-50 rounded-3xl border border-slate-100 overflow-hidden group cursor-crosshair">
        <svg 
          viewBox="0 0 100 100" 
          className="w-full h-full opacity-60 group-hover:opacity-100 transition-opacity"
          onClick={handleMapClick}
        >
          {/* Simple Body Outline (Abstract) */}
          <path d="M50 10 C 45 10, 40 15, 40 20 C 40 25, 45 30, 50 30 C 55 30, 60 25, 60 20 C 60 15, 55 10, 50 10 Z" fill="#e2e8f0" /> {/* Head */}
          <path d="M40 32 L 30 40 L 25 60 L 30 65 L 40 45 L 40 60 L 35 90 L 45 90 L 48 65 L 52 65 L 55 90 L 65 90 L 60 60 L 60 45 L 70 65 L 75 60 L 70 40 L 60 32 Z" fill="#e2e8f0" /> {/* Body */}
          
          {/* Points */}
          {points.map(p => (
            <circle 
              key={p.id}
              cx={p.x} 
              cy={p.y} 
              r="3" 
              fill={p.severity === 'High' ? '#f43f5e' : p.severity === 'Medium' ? '#f59e0b' : '#10b981'}
              stroke="white"
              strokeWidth="1"
              className="cursor-pointer hover:scale-150 transition-transform"
              onClick={(e) => { e.stopPropagation(); setSelectedPoint(p); }}
            />
          ))}
        </svg>

        {/* Tooltip / Detail View */}
        {selectedPoint && (
          <div 
            className="absolute z-30 bg-white p-4 rounded-2xl shadow-2xl border border-slate-100 w-48 animate-in zoom-in"
            style={{ left: `${Math.min(80, Math.max(0, selectedPoint.x))}%`, top: `${Math.min(80, Math.max(0, selectedPoint.y))}%` }}
          >
            <div className="flex justify-between items-start mb-2">
              <span className={`text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-lg ${selectedPoint.severity === 'High' ? 'bg-rose-100 text-rose-600' : 'bg-emerald-100 text-emerald-600'}`}>
                {selectedPoint.severity}
              </span>
              <button onClick={() => handleDelete(selectedPoint.id)} className="text-slate-400 hover:text-rose-500"><Trash2 size={14} /></button>
            </div>
            <p className="text-xs font-bold text-slate-800">{selectedPoint.note}</p>
            <p className="text-[10px] text-slate-400 mt-1">{new Date(parseInt(selectedPoint.id)).toLocaleDateString()}</p>
          </div>
        )}
      </div>
    </div>
  );
};
