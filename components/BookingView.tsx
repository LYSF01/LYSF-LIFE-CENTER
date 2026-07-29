import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useSalon } from '../store/SalonContext';
import { Service, Staff, Appointment } from '../types';
import { 
  Calendar, 
  Clock, 
  User, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Scissors, 
  Clipboard, 
  Star,
  ArrowRight,
  ShieldCheck,
  CreditCard
} from 'lucide-react';

export const BookingView: React.FC = () => {
  const { services, staff, appointments, addAppointment, currentUser, showToast } = useSalon();
  const [step, setStep] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedPractitioner, setSelectedPractitioner] = useState<Staff | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const categories = [
    { id: 'SKIN_CARE', name: 'Cilt Bakımı', icon: <Sparkles className="w-5 h-5" />, desc: 'Profesyonel cilt yenileme' },
    { id: 'NAIL', name: 'Protez Tırnak', icon: <Scissors className="w-5 h-5" />, desc: 'Estetik el & ayak bakımı' },
    { id: 'DIET', name: 'Diyetisyen', icon: <Clipboard className="w-5 h-5" />, desc: 'Kişiye özel beslenme' }
  ];

  const filteredServices = services.filter(s => s.category === selectedCategory);
  
  // Only show practitioners that have availability for the selected category
  const filteredPractitioners = staff.filter(s => s.specialty === selectedCategory);

  const getAvailableSlots = () => {
    if (!selectedPractitioner) return [];
    const [year, month, dayStr] = selectedDate.split('-').map(Number);
    const dateObj = new Date(year, month - 1, dayStr);
    const dayOfWeek = dateObj.getDay();
    const dayAvail = selectedPractitioner.availability?.find(a => a.day === dayOfWeek);
    
    if (!dayAvail) return [];
    
    // Filter out already booked slots
    const takenSlots = appointments
      .filter(a => a.staffId === selectedPractitioner.id && a.date === selectedDate && a.status !== 'CANCELLED')
      .map(a => a.time);
      
    return dayAvail.slots.filter(s => !takenSlots.includes(s));
  };

  const handleBookingConfirm = () => {
    if (!selectedService || !selectedPractitioner || !selectedTime) return;

    const newApp: Appointment = {
      id: `app_${Date.now()}`,
      customerId: currentUser?.uid || 'guest_user',
      serviceId: selectedService.id,
      staffId: selectedPractitioner.id,
      date: selectedDate,
      time: selectedTime,
      status: 'PENDING',
      reminderSent: false,
      notes: notes,
      price: selectedService.price,
      pointsToEarn: selectedService.pointsToEarn || Math.floor(selectedService.price * 0.05),
      active: true
    };

    addAppointment(newApp);
    
    // Also add to loyalty for demo if we want immediate feedback
    // In a real app, this happens after appointment is COMPLETED
    
    showToast('Randevunuz başarıyla oluşturuldu! Onay mesajı en kısa sürede iletilecektir.', 'SUCCESS');
    setStep(5); // Success step
  };

  const renderStep = () => {
    switch(step) {
      case 1:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-['Unbounded'] font-bold text-white uppercase tracking-tighter">Hizmet Seçimi</h2>
              <p className="text-white/40 text-sm font-medium uppercase tracking-widest">İhtiyacınız olan kategoriyi belirleyin</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => { setSelectedCategory(cat.id); setStep(2); }}
                  className="group relative p-8 bg-white/5 border border-white/10 rounded-[2.5rem] hover:bg-white/10 hover:border-[#c5a059]/30 transition-all duration-500 text-left overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-100 group-hover:scale-125 transition-all duration-700 text-[#c5a059]">
                    {cat.icon}
                  </div>
                  <div className="w-12 h-12 bg-[#c5a059]/10 rounded-2xl flex items-center justify-center text-[#c5a059] mb-6 group-hover:scale-110 transition-transform">
                    {cat.icon}
                  </div>
                  <h3 className="text-xl font-['Unbounded'] font-bold text-white mb-2 uppercase tracking-tighter">{cat.name}</h3>
                  <p className="text-white/40 text-xs font-medium tracking-widest uppercase">{cat.desc}</p>
                  <div className="mt-8 flex items-center gap-2 text-[#c5a059] font-black text-[10px] uppercase tracking-[0.2em] opacity-0 group-hover:opacity-100 translate-x-[-10px] group-hover:translate-x-0 transition-all shadow-glow">
                    SEÇ <ArrowRight size={14} />
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
             <button onClick={() => setStep(1)} className="flex items-center gap-2 text-white/40 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all">
               <ChevronLeft size={16} /> Geri Dön
             </button>
             <div className="text-center space-y-2">
              <h2 className="text-3xl font-['Unbounded'] font-bold text-white uppercase tracking-tighter">
                {categories.find(c => c.id === selectedCategory)?.name}
              </h2>
              <p className="text-white/40 text-sm font-medium uppercase tracking-widest">Sizin için en uygun işlemi seçin</p>
            </div>
            <div className="grid grid-cols-1 gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {filteredServices.map((service) => (
                <button
                  key={service.id}
                  onClick={() => { setSelectedService(service); setStep(3); }}
                  className="group flex items-center justify-between p-6 bg-white/5 border border-white/5 rounded-3xl hover:bg-white/10 hover:border-[#c5a059]/20 transition-all text-left"
                >
                  <div className="space-y-2">
                    <h4 className="text-lg font-bold text-white uppercase tracking-tight">{service.name}</h4>
                    <p className="text-white/30 text-[10px] font-medium tracking-wider uppercase max-w-lg">{service.description}</p>
                    <div className="flex items-center gap-4 text-white/50 text-[10px] font-black uppercase tracking-widest">
                       <span className="flex items-center gap-1.5"><Clock size={12} className="text-[#c5a059]" /> {service.duration} Dakika</span>
                       <span className="px-2 py-0.5 bg-[#c5a059]/10 text-[#c5a059] rounded">+ {(service.price * 0.05).toFixed(0)} Puan</span>
                    </div>
                  </div>
                  <div className="text-right space-y-2">
                    <div className="text-xl font-['Unbounded'] font-bold text-[#c5a059]">{service.price}₺</div>
                    <div className="text-[9px] font-black text-white/20 uppercase tracking-[0.2em] group-hover:text-white/40 transition-all">RANDEVU AL</div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        );
      case 3:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
             <button onClick={() => setStep(2)} className="flex items-center gap-2 text-white/40 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all">
               <ChevronLeft size={16} /> Geri Dön
             </button>
             <div className="text-center space-y-2">
              <h2 className="text-3xl font-['Unbounded'] font-bold text-white uppercase tracking-tighter">Uzman & Tarih</h2>
              <p className="text-white/40 text-sm font-medium uppercase tracking-widest">Ritüelinize eşlik edecek ismi seçin</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
               {/* Practitioners */}
               <div className="space-y-6">
                 <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#c5a059]">Uzmanlarımız</h4>
                 <div className="grid grid-cols-1 gap-4">
                   {filteredPractitioners.map((pract) => (
                     <button
                       key={pract.id}
                       onClick={() => setSelectedPractitioner(pract)}
                       className={`flex items-center gap-5 p-5 rounded-3xl border transition-all text-left ${selectedPractitioner?.id === pract.id ? 'bg-[#c5a059]/10 border-[#c5a059]' : 'bg-white/5 border-white/5 hover:bg-white/10'}`}
                     >
                        <div className="w-14 h-14 rounded-2xl bg-white/10 overflow-hidden flex items-center justify-center text-white/20">
                          {pract.avatar ? <img src={pract.avatar} alt={pract.name} className="w-full h-full object-cover" /> : <User size={28} />}
                        </div>
                        <div>
                          <h5 className="font-bold text-white uppercase tracking-tight">{pract.name}</h5>
                          <p className="text-white/40 text-[10px] font-medium tracking-widest uppercase">{pract.role}</p>
                          <div className="flex items-center gap-1 mt-1">
                            {[1,2,3,4,5].map(i => <Star key={i} size={10} className={i <= 5 ? 'text-[#c5a059] fill-[#c5a059]' : 'text-white/10'} />)}
                            <span className="text-[9px] text-white/30 ml-2">(120+ Görüş)</span>
                          </div>
                        </div>
                     </button>
                   ))}
                 </div>
               </div>

               {/* Date & Time */}
               <div className="space-y-8">
                 <div className="space-y-4">
                   <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#c5a059]">Tarih Seçimi</h4>
                   <input 
                    type="date" 
                    value={selectedDate}
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => { setSelectedDate(e.target.value); setSelectedTime(null); }}
                    className="w-full p-5 bg-white/5 border border-white/10 rounded-2xl text-white font-bold outline-none focus:border-[#c5a059]/50 transition-all appearance-none"
                   />
                 </div>

                 <div className="space-y-4">
                   <h4 className="text-[10px] font-black uppercase tracking-[0.3em] text-[#c5a059]">Saat Seçimi</h4>
                   {selectedPractitioner ? (
                     <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                       {getAvailableSlots().length > 0 ? getAvailableSlots().map((slot) => (
                         <button
                           key={slot}
                           onClick={() => setSelectedTime(slot)}
                           className={`p-4 rounded-xl text-[11px] font-black transition-all border ${selectedTime === slot ? 'bg-[#c5a059] text-black border-[#c5a059]' : 'bg-white/5 text-white/50 border-white/5 hover:border-white/20 hover:text-white'}`}
                         >
                           {slot}
                         </button>
                       )) : (
                         <div className="col-span-full p-8 text-center text-white/20 text-[10px] font-bold uppercase tracking-widest bg-white/5 rounded-2xl border border-white/5">
                           Bu tarih için müsaitlik bulunamadı
                         </div>
                       )}
                     </div>
                   ) : (
                     <div className="p-8 text-center text-white/20 text-[10px] font-bold uppercase tracking-widest bg-white/5 rounded-2xl border border-white/5">
                       Önce bir uzman seçmelisiniz
                     </div>
                   )}
                 </div>
               </div>
            </div>

            <div className="pt-8 border-t border-white/5 flex justify-end">
               <button
                 disabled={!selectedPractitioner || !selectedTime}
                 onClick={() => setStep(4)}
                 className="px-12 py-5 bg-white text-black hover:bg-[#c5a059] disabled:opacity-30 disabled:cursor-not-allowed transition-all rounded-[2rem] font-['Unbounded'] font-bold text-xs uppercase tracking-tighter flex items-center gap-3"
               >
                 Özet ve Onay <ChevronRight size={18} />
               </button>
            </div>
          </div>
        );
      case 4:
        return (
          <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-500">
             <button onClick={() => setStep(3)} className="flex items-center gap-2 text-white/40 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all">
               <ChevronLeft size={16} /> Geri Dön
             </button>
             <div className="text-center space-y-2">
              <h2 className="text-3xl font-['Unbounded'] font-bold text-white uppercase tracking-tighter">Onaylama</h2>
              <p className="text-white/40 text-sm font-medium uppercase tracking-widest">Randevu detaylarını kontrol edin</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
               <div className="lg:col-span-8 space-y-6">
                 <div className="p-10 bg-white/5 border border-white/5 rounded-[2.5rem] space-y-10">
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                     <div className="space-y-4">
                       <label className="text-[10px] font-black text-[#c5a059] uppercase tracking-[0.3em]">Hizmet</label>
                       <p className="text-2xl font-['Unbounded'] font-bold text-white uppercase tracking-tighter">{selectedService?.name}</p>
                       <p className="text-white/40 text-xs font-medium tracking-wide leading-relaxed">{selectedService?.description}</p>
                     </div>
                     <div className="space-y-4">
                       <label className="text-[10px] font-black text-[#c5a059] uppercase tracking-[0.3em]">Takvim</label>
                       <div className="flex items-center gap-4 text-white">
                         <Calendar className="text-[#c5a059]" />
                         <span className="text-lg font-bold">{new Date(selectedDate).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                       </div>
                       <div className="flex items-center gap-4 text-white">
                         <Clock className="text-[#c5a059]" />
                         <span className="text-lg font-bold">Saat: {selectedTime}</span>
                       </div>
                     </div>
                   </div>

                   <div className="pt-10 border-t border-white/5 flex items-center gap-6">
                      <div className="w-16 h-16 rounded-2xl bg-[#c5a059]/10 flex items-center justify-center">
                         <User className="text-[#c5a059]" size={32} />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-[#c5a059] uppercase tracking-[0.3em] mb-1">Eşlik Edecek Uzman</p>
                        <h4 className="text-xl font-bold text-white uppercase">{selectedPractitioner?.name}</h4>
                      </div>
                   </div>

                   <div className="space-y-4">
                      <label className="text-[10px] font-black text-white/30 uppercase tracking-[0.3em]">Varsa Ekstra Notlarınız</label>
                      <textarea 
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Uygulama öncesi bilmemiz gereken detayları buraya yazabilirsiniz..."
                        className="w-full h-32 p-6 bg-white/5 border border-white/5 rounded-3xl text-white text-sm outline-none focus:border-[#c5a059]/30 transition-all resize-none"
                      />
                   </div>
                 </div>
               </div>

               <div className="lg:col-span-4 space-y-6">
                  <div className="bg-[#c5a059] p-10 rounded-[2.5rem] text-black space-y-8">
                     <h3 className="text-xl font-['Unbounded'] font-black uppercase tracking-tighter">Ödeme Özeti</h3>
                     <div className="space-y-4">
                        <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest opacity-60">
                           <span>Hizmet Bedeli</span>
                           <span>{selectedService?.price}₺</span>
                        </div>
                        <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest opacity-60">
                           <span>VIP Servis</span>
                           <span>ÜCRETSİZ</span>
                        </div>
                        <div className="pt-4 border-t border-black/10 flex justify-between items-center font-['Unbounded'] font-black text-2xl tracking-tighter">
                           <span>TOPLAM</span>
                           <span>{selectedService?.price}₺</span>
                        </div>
                     </div>
                     
                     <div className="bg-black/5 p-5 rounded-2xl space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest">
                           <Sparkles size={14} /> Kazanılacak Aura Puan
                        </div>
                        <p className="text-xl font-black">{Math.floor((selectedService?.price || 0) * 0.05)} L'YSF Puan</p>
                     </div>

                     <button
                       onClick={handleBookingConfirm}
                       className="w-full py-6 bg-black text-white hover:bg-white hover:text-black transition-all rounded-3xl font-['Unbounded'] font-bold text-xs uppercase tracking-tighter shadow-2xl shadow-black/20"
                     >
                       ŞİMDİ REZERVE ET
                     </button>
                  </div>

                  <div className="p-8 bg-white/5 border border-white/5 rounded-[2.5rem] space-y-4">
                     <div className="flex items-center gap-3 text-[#c5a059]">
                       <ShieldCheck size={20} />
                       <span className="text-[10px] font-black uppercase tracking-[0.2em]">Güvenli Rezervasyon</span>
                     </div>
                     <p className="text-[10px] text-white/30 font-medium leading-relaxed uppercase tracking-widest">
                       Verileriniz KVKK uyumlu sunucularımızda şifrelenerek saklanmaktadır. Rezervasyonunuz VIP concierge ekibimiz tarafından onaylanacaktır.
                     </p>
                  </div>
               </div>
            </div>
          </div>
        );
      case 5:
        return (
          <div className="flex flex-col items-center justify-center py-20 space-y-8 animate-in zoom-in duration-500">
            <div className="w-32 h-32 bg-[#c5a059]/10 rounded-[3rem] flex items-center justify-center text-[#c5a059]">
               <motion.div
                 initial={{ scale: 0 }}
                 animate={{ scale: 1 }}
                 transition={{ type: 'spring', damping: 12 }}
               >
                 <Check size={64} strokeWidth={3} />
               </motion.div>
            </div>
            <div className="text-center space-y-4">
               <h2 className="text-4xl font-['Unbounded'] font-bold text-white uppercase tracking-tighter">Mükemmel Seçim.</h2>
               <p className="text-white/40 text-sm font-medium uppercase tracking-widest max-w-sm mx-auto leading-relaxed">
                 Randevu talebiniz alındı. En kısa sürede sizinle iletişime geçerek teyit sağlayacağız. Yenilenmeye hazır mısınız?
               </p>
            </div>
            <button
               onClick={() => { setStep(1); setSelectedService(null); setSelectedPractitioner(null); setSelectedTime(null); }}
               className="px-12 py-5 bg-white/5 border border-white/10 text-white hover:bg-[#c5a059] hover:text-black transition-all rounded-[2rem] font-['Unbounded'] font-bold text-xs uppercase tracking-tighter"
            >
              YENİ RANDEVU
            </button>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <section className="relative py-32 px-8 min-h-screen bg-[#050505] overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-[#c5a059]/5 blur-[120px]" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[#c5a059]/3 blur-[150px]" />
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {step < 5 && (
          <div className="flex justify-center mb-16 px-4">
            <div className="flex items-center gap-4 w-full max-w-lg">
              {[1, 2, 3, 4].map((i) => (
                <React.Fragment key={i}>
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-xs transition-all duration-500 ${step >= i ? 'bg-[#c5a059] text-black shadow-lg shadow-[#c5a059]/30' : 'bg-white/5 text-white/20 border border-white/5'}`}>
                    {step > i ? <Check size={16} /> : i}
                  </div>
                  {i < 4 && <div className={`h-[2px] flex-1 transition-all duration-500 ${step > i ? 'bg-[#c5a059]' : 'bg-white/5'}`} />}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ type: 'spring', damping: 15 }}
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
