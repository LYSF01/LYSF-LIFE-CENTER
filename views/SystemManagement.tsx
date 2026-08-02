
import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useSalon } from '../store/SalonContext';
import { Plus, Trash2, Edit, Scissors, Users, Monitor, X, Check, Key, FileText, ShieldCheck, Coffee, Clock, Banknote, Percent, Zap, Link, Heart, Star, Award, Gift, CreditCard, Package, BrainCircuit, RefreshCw, Cpu, Activity, Sparkles, Crown } from 'lucide-react';
import { Service, Staff, Drink, UserRole, LoyaltyRule, MembershipTier, ServicePackage } from '../types';
import { generateSystemEvolution } from '../services/geminiService';

export const SystemManagement: React.FC = () => {
  const navigate = useNavigate();
  const { 
    services, staff, products, devices, updateDevice, addDevice, deleteData, 
    adminKey, receptionistKey, staffKey, updateSystemKeys, 
    currentRole, addService, updateService, addStaff, updateStaff,
    drinks, addDrink, updateDrink, loyaltyRate, loyaltyRules, tierLimits, updateLoyaltySettings,
    servicePackages, addPackage, updatePackage, systemVersion,
    autoEvolutionEnabled, setAutoEvolutionEnabled, applySystemEvolution, triggerEvolution,
    systemHealth, systemEvolutions, features, systemErrors
  } = useSalon();
  
  const [activeTab, setActiveTab] = useState<'SERVICES' | 'STAFF' | 'BAR' | 'LOYALTY' | 'SECURITY' | 'PACKAGES' | 'AI_OPTIMIZATION' | 'ERRORS'>('SERVICES');
  
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [showDrinkModal, setShowDrinkModal] = useState(false);
  const [showLoyaltyModal, setShowLoyaltyModal] = useState(false);
  const [showPackageModal, setShowPackageModal] = useState(false);

  const [editingService, setEditingService] = useState<Service | null>(null);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [editingDrink, setEditingDrink] = useState<Drink | null>(null);
  const [editingLoyalty, setEditingLoyalty] = useState<LoyaltyRule | null>(null);
  const [editingPackage, setEditingPackage] = useState<ServicePackage | null>(null);

  const [securityForm, setSecurityForm] = useState({ admin: adminKey, receptionist: receptionistKey, staff: staffKey });
  const [localLoyaltyRate, setLocalLoyaltyRate] = useState(loyaltyRate);
  const [localTierLimits, setLocalTierLimits] = useState(tierLimits);
  const [saved, setSaved] = useState(false);
  const [appliedTier, setAppliedTier] = useState<string | null>(null);

  const applySingleTierLimit = (tierKey: keyof typeof tierLimits, newLimit: number) => {
    const updatedLimits = { ...localTierLimits, [tierKey]: newLimit };
    setLocalTierLimits(updatedLimits);
    updateLoyaltySettings(localLoyaltyRate, loyaltyRules, updatedLimits);
    setAppliedTier(tierKey);
    setTimeout(() => {
      setAppliedTier(null);
    }, 2000);
  };
  const [isEvolving, setIsEvolving] = useState(false);
  const [uptime, setUptime] = useState('00:00:00');

  // Simulate uptime
  React.useEffect(() => {
    const start = Date.now() - (Math.random() * 1000000 + 5000000); // Random start time for "7/24" feel
    const timer = setInterval(() => {
      const diff = Date.now() - start;
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setUptime(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const [systemLogs, setSystemLogs] = useState<any[]>([
    { id: 1, time: '14:20:05', type: 'SUCCESS', message: 'Veritabanı indeksleri optimize edildi.' },
    { id: 2, time: '13:45:12', type: 'UPDATE', message: 'AI Model v2.4.1 başarıyla yüklendi.' },
    { id: 3, time: '12:00:00', type: 'CLEANUP', message: 'Geçici önbellek dosyaları temizlendi (124MB).' },
    { id: 4, time: '10:30:45', type: 'BACKUP', message: 'Sistem yedeği bulut sunucuya aktarıldı.' }
  ]);

  // Fetch real server logs for 24/7 feel
  React.useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch('/api/health');
        const data = await res.json();
        if (data.backgroundTasks) {
          const newLogs = data.backgroundTasks.map((msg: string, i: number) => {
            const [time, ...rest] = msg.split(' ');
            return {
              id: `server-${Date.now()}-${i}`,
              time: time.replace('[', '').replace(']', ''),
              type: 'CLOUD',
              message: rest.join(' ').replace('BACKGROUND_TASK: ', '')
            };
          });
          setSystemLogs(prev => {
            const combined = [...newLogs, ...prev];
            // Filter duplicates by message
            const unique = combined.filter((v, i, a) => a.findIndex(t => t.message === v.message) === i);
            return unique.slice(0, 50);
          });
        }
      } catch (e) {
        console.error("Log fetch failed", e);
      }
    };
    fetchLogs();
    const interval = setInterval(fetchLogs, 30000);
    return () => clearInterval(interval);
  }, []);

  const isManager = currentRole === UserRole.MANAGER || currentRole === UserRole.ADMIN || currentRole === UserRole.RECEPTIONIST;

  const handleSystemEvolution = async () => {
    setIsEvolving(true);
    try {
      await triggerEvolution();
      
      const newLog = {
        id: Date.now(),
        time: new Date().toLocaleTimeString(),
        type: 'EVOLUTION',
        message: 'Yapay zeka sistem evrimi tamamlandı. Yeni özellikler hazır.'
      };
      setSystemLogs(prev => [newLog, ...prev]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsEvolving(false);
    }
  };

  const handleApplyEvolution = async (ev: any) => {
    await applySystemEvolution(ev);
    
    const newLog = {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      type: 'APPLIED',
      message: `"${ev.title}" başarıyla sisteme entegre edildi.`
    };
    setSystemLogs(prev => [newLog, ...prev]);
  };

  const handleSecuritySave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSystemKeys(securityForm.admin, securityForm.receptionist, securityForm.staff);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleLoyaltySettingsUpdate = () => {
     updateLoyaltySettings(localLoyaltyRate, loyaltyRules, localTierLimits);
     setSaved(true);
     setTimeout(() => setSaved(false), 2000);
  };

  const handleLoyaltySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const newRule: LoyaltyRule = {
      id: editingLoyalty?.id || Math.random().toString(36).substr(2, 9),
      type: fd.get('type') as 'POINTS' | 'STAMPS',
      category: fd.get('category') as any,
      minPoints: Number(fd.get('minPoints')) || 0,
      minStamps: Number(fd.get('minStamps')) || 0,
      reward: fd.get('reward') as string
    };
    
    let newRules = [...loyaltyRules];
    if (editingLoyalty) {
      newRules = newRules.map(r => r.id === editingLoyalty.id ? newRule : r);
    } else {
      newRules.push(newRule);
    }
    
    updateLoyaltySettings(localLoyaltyRate, newRules, localTierLimits);
    setShowLoyaltyModal(false);
    setEditingLoyalty(null);
  };

  const handleServiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const serviceData: Service = {
      id: editingService?.id || Math.random().toString(36).substr(2, 9),
      name: fd.get('name') as string,
      description: fd.get('description') as string,
      category: fd.get('category') as any,
      duration: Number(fd.get('duration')),
      price: Number(fd.get('price')),
      commissionRate: Number(fd.get('commissionRate')),
      productCostPerSession: Number(fd.get('productCost')),
      energyAndOverheadPerMinute: Number(fd.get('energyOverhead')) || 5,
      linkedProductId: (fd.get('linkedProductId') as string) || undefined
    };
    editingService ? updateService(serviceData) : addService(serviceData);
    setShowServiceModal(false);
    setEditingService(null);
  };

  const handleStaffSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const staffData: Staff = {
      id: editingStaff?.id || Math.random().toString(36).substr(2, 9),
      name: fd.get('name') as string,
      email: fd.get('email') as string,
      role: fd.get('role') as string,
      performanceScore: Number(fd.get('performance')) || 100,
      totalSales: editingStaff?.totalSales || 0,
      totalCommissions: editingStaff?.totalCommissions || 0,
      totalPrim: editingStaff?.totalPrim || 0,
      riskScore: 0
    };
    editingStaff ? updateStaff(staffData) : addStaff(staffData);
    setShowStaffModal(false);
    setEditingStaff(null);
  };

  const handleDrinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const drinkData: Drink = {
      id: editingDrink?.id || Math.random().toString(36).substr(2, 9),
      name: fd.get('name') as string,
      icon: fd.get('icon') as string,
      description: fd.get('description') as string,
    };
    editingDrink ? updateDrink(drinkData) : addDrink(drinkData);
    setShowDrinkModal(false);
    setEditingDrink(null);
  };

  const handlePackageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData(e.target as HTMLFormElement);
    const featuresStr = fd.get('features') as string;
    const pkgData: ServicePackage = {
      id: editingPackage?.id || Math.random().toString(36).substr(2, 9),
      name: fd.get('name') as string,
      description: fd.get('description') as string,
      price: Number(fd.get('price')),
      minTier: fd.get('minTier') as MembershipTier,
      features: featuresStr.split(',').map(f => f.trim()).filter(f => f),
      active: true
    };
    editingPackage ? updatePackage(pkgData) : addPackage(pkgData);
    setShowPackageModal(false);
    setEditingPackage(null);
  };

  if (!isManager) return <div className="py-20 text-center opacity-30 italic font-black text-2xl uppercase tracking-widest">Sadece yönetici yetkisi ile erişilebilir.</div>;

  return (
    <div className="space-y-10 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-wrap bg-white text-slate-900 p-3 rounded-[2rem] shadow-sm border border-slate-100 w-fit gap-2 overflow-x-auto no-scrollbar">
        <TabBtn active={activeTab === 'SERVICES'} onClick={() => setActiveTab('SERVICES')} icon={Scissors} label="Hizmetler" />
        <TabBtn active={activeTab === 'STAFF'} onClick={() => setActiveTab('STAFF')} icon={Users} label="Personel" />
        <TabBtn active={activeTab === 'BAR'} onClick={() => setActiveTab('BAR')} icon={Coffee} label="Wellness Bar" />
        <TabBtn active={activeTab === 'PACKAGES'} onClick={() => setActiveTab('PACKAGES')} icon={Package} label="VIP Paketler" />
        <TabBtn active={activeTab === 'LOYALTY'} onClick={() => setActiveTab('LOYALTY')} icon={Award} label="Sadakat & Kart" />
        <TabBtn active={activeTab === 'SECURITY'} onClick={() => setActiveTab('SECURITY')} icon={ShieldCheck} label="Güvenlik" />
        <TabBtn active={activeTab === 'AI_OPTIMIZATION'} onClick={() => setActiveTab('AI_OPTIMIZATION')} icon={BrainCircuit} label="AI Optimizasyon" />
        <TabBtn active={activeTab === 'ERRORS'} onClick={() => setActiveTab('ERRORS')} icon={Activity} label="Sistem Hataları" />
      </div>

      <div className="bg-white text-slate-900 rounded-[3.5rem] p-10 shadow-xl border border-slate-100 min-h-[600px]">
        {activeTab === 'SERVICES' && (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-5">
              {services.map(s => <ManagementCard key={s.id} title={s.name} sub={s.category} price={`${s.price} TL`} onDelete={() => deleteData(s.id, 'SERVICE')} onEdit={() => { setEditingService(s); setShowServiceModal(true); }} />)}
              <AddCard onClick={() => { setEditingService(null); setShowServiceModal(true); }} label="Yeni Hizmet" icon={Plus} color="rose" />
           </div>
        )}

        {activeTab === 'STAFF' && (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-5">
              {staff.map(s => <ManagementCard key={s.id} title={s.name} sub={s.role} price={`Perf: %${s.performanceScore}`} onDelete={() => deleteData(s.id, 'STAFF')} onEdit={() => { setEditingStaff(s); setShowStaffModal(true); }} />)}
              <AddCard onClick={() => { setEditingStaff(null); setShowStaffModal(true); }} label="Yeni Personel" icon={Plus} color="indigo" />
           </div>
        )}

        {activeTab === 'BAR' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-5">
            {drinks.map(d => <ManagementCard key={d.id} title={`${d.icon} ${d.name}`} sub={d.description} onDelete={() => deleteData(d.id, 'DRINK')} onEdit={() => { setEditingDrink(d); setShowDrinkModal(true); }} />)}
            <AddCard onClick={() => { setEditingDrink(null); setShowDrinkModal(true); }} label="Yeni İçecek" icon={Plus} color="amber" />
          </div>
        )}

        {activeTab === 'PACKAGES' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-5">
            {servicePackages.map(p => <ManagementCard key={p.id} title={p.name} sub={`${p.minTier}+ Üyeler İçin`} price={`${p.price} TL`} onDelete={() => deleteData(p.id, 'PACKAGE')} onEdit={() => { setEditingPackage(p); setShowPackageModal(true); }} />)}
            <AddCard onClick={() => { setEditingPackage(null); setShowPackageModal(true); }} label="Yeni Paket" icon={Plus} color="indigo" />
          </div>
        )}

        {activeTab === 'LOYALTY' && (
          <div className="space-y-10 animate-in slide-in-from-bottom-5">
             {/* PUAN ORANI */}
             <div className="bg-slate-50 p-6 md:p-8 rounded-[2.5rem] border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                   <h3 className="text-lg md:text-xl font-black italic text-slate-900">Genel Puan Oranı</h3>
                   <p className="text-xs text-slate-500 mt-1">Örn: %5 ise, 1000 TL işlem yapan müşteri 50 Puan kazanır.</p>
                </div>
                <div className="flex items-center gap-4 w-full md:w-auto">
                   <div className="flex items-center gap-2 bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm w-full md:w-48">
                      <Percent size={18} className="text-amber-500" />
                      <input 
                        type="number" 
                        value={localLoyaltyRate} 
                        onChange={(e) => setLocalLoyaltyRate(Number(e.target.value))} 
                        className="w-full font-black text-xl text-slate-900 outline-none bg-transparent" 
                      />
                   </div>
                   <button 
                     onClick={handleLoyaltySettingsUpdate} 
                     className="px-6 py-3 bg-slate-900 text-white rounded-2xl font-black text-xs uppercase tracking-wider hover:bg-slate-800 transition-all shrink-0 shadow-md"
                   >
                     Kaydet
                   </button>
                </div>
             </div>

             {/* KART LİMİTLERİ (.system-settings-loyalty-panel) (5 KADEMELİ KART YAPISI) */}
             <div className="system-settings-loyalty-panel bg-slate-900 text-white p-6 md:p-10 rounded-[3rem] shadow-2xl relative overflow-hidden space-y-8">
                <CreditCard className="absolute top-10 right-10 opacity-10 pointer-events-none" size={140} />
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10 border-b border-white/10 pb-6">
                   <div>
                      <h3 className="text-xl md:text-2xl font-black italic flex items-center gap-3 text-white">
                         <Award className="text-amber-400" /> VIP Kart & Sadakat Limit Yapılandırması (5 Kademe)
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">Her kademenin harcama baraj eşiğini yapılandırın ve anında uygulayın.</p>
                   </div>
                   <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-4 py-2 rounded-full text-amber-400 text-xs font-bold">
                      <Sparkles size={14} className="animate-spin text-amber-400" /> İyimser Güncelleme Aktif
                   </div>
                </div>

                {/* 5 KADEME KART İZGARASI */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 relative z-10">
                   {[
                     { key: 'BRONZE', name: 'BRONZE', color: 'from-amber-900/80 to-slate-900', border: 'border-amber-700/50', badge: 'bg-amber-800/80 text-amber-100', defaultVal: 0, desc: 'Giriş Seviyesi' },
                     { key: 'SILVER', name: 'SILVER', color: 'from-slate-800 to-slate-900', border: 'border-slate-500/50', badge: 'bg-slate-700 text-slate-100', defaultVal: 5000, desc: 'Gümüş Üye' },
                     { key: 'GOLD', name: 'GOLD', color: 'from-amber-600/60 to-slate-900', border: 'border-amber-500/50', badge: 'bg-amber-400 text-slate-950 font-black', defaultVal: 15000, desc: 'Altın Üye' },
                     { key: 'PLATINUM', name: 'PLATINUM', color: 'from-indigo-900/80 to-slate-900', border: 'border-indigo-400/50', badge: 'bg-indigo-500 text-white', defaultVal: 30000, desc: 'Platin Üye' },
                     { key: 'BLACK_VIP', name: 'BLACK VIP', color: 'from-black to-slate-950', border: 'border-amber-500/60', badge: 'bg-black border border-amber-500/60 text-amber-400', defaultVal: 50000, desc: 'Prestij VIP Üye' }
                   ].map(tier => {
                     const isApplied = appliedTier === tier.key;
                     const val = localTierLimits?.[tier.key as keyof typeof localTierLimits] ?? tier.defaultVal;

                     return (
                       <div key={tier.key} className={`bg-gradient-to-b ${tier.color} p-5 rounded-3xl border ${tier.border} shadow-xl flex flex-col justify-between relative overflow-hidden group hover:scale-[1.02] transition-all duration-300`}>
                         <div>
                            <div className="flex justify-between items-center mb-3">
                               <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest ${tier.badge}`}>
                                  {tier.name}
                               </span>
                               <Crown size={16} className="text-amber-400 opacity-80" />
                            </div>
                            <p className="text-[10px] font-medium text-slate-400 mb-4">{tier.desc}</p>
                            <label className="text-[9px] font-black uppercase text-slate-300 mb-1.5 block">Harcama Eşiği (TL)</label>
                            <div className="relative">
                               <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-bold">₺</span>
                               <input 
                                 type="number" 
                                 aria-label={`${tier.name} Seviye Eşiği`} 
                                 value={val} 
                                 onChange={e => setLocalTierLimits({ ...localTierLimits, [tier.key]: Number(e.target.value) })} 
                                 className="w-full pl-7 pr-3 py-2.5 bg-white/10 rounded-xl font-bold text-white outline-none border border-white/20 focus:border-amber-400 transition-all text-sm" 
                               />
                            </div>
                         </div>
                         <button 
                           onClick={() => applySingleTierLimit(tier.key as any, val)} 
                           className={`mt-5 w-full py-2.5 rounded-xl font-black text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all shadow-md ${
                             isApplied 
                               ? 'bg-emerald-500 text-white shadow-emerald-500/50 scale-105' 
                               : 'bg-white/10 hover:bg-amber-400 text-white hover:text-slate-950 border border-white/20'
                           }`}
                         >
                           {isApplied ? (
                             <>
                               <Check size={14} className="animate-bounce" /> Uygulandı!
                             </>
                           ) : (
                             'Uygula'
                           )}
                         </button>
                       </div>
                     );
                   })}
                </div>
             </div>

             {/* GENEL KAYDET BUTONU */}
             <button onClick={handleLoyaltySettingsUpdate} className="w-full py-6 bg-emerald-500 text-white rounded-[2rem] font-black text-xl hover:bg-emerald-600 transition-all shadow-xl">
                 {saved ? <span className="flex items-center justify-center gap-2"><Check /> TÜM KADEMELER VE AYARLAR GÜNCELLENDİ</span> : 'TÜM SADAKAT LİMİTLERİNİ KAYDET'}
             </button>

             {/* ÖDÜL KURALLARI LİSTESİ */}
             <div className="space-y-6 pt-8 border-t border-slate-100">
                <div className="flex justify-between items-center">
                   <h3 className="text-3xl font-black italic">Hediye & Ödül Kuralları</h3>
                   <button onClick={() => { setEditingLoyalty(null); setShowLoyaltyModal(true); }} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase flex items-center gap-2"><Plus size={16}/> KURAL EKLE</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {loyaltyRules.map(rule => (
                     <div key={rule.id} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm flex justify-between items-center group hover:border-amber-400 transition-all">
                        <div>
                           <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest">
                             {rule.type === 'POINTS' ? `Baraj: ${rule.minPoints} Puan` : `Baraj: ${rule.minStamps || 0} Hizmet (${rule.category || 'GENEL'})`}
                           </p>
                           <h4 className="text-xl font-black italic text-slate-900 mt-1">{rule.reward}</h4>
                        </div>
                        <div className="flex gap-2">
                           <button onClick={() => { setEditingLoyalty(rule); setShowLoyaltyModal(true); }} className="p-3 bg-slate-50 text-slate-300 hover:text-indigo-600 rounded-xl"><Edit size={16}/></button>
                           <button onClick={(e) => { e.stopPropagation(); if(window.confirm('Bu kuralı silmek istediğinize emin misiniz?')) deleteData(rule.id, 'LOYALTY_RULE'); }} className="p-3 bg-slate-50 text-rose-500 hover:bg-rose-50 hover:text-rose-600 rounded-xl"><Trash2 size={16}/></button>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        )}

        {activeTab === 'SECURITY' && (
          <div className="max-w-2xl mx-auto py-10 animate-in slide-in-from-bottom-5">
            <form onSubmit={handleSecuritySave} className="space-y-8 bg-slate-50 p-10 rounded-[3rem] border border-slate-200">
               <div className="text-center mb-10">
                  <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-3xl flex items-center justify-center mx-auto mb-4"><Key size={32}/></div>
                  <h3 className="text-2xl font-black italic">Giriş Anahtarları</h3>
               </div>
               <div className="space-y-6">
                  <InputBase label="Master (Admin) Key" name="admin" defaultValue={securityForm.admin} onChange={v => setSecurityForm({...securityForm, admin: v})} />
                  <InputBase label="Receptionist Key" name="receptionist" defaultValue={securityForm.receptionist} onChange={v => setSecurityForm({...securityForm, receptionist: v})} />
                  <InputBase label="Expert (Staff) Key" name="staff" defaultValue={securityForm.staff} onChange={v => setSecurityForm({...securityForm, staff: v})} />
               </div>
               <button type="submit" className={`w-full py-6 rounded-[2rem] font-black text-xl flex items-center justify-center gap-3 transition-all ${saved ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white shadow-xl'}`}>
                  {saved ? <Check size={24}/> : <ShieldCheck size={24}/>}
                  {saved ? 'Güncellendi' : 'Ayarları Kaydet'}
               </button>
            </form>
          </div>
        )}

        {activeTab === 'ERRORS' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <ShieldCheck className="w-6 h-6 text-red-600" />
                    Kritik Sistem Hataları
                  </h2>
                  <p className="text-slate-500 text-sm">Firestore ve uygulama çalışma zamanı hataları</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-xs font-bold">
                    {systemErrors.length} Hata Kaydı
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {systemErrors.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    <Check className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
                    <p className="text-slate-600 font-medium">Harika! Sistemde kayıtlı hata bulunmuyor.</p>
                  </div>
                ) : (
                  systemErrors.map((err) => (
                    <div key={err.id} className="p-4 bg-red-50 rounded-xl border border-red-100 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-red-100 rounded-lg">
                            <X className="w-5 h-5 text-red-600" />
                          </div>
                          <div>
                            <h3 className="font-bold text-red-900">{err.operationType.toUpperCase()} Hatası</h3>
                            <p className="text-xs text-red-700 font-mono">{err.path || 'Bilinmeyen Yol'}</p>
                          </div>
                        </div>
                        <span className="text-xs text-red-500 font-medium">
                          {new Date(err.timestamp).toLocaleString('tr-TR')}
                        </span>
                      </div>
                      
                      <div className="bg-white/50 p-3 rounded-lg border border-red-200">
                        <p className="text-sm text-red-800 font-medium">{err.error}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs">
                        <div className="space-y-1">
                          <p className="text-red-400 uppercase font-bold tracking-wider">Kullanıcı Bilgisi</p>
                          <p className="text-red-700 font-medium">ID: {err.authInfo?.userId || 'Anonim'}</p>
                          <p className="text-red-700 font-medium">Email: {err.authInfo?.email || 'N/A'}</p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-red-400 uppercase font-bold tracking-wider">Ortam</p>
                          <p className="text-red-700 font-medium truncate" title={err.userAgent}>Tarayıcı: {err.userAgent}</p>
                          <p className="text-red-700 font-medium truncate" title={err.url}>URL: {err.url}</p>
                        </div>
                      </div>

                      <div className="pt-2 flex justify-end">
                        <button 
                          onClick={() => {
                            const report = JSON.stringify(err, null, 2);
                            navigator.clipboard.writeText(report);
                            alert('Hata raporu kopyalandı! Asistana yapıştırabilirsiniz.');
                          }}
                          className="text-xs bg-red-600 text-white px-3 py-1.5 rounded-lg font-bold hover:bg-red-700 transition-colors flex items-center gap-1"
                        >
                          <FileText className="w-3 h-3" />
                          Raporu Kopyala
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'AI_OPTIMIZATION' && (
          <div className="space-y-10 animate-in slide-in-from-bottom-5">
            {/* 7/24 CLOUD STATUS HEADER */}
            <div className="bg-emerald-500 text-white p-8 rounded-[3rem] shadow-xl flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent animate-pulse" />
              </div>
              
              <div className="flex items-center gap-6 relative z-10">
                <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md">
                  <Cpu className="animate-pulse" size={40} />
                </div>
                <div>
                  <h2 className="text-3xl font-black italic tracking-tighter">7/24 BULUT SİSTEMİ AKTİF</h2>
                  <p className="text-emerald-100 font-bold text-sm uppercase tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 bg-white rounded-full animate-ping" />
                    L'YSF AI ENGINE KESİNTİSİZ ÇALIŞIYOR
                  </p>
                </div>
              </div>

              <div className="flex gap-4 relative z-10">
                <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-center min-w-[120px]">
                  <p className="text-[10px] font-black uppercase opacity-60">SİSTEM UPTIME</p>
                  <p className="text-xl font-black font-mono">{uptime}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/20 text-center min-w-[120px]">
                  <p className="text-[10px] font-black uppercase opacity-60">SUNUCU DURUMU</p>
                  <p className="text-xl font-black italic">STABİL</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
                <BrainCircuit className="absolute top-0 right-0 p-8 opacity-10" size={150} />
                <h3 className="text-2xl font-black italic mb-6 relative z-10">Sistem Kendi Kendine Öğrenme</h3>
                <div className="space-y-6 relative z-10">
                  <div>
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-2">
                      <span>Müşteri Davranış Analizi</span>
                      <span className="text-emerald-400">AKTİF</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: '85%' }} transition={{ duration: 2 }} className="h-full bg-emerald-500" />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] font-black uppercase tracking-widest mb-2">
                      <span>Talep Tahminleme</span>
                      <span className="text-indigo-400">ÖĞRENİYOR...</span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: '60%' }} transition={{ duration: 3 }} className="h-full bg-indigo-500" />
                    </div>
                  </div>
                  <div className="pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center">
                          <Activity className="text-emerald-400" size={20} />
                        </div>
                        <div>
                          <p className="text-[10px] font-black text-slate-400 uppercase">Sistem Sağlığı</p>
                          <p className="text-xl font-black italic">%{systemHealth}</p>
                        </div>
                      </div>
                      <button 
                        onClick={handleSystemEvolution}
                        disabled={isEvolving}
                        className="px-6 py-3 bg-white text-slate-900 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-400 transition-all disabled:opacity-50 flex items-center gap-2"
                      >
                        {isEvolving ? <RefreshCw className="animate-spin" size={12} /> : <Sparkles size={12} />}
                        {isEvolving ? 'EVRİLİYOR...' : 'SİSTEMİ EVRİLT'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl relative overflow-hidden group">
                <div className="absolute -right-10 -top-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-all duration-700"></div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-black italic flex items-center gap-3"><Zap className="text-emerald-500" /> Sistem Evrimi & Otomatik Güncelleme</h3>
                  <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-2xl border border-slate-100">
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">OTOMATİK EVRİM</span>
                    <button 
                      onClick={() => setAutoEvolutionEnabled(!autoEvolutionEnabled)}
                      className={`w-12 h-6 rounded-full relative transition-all ${autoEvolutionEnabled ? 'bg-emerald-500' : 'bg-slate-200'}`}
                    >
                      <motion.div 
                        animate={{ x: autoEvolutionEnabled ? 24 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Son Güncelleme</p>
                    <p className="text-lg font-black text-slate-900 italic">v{systemVersion} (Stable)</p>
                    <p className="text-[9px] text-emerald-600 font-bold mt-1 flex items-center gap-1"><Check size={10}/> Tüm modüller optimize edildi</p>
                  </div>
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-2">AI Model Durumu</p>
                    <p className="text-lg font-black text-slate-900 italic">Gemini 3.1 Pro</p>
                    <p className="text-[9px] text-indigo-600 font-bold mt-1 flex items-center gap-1"><BrainCircuit size={10}/> Kendi kendine öğrenme aktif</p>
                  </div>
                  <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Gelecek Özellik</p>
                    <p className="text-lg font-black text-slate-900 italic">Otonom Stok Yönetimi</p>
                    <p className="text-[9px] text-amber-600 font-bold mt-1 flex items-center gap-1"><Clock size={10}/> %85 Hazır (Yarın Devreye Girecek)</p>
                  </div>
                </div>
                <div className="mt-8 p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex items-center gap-4">
                  <RefreshCw className="text-emerald-500 animate-spin" size={20} />
                  <p className="text-xs font-bold text-emerald-800 italic">Sistem şu anda müşteri geri bildirimlerini analiz ederek yeni bir "Kişiselleştirilmiş Bakım Protokolü" oluşturuyor...</p>
                </div>
              </div>

              <div className="bg-slate-50 p-10 rounded-[3rem] border border-slate-200">
                <h3 className="text-xl font-black italic mb-6 flex items-center gap-3"><Sparkles className="text-amber-500" /> AI Tarafından Aktif Edilen Modüller</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="relative group">
                    <FeatureStatus label="Akıllı Fiyatlandırma" active={features.smartPricing} />
                    {features.smartPricing && (
                      <button onClick={() => navigate('/dashboard')} className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-white text-[8px] font-black uppercase rounded-lg border border-slate-200 opacity-0 group-hover:opacity-100 transition-all">Yönet</button>
                    )}
                  </div>
                  <div className="relative group">
                    <FeatureStatus label="Otonom Personel Planlama" active={features.staffScheduler} />
                    {features.staffScheduler && (
                      <button onClick={() => navigate('/sales')} className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-white text-[8px] font-black uppercase rounded-lg border border-slate-200 opacity-0 group-hover:opacity-100 transition-all">Yönet</button>
                    )}
                  </div>
                  <div className="relative group">
                    <FeatureStatus label="Gelişmiş Müşteri DNA" active={features.advancedDna} />
                    {features.advancedDna && (
                      <button onClick={() => navigate('/skin-analyses')} className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-white text-[8px] font-black uppercase rounded-lg border border-slate-200 opacity-0 group-hover:opacity-100 transition-all">DNA Merkezi</button>
                    )}
                  </div>
                  <div className="relative group">
                    <FeatureStatus label="Otomatik Pazarlama Botu" active={features.autoMarketing} />
                    {features.autoMarketing && (
                      <button onClick={() => navigate('/ai-marketing')} className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-[#c5a059] text-white text-[8px] font-black uppercase rounded-lg opacity-0 group-hover:opacity-100 transition-all shadow-lg">AI Engine'i Aç</button>
                    )}
                  </div>
                  <div className="relative group">
                    <FeatureStatus label="VIP Concierge Hizmeti" active={features.conciergeVip} />
                    {features.conciergeVip && (
                      <button onClick={() => navigate('/customer-portal')} className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-1 bg-white text-[8px] font-black uppercase rounded-lg border border-slate-200 opacity-0 group-hover:opacity-100 transition-all">Portal</button>
                    )}
                  </div>
                </div>
                <p className="mt-6 text-[10px] text-slate-400 italic">Bu modüller sistem evrimi sırasında AI tarafından otomatik olarak optimize edilir ve aktif edilir.</p>
              </div>

              {systemEvolutions.length > 0 && (
                <div className="col-span-full bg-indigo-50 p-10 rounded-[3rem] border border-indigo-100 animate-in zoom-in-95">
                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-black italic text-indigo-900 flex items-center gap-3"><Cpu className="text-indigo-600" /> AI Tarafından Önerilen Yeni Özellikler</h3>
                    <span className="px-4 py-2 bg-indigo-600 text-white rounded-full text-[10px] font-black uppercase tracking-widest">{systemEvolutions.length} YENİ ÖNERİ</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {systemEvolutions.map(ev => (
                      <div key={ev.id} className="bg-white p-8 rounded-[2.5rem] border border-indigo-100 shadow-sm flex flex-col justify-between group hover:shadow-xl transition-all">
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <span className={`px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest ${
                              ev.impact === 'High' ? 'bg-rose-100 text-rose-600' : 'bg-indigo-100 text-indigo-600'
                            }`}>{ev.impact} IMPACT</span>
                            <span className="text-[8px] font-black text-slate-400 uppercase">{ev.type}</span>
                          </div>
                          <h4 className="text-lg font-black italic text-slate-900 mb-2">{ev.title}</h4>
                          <p className="text-xs text-slate-500 leading-relaxed">{ev.description}</p>
                        </div>
                        <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                          <p className="text-[10px] font-black text-emerald-600 italic">{ev.estimatedImprovement}</p>
                          <button 
                            onClick={() => handleApplyEvolution(ev)}
                            className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-slate-900 transition-all shadow-lg"
                          >
                            <Plus size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-indigo-50 p-10 rounded-[3rem] border border-indigo-100">
                <h3 className="text-2xl font-black italic text-indigo-900 mb-6">AI Fiyat Optimizasyonu</h3>
                <div className="space-y-4">
                  <div className="bg-white p-6 rounded-2xl border border-indigo-100 flex justify-between items-center">
                    <div>
                      <p className="font-black text-slate-900">Cilt Bakımı (VIP)</p>
                      <p className="text-xs text-slate-400">Yüksek Talep Bekleniyor</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-400 line-through">1200 TL</p>
                      <p className="text-xl font-black text-indigo-600">1350 TL Önerisi</p>
                    </div>
                  </div>
                  <button className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-700 transition-all">Önerileri Uygula</button>
                </div>
              </div>
            </div>

            <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-black italic flex items-center gap-3"><RefreshCw className="text-emerald-500 animate-spin-slow" /> Otomatik Sistem Günlükleri</h3>
                <button 
                  onClick={() => {
                    if(confirm('Sistem önbelleği temizlenecek ve uygulama yeniden başlatılacak. Emin misiniz?')) {
                      localStorage.clear();
                      window.location.reload();
                    }
                  }}
                  className="px-4 py-2 bg-rose-50 text-rose-600 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-rose-600 hover:text-white transition-all"
                >
                  SİSTEMİ SIFIRLA / KURTAR
                </button>
              </div>
              <div className="space-y-4 font-mono text-xs max-h-[300px] overflow-y-auto pr-4 custom-scrollbar">
                {systemLogs.map(log => (
                  <div key={log.id} className="flex gap-4 text-slate-400 animate-in slide-in-from-left-2">
                    <span className="font-bold">[{log.time}]</span>
                    <span className={`font-bold ${
                      log.type === 'SUCCESS' ? 'text-emerald-600' : 
                      log.type === 'UPDATE' ? 'text-indigo-600' : 
                      log.type === 'EVOLUTION' ? 'text-purple-600' :
                      log.type === 'APPLIED' ? 'text-amber-600' : 
                      log.type === 'CLOUD' ? 'text-sky-600' : 'text-amber-600'
                    }`}>{log.type}:</span>
                    <span>{log.message}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* PACKAGE MODAL */}
      {showPackageModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-lg p-6">
          <form onSubmit={handlePackageSubmit} className="bg-white text-slate-900 w-full max-w-xl rounded-[2rem] sm:rounded-[3rem] md:rounded-[4rem] p-6 sm:p-10 md:p-16 space-y-6 sm:space-y-8 animate-in zoom-in-95 shadow-3xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-4xl font-black tracking-tighter italic flex items-center gap-4"><Package className="text-indigo-500" /> Paket Oluştur</h3>
              <button type="button" onClick={() => setShowPackageModal(false)} className="p-4 bg-slate-100 rounded-full hover:bg-rose-500 hover:text-white transition-all"><X /></button>
            </div>
            <div className="space-y-6">
               <InputBase label="Paket Adı" name="name" defaultValue={editingPackage?.name} />
               <InputBase label="Paket İçeriği (Açıklama)" name="description" defaultValue={editingPackage?.description} />
               <InputBase label="Paket Fiyatı (TL)" name="price" type="number" defaultValue={editingPackage?.price} />
               
               <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">Görünürlük Seviyesi (Minimum Tier)</label>
                  <select name="minTier" defaultValue={editingPackage?.minTier || MembershipTier.BRONZE} className="w-full p-5 bg-slate-50 rounded-2xl font-black text-slate-900 outline-none border-2 border-transparent focus:border-slate-900">
                     <option value={MembershipTier.BRONZE}>BRONZE ve üzeri</option>
                     <option value={MembershipTier.SILVER}>SILVER ve üzeri</option>
                     <option value={MembershipTier.GOLD}>GOLD ve üzeri</option>
                     <option value={MembershipTier.PLATINUM}>PLATINUM ve üzeri</option>
                     <option value={MembershipTier.BLACK_VIP}>Sadece BLACK VIP</option>
                  </select>
               </div>

               <InputBase label="Özellikler (Virgülle ayırın)" name="features" defaultValue={editingPackage?.features.join(', ')} placeholder="Örn: 5 Seans Lazer, Detoks İçecek, Özel Masaj" />
            </div>
            <button type="submit" className="w-full py-8 bg-slate-900 text-white rounded-[2.5rem] font-black text-2xl shadow-3xl hover:bg-indigo-600 transition-all">{editingPackage ? 'Güncelle' : 'Paketi Yayınla'}</button>
          </form>
        </div>
      )}

      {/* LOYALTY MODAL */}
      {showLoyaltyModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-lg p-6">
          <form onSubmit={handleLoyaltySubmit} className="bg-white text-slate-900 w-full max-w-xl rounded-[2rem] sm:rounded-[3rem] md:rounded-[4rem] p-6 sm:p-10 md:p-16 space-y-6 sm:space-y-8 animate-in zoom-in-95 shadow-3xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-4xl font-black tracking-tighter italic flex items-center gap-4"><Award className="text-amber-500" /> Kural Belirle</h3>
              <button type="button" onClick={() => setShowLoyaltyModal(false)} className="p-4 bg-slate-100 rounded-full hover:bg-amber-500 hover:text-white transition-all"><X /></button>
            </div>
            <div className="space-y-6">
               <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">Kural Tipi</label>
                  <select name="type" defaultValue={editingLoyalty?.type || 'POINTS'} className="w-full p-5 bg-slate-50 rounded-2xl font-black text-slate-900 outline-none border-2 border-transparent focus:border-slate-900">
                     <option value="POINTS">Puan Bazlı (Ciro)</option>
                     <option value="STAMPS">Hizmet Sayısı Bazlı (Stamp)</option>
                  </select>
               </div>

               <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">Kategori (Sadece Stamp İçin)</label>
                  <select name="category" defaultValue={editingLoyalty?.category || 'GENERAL'} className="w-full p-5 bg-slate-50 rounded-2xl font-black text-slate-900 outline-none border-2 border-transparent focus:border-slate-900">
                     <option value="GENERAL">Genel</option>
                     <option value="SKIN_CARE">Cilt Bakımı</option>
                     <option value="NAIL">Tırnak</option>
                     <option value="DIET">Diyet</option>
                  </select>
               </div>

               <div className="grid grid-cols-2 gap-4">
                  <InputBase label="Puan Barajı (Points)" name="minPoints" type="number" defaultValue={editingLoyalty?.minPoints || 0} icon={Zap} />
                  <InputBase label="Hizmet Sayısı (Stamps)" name="minStamps" type="number" defaultValue={editingLoyalty?.minStamps || 0} icon={Check} />
               </div>

               <InputBase label="Ödül / Talimat Mesajı" name="reward" defaultValue={editingLoyalty?.reward} placeholder="Örn: 10. Tırnak Bakımı Ücretsiz" icon={Gift} />
            </div>
            <button type="submit" className="w-full py-8 bg-slate-900 text-white rounded-[2.5rem] font-black text-2xl shadow-3xl hover:bg-amber-600 transition-all">{editingLoyalty ? 'Güncelle' : 'Ekle'}</button>
          </form>
        </div>
      )}

      {/* SERVICE MODAL */}
      {showServiceModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-lg p-6">
          <form onSubmit={handleServiceSubmit} className="bg-white text-slate-900 w-full max-w-xl rounded-[2rem] sm:rounded-[3rem] md:rounded-[4rem] p-6 sm:p-10 md:p-16 space-y-6 sm:space-y-8 animate-in zoom-in-95 shadow-3xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-4xl font-black tracking-tighter italic">Hizmet Tanımla</h3>
              <button type="button" onClick={() => setShowServiceModal(false)} className="p-4 bg-slate-100 rounded-full"><X /></button>
            </div>
            <div className="space-y-6">
               <InputBase label="Hizmet Adı" name="name" defaultValue={editingService?.name} />
               <InputBase label="Açıklama" name="description" defaultValue={editingService?.description} placeholder="Hizmetin kısa açıklaması..." />
               <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">Kategori</label>
                  <select name="category" defaultValue={editingService?.category} className="w-full p-5 bg-slate-50 rounded-2xl font-black text-slate-900 outline-none border-2 border-transparent focus:border-slate-900"><option value="SKIN_CARE">Cilt Bakımı</option><option value="NAIL">Tırnak</option><option value="DIET">Diyet</option><option value="GENERAL">Genel</option></select>
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <InputBase label="Süre (Dk)" name="duration" type="number" defaultValue={editingService?.duration} />
                  <InputBase label="Fiyat (TL)" name="price" type="number" defaultValue={editingService?.price} />
               </div>
               <div className="grid grid-cols-2 gap-4">
                  <InputBase label="Personel Komisyon Oranı (%)" name="commissionRate" type="number" defaultValue={editingService?.commissionRate} />
                  <InputBase label="Ürün Maliyeti (TL)" name="productCost" type="number" defaultValue={editingService?.productCostPerSession} />
               </div>
               <InputBase label="Enerji/Genel Gider (TL/dk)" name="energyOverhead" type="number" defaultValue={editingService?.energyAndOverheadPerMinute} placeholder="Varsayılan: 5" />
               <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">Stoktan Düşülecek Ürün</label>
                  <select name="linkedProductId" defaultValue={editingService?.linkedProductId} className="w-full p-5 bg-slate-50 rounded-2xl font-black text-slate-900 outline-none border-2 border-transparent focus:border-slate-900">
                     <option value="">Seçiniz...</option>
                     {products.filter(p => p.isProfessional).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
               </div>
            </div>
            <button type="submit" className="w-full py-8 bg-slate-900 text-white rounded-[2.5rem] font-black text-2xl shadow-3xl hover:bg-black transition-all">Kaydet</button>
          </form>
        </div>
      )}

      {/* STAFF MODAL */}
      {showStaffModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-lg p-6">
          <form onSubmit={handleStaffSubmit} className="bg-white text-slate-900 w-full max-w-xl rounded-[2rem] sm:rounded-[3rem] md:rounded-[4rem] p-6 sm:p-10 md:p-16 space-y-6 sm:space-y-8 animate-in zoom-in-95 shadow-3xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-4xl font-black tracking-tighter italic">Personel</h3>
              <button type="button" onClick={() => setShowStaffModal(false)} className="p-4 bg-slate-100 rounded-full"><X /></button>
            </div>
            <InputBase label="Ad Soyad" name="name" defaultValue={editingStaff?.name} />
            <InputBase label="E-Posta Adresi" name="email" type="email" defaultValue={editingStaff?.email} />
            <div>
               <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">Rol / Yetki Seviyesi</label>
               <select name="role" defaultValue={editingStaff?.role || 'EXPERT'} className="w-full p-5 bg-slate-50 rounded-2xl font-black outline-none border-2 border-transparent focus:border-slate-900">
                  <option value="MANAGER">Yönetici (Manager)</option>
                  <option value="FINANCE_MANAGER">Finans Yöneticisi</option>
                  <option value="OPS_MANAGER">Operasyon Yöneticisi</option>
                  <option value="RECEPTIONIST">Resepsiyonist</option>
                  <option value="EXPERT">Uzman (Expert)</option>
                  <option value="TRAINEE">Stajyer</option>
                  <option value="STAFF">Personel</option>
               </select>
            </div>
            <InputBase label="Performans Puanı (Başlangıç)" name="performance" type="number" defaultValue={editingStaff?.performanceScore} />
            <button type="submit" className="w-full py-8 bg-slate-900 text-white rounded-[2.5rem] font-black text-2xl shadow-3xl hover:bg-black transition-all">Kaydet</button>
          </form>
        </div>
      )}

      {/* DRINK MODAL */}
      {showDrinkModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/60 backdrop-blur-lg p-6">
          <form onSubmit={handleDrinkSubmit} className="bg-white text-slate-900 w-full max-w-xl rounded-[2rem] sm:rounded-[3rem] md:rounded-[4rem] p-6 sm:p-10 md:p-16 space-y-6 sm:space-y-8 animate-in zoom-in-95 shadow-3xl max-h-[90vh] overflow-y-auto no-scrollbar">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-4xl font-black tracking-tighter italic">İçecek</h3>
              <button type="button" onClick={() => setShowDrinkModal(false)} className="p-4 bg-slate-100 rounded-full"><X /></button>
            </div>
            <InputBase label="İçecek Adı" name="name" defaultValue={editingDrink?.name} />
            <InputBase label="Emoji İkonu" name="icon" defaultValue={editingDrink?.icon} placeholder="☕" />
            <InputBase label="Açıklama" name="description" defaultValue={editingDrink?.description} />
            <button type="submit" className="w-full py-8 bg-slate-900 text-white rounded-[2.5rem] font-black text-2xl shadow-3xl hover:bg-black transition-all">Kaydet</button>
          </form>
        </div>
      )}
    </div>
  );
};

const TabBtn = ({ active, onClick, icon: Icon, label }: any) => (
  <button onClick={onClick} className={`px-6 py-3 rounded-2xl flex items-center gap-2 font-black text-xs uppercase tracking-widest transition-all shrink-0 ${active ? 'bg-slate-900 text-white shadow-lg' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'}`}>
    <Icon size={16} /> {label}
  </button>
);

const FeatureStatus = ({ label, active }: { label: string; active: boolean }) => (
  <div className={`p-4 rounded-2xl border flex items-center justify-between transition-all ${active ? 'bg-white border-emerald-200 shadow-sm' : 'bg-slate-100 border-slate-200 opacity-50'}`}>
    <span className={`text-xs font-black uppercase tracking-widest ${active ? 'text-slate-900' : 'text-slate-400'}`}>{label}</span>
    {active ? (
      <div className="flex items-center gap-1 text-emerald-500">
        <Check size={14} />
        <span className="text-[8px] font-black">AKTİF</span>
      </div>
    ) : (
      <div className="flex items-center gap-1 text-slate-400">
        <Clock size={14} />
        <span className="text-[8px] font-black">KİLİTLİ</span>
      </div>
    )}
  </div>
);

const ManagementCard = ({ title, sub, price, onDelete, onEdit }: any) => (
  <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100 flex flex-col justify-between group hover:border-slate-300 transition-all shadow-sm">
    <div>
      <h4 className="text-xl font-black text-slate-900 mb-1 italic">{title}</h4>
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">{sub}</p>
      {price && <p className="mt-4 text-2xl font-black text-slate-900 tracking-tighter">{price}</p>}
    </div>
    <div className="flex justify-end gap-2 mt-8">
      <button onClick={onEdit} className="p-3 bg-white text-slate-300 hover:text-indigo-600 rounded-xl shadow-sm transition-colors border border-slate-100"><Edit size={18}/></button>
      <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-3 bg-white text-rose-500 hover:bg-rose-50 hover:text-rose-600 rounded-xl shadow-sm transition-colors border border-slate-100"><Trash2 size={18}/></button>
    </div>
  </div>
);

const AddCard = ({ onClick, label, icon: Icon, color }: any) => {
  const colors: any = { rose: 'hover:text-rose-500 hover:border-rose-200', indigo: 'hover:text-indigo-500 hover:border-indigo-200', amber: 'hover:text-amber-500 hover:border-amber-200' };
  return (
    <button onClick={onClick} className={`border-4 border-dashed border-slate-100 rounded-[2.5rem] p-10 flex flex-col items-center justify-center text-slate-200 transition-all group ${colors[color]}`}>
      <Icon size={48} className="group-hover:scale-110 transition-transform" />
      <p className="font-black uppercase mt-4 text-xs tracking-widest">{label}</p>
    </button>
  );
};

const InputBase = ({ label, value, defaultValue, onChange, type = 'text', name, icon: Icon, placeholder }: any) => (
  <div className="relative group w-full">
    <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block tracking-widest">{label}</label>
    <div className="relative">
      {Icon && <Icon className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-slate-900 transition-colors" size={18} />}
      <input 
        name={name}
        type={type} 
        value={value} 
        defaultValue={defaultValue}
        placeholder={placeholder}
        onChange={e => onChange?.(e.target.value)} 
        className={`w-full ${Icon ? 'pl-14' : 'px-6'} py-4 bg-slate-50 border-2 border-transparent rounded-2xl outline-none font-black text-slate-900 focus:border-slate-900 focus:bg-white transition-all`} 
        required
      />
    </div>
  </div>
);
