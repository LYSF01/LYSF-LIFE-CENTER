
import React from 'react';
import { motion } from 'motion/react';
import { Package, AlertTriangle, TrendingUp, ShoppingCart, ArrowRight, RefreshCw, BarChart3, ShieldCheck } from 'lucide-react';
import { useSalon } from '../store/SalonContext';

export const InventoryIntelligence: React.FC = () => {
  const { products } = useSalon();

  // Simulated logic for stock health
  const stockReports = products.map(p => {
    const minStock = p.lowStockThreshold || 5;
    const isLow = p.stock < minStock;
    const monthlyUsage = Math.floor(Math.random() * 20) + 10;
    const daysLeft = Math.floor(p.stock / (monthlyUsage / 30));
    
    return {
      ...p,
      isLow,
      monthlyUsage,
      daysLeft: daysLeft > 999 ? 999 : daysLeft,
      healthScore: isLow ? 30 : (p.stock > minStock * 2 ? 95 : 70)
    };
  });

  const criticalItems = stockReports.filter(r => r.isLow);

  return (
    <div className="bg-white rounded-[3rem] p-10 shadow-xl border border-slate-100 overflow-hidden relative">
      <div className="absolute top-0 right-0 p-8 opacity-5">
         <Package size={180} />
      </div>
      
      <div className="relative z-10">
        <div className="flex justify-between items-center mb-10">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shadow-inner">
                <BarChart3 size={24} />
              </div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter italic">Stok Zekası</h3>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">
              AI Destekli Envanter Öngörü ve Tedarik Yönetimi
            </p>
          </div>
          <div className="flex gap-2">
            <div className="px-4 py-2 bg-indigo-600 text-white text-[10px] font-black rounded-xl uppercase tracking-widest shadow-lg shadow-indigo-200">AI AKTİF</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Kritik Stok</div>
               <div className="text-4xl font-black text-rose-500 tracking-tighter">{criticalItems.length}</div>
               <div className="text-[10px] font-bold text-rose-300 mt-1 uppercase">Hemen Sipariş Gerekli</div>
            </div>
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Genel Sağlık</div>
               <div className="text-4xl font-black text-indigo-600 tracking-tighter">
                 {Math.round(stockReports.reduce((acc, curr) => acc + curr.healthScore, 0) / stockReports.length || 0)}%
               </div>
               <div className="text-[10px] font-bold text-indigo-300 mt-1 uppercase">Envanter Verimliliği</div>
            </div>
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Talep Tahmini</div>
               <div className="text-4xl font-black text-emerald-600 tracking-tighter">+14%</div>
               <div className="text-[10px] font-bold text-emerald-300 mt-1 uppercase">Gelecek Ay Beklentisi</div>
            </div>
            <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
               <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Kayıp Oranı</div>
               <div className="text-4xl font-black text-slate-400 tracking-tighter">1.2%</div>
               <div className="text-[10px] font-bold text-slate-300 mt-1 uppercase">Sızıntı Analizi</div>
            </div>
        </div>

        <div className="space-y-4">
            <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-[0.3em] mb-4 flex items-center gap-2">
              <TrendingUp size={14} className="text-indigo-600" /> Tahmini Tükenme Takvimi
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               {stockReports.slice(0, 4).map((report, i) => (
                 <div key={i} className="p-6 bg-slate-50 border border-slate-100 rounded-3xl group hover:bg-white hover:shadow-xl transition-all">
                    <div className="flex justify-between items-start mb-4">
                       <div className="flex items-center gap-4">
                          <div className={`p-4 rounded-2xl ${report.isLow ? 'bg-rose-50 text-rose-500' : 'bg-white text-slate-400 shadow-sm'}`}>
                             <Package size={24} />
                          </div>
                          <div>
                             <p className="font-black text-slate-900 text-lg italic leading-tight">{report.name}</p>
                             <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{report.category}</p>
                          </div>
                       </div>
                       <div className={`px-3 py-1 rounded-lg text-[9px] font-black uppercase ${report.isLow ? 'bg-rose-500 text-white' : 'bg-emerald-500 text-white'}`}>
                          {report.isLow ? 'KRİTİK' : 'STABİL'}
                       </div>
                    </div>
                    
                    <div className="space-y-4">
                       <div className="flex justify-between items-end">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kalan Stok: {report.stock} Adet</span>
                          <span className="text-xs font-black text-slate-900">~{report.daysLeft} Gün Kaldı</span>
                       </div>
                       <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${Math.min(100, (report.stock / (report.lowStockThreshold || 10)) * 50)}%` }}
                            className={`h-full ${report.isLow ? 'bg-rose-500' : 'bg-indigo-500'}`}
                          />
                       </div>
                    </div>

                    <button className="w-full mt-6 py-3 bg-white border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 opacity-0 group-hover:opacity-100 transition-all hover:bg-slate-900 hover:text-white flex items-center justify-center gap-2">
                       Otomatik Sipariş Oluştur <ShoppingCart size={14} />
                    </button>
                 </div>
               ))}
            </div>
        </div>

        <div className="mt-10 flex gap-4">
           <button className="flex-1 py-6 bg-slate-900 text-white rounded-[2rem] font-black text-[12px] uppercase tracking-[0.2em] shadow-2xl hover:scale-[1.02] transition-all flex items-center justify-center gap-3">
              TAM RAPORU GÖRÜNTÜLE <ArrowRight size={20} />
           </button>
           <button className="p-6 bg-slate-100 text-slate-900 rounded-[2rem] hover:bg-slate-200 transition-all">
              <RefreshCw size={24} />
           </button>
        </div>
      </div>
    </div>
  );
};
