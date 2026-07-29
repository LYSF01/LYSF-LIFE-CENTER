
import React, { useState, useMemo } from 'react';
import { useSalon } from '../store/SalonContext';
import { MembershipTier } from '../types';
import { optimizeSchedule } from '../geminiService';
import { Calendar, Clock, MessageSquare, Plus, Trash2, X, User, Activity, MessageCircle, ChevronLeft, ChevronRight, CheckCircle2, Bell, Send, Sparkles, TrendingUp, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const Appointments: React.FC = () => {
  const { appointments, customers, services, staff, addAppointment, updateAppointmentStatus, deleteData, currentRole, updateAppointment, getSmartUpsell, addCustomer, showToast } = useSalon();
  const [showForm, setShowForm] = useState(false);
  const [showQuickCustomerForm, setShowQuickCustomerForm] = useState(false);
  const [upsell, setUpsell] = useState<{ serviceId: string; reason: string; pitch: string } | null>(null);
  const [loadingUpsell, setLoadingUpsell] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [newApp, setNewApp] = useState({ 
    customerId: '', 
    serviceId: '', 
    staffId: '', 
    date: new Date().toISOString().split('T')[0], 
    time: '',
    depositAmount: 0,
    depositPaid: false
  });
  const [viewMode, setViewMode] = useState<'TIME' | 'STAFF'>('TIME');
  
  // Optimization States
  const [showOptimization, setShowOptimization] = useState(false);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optimizationResult, setOptimizationResult] = useState<any>(null);

  React.useEffect(() => {
    const fetchUpsell = async () => {
      if (newApp.customerId && newApp.serviceId) {
        setLoadingUpsell(true);
        const suggestion = await getSmartUpsell(newApp.customerId, newApp.serviceId);
        setUpsell(suggestion);
        setLoadingUpsell(false);
      } else {
        setUpsell(null);
      }
    };
    fetchUpsell();
  }, [newApp.customerId, newApp.serviceId]);

  // Saat Dilimleri (09:00 - 20:00)
  const timeSlots = Array.from({ length: 12 }, (_, i) => {
    const hour = i + 9;
    return `${hour < 10 ? '0' + hour : hour}:00`;
  });

  const handleOptimize = async () => {
    setIsOptimizing(true);
    setShowOptimization(true);
    try {
        const result = await optimizeSchedule(appointments, services);
        setOptimizationResult(result);
    } catch (e) {
        alert("Optimizasyon sırasında bir hata oluştu.");
        setShowOptimization(false);
    }
    setIsOptimizing(false);
  };

  const handleAdd = () => {
    if(!newApp.customerId || !newApp.date || !newApp.time) return;
    addAppointment({
      id: Math.random().toString(36).substr(2, 9),
      ...newApp,
      status: 'PENDING',
      reminderSent: false,
      depositAmount: Number(newApp.depositAmount),
      depositPaid: newApp.depositPaid
    });
    setShowForm(false);
    setNewApp({ 
      customerId: '', 
      serviceId: '', 
      staffId: '', 
      date: new Date().toISOString().split('T')[0], 
      time: '',
      depositAmount: 0,
      depositPaid: false
    });
  };

  const toggleDepositPaid = (app: any) => {
    updateAppointment({ ...app, depositPaid: !app.depositPaid });
  };

  const handleNotifyWhatsApp = (customer: any, app: any) => {
    const serviceName = services.find(s => s.id === app.serviceId)?.name || 'Hizmet';
    const message = `Merhaba Sayın ${customer.fullName}, L'YSF Life Center'dan randevu hatırlatması: ${app.date} tarihinde saat ${app.time}'da ${serviceName} randevunuz bulunmaktadır. Sizi bekliyoruz! ✨`;
    const phone = customer.phone.replace(/\D/g, '');
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleTodayReminders = () => {
      const todayStr = new Date().toISOString().split('T')[0];
      const todaysAppointments = appointments.filter(a => a.date === todayStr && a.status === 'PENDING');

      if (todaysAppointments.length === 0) {
          alert(`Bugün (${todayStr}) için hatırlatılacak bekleyen randevu yok.`);
          return;
      }

      if (window.confirm(`Bugün tarihli ${todaysAppointments.length} adet randevu için WhatsApp hatırlatması gönderilsin mi?`)) {
          alert(`✅ İŞLEM BAŞLATILDI: ${todaysAppointments.length} kişiye 'Bugün Randevunuz Var' mesajı gönderim kuyruğuna alındı.`);
      }
  };

  const handleAutoReminders = () => {
      // 1 gün sonrasını hesapla
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateStr = tomorrow.toISOString().split('T')[0];
      
      // Yarınki randevuları bul
      const tomorrowsAppointments = appointments.filter(a => a.date === dateStr);
      
      if (tomorrowsAppointments.length === 0) {
          alert(`Yarın (${dateStr}) için planlanmış randevu bulunamadı.`);
          return;
      }

      // Burada gerçek bir SMS servisi olmadığı için simüle ediyoruz
      // Normalde backend'e bir istek atılırdı.
      alert(`✅ BAŞARILI: Yarın için toplam ${tomorrowsAppointments.length} müşteriye ve ilgili personele otomatik hatırlatma SMS/E-posta kuyruğa eklendi.`);
  };

  const dailyAppointments = useMemo(() => {
    return appointments.filter(a => a.date === selectedDate);
  }, [appointments, selectedDate]);

  const getAppointmentsForSlot = (time: string) => {
    return dailyAppointments.filter(a => a.time >= time && a.time < `${parseInt(time) + 1}:00`).sort((a,b) => a.time.localeCompare(b.time));
  };

  const changeDate = (days: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + days);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      {/* Header & Date Controls */}
      <div className="bg-white rounded-[3rem] p-8 shadow-xl border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-6">
           <div className="bg-rose-50 p-4 rounded-2xl text-rose-500"><Calendar size={32} /></div>
           <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight italic">Randevu Ajandası</h2>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">GÜNLÜK PLANLAMA</p>
           </div>
        </div>

        <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-full border border-slate-100">
           <button onClick={() => changeDate(-1)} className="p-3 bg-white rounded-full shadow-sm hover:bg-slate-900 hover:text-white transition-all"><ChevronLeft size={20}/></button>
           <div className="px-6 text-center min-w-[150px]">
              <span className="block text-sm font-black text-slate-900 uppercase tracking-widest">
                {new Date(selectedDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}
              </span>
           </div>
           <button onClick={() => changeDate(1)} className="p-3 bg-white rounded-full shadow-sm hover:bg-slate-900 hover:text-white transition-all"><ChevronRight size={20}/></button>
        </div>

        <div className="bg-slate-100 p-1 rounded-xl flex gap-1">
            <button onClick={() => setViewMode('TIME')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'TIME' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Zaman</button>
            <button onClick={() => setViewMode('STAFF')} className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'STAFF' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>Personel</button>
        </div>

        <div className="flex gap-2">
            <button 
                onClick={handleTodayReminders}
                className="bg-emerald-500 text-white px-6 py-4 rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-xl hover:bg-emerald-600 transition-all flex items-center gap-2"
                title="Bugünkü randevulara hatırlatma gönder"
            >
                <Send size={18} /> Bugün
            </button>
            <button 
                onClick={handleAutoReminders}
                className="bg-indigo-500 text-white px-6 py-4 rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-xl hover:bg-indigo-600 transition-all flex items-center gap-2"
                title="Yarınki tüm randevulara otomatik hatırlatma gönder"
            >
                <Bell size={18} /> Yarın
            </button>
            <button 
                onClick={handleOptimize}
                className="bg-amber-500 text-white px-6 py-4 rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-xl hover:bg-amber-600 transition-all flex items-center gap-2"
                title="Yapay Zeka ile Randevu Optimizasyonu"
            >
                <Sparkles size={18} /> AI Optimizasyon
            </button>
            <button 
              onClick={() => setShowForm(true)}
              className="bg-slate-900 text-white px-8 py-4 rounded-[2rem] font-black uppercase text-xs tracking-widest shadow-xl hover:bg-black transition-all flex items-center gap-3"
            >
              <Plus size={18} /> Yeni Randevu
            </button>
        </div>
      </div>

      {/* Timeline / Staff View */}
      <div className="bg-white rounded-[3rem] shadow-xl border border-slate-100 overflow-hidden relative min-h-[800px]">
         {viewMode === 'TIME' ? (
             <>
                 <div className="absolute left-24 top-0 bottom-0 w-px bg-slate-100 z-0"></div>
                 <div className="divide-y divide-slate-50 relative z-10">
                    {timeSlots.map(time => {
                      const slotApps = getAppointmentsForSlot(time);
                      return (
                        <div key={time} className="flex min-h-[120px] group hover:bg-slate-50/30 transition-colors">
                           {/* Time Column */}
                           <div className="w-24 flex-shrink-0 p-6 text-right border-r border-slate-100 bg-white sticky left-0 z-20">
                              <span className="text-sm font-black text-slate-400 group-hover:text-rose-500 transition-colors">{time}</span>
                           </div>

                           {/* Appointments Area */}
                           <div className="flex-1 p-4 flex flex-wrap gap-4 items-start content-start">
                              {slotApps.length === 0 && (
                                <div className="w-full h-full flex items-center opacity-0 group-hover:opacity-100 transition-opacity px-4">
                                   <button onClick={() => { setNewApp({...newApp, date: selectedDate, time}); setShowForm(true); }} className="text-xs font-bold text-slate-300 hover:text-indigo-500 flex items-center gap-2 border border-dashed border-slate-200 px-4 py-2 rounded-xl">
                                      <Plus size={14}/> Bu Saate Ekle
                                   </button>
                                </div>
                              )}
                              
                              {slotApps.map(app => {
                                const customer = customers.find(c => c.id === app.customerId);
                                const service = services.find(s => s.id === app.serviceId);
                                const staffMember = staff.find(s => s.id === app.staffId);
                                
                                return (
                                  <div key={app.id} className={`relative p-5 rounded-[2rem] border shadow-sm min-w-[280px] hover:shadow-lg transition-all flex flex-col gap-2 ${app.status === 'COMPLETED' ? 'bg-emerald-50 border-emerald-100 opacity-70' : 'bg-white border-slate-200'}`}>
                                     <div className="flex justify-between items-start">
                                        <div className="flex items-center gap-2">
                                           <Clock size={14} className={app.status === 'COMPLETED' ? "text-emerald-500" : "text-rose-500"} />
                                           <span className="text-sm font-black text-slate-900">{app.time}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                           {app.depositAmount > 0 && (
                                              <button 
                                                onClick={() => toggleDepositPaid(app)}
                                                className={`text-[9px] font-black px-2 py-1 rounded-lg uppercase tracking-widest transition-all ${app.depositPaid ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600 animate-pulse'}`}
                                              >
                                                {app.depositPaid ? 'DEPOZİTO OK' : `${app.depositAmount} TL BEKLİYOR`}
                                              </button>
                                           )}
                                           {app.status === 'COMPLETED' && <CheckCircle2 size={16} className="text-emerald-500" />}
                                        </div>
                                     </div>
                                     
                                     <div>
                                        <h4 className="font-black text-slate-900 italic truncate">{customer?.fullName}</h4>
                                        <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest truncate">{service?.name}</p>
                                     </div>

                                     <div className="flex items-center gap-2 mt-2 pt-2 border-t border-slate-100/50">
                                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-black text-slate-500">
                                           {staffMember?.name.charAt(0)}
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-400 truncate max-w-[100px]">{staffMember?.name}</span>
                                     </div>

                                     {/* Actions Overlay */}
                                     <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button onClick={() => handleNotifyWhatsApp(customer, app)} className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-500 hover:text-white" title="WhatsApp Hatırlatma"><MessageCircle size={14}/></button>
                                        {app.status === 'PENDING' && (
                                           <>
                                              <button onClick={() => updateAppointmentStatus(app.id, 'CONFIRMED')} className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-500 hover:text-white" title="Onayla"><CheckCircle2 size={14}/></button>
                                              <button onClick={() => updateAppointmentStatus(app.id, 'CANCELLED')} className="p-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-500 hover:text-white" title="İptal Et"><X size={14}/></button>
                                           </>
                                        )}
                                        {app.status === 'CONFIRMED' && (
                                           <button onClick={() => updateAppointmentStatus(app.id, 'COMPLETED')} className="p-2 bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-500 hover:text-white" title="Tamamla"><CheckCircle2 size={14}/></button>
                                        )}
                                        {currentRole === 'MANAGER' && (
                                           <button onClick={(e) => { e.stopPropagation(); if(window.confirm('Randevuyu silmek istediğinize emin misiniz?')) deleteData(app.id, 'APPOINTMENT'); }} className="p-2 bg-rose-50 text-rose-600 rounded-xl hover:bg-rose-500 hover:text-white" title="Sil"><Trash2 size={14}/></button>
                                        )}
                                     </div>
                                  </div>
                                );
                              })}
                           </div>
                        </div>
                      );
                    })}
                 </div>
             </>
         ) : (
             <div className="flex h-full overflow-x-auto">
                 {/* Time Column */}
                 <div className="w-24 flex-shrink-0 border-r border-slate-100 bg-white sticky left-0 z-20">
                     <div className="h-20 border-b border-slate-100 flex items-center justify-center bg-slate-50">
                         <Clock size={20} className="text-slate-400"/>
                     </div>
                     {timeSlots.map(time => (
                         <div key={time} className="h-32 border-b border-slate-50 flex items-center justify-center text-xs font-black text-slate-400">
                             {time}
                         </div>
                     ))}
                 </div>

                 {/* Staff Columns */}
                 {staff.map(s => (
                     <div key={s.id} className="min-w-[250px] flex-1 border-r border-slate-100">
                         <div className="h-20 border-b border-slate-100 flex items-center justify-center bg-slate-50 sticky top-0 z-10">
                             <div className="flex items-center gap-3">
                                 <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center text-xs font-black text-slate-600">
                                     {s.name.charAt(0)}
                                 </div>
                                 <span className="font-black text-slate-900 text-sm">{s.name}</span>
                             </div>
                         </div>
                         {timeSlots.map(time => {
                             const app = dailyAppointments.find(a => a.staffId === s.id && a.time >= time && a.time < `${parseInt(time) + 1}:00`);
                             const customer = app ? customers.find(c => c.id === app.customerId) : null;
                             const service = app ? services.find(srv => srv.id === app.serviceId) : null;

                             return (
                                 <div key={time} className="h-32 border-b border-slate-50 p-2 relative group hover:bg-slate-50/50 transition-colors">
                                     {app ? (
                                         <div className={`w-full h-full rounded-2xl p-3 border shadow-sm flex flex-col justify-between relative group/card ${app.status === 'COMPLETED' ? 'bg-emerald-50 border-emerald-100 opacity-80' : 'bg-white border-indigo-100 hover:border-indigo-300'}`}>
                                             <div>
                                                 <p className="text-[10px] font-black text-slate-400 mb-1">{app.time}</p>
                                                 <h5 className="font-black text-slate-900 text-sm truncate">{customer?.fullName}</h5>
                                                 <p className="text-[10px] font-bold text-indigo-500 truncate">{service?.name}</p>
                                             </div>
                                             
                                             <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover/card:opacity-100 transition-opacity bg-white/80 backdrop-blur-sm p-1 rounded-lg">
                                                 <button onClick={() => handleNotifyWhatsApp(customer, app)} className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-500 hover:text-white" title="WhatsApp Hatırlatma"><MessageCircle size={12}/></button>
                                                 {app.status === 'PENDING' && (
                                                     <>
                                                        <button onClick={() => updateAppointmentStatus(app.id, 'CONFIRMED')} className="p-1.5 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-500 hover:text-white" title="Onayla"><CheckCircle2 size={12}/></button>
                                                        <button onClick={() => updateAppointmentStatus(app.id, 'CANCELLED')} className="p-1.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-500 hover:text-white" title="İptal Et"><X size={12}/></button>
                                                     </>
                                                 )}
                                                 {app.status === 'CONFIRMED' && (
                                                     <button onClick={() => updateAppointmentStatus(app.id, 'COMPLETED')} className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-500 hover:text-white" title="Tamamla"><CheckCircle2 size={12}/></button>
                                                 )}
                                                 {currentRole === 'MANAGER' && (
                                                     <button onClick={(e) => { e.stopPropagation(); if(window.confirm('Randevuyu silmek istediğinize emin misiniz?')) deleteData(app.id, 'APPOINTMENT'); }} className="p-1.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-500 hover:text-white"><Trash2 size={12}/></button>
                                                 )}
                                             </div>
                                         </div>
                                     ) : (
                                         <button 
                                             onClick={() => { setNewApp({...newApp, date: selectedDate, time, staffId: s.id}); setShowForm(true); }}
                                             className="w-full h-full rounded-2xl border-2 border-dashed border-slate-100 flex items-center justify-center text-slate-300 hover:border-indigo-200 hover:text-indigo-400 hover:bg-indigo-50/30 transition-all opacity-0 group-hover:opacity-100"
                                         >
                                             <Plus size={20} />
                                         </button>
                                     )}
                                 </div>
                             );
                         })}
                     </div>
                 ))}
             </div>
         )}
      </div>

      {/* Hızlı Müşteri Ekleme Modalı */}
      <AnimatePresence>
        {showQuickCustomerForm && (
          <div className="fixed inset-0 z-[160] flex items-center justify-center bg-slate-900/95 backdrop-blur-md p-4">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              className="bg-white w-full max-w-md rounded-[2.5rem] shadow-3xl overflow-hidden flex flex-col relative border border-white/20"
            >
              <div className="p-6 md:p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg text-white">
                    <Zap size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-black italic tracking-tighter text-slate-900 leading-none">
                      Hızlı Kayıt
                    </h3>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                      Saniyeler içinde müşteri ekle
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowQuickCustomerForm(false)} 
                  className="p-3 bg-white text-slate-500 rounded-full hover:bg-rose-500 hover:text-white transition-all shadow-sm border border-slate-100"
                >
                  <X size={20}/>
                </button>
              </div>

              <div className="p-6 md:p-8 space-y-6">
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.target as HTMLFormElement);
                  const custId = `cust_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
                  const newCust: any = { 
                      id: custId, 
                      fullName: fd.get('name'), 
                      phone: fd.get('phone'), 
                      tcNo: '', 
                      tier: MembershipTier.BRONZE, 
                      branchId: 'b1', 
                      dna: { 
                          spendingPattern: 50, 
                          churnRisk: 10, 
                          packagePropensity: 50, 
                          luxuryTrendScore: 50, 
                          nextVisitPrediction: '', 
                          loyaltyPuan: 100, 
                          totalSpent: 0 
                      }, 
                      packages: [], 
                      history: [], 
                      consentSigned: false, 
                      signedDocuments: [], 
                      preferences: { music: '', drink: '', notes: '' }, 
                      bodyAnalysis: [], 
                      gallery: [], 
                      specialPriceList: {}, 
                      loyaltyStamps: { skinCare: 0, nail: 0 }, 
                      dietPassword: '',
                      birthDate: '',
                      gender: 'OTHER',
                      occupation: '',
                      email: '',
                      address: '',
                      instagram: '',
                      medicalHistory: {
                          allergies: [],
                          skinConditions: [],
                          medications: [],
                          notes: ''
                      }
                  };
                  addCustomer(newCust);
                  setNewApp(prev => ({ ...prev, customerId: custId }));
                  setShowQuickCustomerForm(false);
                  showToast("Müşteri hızlı kayıt ile eklendi!", "SUCCESS");
                }} className="space-y-6">
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Ad Soyad</label>
                    <input name="name" placeholder="Müşteri Adı Soyadı" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-emerald-500 focus:bg-white transition-all shadow-inner" required autoFocus/>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest ml-1">Telefon Gsm</label>
                    <input name="phone" placeholder="05XX XXX XX XX" className="w-full p-4 bg-slate-50 border-2 border-transparent rounded-2xl font-bold text-sm outline-none focus:border-emerald-500 focus:bg-white transition-all shadow-inner font-mono" required />
                  </div>

                  <button type="submit" className="w-full py-5 bg-emerald-500 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-emerald-600 transition-all flex justify-center items-center gap-2 shadow-xl shadow-emerald-500/20 mt-4">
                      Kaydet & Randevuya Aktar <Zap size={18} />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Randevu Ekleme Modalı */}
      {showForm && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
          <div className="bg-white text-slate-900 w-full max-w-xl rounded-[3rem] p-10 shadow-3xl animate-in zoom-in-95">
            <div className="flex justify-between items-center mb-10">
              <h3 className="text-2xl font-black italic">Randevu Oluştur</h3>
              <button onClick={() => setShowForm(false)} className="p-2 hover:bg-slate-100 rounded-full"><X /></button>
            </div>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-[10px] font-black uppercase text-slate-400 block">Müşteri Seç</label>
                  <button type="button" onClick={() => setShowQuickCustomerForm(true)} className="flex items-center gap-1 text-[10px] font-black uppercase text-emerald-500 hover:text-emerald-600 transition-colors">
                    <Zap size={12} /> Hızlı Kayıt
                  </button>
                </div>
                <select value={newApp.customerId} onChange={e => setNewApp({...newApp, customerId: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 font-bold outline-none focus:border-slate-900 transition-all">
                  <option value="">Seçiniz...</option>
                  {customers.map(c => <option key={c.id} value={c.id}>{c.fullName}</option>)}
                </select>
                {newApp.customerId && (() => {
                    const c = customers.find(cust => cust.id === newApp.customerId);
                    const activePkgs = c?.packages?.filter(p => p.remainingSessions > 0) || [];
                    const rewards = []; // TODO: Calculate rewards based on rules
                    
                    return (
                        <div className="mt-2 space-y-2">
                            {activePkgs.length > 0 && (
                                <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                                    <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-1">Aktif Paketler</p>
                                    {activePkgs.map(p => (
                                        <div key={p.id} className="text-xs font-bold text-indigo-900 flex justify-between">
                                            <span>{p.name}</span>
                                            <span>{p.remainingSessions} Seans Kaldı</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                            {c?.loyaltyStamps && (
                                <div className="bg-amber-50 p-3 rounded-xl border border-amber-100 flex gap-4">
                                    <div>
                                        <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Cilt Puan</p>
                                        <p className="text-sm font-black text-amber-900">{c.loyaltyStamps.skinCare || 0}</p>
                                    </div>
                                    <div>
                                        <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Tırnak Puan</p>
                                        <p className="text-sm font-black text-amber-900">{c.loyaltyStamps.nail || 0}</p>
                                    </div>
                                    {c.loyaltyStamps.diet && (
                                        <div>
                                            <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest">Diyet Puan</p>
                                            <p className="text-sm font-black text-amber-900">{c.loyaltyStamps.diet || 0}</p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })()}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block">Hizmet</label>
                  <select value={newApp.serviceId} onChange={e => setNewApp({...newApp, serviceId: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 font-bold outline-none focus:border-slate-900 transition-all">
                    <option value="">Seçiniz...</option>
                    {Array.from(new Set(services.map(s => s.category))).map(cat => (
                        <optgroup key={cat} label={cat}>
                            {services.filter(s => s.category === cat).map(s => (
                                <option key={s.id} value={s.id}>{s.name} ({s.duration} dk) - {s.price} TL</option>
                            ))}
                        </optgroup>
                    ))}
                  </select>
                  
                  {/* AI SMART UPSELL */}
                  <AnimatePresence>
                    {loadingUpsell && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 flex items-center gap-2 text-[10px] font-bold text-indigo-500 italic">
                        <Sparkles className="animate-pulse" size={14}/> AI Öneri Hazırlıyor...
                      </motion.div>
                    )}
                    {upsell && !loadingUpsell && (
                      <motion.div 
                        initial={{ opacity: 0, y: -10 }} 
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 p-4 bg-indigo-50 border border-indigo-100 rounded-2xl relative overflow-hidden group"
                      >
                        <div className="absolute top-0 right-0 p-2 bg-indigo-500 text-white rounded-bl-xl text-[8px] font-black tracking-widest">AI ÖNERİSİ</div>
                        <div className="flex items-start gap-3">
                          <div className="p-2 bg-white rounded-lg text-indigo-500 shadow-sm"><Zap size={16}/></div>
                          <div>
                            <p className="text-[11px] font-black text-indigo-900 italic mb-1">"{upsell.pitch}"</p>
                            <p className="text-[9px] font-bold text-indigo-400 uppercase tracking-widest">{upsell.reason}</p>
                            <button 
                              onClick={() => {
                                setNewApp({ ...newApp, serviceId: upsell.serviceId });
                                setUpsell(null);
                              }}
                              className="mt-3 text-[9px] font-black text-indigo-600 hover:text-indigo-800 underline underline-offset-4"
                            >
                              ÖNERİLEN HİZMETE GEÇ
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block">Uzman</label>
                  <select value={newApp.staffId} onChange={e => setNewApp({...newApp, staffId: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 font-bold outline-none focus:border-slate-900 transition-all">
                    <option value="">Seçiniz...</option>
                    {staff.map(st => <option key={st.id} value={st.id}>{st.name}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block">Tarih</label>
                  <input type="date" value={newApp.date} onChange={e => setNewApp({...newApp, date: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 font-bold outline-none focus:border-slate-900 transition-all" />
                </div>
                <div>
                  <label className="text-[10px] font-black uppercase text-slate-400 mb-2 block">Saat</label>
                  <input type="time" value={newApp.time} onChange={e => setNewApp({...newApp, time: e.target.value})} className="w-full p-4 bg-slate-50 rounded-2xl border border-slate-200 font-bold outline-none focus:border-slate-900 transition-all" />
                </div>
              </div>

              <div className="p-6 bg-amber-50 rounded-[2rem] border border-amber-100">
                 <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                       <Zap size={18} className="text-amber-500" />
                       <span className="text-xs font-black italic">VIP Depozito Ayarı</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" checked={newApp.depositPaid} onChange={e => setNewApp({...newApp, depositPaid: e.target.checked})} className="sr-only peer" />
                      <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                      <span className="ml-3 text-[10px] font-black uppercase text-slate-500">Ödendi</span>
                    </label>
                 </div>
                 <div className="flex items-center gap-4">
                    <div className="flex-1">
                       <input 
                          type="number" 
                          placeholder="Depozito Tutarı (TL)" 
                          value={newApp.depositAmount || ''} 
                          onChange={e => setNewApp({...newApp, depositAmount: Number(e.target.value)})}
                          className="w-full p-4 bg-white rounded-xl border border-amber-200 font-bold outline-none focus:border-amber-500 transition-all text-sm"
                       />
                    </div>
                    <p className="text-[10px] text-amber-600 font-medium leading-tight max-w-[150px]">
                       VIP randevularda gelmeme riskine karşı ön ödeme tutarı girin.
                    </p>
                 </div>
              </div>

              <button onClick={handleAdd} className="w-full py-5 bg-slate-900 text-white rounded-2xl font-black text-lg hover:bg-black transition-all shadow-xl">Randevuyu Kaydet</button>
            </div>
          </div>
        </div>
      )}
      {/* AI Optimization Modal */}
      {showOptimization && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4">
            <div className="bg-white w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-[3rem] p-10 shadow-3xl animate-in zoom-in-95 relative">
                <button onClick={() => setShowOptimization(false)} className="absolute top-8 right-8 p-4 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors"><X /></button>
                
                <div className="flex items-center gap-4 mb-8">
                    <div className="p-4 bg-amber-50 text-amber-500 rounded-2xl"><Sparkles size={32} /></div>
                    <div>
                        <h3 className="text-3xl font-black italic tracking-tight">AI Randevu Optimizasyonu</h3>
                        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">GEMINI 3 PRO ANALYTICS</p>
                    </div>
                </div>

                {isOptimizing ? (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="w-20 h-20 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin mb-6"></div>
                        <h4 className="text-xl font-black text-slate-900">Veriler Analiz Ediliyor...</h4>
                        <p className="text-slate-500 mt-2">Geçmiş randevular, personel performansı ve müşteri tercihleri işleniyor.</p>
                    </div>
                ) : optimizationResult ? (
                    <div className="space-y-8">
                        {/* 1. Peak Hours & Popular Services */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                                <h4 className="flex items-center gap-3 font-black text-slate-900 mb-6 text-lg"><Clock size={20} className="text-rose-500"/> Yoğun Saatler (Peak Hours)</h4>
                                <div className="space-y-3">
                                    {optimizationResult.peakHours?.map((p: any, i: number) => (
                                        <div key={i} className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                                            <span className="font-bold text-slate-700">{p.day} - {p.hour}</span>
                                            <span className="text-[10px] font-black bg-rose-100 text-rose-600 px-3 py-1 rounded-lg uppercase tracking-wider">{p.intensity}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                            <div className="bg-slate-50 p-8 rounded-[2.5rem] border border-slate-100">
                                <h4 className="flex items-center gap-3 font-black text-slate-900 mb-6 text-lg"><TrendingUp size={20} className="text-emerald-500"/> Popüler Hizmetler</h4>
                                <div className="space-y-3">
                                    {optimizationResult.popularServices?.map((s: any, i: number) => (
                                        <div key={i} className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                                            <span className="font-bold text-slate-700">{s.serviceName}</span>
                                            <span className="text-sm font-black text-emerald-600">%{s.percentage}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* 2. Strategic Suggestions */}
                        <div className="bg-indigo-50 p-10 rounded-[3rem] border border-indigo-100 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-10 opacity-5"><Zap size={120}/></div>
                            <h4 className="flex items-center gap-3 font-black text-indigo-900 mb-6 text-xl relative z-10"><Zap size={24} className="text-indigo-600"/> Stratejik Öneriler</h4>
                            <ul className="space-y-4 relative z-10">
                                {optimizationResult.strategicSuggestions?.map((s: string, i: number) => (
                                    <li key={i} className="flex gap-4 items-start bg-white/60 p-4 rounded-2xl backdrop-blur-sm">
                                        <div className="mt-1 min-w-[20px]"><CheckCircle2 size={20} className="text-indigo-500"/></div>
                                        <p className="text-indigo-900 font-medium leading-relaxed">{s}</p>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* 3. Optimized Schedule Proposal */}
                        <div>
                            <h4 className="font-black text-slate-900 mb-6 text-2xl italic tracking-tight">Önerilen Program Akışı</h4>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {optimizationResult.optimizedScheduleProposal?.map((item: any, i: number) => (
                                    <div key={i} className="bg-white border border-slate-200 p-8 rounded-[2.5rem] hover:shadow-xl transition-all group hover:-translate-y-1 duration-300">
                                        <div className="flex justify-between items-center mb-4">
                                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{item.day}</span>
                                            <span className="text-xs font-black text-slate-900 bg-slate-100 px-3 py-1 rounded-lg">{item.hour}</span>
                                        </div>
                                        <h5 className="font-black text-slate-800 mb-3 text-lg group-hover:text-indigo-600 transition-colors">{item.focus}</h5>
                                        <p className="text-xs text-slate-500 leading-relaxed font-medium">{item.reason}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-20 text-slate-400">
                        <p>Analiz sonucu bulunamadı.</p>
                    </div>
                )}
            </div>
        </div>
      )}
    </div>
  );
};
