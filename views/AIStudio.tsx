
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Image as ImageIcon, Video, Mic, Brain, Search, MapPin, 
  MessageSquare, Send, Upload, Loader2, Play, Pause, Volume2, 
  Maximize2, Download, Wand2, Eye, Zap, Clock, BrainCircuit, RefreshCw,
  ZoomIn, ZoomOut, Trash2, Bookmark, BookmarkCheck
} from 'lucide-react';
import { 
  generateImage, editImage, generateVideo, analyzeImage, analyzeVideo, 
  transcribeAudio, getThinkingResponse, generateSpeech, searchGrounding, 
  mapsGrounding, chatbotResponse, fastResponse, connectLive
} from '../services/geminiService';

type AITab = 'IMAGE' | 'VIDEO' | 'VISION' | 'VOICE' | 'INTELLIGENCE' | 'CHAT' | 'LIVE';

export const AIStudio: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AITab>('CHAT');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [imageLoaded, setImageLoaded] = useState<boolean>(false);
  const [prompt, setPrompt] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageSize, setImageSize] = useState<'1024x1024' | '1440x1440'>('1024x1024');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [thinkingMode, setThinkingMode] = useState(false);
  const [isLiveActive, setIsLiveActive] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState<string[]>([]);
  const liveSessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<AudioNode | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Lightbox Modal state
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxPrompt, setLightboxPrompt] = useState<string>('');
  const [zoomScale, setZoomScale] = useState<number>(1);

  // Gallery state (loaded from localStorage)
  const [gallery, setGallery] = useState<any[]>(() => {
    const saved = localStorage.getItem('LYSF_AI_GALLERY');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    // Default premium starter visuals
    return [
      {
        id: 'starter-1',
        url: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?q=80&w=600&auto=format&fit=crop',
        prompt: 'Cilt Dokusu & Hücresel Kolajen Analizi - VIP Dermoskopik Görüntüleme',
        timestamp: '12.06.2026, 09:15'
      },
      {
        id: 'starter-2',
        url: 'https://images.unsplash.com/photo-1600334089648-b0d9d3028eb2?q=80&w=600&auto=format&fit=crop',
        prompt: 'Atmosferik Terapi Odası - Işık Şiddeti %20, Lüks Amber Aromaterapi Entegrasyonu',
        timestamp: '12.06.2026, 08:30'
      },
      {
        id: 'starter-3',
        url: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?q=80&w=600&auto=format&fit=crop',
        prompt: 'Bireyselleştirilmiş Hücresel Ritüel Yağları Formülasyon Görseli',
        timestamp: '11.06.2026, 17:40'
      }
    ];
  });

  const saveToGallery = (url: string, currentPrompt: string) => {
    if (!url) return;
    if (gallery.some(item => item.url === url)) {
      alert("Bu görsel zaten galerinizde kayıtlı!");
      return;
    }
    const newItem = {
      id: 'gallery-' + Date.now(),
      url,
      prompt: currentPrompt || 'Yapay Zeka Tasarımı',
      timestamp: new Date().toLocaleString('tr-TR')
    };
    const updated = [newItem, ...gallery];
    setGallery(updated);
    localStorage.setItem('LYSF_AI_GALLERY', JSON.stringify(updated));
  };

  const deleteFromGallery = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = gallery.filter(item => item.id !== id);
    setGallery(updated);
    localStorage.setItem('LYSF_AI_GALLERY', JSON.stringify(updated));
  };

  const startLiveSession = async () => {
    try {
      setIsLiveActive(true);
      setLiveTranscript(["Oturum başlatılıyor..."]);
      
      const session = await connectLive({
        onopen: () => {
          setLiveTranscript(prev => [...prev, "Bağlantı kuruldu. Konuşmaya başlayabilirsiniz."]);
          startAudioCapture(session);
        },
        onmessage: (message) => {
          if (message.serverContent?.modelTurn?.parts?.[0]?.text) {
            setLiveTranscript(prev => [...prev, `AI: ${message.serverContent.modelTurn.parts[0].text}`]);
          }
          if (message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data) {
            playOutputAudio(message.serverContent.modelTurn.parts[0].inlineData.data);
          }
        },
        onerror: (err) => {
          console.error("Live API Error:", err);
          setLiveTranscript(prev => [...prev, "Hata oluştu."]);
          stopLiveSession();
        },
        onclose: () => {
          setLiveTranscript(prev => [...prev, "Bağlantı kapatıldı."]);
          stopLiveSession();
        }
      });
      liveSessionRef.current = session;
    } catch (error) {
      console.error("Failed to start live session:", error);
      setIsLiveActive(false);
    }
  };

  const stopLiveSession = () => {
    setIsLiveActive(false);
    liveSessionRef.current?.close();
    liveSessionRef.current = null;
    sourceRef.current?.disconnect();
    processorRef.current?.disconnect();
    audioContextRef.current?.close();
    audioContextRef.current = null;
  };

  const startAudioCapture = async (session: any) => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioContextRef.current = new AudioContext({ sampleRate: 16000 });
    sourceRef.current = audioContextRef.current.createMediaStreamSource(stream);
    processorRef.current = audioContextRef.current.createScriptProcessor(4096, 1, 1);

    processorRef.current.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmData = new Int16Array(inputData.length);
      for (let i = 0; i < inputData.length; i++) {
        pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
      }
      const base64Data = btoa(String.fromCharCode(...new Uint8Array(pcmData.buffer)));
      session.sendRealtimeInput({
        media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
      });
    };

    sourceRef.current.connect(processorRef.current);
    processorRef.current.connect(audioContextRef.current.destination);
  };

  const playOutputAudio = (base64Data: string) => {
    if (!audioContextRef.current) return;
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const pcmData = new Int16Array(bytes.buffer);
    const floatData = new Float32Array(pcmData.length);
    for (let i = 0; i < pcmData.length; i++) {
      floatData[i] = pcmData[i] / 0x7FFF;
    }
    const buffer = audioContextRef.current.createBuffer(1, floatData.length, 24000);
    buffer.getChannelData(0).set(floatData);
    const source = audioContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(audioContextRef.current.destination);
    source.start();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = reader.result?.toString().split(',')[1];
        resolve(base64 || '');
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleAction = async () => {
    if (!prompt && !file) return;
    setIsLoading(true);
    setResult(null);
    setImageLoaded(false);

    try {
      let data: any;
      switch (activeTab) {
        case 'IMAGE':
          if (file) {
            const base64 = await fileToBase64(file);
            data = await editImage(prompt, base64);
          } else {
            data = await generateImage(prompt, imageSize, aspectRatio);
          }
          break;
        case 'VIDEO':
          const imgBase64 = file ? await fileToBase64(file) : undefined;
          data = await generateVideo(prompt, imgBase64, aspectRatio as any);
          break;
        case 'VISION':
          if (!file) throw new Error('Lütfen bir görsel veya video yükleyin.');
          const mediaBase64 = await fileToBase64(file);
          if (file.type.startsWith('image/')) {
            data = await analyzeImage(prompt, mediaBase64);
          } else {
            data = await analyzeVideo(prompt, mediaBase64);
          }
          break;
        case 'VOICE':
          if (prompt) {
            data = await generateSpeech(prompt);
          } else if (file) {
            const audioBase64 = await fileToBase64(file);
            data = await transcribeAudio(audioBase64);
          }
          break;
        case 'INTELLIGENCE':
          if (thinkingMode) {
            data = await getThinkingResponse(prompt);
          } else if (prompt.toLowerCase().includes('nerede') || prompt.toLowerCase().includes('yakın')) {
            data = await mapsGrounding(prompt);
          } else {
            data = await searchGrounding(prompt);
          }
          break;
        case 'CHAT':
          data = await chatbotResponse(prompt);
          break;
      }
      setResult(data);
    } catch (error: any) {
      alert(`Hata: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fcfdfe] p-8">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-5xl font-black italic tracking-tighter text-slate-900 mb-2 flex items-center gap-4">
              AI Konsiyerj <Sparkles className="text-amber-500 animate-pulse" />
            </h1>
            <p className="text-slate-500 font-medium">7/24 VIP asistanınız hizmetinizde. Sorun, hayal edin, gerçekleştirelim.</p>
          </div>
          <div className="flex flex-wrap gap-2 bg-slate-100 p-2 rounded-[2rem] border border-slate-200 shadow-inner">
            <TabButton active={activeTab === 'CHAT'} onClick={() => setActiveTab('CHAT')} icon={MessageSquare} label="Asistan" />
            <TabButton active={activeTab === 'LIVE'} onClick={() => setActiveTab('LIVE')} icon={Mic} label="Canlı Ses" />
            <TabButton active={activeTab === 'INTELLIGENCE'} onClick={() => setActiveTab('INTELLIGENCE')} icon={Brain} label="Zeka" />
            <TabButton active={activeTab === 'IMAGE'} onClick={() => setActiveTab('IMAGE')} icon={ImageIcon} label="Görsel" />
            <TabButton active={activeTab === 'VIDEO'} onClick={() => setActiveTab('VIDEO')} icon={Video} label="Video" />
            <TabButton active={activeTab === 'VISION'} onClick={() => setActiveTab('VISION')} icon={Eye} label="Vision" />
            <TabButton active={activeTab === 'VOICE'} onClick={() => setActiveTab('VOICE')} icon={Mic} label="Ses" />
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Controls */}
          <div className="lg:col-span-5 space-y-8">
            <div className="bg-white rounded-[3rem] p-10 shadow-2xl border border-slate-100 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              
              <h3 className="text-2xl font-black italic mb-6 flex items-center gap-3">
                <Wand2 className="text-indigo-600" /> Talep Merkezi
              </h3>

              <div className="space-y-6">
                <div>
                  <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Mesajınız / Talimatınız</label>
                  <textarea 
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full h-48 p-8 bg-slate-50 border border-slate-100 rounded-[2.5rem] focus:ring-4 focus:ring-indigo-100 outline-none font-medium text-slate-700 resize-none transition-all placeholder:italic"
                    placeholder={
                      activeTab === 'CHAT' ? "Nasıl yardımcı olabilirim? Örn: 'Yarın için randevularımı kontrol et' veya 'Cilt bakımı sonrası ne yapmalıyım?'" :
                      activeTab === 'IMAGE' ? "Hayalinizdeki wellness ortamını tarif edin..." :
                      "Buraya yazın..."
                    }
                  />
                </div>

                {(activeTab === 'IMAGE' || activeTab === 'VIDEO' || activeTab === 'VISION' || activeTab === 'VOICE') && (
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Medya Yükle (Opsiyonel)</label>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full h-32 border-2 border-dashed border-slate-200 rounded-[2rem] flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-all group"
                    >
                      {previewUrl ? (
                        <div className="relative w-full h-full p-2">
                          {file?.type.startsWith('video/') ? (
                            <div className="w-full h-full bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black italic">VIDEO YÜKLENDİ</div>
                          ) : (
                            <img src={previewUrl} className="w-full h-full object-cover rounded-2xl" alt="Preview" referrerPolicy="no-referrer" />
                          )}
                          <button 
                            onClick={(e) => { e.stopPropagation(); setFile(null); setPreviewUrl(null); }}
                            className="absolute top-4 right-4 p-2 bg-rose-500 text-white rounded-full shadow-lg"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <>
                          <Upload className="text-slate-300 group-hover:text-indigo-500 mb-2" size={32} />
                          <p className="text-xs font-bold text-slate-400 group-hover:text-indigo-600">Dosya Seç veya Sürükle</p>
                        </>
                      )}
                    </div>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*,video/*,audio/*" />
                  </div>
                )}

                {activeTab === 'IMAGE' && !file && (
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">Boyut</label>
                      <select 
                        value={imageSize}
                        onChange={(e) => setImageSize(e.target.value as any)}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-xs outline-none"
                      >
                        <option value="1024x1024">1024x1024 (Standart)</option>
                        <option value="1440x1440">1440x1440 (Yüksek)</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2 block">En-Boy</label>
                      <select 
                        value={aspectRatio}
                        onChange={(e) => setAspectRatio(e.target.value)}
                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl font-bold text-xs outline-none"
                      >
                        <option value="1:1">1:1 (Kare)</option>
                        <option value="2:3">2:3 (Portre)</option>
                        <option value="3:2">3:2 (Manzara)</option>
                        <option value="3:4">3:4 (Klasik Portre)</option>
                        <option value="4:3">4:3 (Klasik Manzara)</option>
                        <option value="9:16">9:16 (Hikaye)</option>
                        <option value="16:9">16:9 (Sinematik)</option>
                        <option value="21:9">21:9 (Ultra Geniş)</option>
                      </select>
                    </div>
                  </div>
                )}

                {activeTab === 'INTELLIGENCE' && (
                  <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-3">
                      <BrainCircuit className="text-indigo-600" size={20} />
                      <div>
                        <p className="text-sm font-black italic">Derin Düşünme Modu</p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">Karmaşık Sorular İçin</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => setThinkingMode(!thinkingMode)}
                      className={`w-12 h-6 rounded-full relative transition-colors ${thinkingMode ? 'bg-indigo-600' : 'bg-slate-300'}`}
                    >
                      <motion.div 
                        animate={{ x: thinkingMode ? 24 : 4 }}
                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                      />
                    </button>
                  </div>
                )}

                {activeTab === 'LIVE' && (
                  <div className="space-y-6">
                    <div className="p-6 bg-indigo-50 rounded-[2rem] border border-indigo-100">
                      <p className="text-xs font-bold text-indigo-800 italic mb-4">Gerçek zamanlı sesli asistan ile konuşun. Wellness, beslenme ve antrenman hakkında sorular sorun.</p>
                      <button 
                        onClick={isLiveActive ? stopLiveSession : startLiveSession}
                        className={`w-full py-4 rounded-xl font-black italic flex items-center justify-center gap-3 transition-all ${isLiveActive ? 'bg-rose-500 text-white' : 'bg-indigo-600 text-white'}`}
                      >
                        {isLiveActive ? <Pause size={20} /> : <Play size={20} />}
                        {isLiveActive ? 'OTURUMU DURDUR' : 'CANLI OTURUM BAŞLAT'}
                      </button>
                    </div>
                    <div className="h-48 overflow-y-auto p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                      {liveTranscript.map((t, i) => (
                        <p key={i} className={`text-[10px] font-bold ${t.startsWith('AI:') ? 'text-indigo-600' : 'text-slate-500'}`}>{t}</p>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab !== 'LIVE' && (
                  <button 
                    onClick={handleAction}
                    disabled={isLoading || (!prompt && !file)}
                    className="w-full py-6 bg-slate-900 text-white rounded-[2rem] font-black italic text-xl shadow-2xl hover:bg-black transition-all flex items-center justify-center gap-4 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                    {isLoading ? 'İŞLENİYOR...' : 'SİHRİ BAŞLAT'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="lg:col-span-7">
            <div className="bg-slate-900 rounded-[4rem] p-12 min-h-[600px] shadow-3xl relative overflow-hidden flex flex-col items-center justify-center text-center">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.1),transparent)] pointer-events-none"></div>
              
              <AnimatePresence mode="wait">
                {isLoading ? (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full max-w-2xl px-6 py-12 flex flex-col items-center justify-center space-y-6"
                  >
                    {/* Skeleton Box Overlay */}
                    <div className="w-full aspect-video md:aspect-[1.5] bg-white/[0.03] border border-white/10 rounded-[3rem] relative overflow-hidden flex flex-col items-center justify-center shadow-2xl p-8 animate-pulse">
                      {/* Decorative glowing ring */}
                      <div className="w-24 h-24 rounded-full border-4 border-[#c5a059]/20 border-t-[#c5a059] animate-spin flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(197,160,89,0.1)]">
                        <Sparkles size={28} className="text-[#c5a059]" />
                      </div>

                      <span className="px-5 py-1.5 bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 rounded-full text-[10px] font-black uppercase tracking-widest mb-4">
                        L'YSF AI AKTİF
                      </span>

                      <h3 className="text-2xl font-black tracking-tight text-white italic">
                        Görsel Varlık Üretiliyor...
                      </h3>
                      <p className="text-xs text-slate-400 font-medium tracking-wide mt-2 max-w-sm text-center leading-relaxed">
                        Özel pigmentler, lüks klinik aydınlık ve doku derinliği otonom olarak hesaplanıyor, pencereler dokunuşunuzu bekliyor.
                      </p>

                      <div className="mt-8 flex gap-3 text-[9px] font-mono uppercase tracking-widest text-slate-500">
                        <span>ÇÖZÜNÜRLÜK: {imageSize}</span>
                        <span>•</span>
                        <span>ORAN: {aspectRatio}</span>
                      </div>
                    </div>
                  </motion.div>
                ) : result ? (
                  <motion.div 
                    key="result"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full h-full flex flex-col items-center"
                  >
                    {typeof result === 'string' && (
                      result.startsWith('data:image') || 
                      result.startsWith('blob:') || 
                      activeTab === 'IMAGE' || 
                      result.match(/\.(jpeg|jpg|gif|png|webp|svg|bmp)/i) || 
                      result.includes('picsum.photos') || 
                      result.includes('unsplash.com') ||
                      (result.startsWith('http') && !result.match(/\.(mp4|webm|ogg|mov|avi|mkv)/i) && !result.includes('pixabay.com/video') && activeTab !== 'VIDEO')
                    ) ? (
                      <div className="relative group w-full max-w-2xl min-h-[300px] flex items-center justify-center bg-slate-100 rounded-[3rem] overflow-hidden">
                        {!imageLoaded && (
                          <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center space-y-4 z-10 rounded-[3rem]">
                            <div className="w-10 h-10 rounded-full border-4 border-[#c5a059] border-t-transparent animate-spin"></div>
                            <span className="text-xs font-black text-[#c5a059] uppercase tracking-widest animate-pulse font-sans">Görsel İşleniyor...</span>
                          </div>
                        )}
                        <img 
                          src={result} 
                          onLoad={() => setImageLoaded(true)}
                          onError={() => setImageLoaded(true)}
                          className={`w-full rounded-[3rem] shadow-2xl border-4 border-white/10 transition-all duration-700 ${imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} 
                          alt="Result" 
                          referrerPolicy="no-referrer" 
                        />
                        
                        {/* Elegant Actions Float Overlay */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center gap-4 rounded-[3rem]">
                          <button 
                            onClick={() => saveToGallery(result, prompt)}
                            className="p-4 bg-white text-[#c5a059] rounded-full hover:scale-110 active:scale-95 transition-all shadow-xl flex items-center justify-center cursor-pointer"
                            title={gallery.some(item => item.url === result) ? "Zaten Kaydedildi" : "Galeriye Kaydet"}
                          >
                            {gallery.some(item => item.url === result) ? (
                              <BookmarkCheck size={24} className="text-emerald-500" />
                            ) : (
                              <Bookmark size={24} />
                            )}
                          </button>
                          
                          <a 
                            href={result} 
                            download="lysf_ai_result.png" 
                            target="_blank" 
                            rel="noreferrer" 
                            className="p-4 bg-white text-slate-900 rounded-full hover:scale-110 active:scale-95 transition-all shadow-xl flex items-center justify-center"
                            title="İndir"
                          >
                            <Download size={24} />
                          </a>
                          
                          <button 
                            onClick={() => { setLightboxImage(result); setLightboxPrompt(prompt); setZoomScale(1); }}
                            className="p-4 bg-white text-slate-900 rounded-full hover:scale-110 active:scale-95 transition-all shadow-xl flex items-center justify-center cursor-pointer"
                            title="Tam Ekran & Yakınlaştır"
                          >
                            <Maximize2 size={24} />
                          </button>
                        </div>
                      </div>
                    ) : typeof result === 'string' && result.startsWith('data:audio') ? (
                      <div className="bg-white/5 p-12 rounded-[3rem] border border-white/10 w-full max-w-md">
                        <Volume2 className="text-indigo-400 mx-auto mb-8" size={64} />
                        <audio controls src={result} className="w-full" />
                      </div>
                    ) : typeof result === 'string' && (
                      result.startsWith('data:video') || 
                      result.match(/\.(mp4|webm|ogg|mov|avi|mkv)/i) || 
                      result.includes('pixabay.com/video') || 
                      activeTab === 'VIDEO'
                    ) ? (
                      <div className="w-full max-w-2xl">
                        <video controls src={result} className="w-full rounded-[3rem] shadow-2xl border-4 border-white/10" />
                      </div>
                    ) : (
                      <div className="bg-white/5 p-12 rounded-[4rem] border border-white/10 w-full text-left max-w-3xl">
                        <div className="flex items-center gap-4 mb-8">
                          <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white"><Zap /></div>
                          <h4 className="text-2xl font-black text-white italic">AI Yanıtı</h4>
                        </div>
                        <div className="text-slate-300 font-medium leading-relaxed text-lg whitespace-pre-wrap">
                          {typeof result === 'object' ? result.text : result}
                        </div>
                        {result.sources && (
                          <div className="mt-8 pt-8 border-t border-white/10">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4">Kaynaklar</p>
                            <div className="flex flex-wrap gap-2">
                              {result.sources.map((url: string, i: number) => (
                                <a key={i} href={url} target="_blank" rel="noreferrer" className="px-4 py-2 bg-white/5 rounded-xl text-[10px] font-bold text-indigo-400 hover:bg-white/10 transition-all truncate max-w-[200px]">{url}</a>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </motion.div>
                ) : (
                  <motion.div 
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-8"
                  >
                    <div className="w-32 h-32 bg-white/5 rounded-[3rem] flex items-center justify-center mx-auto border border-white/10">
                      <Zap className="text-indigo-500 opacity-20" size={64} />
                    </div>
                    <div>
                      <h4 className="text-3xl font-black text-white italic mb-2 tracking-tighter">Henüz Bir Şey Yok</h4>
                      <p className="text-slate-500 font-medium">Sol taraftaki paneli kullanarak bir istek gönderin.</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* System Evolution Section */}
        <div className="mt-20 border-t border-slate-100 pt-20">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-3xl font-black italic tracking-tighter text-slate-900 flex items-center gap-3">
                <RefreshCw className="text-emerald-500 animate-spin-slow" /> Sistem Evrimi & Otonom Güncellemeler
              </h2>
              <p className="text-slate-500 font-medium mt-2">AI motorumuz sistemi sürekli analiz ediyor ve yeni yetenekler ekliyor.</p>
            </div>
            <div className="px-6 py-3 bg-emerald-50 text-emerald-600 rounded-full font-black text-xs uppercase tracking-widest border border-emerald-100 flex items-center gap-2">
              <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
              Canlı Evrim Aktif
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard 
              title="Otonom Görüntü Düzenleme" 
              desc="Artık yüklediğiniz görselleri sadece metinle tarif ederek profesyonelce düzenleyebilirsiniz." 
              tag="YENİ" 
              icon={ImageIcon}
              status="AKTİF"
            />
            <FeatureCard 
              title="Derin Düşünme (Reasoning)" 
              desc="Karmaşık işletme stratejileri ve pazar analizleri için gelişmiş mantık yürütme motoru." 
              tag="GÜNCELLENDİ" 
              icon={BrainCircuit}
              status="AKTİF"
            />
            <FeatureCard 
              title="Gerçek Zamanlı Maps Grounding" 
              desc="Lokasyon bazlı sorularınız için Google Maps verileriyle doğrulanmış yanıtlar." 
              tag="YENİ" 
              icon={MapPin}
              status="AKTİF"
            />
          </div>

          <div className="mt-12 bg-slate-900 rounded-[3rem] p-10 relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
             <h4 className="text-white font-black italic text-xl mb-6 flex items-center gap-3">
                <Zap className="text-amber-500" /> Son Sistem Güncelleme Logları
             </h4>
             <div className="space-y-4">
                <LogItem time="14:36" msg="AI Konsiyerj motoru v4.2 sürümüne yükseltildi. Yanıt hızı %30 artırıldı." />
                <LogItem time="12:15" msg="Dinamik Atmosfer Modu için 'Lüks Safir' renk paleti test aşamasına alındı." />
                <LogItem time="09:00" msg="VIP Depozito sistemi için sahte işlem koruması (Anti-Fraud) devreye alındı." />
                <LogItem time="Dün" msg="360° Sanal Tur için 8K çözünürlük desteği otonom olarak eklendi." />
             </div>
          </div>
        </div>

        {/* Gallery Section */}
        <div className="mt-20 border-t border-slate-100 pt-20">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
            <div>
              <h2 className="text-3xl font-black italic tracking-tighter text-slate-900 flex items-center gap-3">
                <ImageIcon className="text-[#c5a059]" /> AI Yapay Zeka Tasarım Arşivi
              </h2>
              <p className="text-slate-500 font-medium mt-2">Daha önce otonom model tarafından üretilen, analiz ve vip görselleştirme çıktılarınız.</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-[#c5a059] bg-[#c5a059]/5 px-4 py-2 rounded-full border border-[#c5a059]/10">
                {gallery.length} Kayıtlı Görsel
              </span>
            </div>
          </div>

          {gallery.length === 0 ? (
            <div className="bg-slate-50 rounded-[3rem] border border-slate-200/60 p-16 text-center text-slate-400">
              <ImageIcon className="mx-auto mb-4 opacity-30 text-indigo-500" size={48} />
              <p className="text-lg font-bold italic text-slate-700">Arşiviniz Boş Görünüyor</p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-2">Yukarıdaki araçları kullanarak görseller üretin ve "Galeriye Kaydet" butonu ile buraya arşivleyin.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
              <AnimatePresence>
                {gallery.map((item) => (
                  <motion.div 
                    key={item.id}
                    layoutId={item.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="group bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-xl transition-all relative"
                  >
                    {/* Visual box */}
                    <div className="aspect-square w-full relative overflow-hidden bg-slate-50 border-b border-slate-100">
                      <img 
                        src={item.url} 
                        className="w-full h-full object-cover transition-transform duration-[1s] group-hover:scale-110" 
                        alt={item.prompt} 
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Interactive overlay on hover */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-6">
                        <div className="flex justify-end gap-2">
                          <button 
                            onClick={(e) => deleteFromGallery(item.id, e)}
                            className="p-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-full transition-transform active:scale-90"
                            title="Arşivden Sil"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>

                        <div className="space-y-3">
                          <p className="text-[10px] text-slate-400 font-mono tracking-widest">{item.timestamp}</p>
                          <div className="flex justify-between items-center gap-2">
                            <button 
                              onClick={() => { setLightboxImage(item.url); setLightboxPrompt(item.prompt); setZoomScale(1); }}
                              className="px-4 py-2 bg-white/25 hover:bg-white text-slate-800 hover:text-slate-900 text-[10px] font-black uppercase tracking-wider rounded-xl backdrop-blur-md transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Maximize2 size={12} /> Detaylar
                            </button>
                            <a 
                              href={item.url} 
                              download="lysf_archived_visual.png" 
                              target="_blank" 
                              rel="noreferrer"
                              className="p-2 bg-white/20 hover:bg-white text-white hover:text-[#1a1a1a] rounded-xl backdrop-blur-md transition-all flex items-center justify-center h-8 w-8"
                            >
                              <Download size={14} />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Meta info */}
                    <div className="p-6">
                      <p className="text-xs font-bold text-slate-800 line-clamp-2 h-8 leading-relaxed mb-2" title={item.prompt}>
                        {item.prompt}
                      </p>
                      <p className="text-[9px] font-mono text-slate-400 font-bold uppercase tracking-wider">{item.timestamp}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

      </div>

      {/* Zoomable Fullscreen Viewer Modal */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col md:flex-row"
          >
            {/* Visual Canvas Area */}
            <div className="flex-1 relative flex items-center justify-center p-4 overflow-hidden">
              <div className="absolute top-6 left-6 z-10 flex gap-2">
                <button 
                  onClick={() => setZoomScale(p => Math.min(p + 0.25, 3))}
                  className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all cursor-pointer flex items-center justify-center border border-white/10 shadow-lg"
                  title="Yakınlaştır"
                >
                  <ZoomIn size={18} />
                </button>
                <button 
                  onClick={() => setZoomScale(p => Math.max(p - 0.25, 0.5))}
                  className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all cursor-pointer flex items-center justify-center border border-white/10 shadow-lg"
                  title="Uzaklaştır"
                >
                  <ZoomOut size={18} />
                </button>
                <button 
                  onClick={() => setZoomScale(1)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white text-xs font-mono font-black tracking-wider rounded-full transition-all cursor-pointer flex items-center justify-center border border-white/10 shadow-lg"
                  title="Sıfırla"
                >
                  % {Math.round(zoomScale * 100)}
                </button>
              </div>

              <button 
                onClick={() => setLightboxImage(null)}
                className="absolute top-6 right-6 z-10 p-3.5 bg-rose-500/20 hover:bg-rose-500 text-white rounded-full transition-all cursor-pointer flex items-center justify-center border border-rose-500/30"
              >
                <X size={20} />
              </button>

              {/* Scalable Container */}
              <div 
                className="w-full h-full flex items-center justify-center"
                style={{ touchAction: 'none' }}
              >
                <motion.img 
                  animate={{ scale: zoomScale }}
                  transition={{ type: 'spring', stiffness: 200, damping: 25 }}
                  src={lightboxImage} 
                  className="max-w-full max-h-[85vh] object-contain rounded-2xl select-none shadow-2xl"
                  alt="High Resolution AI Visualization"
                  referrerPolicy="no-referrer"
                />
              </div>
            </div>

            {/* Side Detail Sheet */}
            <div className="w-full md:w-80 bg-slate-900 border-t md:border-t-0 md:border-l border-white/10 p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></div>
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500">Görsel Analizör v4.0</span>
                </div>
                
                <h3 className="text-xl font-light italic text-[#c5a059] mb-4">
                  Bireyselleştirilmiş VIP Çıktı
                </h3>

                <p className="text-[10px] uppercase font-black tracking-widest text-slate-500 mb-2">Tasarım Altyazısı / İstek Promptu</p>
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 mb-6 text-sm font-light text-slate-300 leading-relaxed max-h-48 overflow-y-auto w-full break-words">
                  {lightboxPrompt || 'Otonom yapay zeka generasyonu.'}
                </div>

                <div className="space-y-4 text-xs font-medium text-slate-400">
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-slate-500">Oluşturma Tarihi</span>
                    <span className="text-slate-200 font-mono">Bugün</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-white/5">
                    <span className="text-slate-500">Maksimum Zoom</span>
                    <span className="text-slate-200 font-mono">300% (Yüksek Çözünürlük)</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-6 border-t border-white/5">
                <a 
                  href={lightboxImage} 
                  download="lysf_high_res_visual.png" 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-full py-4 bg-[#c5a059] hover:bg-[#b08b47] text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download size={16} /> GÖRSELİ İNDİR
                </a>
                <button 
                  onClick={() => setLightboxImage(null)}
                  className="w-full py-4 bg-white/5 hover:bg-white/10 text-slate-400 font-black text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer"
                >
                  PANELE DÖN
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const LogItem = ({ time, msg }: any) => (
    <div className="flex gap-4 items-start border-b border-white/5 pb-4 last:border-0 last:pb-0">
        <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest min-w-[60px]">{time}</span>
        <p className="text-slate-400 text-xs font-medium">{msg}</p>
    </div>
);

const FeatureCard = ({ title, desc, tag, icon: Icon, status }: any) => (
  <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all group">
    <div className="flex justify-between items-start mb-6">
      <div className="w-14 h-14 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-all">
        <Icon size={24} />
      </div>
      <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${tag === 'YENİ' ? 'bg-emerald-100 text-emerald-600' : 'bg-indigo-100 text-indigo-600'}`}>
        {tag}
      </span>
    </div>
    <h4 className="text-xl font-black italic text-slate-900 mb-3">{title}</h4>
    <p className="text-sm text-slate-500 font-medium leading-relaxed">{desc}</p>
  </div>
);

const TabButton: React.FC<{ active: boolean; onClick: () => void; icon: any; label: string }> = ({ active, onClick, icon: Icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-widest transition-all ${active ? 'bg-white text-slate-900 shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
  >
    <Icon size={16} />
    <span className="hidden md:inline">{label}</span>
  </button>
);

const X: React.FC<{ size?: number; className?: string }> = ({ size = 24, className = "" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M18 6 6 18" /><path d="m6 6 12 12" />
  </svg>
);
