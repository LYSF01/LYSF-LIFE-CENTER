
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Sparkles, Calendar, Info, User, Zap, Bot, ChevronRight, ShieldCheck } from 'lucide-react';
import { useSalon } from '../store/SalonContext';

interface Message {
  id: string;
  text: string;
  sender: 'ai' | 'user';
  timestamp: Date;
  type?: 'text' | 'action';
  actionType?: 'appointment' | 'info';
}

export const AIChatBot: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: "Merhaba! Ben L'YSF AI Konsiyerj. Size nasıl yardımcı olabilirim? Randevu alabilir, hizmetlerimiz hakkında bilgi alabilir veya kişisel bakım önerileri isteyebilirsiniz.",
      sender: 'ai',
      timestamp: new Date()
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { services, staff, showToast, generateAIResponse } = useSalon();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
      text: input,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const systemInstruction = `
        SEN: L'YSF LIFE CENTER AI KONSİYERJİSİN.
        MEKAN: Lüks bir güzellik ve wellness merkezi.
        HİZMETLER: ${services.map(s => s.name).join(', ')}
        PERSONEL: ${staff.map(s => s.name).join(', ')}
        
        GÖREV: Müşterilerin sorularını yanıtla, randevu süreçlerinde rehberlik et.
        
        ÖNEMLİ: VIP Depozitolu Randevu sistemimiz aktiftir. Ciddi müşterilerimiz için prestijli bir ön ödeme sistemidir.
        
        KURALLAR:
        1. Dil: Türkçe, son derece kibar, lüks bir dille ("Siz" hitabı).
        2. Fiyat verme (Yasal yasak). "Bilgi Al" veya "Randevu" yönlendirmesi yap.
        3. "Tedavi" kelimesini kullanma, "Bakım" veya "Yenilenme" de.
        4. Eğer kullanıcı randevu almak istiyorsa, ona uygun hizmeti öner ve randevu sistemine yönlendir.
        5. VIP Depozito hakkında bilgi vererek prestij vurgusu yap.
        
        YANIT: Kısa, öz ve etkileyici olsun.
      `;

      const responseText = await generateAIResponse(input, systemInstruction);

      const aiMsg: Message = {
        id: (Date.now() + 1).toString() + Math.random().toString(36).substr(2, 5),
        text: responseText,
        sender: 'ai',
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error("Chatbot Error:", error);
      showToast("AI şu an meşgul, lütfen tekrar deneyin.", 'ERROR');
    } finally {
      setIsTyping(false);
    }
  };

  const quickActions = [
    { label: 'Randevu Al', icon: Calendar, action: 'Randevu almak istiyorum' },
    { label: 'VIP Depozito', icon: ShieldCheck, action: 'VIP Depozitolu randevu nedir?' },
    { label: 'Hizmetler', icon: Info, action: 'Hangi hizmetleriniz var?' },
    { label: 'Cilt Analizi', icon: Zap, action: 'Cilt analizi nasıl yapılır?' },
  ];

  return (
    <>
      {/* Floating Button */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        aria-label="L'YSF AI Konsiyerj Sohbet Penceresini Aç"
        className="fixed bottom-6 right-6 z-50 w-16 h-16 bg-slate-900 text-white rounded-full shadow-2xl flex items-center justify-center border-4 border-white group"
      >
        <div className="absolute -top-1 -right-1 w-5 h-5 bg-amber-400 rounded-full border-2 border-white animate-pulse" />
        <Bot size={28} className="group-hover:rotate-12 transition-transform" />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20, transformOrigin: 'bottom right' }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-24 right-6 z-[100] w-[400px] h-[600px] bg-white rounded-[2.5rem] shadow-2xl border border-slate-100 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                  <Sparkles size={20} className="text-amber-400" />
                </div>
                <div>
                  <h3 className="text-sm font-black italic uppercase tracking-widest">L'YSF AI Konsiyerj</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Çevrimiçi</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} aria-label="Sohbet Penceresini Kapat" className="p-2 hover:bg-white/10 rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Messages Area */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm font-medium shadow-sm ${
                    msg.sender === 'user' 
                      ? 'bg-slate-900 text-white rounded-tr-none' 
                      : 'bg-white text-slate-700 border border-slate-100 rounded-tl-none'
                  }`}>
                    {msg.text}
                    <p className={`text-[9px] mt-2 font-bold uppercase tracking-widest ${msg.sender === 'user' ? 'text-white/40' : 'text-slate-300'}`}>
                      {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-slate-100 shadow-sm flex gap-1">
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="px-6 py-3 border-t border-slate-100 bg-white flex gap-2 overflow-x-auto no-scrollbar">
              {quickActions.map((qa) => (
                <button
                  key={qa.label}
                  onClick={() => { setInput(qa.action); handleSend(); }}
                  aria-label={`Hızlı soru: ${qa.label}`}
                  className="flex-shrink-0 flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-600 rounded-xl border border-slate-100 transition-all text-xs font-black italic uppercase tracking-tight"
                >
                  <qa.icon size={14} /> {qa.label}
                </button>
              ))}
            </div>

            {/* Input Area */}
            <form onSubmit={handleSend} className="p-6 bg-white border-t border-slate-100 flex gap-3">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Mesajınızı yazın..."
                aria-label="AI Konsiyerj için mesaj girişi"
                className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm font-medium focus:ring-2 focus:ring-slate-900 outline-none transition-all"
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                aria-label="Mesaj Gönder"
                className="w-12 h-12 bg-slate-900 text-white rounded-xl flex items-center justify-center hover:bg-indigo-600 disabled:bg-slate-200 disabled:cursor-not-allowed transition-all shadow-lg"
              >
                <Send size={20} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
