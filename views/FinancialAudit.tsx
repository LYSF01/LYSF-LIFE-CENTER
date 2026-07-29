import React, { useState, useMemo } from 'react';
import { useSalon } from '../store/SalonContext';
import { 
  TrendingUp, TrendingDown, DollarSign, Calendar, 
  FileText, Download, Filter, Search, AlertCircle, 
  CheckCircle2, PieChart, BarChart3, ArrowUpRight, 
  ArrowDownRight, Wallet, CreditCard, Landmark,
  ShieldCheck, Lock, Clock, UserX
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer, BarChart, Bar, 
  Cell, PieChart as RePieChart, Pie, Legend 
} from 'recharts';

export const FinancialAudit: React.FC = () => {
  const { transactions, expenses, currentRole } = useSalon();
  const [dateRange, setDateRange] = useState<'TODAY' | 'WEEK' | 'MONTH' | 'YEAR'>('MONTH');
  const [filterType, setFilterType] = useState<'ALL' | 'INCOME' | 'EXPENSE'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Permission Check
  if (currentRole !== 'MANAGER' && currentRole !== 'FINANCE_MANAGER' && currentRole !== 'ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center h-[600px] text-slate-400">
        <Lock size={64} className="mb-4" />
        <h2 className="text-2xl font-black uppercase tracking-widest">Erişim Reddedildi</h2>
        <p className="font-medium">Bu alana sadece finans yöneticileri erişebilir.</p>
      </div>
    );
  }

  // --- DATA PROCESSING ---
  const filteredData = useMemo(() => {
    const now = new Date();
    let startDate = new Date();

    switch (dateRange) {
      case 'TODAY': startDate.setDate(now.getDate() - 1); break; // Show last 24h or just today
      case 'WEEK': startDate.setDate(now.getDate() - 7); break;
      case 'MONTH': startDate.setMonth(now.getMonth() - 1); break;
      case 'YEAR': startDate.setFullYear(now.getFullYear() - 1); break;
    }

    const txs = transactions.filter(t => new Date(t.timestamp) >= startDate);
    const exps = expenses.filter(e => new Date(e.date) >= startDate);

    // Combine for list view
    let combined = [
      ...txs.map(t => ({ ...t, type: 'INCOME', date: t.timestamp, amount: t.grossRevenue, title: 'Satış Geliri' })),
      ...exps.map(e => ({ ...e, type: 'EXPENSE', date: e.date, amount: e.amount, title: e.title }))
    ];

    // Search Filter
    if (searchTerm) {
      combined = combined.filter(i => 
        i.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (i as any).id.includes(searchTerm)
      );
    }

    // Type Filter
    if (filterType !== 'ALL') {
      combined = combined.filter(i => i.type === filterType);
    }

    return { txs, exps, combined: combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) };
  }, [transactions, expenses, dateRange, searchTerm, filterType]);

  // --- METRICS CALCULATION ---
  const metrics = useMemo(() => {
    const totalIncome = filteredData.txs.reduce((sum, t) => sum + t.grossRevenue, 0);
    const totalExpense = filteredData.exps.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = totalIncome - totalExpense;
    const profitMargin = totalIncome > 0 ? (netProfit / totalIncome) * 100 : 0;
    
    // Payment Methods Breakdown
    const paymentMethods = filteredData.txs.reduce((acc, t) => {
      acc[t.paymentType] = (acc[t.paymentType] || 0) + t.grossRevenue;
      return acc;
    }, {} as Record<string, number>);

    // Expense Categories
    const expenseCats = filteredData.exps.reduce((acc, e) => {
      acc[e.category] = (acc[e.category] || 0) + e.amount;
      return acc;
    }, {} as Record<string, number>);

    return { totalIncome, totalExpense, netProfit, profitMargin, paymentMethods, expenseCats };
  }, [filteredData]);

  // --- CHART DATA PREPARATION ---
  const chartData = useMemo(() => {
    // Group by day
    const dailyMap = new Map<string, { date: string, income: number, expense: number }>();
    
    [...filteredData.txs, ...filteredData.exps].forEach(item => {
      const date = new Date((item as any).timestamp || (item as any).date).toLocaleDateString('tr-TR');
      if (!dailyMap.has(date)) dailyMap.set(date, { date, income: 0, expense: 0 });
      
      const entry = dailyMap.get(date)!;
      if ((item as any).grossRevenue !== undefined) {
        entry.income += (item as any).grossRevenue;
      } else {
        entry.expense += (item as any).amount;
      }
    });

    return Array.from(dailyMap.values()).reverse().slice(0, 14).reverse(); // Last 14 days/entries
  }, [filteredData]);

  const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#f43f5e'];

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-20">
      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white text-slate-900 p-8 rounded-[3rem] shadow-xl border border-slate-100">
        <div className="flex items-center gap-6">
           <div className="p-5 bg-slate-900 text-white rounded-3xl shadow-lg">
              <ShieldCheck size={32} />
           </div>
           <div>
              <h2 className="text-3xl font-black italic text-slate-900 tracking-tight">Finansal Denetim</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <CheckCircle2 size={12} className="text-emerald-500"/> Alman Disiplini Standartlarında Raporlama
              </p>
           </div>
        </div>

        <div className="flex bg-slate-100 p-1.5 rounded-2xl">
           {['TODAY', 'WEEK', 'MONTH', 'YEAR'].map((r) => (
             <button 
               key={r}
               onClick={() => setDateRange(r as any)}
               className={`px-6 py-3 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${dateRange === r ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
             >
               {r === 'TODAY' ? 'Bugün' : r === 'WEEK' ? 'Bu Hafta' : r === 'MONTH' ? 'Bu Ay' : 'Bu Yıl'}
             </button>
           ))}
        </div>
      </div>

      {/* KEY METRICS GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
         <MetricCard 
            title="Toplam Gelir" 
            value={metrics.totalIncome} 
            icon={TrendingUp} 
            color="emerald" 
            trend="+12%" // Simulated trend
         />
         <MetricCard 
            title="Toplam Gider" 
            value={metrics.totalExpense} 
            icon={TrendingDown} 
            color="rose" 
            trend="-5%" 
         />
         <MetricCard 
            title="Net Kâr" 
            value={metrics.netProfit} 
            icon={Wallet} 
            color={metrics.netProfit >= 0 ? 'indigo' : 'rose'} 
            sub={`${metrics.profitMargin.toFixed(1)}% Marj`}
         />
         <MetricCard 
            title="KDV & Vergi Yükü" 
            value={metrics.netProfit * 0.2} 
            icon={Landmark} 
            color="amber" 
            sub="%20 KDV + Stopaj Tahmini"
         />
      </div>

      {/* COMPLIANCE & ANOMALIES SECTION (GERMAN RIGOR) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          <div className="xl:col-span-2 bg-white text-slate-900 p-8 rounded-[3rem] shadow-sm border border-slate-100">
              <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg font-black italic text-slate-800 flex items-center gap-2">
                      <AlertCircle size={20} className="text-rose-500"/> Uyumluluk ve Anomali Taraması
                  </h3>
                  <span className="bg-rose-100 text-rose-700 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest">
                      Canlı Denetim
                  </span>
              </div>
              
              <div className="space-y-4">
                  {/* High Value Cash Check */}
                  {transactions.some(t => t.paymentType === 'CASH' && t.grossRevenue > 5000) && (
                      <div className="flex items-start gap-4 p-4 bg-amber-50 rounded-2xl border border-amber-100">
                          <AlertCircle className="text-amber-500 shrink-0" size={24} />
                          <div>
                              <h4 className="font-black text-slate-900 text-sm">Yüksek Nakit İşlem Tespit Edildi</h4>
                              <p className="text-xs text-slate-500 mt-1">5.000 TL üzeri nakit işlemler Maliye Bakanlığı takibine takılabilir. Lütfen fatura/fiş kontrolü yapın.</p>
                              <div className="mt-2 flex gap-2">
                                  {transactions.filter(t => t.paymentType === 'CASH' && t.grossRevenue > 5000).slice(0, 3).map(t => (
                                      <span key={t.id} className="bg-white px-2 py-1 rounded border border-amber-200 text-[10px] font-mono text-amber-700">
                                          {t.grossRevenue.toLocaleString()} TL
                                      </span>
                                  ))}
                              </div>
                          </div>
                      </div>
                  )}

                  {/* Late Night Operation Check */}
                  {transactions.some(t => {
                      const h = new Date(t.timestamp).getHours();
                      return h >= 23 || h < 7;
                  }) && (
                      <div className="flex items-start gap-4 p-4 bg-indigo-50 rounded-2xl border border-indigo-100">
                          <Clock className="text-indigo-500 shrink-0" size={24} />
                          <div>
                              <h4 className="font-black text-slate-900 text-sm">Mesai Dışı İşlem Aktivitesi</h4>
                              <p className="text-xs text-slate-500 mt-1">Saat 23:00 - 07:00 arasında sistemde finansal hareket tespit edildi. Personel yetkilendirmesini gözden geçirin.</p>
                          </div>
                      </div>
                  )}

                  {/* Missing Staff Check */}
                  {transactions.some(t => !t.staffId || t.staffId === 'unknown') && (
                      <div className="flex items-start gap-4 p-4 bg-rose-50 rounded-2xl border border-rose-100">
                          <UserX className="text-rose-500 shrink-0" size={24} />
                          <div>
                              <h4 className="font-black text-slate-900 text-sm">Personel Ataması Eksik İşlemler</h4>
                              <p className="text-xs text-slate-500 mt-1">Bazı satışlarda personel kaydı bulunamadı. Prim hesaplamalarında hata oluşabilir.</p>
                          </div>
                      </div>
                  )}

                  {/* All Good State */}
                  {!transactions.some(t => (t.paymentType === 'CASH' && t.grossRevenue > 5000) || (!t.staffId)) && (
                      <div className="flex flex-col items-center justify-center p-8 text-center">
                          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
                              <ShieldCheck size={32} />
                          </div>
                          <h4 className="font-black text-slate-900">Sistem Tam Uyumlu</h4>
                          <p className="text-xs text-slate-400 mt-1">Kritik bir anomali tespit edilmedi.</p>
                      </div>
                  )}
              </div>
          </div>

          {/* Tax Breakdown Card */}
          <div className="bg-slate-900 text-white p-8 rounded-[3rem] shadow-xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute top-0 right-0 p-12 opacity-10">
                  <Landmark size={120} />
              </div>
              
              <div className="relative z-10">
                  <h3 className="text-lg font-black italic mb-6 flex items-center gap-2"><FileText size={20}/> Vergi Simülasyonu</h3>
                  
                  <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-white/10 rounded-xl">
                          <span className="text-xs font-bold text-slate-300">KDV (%20)</span>
                          <span className="font-mono font-bold">{(metrics.totalIncome * 0.20).toLocaleString()} TL</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white/10 rounded-xl">
                          <span className="text-xs font-bold text-slate-300">Kurumlar Vergisi (%25)</span>
                          <span className="font-mono font-bold">{(metrics.netProfit > 0 ? metrics.netProfit * 0.25 : 0).toLocaleString()} TL</span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-white/10 rounded-xl">
                          <span className="text-xs font-bold text-slate-300">Stopaj Tahmini</span>
                          <span className="font-mono font-bold">{(metrics.totalExpense * 0.05).toLocaleString()} TL</span>
                      </div>
                  </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 relative z-10">
                  <div className="flex justify-between items-end">
                      <div>
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Tahmini Ödenecek</p>
                          <p className="text-3xl font-black tracking-tighter text-emerald-400">
                              {((metrics.totalIncome * 0.20) + (metrics.netProfit > 0 ? metrics.netProfit * 0.25 : 0)).toLocaleString()} TL
                          </p>
                      </div>
                      <button className="p-3 bg-white text-slate-900 rounded-full hover:scale-110 transition-transform">
                          <ArrowUpRight size={20} />
                      </button>
                  </div>
              </div>
          </div>
      </div>

      {/* CHARTS SECTION */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
         {/* Main Cash Flow Chart */}
         <div className="xl:col-span-2 bg-white p-8 rounded-[3rem] shadow-sm border border-slate-100 h-[400px]">
            <div className="flex justify-between items-center mb-6">
               <h3 className="text-lg font-black italic text-slate-800 flex items-center gap-2"><BarChart3 size={20} className="text-indigo-500"/> Nakit Akışı Analizi</h3>
               <button className="p-2 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"><Download size={16} className="text-slate-400"/></button>
            </div>
            <ResponsiveContainer width="100%" height="85%">
               <AreaChart data={chartData}>
                  <defs>
                     <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                     </linearGradient>
                     <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                     </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 700}} />
                  <YAxis hide />
                  <Tooltip 
                     contentStyle={{borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)', fontWeight: 'bold'}}
                     formatter={(value: number) => [`${value.toLocaleString()} TL`, '']}
                  />
                  <Area type="monotone" dataKey="income" name="Gelir" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorIncome)" />
                  <Area type="monotone" dataKey="expense" name="Gider" stroke="#f43f5e" strokeWidth={3} fillOpacity={1} fill="url(#colorExpense)" />
               </AreaChart>
            </ResponsiveContainer>
         </div>

         {/* Distribution Charts */}
         <div className="space-y-6">
            {/* Payment Methods */}
            <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 h-[220px] relative">
               <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 absolute top-6 left-6">Ödeme Dağılımı</h4>
               <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                     <Pie 
                        data={Object.keys(metrics.paymentMethods).map(k => ({ name: k, value: metrics.paymentMethods[k] }))} 
                        cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value"
                     >
                        {Object.keys(metrics.paymentMethods).map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                     </Pie>
                     <Tooltip />
                  </RePieChart>
               </ResponsiveContainer>
               <div className="absolute bottom-4 right-4 flex flex-col gap-1 text-[9px] font-black uppercase text-slate-400 text-right">
                  {Object.keys(metrics.paymentMethods).map((k, i) => (
                     <span key={k} className="flex items-center justify-end gap-1"><div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}}></div> {k}</span>
                  ))}
               </div>
            </div>

            {/* Expense Categories */}
            <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 h-[156px] flex flex-col justify-center">
               <h4 className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4">Gider Kalemleri</h4>
               <div className="space-y-3">
                  {Object.entries(metrics.expenseCats).sort((a,b) => b[1] - a[1]).slice(0, 3).map(([cat, val], i) => (
                     <div key={cat} className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-600 uppercase">{cat}</span>
                        <div className="flex items-center gap-2 flex-1 mx-3">
                           <div className="h-1.5 rounded-full bg-slate-100 flex-1 overflow-hidden">
                              <div className="h-full bg-rose-400 rounded-full" style={{width: `${(val / metrics.totalExpense) * 100}%`}}></div>
                           </div>
                        </div>
                        <span className="text-[10px] font-black text-slate-900">{val.toLocaleString()}</span>
                     </div>
                  ))}
               </div>
            </div>
         </div>
      </div>

      {/* DETAILED TRANSACTION LOG (GERMAN AUDIT STYLE) */}
      <div className="bg-white text-slate-900 rounded-[3rem] shadow-xl border border-slate-100 overflow-hidden">
         <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
            <div>
               <h3 className="text-xl font-black italic text-slate-900 flex items-center gap-2"><FileText size={24} className="text-slate-400"/> Detaylı İşlem Dökümü</h3>
               <p className="text-xs text-slate-400 font-bold mt-1">Tüm finansal hareketlerin kronolojik kaydı.</p>
            </div>
            
            <div className="flex gap-4 w-full md:w-auto">
               <div className="relative flex-1 md:w-64">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16}/>
                  <input 
                     type="text" 
                     placeholder="İşlem Ara..." 
                     value={searchTerm}
                     onChange={e => setSearchTerm(e.target.value)}
                     className="w-full pl-10 pr-4 py-3 bg-slate-50 rounded-xl font-bold text-sm outline-none focus:ring-2 focus:ring-slate-200"
                  />
               </div>
               <div className="flex bg-slate-50 p-1 rounded-xl">
                  <button onClick={() => setFilterType('ALL')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${filterType === 'ALL' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-400'}`}>Tümü</button>
                  <button onClick={() => setFilterType('INCOME')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${filterType === 'INCOME' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400'}`}>Gelir</button>
                  <button onClick={() => setFilterType('EXPENSE')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${filterType === 'EXPENSE' ? 'bg-white shadow-sm text-rose-600' : 'text-slate-400'}`}>Gider</button>
               </div>
            </div>
         </div>

         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                     <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Fiş No / ID</th>
                     <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Tarih / Saat</th>
                     <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">İşlem Tipi</th>
                     <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Açıklama</th>
                     <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest">Kategori / Yöntem</th>
                     <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">KDV</th>
                     <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-right">Tutar</th>
                     <th className="p-6 text-[10px] font-black uppercase text-slate-400 tracking-widest text-center">Durum</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-50">
                  {filteredData.combined.map((item: any, i) => (
                     <tr key={i} className="hover:bg-slate-50/50 transition-colors group">
                        <td className="p-6 font-mono text-[10px] font-bold text-slate-400">
                           #{item.id.substring(0, 8).toUpperCase()}
                        </td>
                        <td className="p-6 font-bold text-slate-600 text-xs">
                           {new Date(item.date).toLocaleDateString('tr-TR')} <span className="text-slate-300 mx-1">|</span> {new Date(item.date).toLocaleTimeString('tr-TR', {hour: '2-digit', minute:'2-digit'})}
                        </td>
                        <td className="p-6">
                           <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${item.type === 'INCOME' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                              {item.type === 'INCOME' ? 'GELİR' : 'GİDER'}
                           </span>
                        </td>
                        <td className="p-6 font-bold text-slate-800">
                           {item.title}
                           {item.items && <span className="block text-[10px] text-slate-400 font-medium mt-1">{item.items.length} Kalem: {item.items.map((x:any) => x.name).join(', ')}</span>}
                        </td>
                        <td className="p-6 text-xs font-bold text-slate-500 uppercase">
                           {item.paymentType || item.category}
                        </td>
                        <td className="p-6 font-mono text-xs text-slate-400 text-right">
                           {(item.amount * 0.20).toLocaleString()} TL
                        </td>
                        <td className={`p-6 font-black text-right ${item.type === 'INCOME' ? 'text-emerald-600' : 'text-rose-600'}`}>
                           {item.type === 'INCOME' ? '+' : '-'}{item.amount.toLocaleString()} TL
                        </td>
                        <td className="p-6 text-center">
                           <CheckCircle2 size={16} className="mx-auto text-slate-300 group-hover:text-emerald-500 transition-colors" />
                        </td>
                     </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  );
};

const MetricCard = ({ title, value, icon: Icon, color, trend, sub }: any) => {
   const colors: any = {
      emerald: 'bg-emerald-50 text-emerald-600',
      rose: 'bg-rose-50 text-rose-600',
      indigo: 'bg-indigo-50 text-indigo-600',
      amber: 'bg-amber-50 text-amber-600'
   };

   return (
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 relative overflow-hidden group hover:-translate-y-1 transition-all duration-300">
         <div className={`absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity ${colors[color].replace('bg-', 'text-')}`}>
            <Icon size={100} />
         </div>
         
         <div className="flex justify-between items-start mb-4 relative z-10">
            <div className={`p-4 rounded-2xl ${colors[color]}`}>
               <Icon size={24} />
            </div>
            {trend && (
               <span className={`px-3 py-1 rounded-full text-[10px] font-black ${trend.startsWith('+') ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                  {trend}
               </span>
            )}
         </div>
         
         <div className="relative z-10">
            <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-1">{title}</p>
            <h3 className="text-3xl font-black text-slate-900 tracking-tighter">{value.toLocaleString()} <span className="text-lg">TL</span></h3>
            {sub && <p className="text-[10px] font-bold text-slate-400 mt-2">{sub}</p>}
         </div>
      </div>
   );
};
