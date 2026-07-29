
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Sparkles, Bot, User } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const AIConcierge: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{ role: 'user' | 'ai'; text: string }[]>([
    { role: 'ai', text: "Merhaba! Ben L'YSF VIP Concierge. Size nasıl yardımcı olabilirim? Randevu, hizmetlerimiz veya size özel öneriler hakkında konuşabiliriz." }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [
          { role: "user", parts: [{ text: `Sen L'YSF VIP Life Center'ın özel yapay zeka asistanısın. 
          L'YSF, lüks, estetik, wellness ve longevity odaklı bir VIP merkezidir.
          Hizmetlerimiz: Medikal Estetik, Wellness & Spa, Longevity Protokolleri, Kişisel Bakım.
          Üslubun: Çok nazik, profesyonel, lüks bir dil kullanan ve çözüm odaklı.
          Kullanıcı sorusu: ${userMessage}` }] }
        ],
        config: {
          systemInstruction: "Sen L'YSF VIP Life Center'ın lüks concierge asistanısın. Müşterilere en üst düzeyde nezaketle hizmet ver.",
          temperature: 0.7,
        }
      });

      const aiText = response.text || "Üzgünüm, şu an bağlantı kuramıyorum. Lütfen WhatsApp VIP hattımızdan bize ulaşın.";
      setMessages(prev => [...prev, { role: 'ai', text: aiText }]);
    } catch (error) {
      console.error("AI Error:", error);
      setMessages(prev => [...prev, { role: 'ai', text: "Şu an size yardımcı olamıyorum, ancak WhatsApp hattımız her zaman aktif!" }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-50 w-16 h-16 bg-[#c5a059] rounded-full flex items-center justify-center shadow-2xl shadow-[#c5a059]/40 border border-white/20"
      >
        <Sparkles className="text-black" size={28} />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
            className="fixed bottom-28 right-8 z-50 w-[380px] h-[550px] bg-black/40 border border-white/10 rounded-[2.5rem] shadow-2xl flex flex-col overflow-hidden backdrop-blur-3xl"
          >
            {/* Header */}
            <div className="p-8 bg-white/[0.02] border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#c5a059]/20 to-transparent flex items-center justify-center border border-[#c5a059]/20">
                  <Bot className="text-[#c5a059]" size={24} strokeWidth={1.5} />
                </div>
                <div>
                  <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-white leading-none mb-1.5">VIP Concierge</h3>
                  <div className="flex items-center gap-2">
                    <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
                    <p className="text-[8px] text-white/40 uppercase font-bold tracking-[0.1em]">Online • Personal Assistant</p>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)} 
                className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/20 hover:text-white hover:bg-white/10 transition-all"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-8 space-y-6 scrollbar-hide">
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] p-5 rounded-2xl text-[11px] leading-relaxed tracking-wide ${
                    msg.role === 'user' 
                      ? 'bg-[#c5a059] text-black font-semibold rounded-tr-none shadow-lg shadow-[#c5a059]/10' 
                      : 'bg-white/[0.03] text-white/80 border border-white/5 rounded-tl-none'
                  }`}>
                    {msg.text}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white/[0.02] p-5 rounded-2xl border border-white/5">
                    <div className="flex gap-1.5">
                      <div className="w-1 h-1 bg-[#c5a059]/40 rounded-full animate-bounce" />
                      <div className="w-1 h-1 bg-[#c5a059]/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-1 h-1 bg-[#c5a059]/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-8 bg-white/[0.01] border-t border-white/5">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask your question here..."
                  className="w-full bg-white/[0.03] border border-white/10 rounded-full py-4 px-6 pr-14 text-[11px] text-white placeholder:text-white/20 focus:outline-none focus:border-[#c5a059]/30 focus:bg-white/[0.05] transition-all"
                />
                <button 
                  onClick={handleSend}
                  disabled={isLoading}
                  className="absolute right-2 p-2.5 bg-[#c5a059] rounded-full text-black hover:scale-105 active:scale-95 transition-all disabled:opacity-50 shadow-lg shadow-[#c5a059]/20"
                >
                  <Send size={14} strokeWidth={2} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
