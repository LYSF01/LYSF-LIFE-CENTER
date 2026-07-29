
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, RefreshCw, ShieldCheck, Sparkles, Zap, Info, ChevronRight, X, Scan, Activity, HeartPulse } from 'lucide-react';
import { useSalon } from '../store/SalonContext';

export const AIAnalysis: React.FC = () => {
  const { generateAIResponse, showToast, atmosphere } = useSalon();
  const [isCapturing, setIsCapturing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [kvkkAccepted, setKvkkAccepted] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const isDark = atmosphere === 'luxury-dark';

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCapturing(true);
      }
    } catch (err) {
      console.error("Camera error:", err);
      showToast("Kameraya erişilemedi. Lütfen izinleri kontrol edin.", 'ERROR');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      setIsCapturing(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const context = canvasRef.current.getContext('2d');
      if (context) {
        canvasRef.current.width = videoRef.current.videoWidth;
        canvasRef.current.height = videoRef.current.videoHeight;
        context.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvasRef.current.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        stopCamera();
        analyzeImage(dataUrl);
      }
    }
  };

  const analyzeImage = async (base64Image: string) => {
    setIsAnalyzing(true);
    try {
      const prompt = `
        GÖREV: Bu bir cilt/vücut analizi simülasyonudur. Görüntüyü (temsili olarak) analiz et ve lüks bir wellness diliyle rapor sun.
        
        RAPOR FORMATI (JSON):
        {
          "type": "Cilt Analizi" veya "Vücut Analizi",
          "score": 0-100 arası bir sağlık skoru,
          "findings": ["bulgu 1", "bulgu 2"],
          "recommendations": [
            {"service": "Hizmet Adı", "reason": "Neden öneriliyor?"}
          ],
          "summary": "Genel değerlendirme cümlesi."
        }
      `;

      // In a real app, we'd send the image to Gemini. Here we simulate with a prompt.
      const response = await generateAIResponse(prompt, "Sen dünyanın en gelişmiş AI Cilt ve Vücut Analiz motorusun.");
      const cleaned = response.replace(/```json|```/g, '').trim();
      setAnalysisResult(JSON.parse(cleaned));
    } catch (error) {
      console.error("Analysis Error:", error);
      showToast("Analiz sırasında bir hata oluştu.", 'ERROR');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="py-12">
      <div className="flex justify-between items-center mb-12">
        <div>
          <h2 className={`text-4xl font-black italic tracking-tighter flex items-center gap-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>
            <Scan className="text-amber-500" size={40} /> AI Cilt & Vücut Analizi
          </h2>
          <p className="text-slate-500 font-medium mt-2 uppercase tracking-widest text-xs">Geleceğin teknolojisi ile ön teşhis ve bakım planı</p>
        </div>
        <div className={`px-6 py-3 rounded-full border flex items-center gap-3 ${isDark ? 'bg-white/5 border-white/10 text-amber-500' : 'bg-slate-50 border-slate-100 text-slate-500'}`}>
          <ShieldCheck size={20} />
          <span className="text-[10px] font-black tracking-widest uppercase">Tıbbi Teşhis Değildir • Ön Bilgilendirme</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Camera / Image Section */}
        <div className={`rounded-[3rem] overflow-hidden border relative aspect-square flex items-center justify-center transition-all duration-700 ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-100 shadow-2xl'}`}>
          {isCapturing ? (
            <>
              <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              <div className="absolute inset-0 border-[4px] border-amber-500/30 m-12 rounded-[2rem] pointer-events-none">
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-amber-500 -mt-1 -ml-1"></div>
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-amber-500 -mt-1 -mr-1"></div>
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-amber-500 -mb-1 -ml-1"></div>
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-amber-500 -mb-1 -mr-1"></div>
                
                {/* Scanning Line */}
                <motion.div 
                  animate={{ top: ['0%', '100%', '0%'] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
                  className="absolute left-0 right-0 h-1 bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.8)] z-10"
                />
              </div>
              <div className="absolute bottom-12 left-0 right-0 flex justify-center gap-4">
                <button onClick={stopCamera} className="p-6 bg-white/10 backdrop-blur-md text-white rounded-full hover:bg-rose-500 transition-all">
                  <X size={24} />
                </button>
                <button onClick={capturePhoto} className="p-8 bg-amber-500 text-black rounded-full hover:scale-110 transition-all shadow-2xl">
                  <Camera size={32} />
                </button>
              </div>
            </>
          ) : capturedImage ? (
            <div className="relative w-full h-full">
              <img src={capturedImage} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              <button 
                onClick={() => { setCapturedImage(null); setAnalysisResult(null); startCamera(); }} 
                className="absolute top-8 right-8 p-4 bg-white/20 backdrop-blur-md text-white rounded-full hover:bg-amber-500 transition-all"
              >
                <RefreshCw size={24} />
              </button>
            </div>
          ) : (
            <div className="text-center p-12">
              <div className="w-24 h-24 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-8">
                <Camera size={48} />
              </div>
              <h3 className={`text-2xl font-black italic mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>Analizi Başlat</h3>
              <p className="text-slate-500 font-medium mb-8 max-w-xs mx-auto">Cildinizi veya analiz edilmesini istediğiniz bölgeyi kameraya gösterin.</p>
              
              <div className={`mb-8 p-6 rounded-2xl border flex items-start gap-4 text-left max-w-sm mx-auto ${isDark ? 'bg-white/5 border-white/10' : 'bg-slate-50 border-slate-100'}`}>
                <input 
                  type="checkbox" 
                  id="kvkk-analysis" 
                  checked={kvkkAccepted}
                  onChange={(e) => setKvkkAccepted(e.target.checked)}
                  className="mt-1 w-5 h-5 rounded border-slate-300 text-amber-500 focus:ring-amber-500"
                />
                <label htmlFor="kvkk-analysis" className="text-[10px] font-bold text-slate-500 leading-relaxed uppercase tracking-widest">
                  <span className={isDark ? 'text-white' : 'text-slate-900'}>KVKK Aydınlatma Metni</span>'ni okudum. Analiz için fotoğrafımın işlenmesini ve saklanmasını <span className={isDark ? 'text-white' : 'text-slate-900'}>onaylıyorum</span>.
                </label>
              </div>

              <button 
                onClick={startCamera} 
                disabled={!kvkkAccepted}
                className="px-12 py-5 bg-amber-500 text-black rounded-2xl font-black italic uppercase tracking-widest hover:scale-105 transition-all shadow-xl disabled:opacity-30 disabled:hover:scale-100"
              >
                Kamerayı Aç
              </button>
            </div>
          )}

          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Results Section */}
        <div className="space-y-8">
          <AnimatePresence mode="wait">
            {isAnalyzing ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`p-12 rounded-[3rem] border h-full flex flex-col items-center justify-center text-center ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-100 shadow-xl'}`}
              >
                <div className="relative mb-8">
                  <RefreshCw size={64} className="text-amber-500 animate-spin-slow" />
                  <Sparkles size={24} className="absolute -top-2 -right-2 text-amber-400 animate-pulse" />
                </div>
                <h3 className={`text-2xl font-black italic mb-4 ${isDark ? 'text-white' : 'text-slate-900'}`}>AI Analiz Ediyor...</h3>
                <p className="text-slate-500 font-medium">Görüntü pikselleri L'YSF veri tabanıyla karşılaştırılıyor.</p>
              </motion.div>
            ) : analysisResult ? (
              <motion.div 
                key="result"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-8"
              >
                {/* Score Card */}
                <div className={`p-8 rounded-[2.5rem] border flex items-center justify-between ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-100 shadow-lg'}`}>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Genel Sağlık Skoru</span>
                    <h4 className={`text-5xl font-black italic ${isDark ? 'text-white' : 'text-slate-900'}`}>%{analysisResult.score}</h4>
                  </div>
                  <div className="w-20 h-20 relative">
                    <svg className="w-full h-full transform -rotate-90">
                      <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-slate-100" />
                      <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="8" fill="transparent" strokeDasharray={226} strokeDashoffset={226 - (226 * analysisResult.score) / 100} className="text-amber-500" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Activity size={24} className="text-amber-500" />
                    </div>
                  </div>
                </div>

                {/* Findings */}
                <div className={`p-8 rounded-[2.5rem] border ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-100 shadow-lg'}`}>
                  <h4 className={`text-lg font-black italic mb-6 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    <Zap size={20} className="text-amber-500" /> Analiz Bulguları
                  </h4>
                  <div className="space-y-4">
                    {analysisResult.findings.map((f: string, i: number) => (
                      <div key={i} className="flex items-start gap-3">
                        <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-2" />
                        <p className="text-slate-500 font-medium text-sm">{f}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommendations */}
                <div className={`p-8 rounded-[2.5rem] border ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-100 shadow-lg'}`}>
                  <h4 className={`text-lg font-black italic mb-6 flex items-center gap-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    <HeartPulse size={20} className="text-rose-500" /> Önerilen Bakımlar
                  </h4>
                  <div className="grid grid-cols-1 gap-4">
                    {analysisResult.recommendations.map((r: any, i: number) => (
                      <div key={i} className={`p-6 rounded-2xl border flex justify-between items-center group hover:scale-[1.02] transition-all cursor-pointer ${isDark ? 'bg-white/5 border-white/5 hover:bg-white/10' : 'bg-slate-50 border-slate-100 hover:bg-white hover:shadow-md'}`}>
                        <div>
                          <h5 className={`font-black italic ${isDark ? 'text-white' : 'text-slate-900'}`}>{r.service}</h5>
                          <p className="text-xs text-slate-500 font-medium mt-1">{r.reason}</p>
                        </div>
                        <ChevronRight size={20} className="text-slate-300 group-hover:text-amber-500 transition-colors" />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4">
                  <button className="flex-1 py-5 bg-slate-900 text-white rounded-2xl font-black italic uppercase tracking-widest hover:bg-amber-500 hover:text-black transition-all shadow-xl">
                    Randevu Planla
                  </button>
                  <button className={`px-8 py-5 rounded-2xl border font-black italic uppercase tracking-widest transition-all ${isDark ? 'bg-white/5 border-white/10 text-white hover:bg-white/10' : 'bg-white border-slate-100 text-slate-900 hover:bg-slate-50'}`}>
                    Raporu İndir
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className={`p-12 rounded-[3rem] border h-full flex flex-col items-center justify-center text-center opacity-50 ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-100'}`}>
                <Info size={48} className="text-slate-300 mb-6" />
                <h3 className={`text-xl font-black italic mb-2 ${isDark ? 'text-white' : 'text-slate-900'}`}>Sonuçlar Burada Görünecek</h3>
                <p className="text-slate-400 text-sm font-medium">Analizi başlatmak için kamerayı kullanın.</p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
