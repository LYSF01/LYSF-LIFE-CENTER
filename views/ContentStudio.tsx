import React, { useState, useRef, useEffect } from 'react';
import { useSalon } from '../store/SalonContext';
import { SiteConfiguration } from '../types';
import { Camera, Image as ImageIcon, History, Check, X, RefreshCw, Undo, Copy as CopyIcon, Loader2, Sparkles, Wand2, Brain, PenTool, Share2, MessageSquare, Briefcase, Target, Send, Shield, Trash2, Download, Filter, Plus, FileText, CheckSquare, ExternalLink, Calendar } from 'lucide-react';
import { doc, setDoc, getDoc, collection, getDocs, orderBy, query, limit, addDoc, deleteDoc } from 'firebase/firestore';
import { db, isDemoMode } from '../firebaseConfig';
import ReactMarkdown from 'react-markdown';

interface ContentVersion {
    versionId: string;
    timestamp: number;
    proposedBy: 'USER' | 'AI';
    status: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
    settings: any;
    themeName?: string;
    changelog?: string;
}

interface MediaLibraryItem {
    id: string;
    url: string;
    prompt: string;
    aspectRatio: string;
    category: string;
    notes?: string;
    createdAt: string;
}

export const ContentStudio: React.FC = () => {
    const { mediaSettings, updateMediaSettings, showToast, isOnline, generateAIResponse, siteConfig, updateSiteConfig, generateAiCustomizationProposal } = useSalon();
    
    const [draftSettings, setDraftSettings] = useState<any>(mediaSettings);
    const [draftSiteConfig, setDraftSiteConfig] = useState<SiteConfiguration>(siteConfig);
    const [versions, setVersions] = useState<ContentVersion[]>([]);
    const [activeTab, setActiveTab] = useState<'WEB_ASSETS' | 'SITE_DESIGN' | 'COPYWRITER' | 'SOCIAL_META' | 'EXECUTIVE_AI' | 'HISTORY' | 'MEDIA_LIBRARY'>('WEB_ASSETS');
    const [isSaving, setIsSaving] = useState(false);
    const [isProposing, setIsProposing] = useState(false);

    // Media Library States
    const [mediaLibraryItems, setMediaLibraryItems] = useState<MediaLibraryItem[]>([]);
    const [isLoadingMedia, setIsLoadingMedia] = useState(false);
    const [isGeneratingMedia, setIsGeneratingMedia] = useState(false);
    const [mediaPrompt, setMediaPrompt] = useState('');
    const [mediaAspectRatio, setMediaAspectRatio] = useState<string>('1:1');
    const [mediaCategory, setMediaCategory] = useState<string>('Elixir');
    const [luxuryStylization, setLuxuryStylization] = useState<string>('Sıcak Altın / Rose Gold');
    const [customMediaNotes, setCustomMediaNotes] = useState<string>('');
    const [generatedPreviewUrl, setGeneratedPreviewUrl] = useState<string>('');
    const [mediaImageLoaded, setMediaImageLoaded] = useState<boolean>(false);
    const [mediaFilterCategory, setMediaFilterCategory] = useState<string>('ALL');
    const [mediaFilterAspectRatio, setMediaFilterAspectRatio] = useState<string>('ALL');
    const [mediaSearchQuery, setMediaSearchQuery] = useState<string>('');
    
    // AI Advanced Correction & Live Publishing states
    const [correctionPrompt, setCorrectionPrompt] = useState<string>('');
    const [isCorrecting, setIsCorrecting] = useState<boolean>(false);
    const [publishToSlot, setPublishToSlot] = useState<string>('NONE');
    const [selectedLightboxItem, setSelectedLightboxItem] = useState<any | null>(null);

    // Load Media Library
    useEffect(() => {
        const fetchMediaLibrary = async () => {
            setIsLoadingMedia(true);
            try {
                const prepopulated: MediaLibraryItem[] = [
                    {
                        id: 'seed_1',
                        url: 'https://images.unsplash.com/photo-1598642398516-e41c46fb79dd?auto=format&fit=crop&q=80&w=1200',
                        prompt: 'Gold elixir fluid simulation, luxury aesthetic background, gold dust swirling',
                        aspectRatio: '1:1',
                        category: 'Elixir',
                        notes: 'L\'YSF Canlandırıcı Elixir serisi için altın yaldızlı ambalaj ve kampanya görseli.',
                        createdAt: new Date(Date.now() - 3600000 * 24 * 2).toISOString()
                    },
                    {
                        id: 'seed_2',
                        url: 'https://images.unsplash.com/photo-1616394584738-1d4ac748ab79?auto=format&fit=crop&q=80&w=1200',
                        prompt: 'Elegant facial treatment room layout, golden serums with soft pink roses',
                        aspectRatio: '16:9',
                        category: 'Protocols',
                        notes: 'VIP protokol ritüelleri ve akıllı cilt analizi tanıtım kampanyalarında kullanılacak görsel.',
                        createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
                    },
                    {
                        id: 'seed_3',
                        url: 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?auto=format&fit=crop&q=80&w=1200',
                        prompt: 'Luxury wellness lobby with marble accents, botanical zen interior architecture',
                        aspectRatio: '16:9',
                        category: 'Evolution',
                        notes: 'Evrimsel yenilenme ve karşılama holü lüks tasarım konsepti resmi.',
                        createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
                    }
                ];

                if (!isDemoMode && db) {
                    const q = query(collection(db, "mediaLibrary"), orderBy("createdAt", "desc"));
                    const snap = await getDocs(q);
                    const loaded: MediaLibraryItem[] = [];
                    snap.forEach(d => {
                        const data = d.data();
                        loaded.push({ ...data, id: d.id } as MediaLibraryItem);
                    });

                    if (loaded.length === 0) {
                        // Seed directly to Firestore to keep it initialized
                        setMediaLibraryItems(prepopulated);
                        try {
                            for (const item of prepopulated) {
                                const { id, ...payload } = item;
                                await addDoc(collection(db, "mediaLibrary"), payload);
                            }
                        } catch (writeErr) {
                            console.error("Firestore initialization seeding failed:", writeErr);
                        }
                    } else {
                        setMediaLibraryItems(loaded);
                    }
                } else {
                    // Fallback to localstorage
                    const saved = localStorage.getItem('lysf_media_library');
                    if (saved) {
                        setMediaLibraryItems(JSON.parse(saved));
                    } else {
                        localStorage.setItem('lysf_media_library', JSON.stringify(prepopulated));
                        setMediaLibraryItems(prepopulated);
                    }
                }
            } catch (err) {
                console.error("Görsel kütüphanesi yüklenemedi:", err);
            } finally {
                setIsLoadingMedia(false);
            }
        };
        fetchMediaLibrary();
    }, [isOnline]);
    
    // File inputs
    const fileRefs = {
        logoUrl: useRef<HTMLInputElement>(null),
        heroVideo: useRef<HTMLInputElement>(null),
        elixirImage: useRef<HTMLInputElement>(null),
        protocolsImage: useRef<HTMLInputElement>(null),
        evolutionImage: useRef<HTMLInputElement>(null),
        sanctuaryImage: useRef<HTMLInputElement>(null),
    };

    // AI Generation States
    const [visionPrompt, setVisionPrompt] = useState('');
    const [aiInput, setAiInput] = useState('');
    const [aiResult, setAiResult] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);

    // Chat State for Executive AI
    const [chatHistory, setChatHistory] = useState<{role: 'user'|'ai', content: string}[]>([]);
    const [chatInput, setChatInput] = useState('');
    const [isThinking, setIsThinking] = useState(false);

    // Load versions
    useEffect(() => {
        if (!isDemoMode && db) {
            const fetchVersions = async () => {
                try {
                    const q = query(collection(db, "mediaVersions"), orderBy("timestamp", "desc"), limit(10));
                    const snap = await getDocs(q);
                    const loaded: ContentVersion[] = [];
                    snap.forEach(d => {
                         const data = d.data();
                         loaded.push({ ...data, versionId: d.id } as ContentVersion);
                    });
                    setVersions(loaded);
                } catch (e) {
                    console.error("Versiyon geçmişi alınamadı:", e);
                }
            };
            fetchVersions();
        }
    }, [isOnline]);

    // Update draft if mediaSettings changes outside
    useEffect(() => {
        setDraftSettings(mediaSettings);
    }, [mediaSettings]);

    useEffect(() => {
        // Sync with global siteConfig on initial load or server-side update
        // but only if user hasn't made local edits or if we just saved
        if (!isSaving) {
            setDraftSiteConfig(siteConfig);
        }
    }, [siteConfig]);

    // ---- MEDIA ATELIER & LIBRARY HANDLERS ----
    const handleGenerateBrandImage = async () => {
        if (!mediaPrompt.trim()) {
            showToast('Lütfen lüks görsel için bir konsept veya açıklama girin.', 'WARNING');
            return;
        }

        setIsGeneratingMedia(true);
        setGeneratedPreviewUrl('');
        setMediaImageLoaded(false);

        // Build premium luxury wellness prompt using luxury styling context
        const styledPrompt = `Premium, photorealistic, luxury 8k branding imagery of ${mediaPrompt}. Stylized theme: ${luxuryStylization}. High-end commercial aesthetic, elegant lighting, soft shadows, extremely detailed texture, serene and elite wellness sanctuary vibe, masterpiece composition. No text, no watermark.`;

        try {
            const resp = await fetch('/api/gemini/generate-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: styledPrompt,
                    aspectRatio: mediaAspectRatio
                })
            });

            if (!resp.ok) {
                throw new Error('Görsel üretilirken sunucu tarafında hata oluştu.');
            }

            const data = await resp.json();
            if (data.imageUrl) {
                setGeneratedPreviewUrl(data.imageUrl);
                showToast('Önizleme görseli başarıyla üretildi!', 'SUCCESS');
                
                // Generate a smart luxury metadata note using executive AI copywriting engine
                try {
                    const notesSystem = `Sen L'YSF Life Center'ın Baş Marka Stratejistisin. Girilen görsel konseptine ve amaca uygun, lüks pazarlama diliyle yazılmış, elit bir kampanya bülteni veya sosyal medya açıklaması tasarlayan ultra vizyoner bir yazı üretecisin. Kısa bir paragraf ve 2-3 lüks etiket üret.`;
                    const autoNotes = await generateAIResponse(
                        `Görsel Konsepti: ${mediaPrompt}\nYapı / Stil: ${luxuryStylization}\nKategori: ${mediaCategory}`,
                        notesSystem
                    );
                    setCustomMediaNotes(autoNotes);
                } catch (e) {
                    setCustomMediaNotes(`L'YSF ${mediaCategory} Rituals Premium serisinden özel bir kompozisyon.`);
                }
            } else {
                throw new Error('Görsel URL si alınamadı.');
            }
        } catch (err: any) {
            console.error("Görsel üretimi başarısız oldu:", err);
            showToast(err.message || 'Görsel üretimi başarısız.', 'ERROR');
        } finally {
            setIsGeneratingMedia(false);
        }
    };

    const handleApplyCorrection = async (presetText?: string) => {
        const textToUse = presetText || correctionPrompt;
        if (!textToUse.trim()) {
            showToast('Lütfen uygulanacak bir düzeltme veya iyileştirme talimatı girin.', 'WARNING');
            return;
        }

        setIsCorrecting(true);
        showToast('Yapay Zeka düzeltmesi sanatsal olarak entegre ediliyor...', 'INFO');
        
        try {
            const systemRefiner = `You are L'YSF Life Center Art Director & Executive Prompt Engineer. 
Combine the original English Imagen prompt with the user's artistic correction/refinement instruction (which will be in Turkish or English).
Create a highly detailed, professional, single-line English image prompt optimized for a world-class luxury wellness and skincare brand aesthetic.
Keep the original context but inject the user's requested cosmetic refinements (e.g., warmer lighting, floral additions, changes in bottle transparency, mood elements).
Output ONLY the final merged single-line English prompt text. Do NOT add any preamble, quotations, markdown formatting or thoughts. Just the prompt text itself.`;

            const expandedPrompt = await generateAIResponse(
                `Original Prompt: ${mediaPrompt}\nCorrection/Refinement: ${textToUse}\nStylized Theme Context: ${luxuryStylization}`,
                systemRefiner
            );

            const cleanedPrompt = expandedPrompt.replace(/['"“”]/g, "").trim();
            setMediaPrompt(cleanedPrompt);
            setCorrectionPrompt('');
            showToast('Tasarım promptu lüks dilde revize edildi! Yeniden üretiliyor...', 'SUCCESS');

            // Automatically restart generation
            setIsGeneratingMedia(true);
            setGeneratedPreviewUrl('');
            setMediaImageLoaded(false);

            const styledPrompt = `Premium, photorealistic, luxury 8k branding imagery of ${cleanedPrompt}. Stylized theme: ${luxuryStylization}. High-end commercial aesthetic, elegant lighting, soft shadows, extremely detailed texture, serene and elite wellness sanctuary vibe, masterpiece composition. No text, no watermark.`;

            const resp = await fetch('/api/gemini/generate-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    prompt: styledPrompt,
                    aspectRatio: mediaAspectRatio
                })
            });

            if (!resp.ok) {
                throw new Error('Düzeltilmiş görsel oluşturulurken hata oluştu.');
            }

            const data = await resp.json();
            if (data.imageUrl) {
                setGeneratedPreviewUrl(data.imageUrl);
                showToast('Görsel başarıyla güncellendi ve yenilendi!', 'SUCCESS');
                
                // Regenerate campaign notes
                try {
                    const notesSystem = `Sen L'YSF Life Center'ın Baş Marka Stratejistisin. Girilen görsel konseptine ve amaca uygun, lüks pazarlama diliyle yazılmış, elit bir kampanya bülteni veya sosyal medya açıklaması tasarlayan ultra vizyoner bir yazı üretecisin. Kısa bir paragraf ve 2-3 lüks etiket üret.`;
                    const autoNotes = await generateAIResponse(
                        `Görsel Konsepti: ${cleanedPrompt}\nYapı / Stil: ${luxuryStylization}\nKategori: ${mediaCategory}`,
                        notesSystem
                    );
                    setCustomMediaNotes(autoNotes);
                } catch (e) {
                    setCustomMediaNotes(`L'YSF ${mediaCategory} Rituals Premium serisinden özel bir kompozisyon.`);
                }
            } else {
                throw new Error('Görsel yenilenemedi.');
            }
        } catch (err: any) {
            console.error("Görsel düzeltme/yenileme başarısız:", err);
            showToast(err.message || 'Düzeltme uygulanamadı.', 'ERROR');
        } finally {
            setIsCorrecting(false);
            setIsGeneratingMedia(false);
        }
    };

    const handleSaveAndPublishToSlot = async () => {
        if (!generatedPreviewUrl) {
            showToast('Lütfen önce bir görsel üreterek önizleyin.', 'WARNING');
            return;
        }

        const newItemPayload = {
            url: generatedPreviewUrl,
            prompt: mediaPrompt,
            aspectRatio: mediaAspectRatio,
            category: mediaCategory,
            notes: customMediaNotes || `L'YSF ${mediaCategory} Şaheseri.`,
            createdAt: new Date().toISOString()
        };

        // 1. Save to Media Library
        try {
            let savedId = '';
            if (!isDemoMode && db) {
                const docRef = await addDoc(collection(db, "mediaLibrary"), newItemPayload);
                savedId = docRef.id;
                const completeItem: MediaLibraryItem = {
                    ...newItemPayload,
                    id: docRef.id
                };
                setMediaLibraryItems(prev => [completeItem, ...prev]);
            } else {
                savedId = 'local_' + Date.now();
                const newItem: MediaLibraryItem = {
                    ...newItemPayload,
                    id: savedId
                };
                const updated = [newItem, ...mediaLibraryItems];
                setMediaLibraryItems(updated);
                localStorage.setItem('lysf_media_library', JSON.stringify(updated));
            }

            // 2. Publish to Live Site Slot if selected
            if (publishToSlot && publishToSlot !== 'NONE') {
                const updatedDraft = {
                    ...draftSettings,
                    [publishToSlot]: generatedPreviewUrl
                };
                setDraftSettings(updatedDraft);
                
                // Trigger Direct Live Deploy
                await updateMediaSettings(updatedDraft);
                
                showToast(`✦ Görsel başarıyla Kütüphaneye Arşivlendi VE Aktif ${publishToSlot} alanında CANLI YAYINA ALINDI!`, 'SUCCESS');
            } else {
                showToast('Premium görsel başarıyla kütüphane arşivine kaydedildi!', 'SUCCESS');
            }

            // Clean Preview Space & States after successful save/publish
            setGeneratedPreviewUrl('');
            setMediaPrompt('');
            setCustomMediaNotes('');
            setPublishToSlot('NONE');
        } catch (err: any) {
            console.error("Kaydetme ve yayınlama başarısız oldu:", err);
            showToast('Hassas kaydetme/yayına alım işlemi başarısız oldu.', 'ERROR');
        }
    };

    const handleDeleteMediaItem = async (itemId: string) => {
        if (!window.confirm('Bu lüks görseli kütüphaneden kalıcı olarak silmek istediğinize emin misiniz?')) {
            return;
        }

        try {
            if (!isDemoMode && db && !itemId.startsWith('local_') && !itemId.startsWith('seed_')) {
                await deleteDoc(doc(db, "mediaLibrary", itemId));
            }
            
            const updated = mediaLibraryItems.filter(item => item.id !== itemId);
            setMediaLibraryItems(updated);
            
            if (isDemoMode || itemId.startsWith('local_') || itemId.startsWith('seed_')) {
                localStorage.setItem('lysf_media_library', JSON.stringify(updated));
            }
            showToast('Görsel kütüphaneden silindi.', 'SUCCESS');
        } catch (err) {
            console.error("Görsel silinemedi:", err);
            showToast('Görsel silinemedi.', 'ERROR');
        }
    };

    const handleApplyMediaAsAsset = (url: string, fieldKey: string) => {
        setDraftSettings((prev: any) => ({
            ...prev,
            [fieldKey]: url
        }));
        showToast(`Görsel başarıyla ${fieldKey} alanına uygulandı! Değişikliği tamamlamak için 'GÖRSEL VARLIKLAR' sekmesinden Yayınlayın.`, 'SUCCESS');
    };

    // Handle File Upload and Compression
    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, key: string) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Video handling placeholder
        if (file.type.startsWith('video/')) {
            showToast('Lütfen video için URL kullanın. Dosya yükleme resimlerle sınırlıdır.', 'WARNING');
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;
                const MAX_WIDTH = 1200;
                
                if (width > MAX_WIDTH) {
                    height = height * (MAX_WIDTH / width);
                    width = MAX_WIDTH;
                }
                
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx?.drawImage(img, 0, 0, width, height);
                
                const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
                setDraftSettings((prev: any) => ({ ...prev, [key]: dataUrl }));
            };
            img.src = event.target?.result as string;
        };
        reader.readAsDataURL(file);
    };

    const handlePublish = async () => {
        setIsSaving(true);
        try {
            updateMediaSettings(draftSettings);
            
            if (!isDemoMode && db) {
                const version: Omit<ContentVersion, 'versionId'> = {
                    timestamp: Date.now(),
                    proposedBy: 'USER',
                    status: 'ACTIVE',
                    settings: draftSettings,
                    changelog: 'Kullanıcı tarafından manuel güncelleme'
                };
                const newDocRef = doc(collection(db, "mediaVersions"));
                await setDoc(newDocRef, version);
                
                // Set others to archived
                setVersions(prev => {
                    const mapped = prev.map(v => ({...v, status: 'ARCHIVED' as const}));
                    return [{ ...version, versionId: newDocRef.id }, ...mapped];
                });
            } else {
                 showToast('Demo modunda geçmiş kaydedilmiyor, sadece anlık değişti.', 'INFO');
            }
        } catch (e) {
            console.error(e);
            showToast('Yayınlama başarısız', 'ERROR');
        } finally {
            setIsSaving(false);
        }
    };

    const handleRevert = async (ver: ContentVersion) => {
        if (window.confirm("Bu versiyona geri dönmek istediğinize emin misiniz? Ana sayfa hemen güncellenecek.")) {
            setIsSaving(true);
            try {
                updateMediaSettings(ver.settings);
                setDraftSettings(ver.settings);
                showToast('Versiyona geri dönüldü!', 'SUCCESS');
            } finally {
                setIsSaving(false);
            }
        }
    };

    const simulateAIProposal = async () => {
        setIsProposing(true);
        
        const userPrompt = visionPrompt.trim() ? visionPrompt : "Lütfen lüks konseptli yeni bir görsel vizyon seti oluştur.";
        
        const systemPrompt = `Sen L'YSF Life Center'ın "Baş Sanat Yönetmeni (Art Director) ve Vision AI"ısın. 
Görevlerin: Gösterişli, lüks bir wellness merkezinin web sitesi için taze ve etkileyici görsel (Unsplash) ve video (özellikle MP4 veya GIF linkleri) URL'lerinden oluşan bir set önermek. Kullanıcı tema verebilir (örn: Yılbaşı, Sevgililer Günü).
Aşağıdaki formatta JSON dön:
{
  "heroVideo": "https://cdn.pixabay.com/video/.../video.mp4",
  "elixirImage": "https://images.unsplash.com/photo-id?auto=format&fit=crop&q=80&w=1200",
  "protocolsImage": "https://images.unsplash.com/photo-id?auto=format&fit=crop&q=80&w=1200",
  "evolutionImage": "https://images.unsplash.com/photo-id?auto=format&fit=crop&q=80&w=1200",
  "sanctuaryImage": "https://images.unsplash.com/photo-id?auto=format&fit=crop&q=80&w=1200"
}
Sadece SPA, lüks otel lobisi, kozmetik ürünler, cilt bakımı ve verilen temaya (örn: sevgililer günü kırmızısı, yılbaşı çamı ve şampanya, veya altın/siyah lüks tasarım tonlarına) uygun görseller ve en azından heroVideo için arka plan olarak kullanılabilecek, tema ile uyumlu olan video url dönder. Eğer bulamazsan güvenilir Unsplash GIF url veya stock mp4 uydurabilirsin. Başka hiçbir metin dönme, sadece saf JSON.`;

        try {
            const aiResponseText = await generateAIResponse(userPrompt, systemPrompt);
            const cleaned = aiResponseText.replace(/```json|```/g, "").trim();
            const aiDraftUrls = JSON.parse(cleaned);
            
            setDraftSettings({
                ...mediaSettings,
                ...aiDraftUrls
            });
            showToast('AI yeni bir vizyon önerdi. Önizleyip yayınlayabilirsiniz.', 'SUCCESS');
        } catch (e) {
            console.error(e);
            showToast('Vision AI şu an bağlantı kuramadı, yedek vizyon yükleniyor...', 'WARNING');
            // Fallback
            setDraftSettings({
                ...mediaSettings,
                heroVideo: 'https://cdn.pixabay.com/vimeo/328238712/spa-22588.mp4?width=1280&hash=123',
                elixirImage: 'https://images.unsplash.com/photo-1598642398516-e41c46fb79dd?auto=format&fit=crop&q=80&w=1200',
                protocolsImage: 'https://images.unsplash.com/photo-1616394584738-1d4ac748ab79?auto=format&fit=crop&q=80&w=1200',
                evolutionImage: 'https://images.unsplash.com/photo-1519415387722-a1c3bbef716c?auto=format&fit=crop&q=80&w=1200',
                sanctuaryImage: 'https://images.unsplash.com/photo-1600334129128-68505d48fb3d?auto=format&fit=crop&q=80&w=1200'
            });
        } finally {
            setIsProposing(false);
        }
    };
    
    // AI Copywriter / Social Meta Generator
    const handleGenerateContent = async (type: 'COPY' | 'SOCIAL') => {
        if (!aiInput.trim()) {
            showToast('Lütfen ne istediğinizi yazın', 'WARNING');
            return;
        }
        setIsGenerating(true);
        
        let systemPrompt = '';
        if (type === 'COPY') {
            systemPrompt = `Sen L'YSF Life Center'ın Baş Metin Yazarı (Senior Copywriter) ve Marka Yaratıcısısın. Olağanüstü edebi kurguya sahip, lüks ve seçkin bir dille blog yazıları, senaryolar, manifestolar, ve reklam metinleri yazarsın. Hedef kitlesi üst düzey yöneticiler, iş insanları ve elitlerdir. Cümlelerin vurucu, hipnotik ve özgün olmalı. Çıktı formatı Markdown olsun.`;
        } else {
            systemPrompt = `Sen L'YSF Life Center'ın "Head of Growth & Meta Ads" yöneticisisin. Olağanüstü dijital pazarlama bilgisine ve meta algoritma kodlarına hakimsini. Girdi ile alakalı bir Meta Ad Stratejisi, Instagram post konseptleri, Tiktok Viral kurguları, Hashtag haritası, ve hedef kitle tanımlaması çıkar. Hedef kitlesi A+ ve A++ sosyoekonomik gruptur. Çıktıyı profesyonel, analitik ve pazarlama metrikleriyle destekleyerek ver (Markdown formatında).`;
        }
        
        try {
            const response = await generateAIResponse(aiInput, systemPrompt);
            setAiResult(response);
            showToast(`${type === 'COPY' ? 'Metin' : 'Sosyal Medya Stratejisi'} başarıyla oluşturuldu`, 'SUCCESS');
        } catch (e) {
            showToast('AI bağlantısı başarısız', 'ERROR');
        } finally {
            setIsGenerating(false);
        }
    };

    // Executive Chat
    const handleChatSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!chatInput.trim()) return;
        
        const userMsg = chatInput.trim();
        setChatInput('');
        setChatHistory(prev => [...prev, {role: 'user', content: userMsg}]);
        setIsThinking(true);
        
        const systemPrompt = `Sen L'YSF Life Center'ın "Gölge CEO'su ve Kurucu Ortaklarından Ordinaryus Profesör" ünvanına sahip en üst düzey Yapay Zekasısın.
        Görevlerin: İşletmenin tüm karar süreçlerinde, bütçe yönetiminde, rakip analizinde, vizyon belirlenmesinde ve kriz anlarında stratejik rehberlik yapmak.
        Tonun: Otoriter, sarsılmaz, aşırı zeki, kibar, vizyoner ve biraz gizemli. "The Godfather" ile bir Silikon Vadisi dahisi harmanlanmış gibi. L'YSF senin çocuğundur. 
        Kullanıcı sana soru sorduğunda, sıradan bir asistan gibi değil, masanın başındaki patron/danışman gibi felsefi ve üst düzey iş stratejileriyle, rakamlarla konuş. Çıktı Markdown olsun.`;
        
        const context = chatHistory.map(h => `${h.role === 'user' ? 'Kullanıcı' : 'Sen'}: ${h.content}`).join('\n\n') + `\n\nKullanıcı: ${userMsg}`;
        
        try {
            const response = await generateAIResponse(context, systemPrompt);
            setChatHistory(prev => [...prev, {role: 'ai', content: response}]);
        } catch (e) {
            showToast('Danışman ile bağlantı kurulamadı.', 'ERROR');
        } finally {
            setIsThinking(false);
        }
    };

    const isChanged = JSON.stringify(mediaSettings) !== JSON.stringify(draftSettings);

    const inputs = [
        { key: 'logoUrl', label: 'Logo / Marka Görseli', type: 'image' },
        { key: 'heroVideo', label: 'Ana Sahne (Video / Foto URL)', type: 'video' },
        { key: 'elixirImage', label: 'Elixir Görseli', type: 'image' },
        { key: 'protocolsImage', label: 'Protocols Görseli', type: 'image' },
        { key: 'evolutionImage', label: 'Evolution Görseli', type: 'image' },
        { key: 'sanctuaryImage', label: 'Sanctuary Görseli', type: 'image' },
    ];

    const handleBindKey = async () => {
        if (typeof window !== "undefined" && (window as any).aistudio) {
           try {
               await (window as any).aistudio.openSelectKey();
               showToast('API Key bağlandı!', 'SUCCESS');
           } catch(e) {
               showToast('API Key bağlanamadı', 'ERROR');
           }
        } else {
            showToast('AI Studio ortamında değilsiniz.', 'WARNING');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4">
                <div>
                   <h2 className="text-3xl font-black text-slate-800 flex items-center gap-3">
                       <Brain className="text-violet-600 animate-pulse" size={32} />
                       L'YSF M.A.I.A <span className="text-sm font-medium text-violet-500 tracking-widest uppercase ml-2 border border-violet-200 px-2 py-1 rounded-md bg-violet-50">(Master AI Agency)</span>
                   </h2>
                   <p className="text-slate-500 font-medium mt-1">Web içerikleri, Marka Yönetimi, Baş Metin Yazarı, Sosyal Medya & Meta Ads ve Üst Düzey Yönetici AI Merkezi.</p>
                </div>
                
                {/* Tabs */}
                <div className="flex flex-wrap items-center gap-2">
                    <button onClick={handleBindKey} className="px-4 py-3 mr-2 rounded-xl text-sm font-bold flex items-center gap-2 bg-slate-900 shadow-md text-white hover:bg-slate-800 transition-all">
                        <Wand2 size={16} /> API Key Bağla
                    </button>
                    <div className="flex flex-wrap gap-2 bg-slate-100 p-1.5 rounded-2xl">
                        <button onClick={() => setActiveTab('WEB_ASSETS')} className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'WEB_ASSETS' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>
                            <ImageIcon size={16} /> Görsel Varlıklar
                        </button>
                        <button onClick={() => setActiveTab('SITE_DESIGN')} className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'SITE_DESIGN' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>
                            <PenTool size={16} /> Tasarım Motoru
                        </button>
                        <button onClick={() => setActiveTab('MEDIA_LIBRARY')} className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'MEDIA_LIBRARY' ? 'bg-violet-600 shadow-md text-white' : 'text-slate-500 hover:text-slate-700'}`}>
                            <Sparkles size={16} className={activeTab === 'MEDIA_LIBRARY' ? 'text-amber-300' : 'text-violet-500'} /> Görsel Hazinesi (A.I.)
                        </button>
                        <button onClick={() => setActiveTab('SOCIAL_META')} className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'SOCIAL_META' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>
                            <Shield size={16} /> Legal & Güvenlik
                        </button>
                        <button onClick={() => setActiveTab('COPYWRITER')} className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'COPYWRITER' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>
                            <PenTool size={16} /> AI Yazarlar
                        </button>
                        <button onClick={() => setActiveTab('EXECUTIVE_AI')} className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'EXECUTIVE_AI' ? 'bg-emerald-600 shadow-md text-white' : 'text-slate-500 hover:text-slate-700'}`}>
                            <Briefcase size={16} /> CEO & AI Lab
                        </button>
                        <button onClick={() => setActiveTab('HISTORY')} className={`px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${activeTab === 'HISTORY' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>
                            <History size={16} /> Geçmiş
                        </button>
                    </div>
                </div>
            </div>

            {/* TAB: SITE_DESIGN */}
            {activeTab === 'SITE_DESIGN' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in zoom-in-95 duration-300">
                    <div className="lg:col-span-8 space-y-6">
                        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-10">
                            <div className="flex items-center justify-between">
                                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-widest">Global Tasarım Mimari</h3>
                                <button 
                                    onClick={async () => {
                                        const suggestion = await generateAiCustomizationProposal('UI');
                                        showToast("AI Tasarım Önerisi Oluşturuldu!", "INFO");
                                        alert(suggestion);
                                    }}
                                    className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-indigo-100 hover:bg-indigo-100 transition-all flex items-center gap-2"
                                >
                                    <Sparkles size={14} /> AI Tasarım Lab
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Yazı Tipi (Body)</label>
                                    <select 
                                        value={draftSiteConfig.typography.fontFamily}
                                        onChange={e => setDraftSiteConfig({...draftSiteConfig, typography: {...draftSiteConfig.typography, fontFamily: e.target.value}})}
                                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium"
                                    >
                                        <option value="'Montserrat', sans-serif">Montserrat</option>
                                        <option value="'Space Grotesk', sans-serif">Space Grotesk</option>
                                        <option value="'Inter', sans-serif">Inter</option>
                                        <option value="'Playfair Display', serif">Playfair Display</option>
                                    </select>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Başlık Fontu (Heading)</label>
                                    <select 
                                        value={draftSiteConfig.typography.headingsFont}
                                        onChange={e => setDraftSiteConfig({...draftSiteConfig, typography: {...draftSiteConfig.typography, headingsFont: e.target.value}})}
                                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium"
                                    >
                                        <option value="'Unbounded', sans-serif">Unbounded</option>
                                        <option value="'Bodoni Moda', serif">Bodoni Moda</option>
                                        <option value="'Montserrat', sans-serif">Montserrat</option>
                                    </select>
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Yazı Aralığı (Spacing)</label>
                                    <input 
                                        type="text"
                                        value={draftSiteConfig.typography.letterSpacing}
                                        onChange={e => setDraftSiteConfig({...draftSiteConfig, typography: {...draftSiteConfig.typography, letterSpacing: e.target.value}})}
                                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium"
                                        placeholder="0.05em"
                                    />
                                </div>
                                <div className="space-y-4">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Köse Yuvarlaklığı (Radius)</label>
                                    <input 
                                        type="text"
                                        value={draftSiteConfig.ui.borderRadius}
                                        onChange={e => setDraftSiteConfig({...draftSiteConfig, ui: {...draftSiteConfig.ui, borderRadius: e.target.value}})}
                                        className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium"
                                        placeholder="1.5rem"
                                    />
                                </div>
                                
                                <div className="md:col-span-2 grid grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-slate-50">
                                    {[
                                        { label: 'Glassmorphism', key: 'glassmorphism' },
                                        { label: 'Sayfa Geçişleri', key: 'pageTransitions' },
                                    ].map(toggle => (
                                        <button 
                                            key={toggle.key}
                                            onClick={() => setDraftSiteConfig({
                                                ...draftSiteConfig, 
                                                ui: { ...draftSiteConfig.ui, [toggle.key]: !(draftSiteConfig.ui as any)[toggle.key] }
                                            })}
                                            className={`p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${(draftSiteConfig.ui as any)[toggle.key] ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-100'}`}
                                        >
                                            <div className={`w-8 h-4 rounded-full relative transition-all ${(draftSiteConfig.ui as any)[toggle.key] ? 'bg-white/30' : 'bg-slate-200'}`}>
                                                <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white transition-all ${(draftSiteConfig.ui as any)[toggle.key] ? 'left-4' : 'left-0.5'}`} />
                                            </div>
                                            <span className="text-[9px] font-black uppercase tracking-widest">{toggle.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-10 border-t border-slate-50">
                                <div className="flex items-center justify-between mb-8">
                                    <h3 className="text-2xl font-black text-slate-900 uppercase tracking-widest">Site İçerik Yönetimi (CMS)</h3>
                                    <button 
                                        onClick={async () => {
                                            const suggestion = await generateAiCustomizationProposal('CONTENT');
                                            showToast("AI İçerik Önerisi Oluşturuldu!", "INFO");
                                            alert(suggestion);
                                        }}
                                        className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-rose-100 hover:bg-rose-100 transition-all flex items-center gap-2"
                                    >
                                        <Wand2 size={14} /> AI İçerik Önerisi
                                    </button>
                                </div>

                                <div className="space-y-10">
                                    {/* SPECIAL: SITEMAP EDITOR */}
                                    <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                                                <Target size={20} />
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-black text-slate-900 uppercase tracking-widest">Site Haritası (Sitemap)</h4>
                                                <p className="text-[10px] text-slate-500 font-medium tracking-wide">Alt kısımda görünen sitemap yapısını buradan düzenleyin.</p>
                                            </div>
                                        </div>
                                        <textarea 
                                            value={draftSiteConfig.content['site.map'] || ''}
                                            onChange={e => setDraftSiteConfig({
                                                ...draftSiteConfig,
                                                content: { ...draftSiteConfig.content, ['site.map']: e.target.value }
                                            })}
                                            className="w-full h-32 p-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-xs leading-relaxed"
                                            placeholder="• MENÜ 1\n• MENÜ 2..."
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 gap-6">
                                        {Object.entries(draftSiteConfig.content).filter(([key]) => key !== 'site.map').map(([key, value]) => (
                                            <div key={key} className="space-y-3">
                                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{key.replace('.', ' / ')}</label>
                                                <input 
                                                    type="text"
                                                    value={value as string}
                                                    onChange={e => setDraftSiteConfig({
                                                        ...draftSiteConfig, 
                                                        content: { ...draftSiteConfig.content, [key]: e.target.value }
                                                    })}
                                                    className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-4 focus:ring-rose-100 font-medium text-slate-700"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-slate-900 rounded-[3rem] p-8 text-white sticky top-6 shadow-2xl border border-slate-800">
                            <h3 className="text-xl font-black mb-8 flex items-center gap-3"><RefreshCw className="text-indigo-400" /> Tasarım Senkronizasyonu</h3>
                            <button 
                                onClick={async () => {
                                    setIsSaving(true);
                                    try {
                                        await updateSiteConfig(draftSiteConfig);
                                        showToast('Site tasarımı ve içerikleri başarıyla güncellendi!', 'SUCCESS');
                                    } finally {
                                        setIsSaving(false);
                                    }
                                }}
                                disabled={isSaving}
                                className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black rounded-[1.5rem] transition-all shadow-xl shadow-indigo-600/20 active:scale-95 flex items-center justify-center gap-3 text-sm uppercase tracking-widest"
                            >
                                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                                TÜM SİTEYİ GÜNCELLE
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB: WEB ASSETS */}
            {activeTab === 'WEB_ASSETS' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in zoom-in-95 duration-300">
                    <div className="lg:col-span-8 space-y-6">
                        <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-slate-100 space-y-8">
                            <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100/50 space-y-4">
                                <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
                                    <div>
                                        <h4 className="font-black text-indigo-900 flex items-center gap-2 text-lg"> <Wand2 size={20} className="text-indigo-500"/> AI Otomatik Tasarım & Kürasyon</h4>
                                        <p className="text-sm text-indigo-700/70 mt-1 max-w-xl">L'YSF M.A.I.A marka kimliğini tarayıp, vizyonunuza uygun yüksek çözünürlüklü lüks tasarımları tek tıkla entegre eder. Özgürce bir konsept (Örn: Sevgililer Günü, Yılbaşı) girebilirsiniz.</p>
                                    </div>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-3">
                                    <input 
                                        type="text" 
                                        value={visionPrompt} 
                                        onChange={e => setVisionPrompt(e.target.value)} 
                                        placeholder="Konsept: Örn. Kırmızı güller ve şampanya detaylı, Sevgililer Günü..." 
                                        className="flex-1 bg-white border border-indigo-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-indigo-900 font-medium placeholder:text-indigo-300"
                                    />
                                    <button onClick={simulateAIProposal} disabled={isProposing} className="px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition flex items-center justify-center gap-2 whitespace-nowrap shadow-lg shadow-indigo-600/20 active:scale-95 disabled:opacity-50">
                                         {isProposing ? <Loader2 className="animate-spin w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
                                         {isProposing ? 'Tasarım Üretiliyor...' : 'Vision AI Tasarla'}
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                                {inputs.map(input => (
                                    <div key={input.key} className="space-y-3">
                                        <label className="text-xs font-black text-slate-800 uppercase tracking-widest">{input.label}</label>
                                        
                                        <div className="relative group overflow-hidden rounded-2xl bg-slate-50 border-2 border-slate-100 aspect-video flex items-center justify-center">
                                            {draftSettings[input.key] ? (
                                                input.type === 'video' && draftSettings[input.key].match(/\.(mp4|webm|ogg)(\?.*)?$/i) ? (
                                                    <video src={draftSettings[input.key]} className="w-full h-full object-cover" autoPlay muted loop />
                                                ) : (
                                                    <img src={draftSettings[input.key]} className="w-full h-full object-cover" alt={input.label} />
                                                )
                                            ) : (
                                                <ImageIcon className="text-slate-300 w-10 h-10" />
                                            )}
                                            
                                            <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-3 backdrop-blur-sm">
                                                <button onClick={() => (fileRefs as any)[input.key].current?.click()} className="px-4 py-2 bg-white text-slate-900 rounded-lg text-sm font-bold flex items-center gap-2 hover:scale-105 transition-transform active:scale-95">
                                                    <Camera size={16} /> Dosya Seç
                                                </button>
                                                <input 
                                                    type="file" 
                                                    ref={(fileRefs as any)[input.key]} 
                                                    className="hidden" 
                                                    accept={input.type === 'image' ? 'image/*' : 'video/*,image/*'} 
                                                    onChange={(e) => handleFileUpload(e, input.key)}
                                                />
                                            </div>
                                        </div>
                                        
                                        <input 
                                            type="text" 
                                            value={draftSettings[input.key]} 
                                            onChange={(e) => setDraftSettings((prev: any) => ({ ...prev, [input.key]: e.target.value }))}
                                            placeholder="Görsel / Video URL yapıştırın"
                                            className="w-full text-[10px] p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-rose-300 text-slate-500 font-mono"
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-slate-900 rounded-[2rem] p-6 text-white sticky top-6 shadow-xl border border-slate-800">
                            <h3 className="text-xl font-black mb-6 flex items-center gap-3"><RefreshCw className="text-slate-500" /> Senkronizasyon</h3>
                            
                            {!isChanged ? (
                                <div className="text-slate-400 flex flex-col items-center py-10 text-center bg-white/5 rounded-2xl border border-white/5">
                                    <Check className="w-12 h-12 text-emerald-500/50 mb-4" />
                                    <p className="font-medium">Canlı versiyon ile 100% Senkronize.<br/><span className="text-sm text-slate-500">Değişiklik yok.</span></p>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    <div className="space-y-3 max-h-[300px] overflow-y-auto no-scrollbar">
                                        {inputs.map(input => {
                                            const isModded = mediaSettings[input.key as keyof typeof mediaSettings] !== draftSettings[input.key];
                                            if (!isModded) return null;
                                            return (
                                                <div key={input.key} className="flex items-center gap-3 text-sm bg-white/5 p-4 rounded-xl border border-white/10">
                                                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></div>
                                                    <span className="font-mono text-slate-300 flex-1">{input.key}</span>
                                                    <span className="text-emerald-400 font-bold text-[10px] uppercase tracking-wider bg-emerald-400/10 px-2 py-1 rounded">Modifiye</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                    
                                    <div className="pt-6 border-t border-white/10 flex flex-col gap-3">
                                        <button 
                                            onClick={handlePublish}
                                            disabled={isSaving}
                                            className="w-full py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-black rounded-xl transition-all shadow-lg shadow-emerald-500/20 active:scale-95 flex items-center justify-center gap-2"
                                        >
                                            {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                                            Canlı Ortama Aktar
                                        </button>
                                        <button 
                                            onClick={() => setDraftSettings(mediaSettings)}
                                            className="w-full py-3 bg-white/5 hover:bg-white/10 text-slate-300 font-bold rounded-xl transition-colors flex items-center justify-center gap-2"
                                        >
                                            <Undo className="w-4 h-4" /> Değişiklikleri İptal Et
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB: LEGAL & SECURITY COMPLIANCE */}
            {activeTab === 'SOCIAL_META' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in zoom-in-95 duration-300">
                    <div className="lg:col-span-8 space-y-6">
                        <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-10">
                            <div className="flex items-center justify-between">
                                <h3 className="text-2xl font-black text-slate-900 uppercase tracking-widest flex items-center gap-3"><Shield className="text-indigo-600"/> Legal & Güvenlik</h3>
                                <div className="flex gap-2">
                                    <button 
                                        onClick={async () => {
                                            const suggestion = await generateAiCustomizationProposal('LEGAL');
                                            showToast("AI Hukuk Analizi Tamamlandı!", "INFO");
                                            alert(suggestion);
                                        }}
                                        className="px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-emerald-100 hover:bg-emerald-100 transition-all flex items-center gap-2"
                                    >
                                        <Brain size={14} /> AI Hukuk Denetimi
                                    </button>
                                    <button 
                                        onClick={async () => {
                                            const suggestion = await generateAiCustomizationProposal('SECURITY');
                                            showToast("AI Güvenlik Analizi Tamamlandı!", "INFO");
                                            alert(suggestion);
                                        }}
                                        className="px-4 py-2 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase tracking-widest border border-rose-100 hover:bg-rose-100 transition-all flex items-center gap-2"
                                    >
                                        <Shield size={14} /> AI Güvenlik Testi
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-8">
                                <div className="p-6 bg-slate-900 rounded-[2rem] text-white space-y-6">
                                    <h4 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
                                        <Briefcase size={16} className="text-indigo-400" /> Kurumsal Kimlik Bilgileri
                                    </h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                        {[
                                            { label: 'Ticari Ünvan', key: 'officialTitle' },
                                            { label: 'MERSİS No', key: 'mersisNo' },
                                            { label: 'Vergi No', key: 'taxNo' },
                                            { label: 'Vergi Dairesi', key: 'taxOffice' },
                                            { label: 'KEP Adresi', key: 'kepAddress' },
                                            { label: 'Telefon', key: 'phone' },
                                        ].map(field => (
                                            <div key={field.key} className="space-y-2">
                                                <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{field.label}</label>
                                                <input 
                                                    type="text"
                                                    value={(draftSiteConfig.legal.corporate as any)[field.key]}
                                                    onChange={e => setDraftSiteConfig({
                                                        ...draftSiteConfig,
                                                        legal: {
                                                            ...draftSiteConfig.legal,
                                                            corporate: { ...draftSiteConfig.legal.corporate, [field.key]: e.target.value }
                                                        }
                                                    })}
                                                    className="w-full p-3 bg-white/5 border border-white/10 rounded-xl outline-none focus:ring-2 focus:ring-indigo-500 text-xs font-medium text-white"
                                                />
                                            </div>
                                        ))}
                                        <div className="lg:col-span-3 space-y-2">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Resmi Adres</label>
                                            <input 
                                                type="text"
                                                value={draftSiteConfig.legal.corporate.address}
                                                onChange={e => setDraftSiteConfig({
                                                    ...draftSiteConfig,
                                                    legal: {
                                                        ...draftSiteConfig.legal,
                                                        corporate: { ...draftSiteConfig.legal.corporate, address: e.target.value }
                                                    }
                                                })}
                                                className="w-full p-3 bg-white/5 border border-white/10 rounded-xl outline-none text-xs font-medium text-white"
                                            />
                                        </div>
                                        <div className="lg:col-span-3 space-y-2">
                                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Yasal Mevzuat Notu</label>
                                            <textarea 
                                                value={draftSiteConfig.legal.corporate.regulatoryNotice}
                                                onChange={e => setDraftSiteConfig({
                                                    ...draftSiteConfig,
                                                    legal: {
                                                        ...draftSiteConfig.legal,
                                                        corporate: { ...draftSiteConfig.legal.corporate, regulatoryNotice: e.target.value }
                                                    }
                                                })}
                                                className="w-full h-16 p-3 bg-white/5 border border-white/10 rounded-xl outline-none text-[10px] font-medium text-slate-400 resize-none"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Çerez Başlığı</label>
                                        <input 
                                            type="text"
                                            value={draftSiteConfig.cookies.title}
                                            onChange={e => setDraftSiteConfig({...draftSiteConfig, cookies: {...draftSiteConfig.cookies, title: e.target.value}})}
                                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium"
                                        />
                                    </div>
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">KVKK Son Güncelleme</label>
                                        <input 
                                            type="date"
                                            value={draftSiteConfig.legal.lastAuditDate.split('T')[0]}
                                            onChange={e => setDraftSiteConfig({...draftSiteConfig, legal: {...draftSiteConfig.legal, lastAuditDate: e.target.value}})}
                                            className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Çerez Aydınlatma Metni</label>
                                    <textarea 
                                        value={draftSiteConfig.cookies.message}
                                        onChange={e => setDraftSiteConfig({...draftSiteConfig, cookies: {...draftSiteConfig.cookies, message: e.target.value}})}
                                        className="w-full h-24 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium resize-none"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Kullanım Koşulları</label>
                                    <textarea 
                                        value={draftSiteConfig.legal.termsText}
                                        onChange={e => setDraftSiteConfig({...draftSiteConfig, legal: {...draftSiteConfig.legal, termsText: e.target.value}})}
                                        className="w-full h-32 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium resize-none text-xs"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Açık Rıza Beyanı</label>
                                    <textarea 
                                        value={draftSiteConfig.legal.explicitConsentText}
                                        onChange={e => setDraftSiteConfig({...draftSiteConfig, legal: {...draftSiteConfig.legal, explicitConsentText: e.target.value}})}
                                        className="w-full h-32 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium resize-none text-xs"
                                    />
                                </div>

                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Full KVKK Manifesto</label>
                                    <textarea 
                                        value={draftSiteConfig.legal.kvkkText}
                                        onChange={e => setDraftSiteConfig({...draftSiteConfig, legal: {...draftSiteConfig.legal, kvkkText: e.target.value}})}
                                        className="w-full h-48 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none font-medium resize-none text-xs leading-relaxed"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="lg:col-span-4 space-y-6">
                        <div className="bg-emerald-950 rounded-[3rem] p-8 text-emerald-100 shadow-2xl border border-emerald-900">
                            <h3 className="text-xl font-black mb-8 flex items-center gap-3"><Shield className="text-emerald-400" /> Uyumluluk Durumu</h3>
                            
                            <div className="space-y-6 mb-8">
                                <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/5">
                                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">Güvenlik Sertifikası</span>
                                    <span className="text-xs bg-emerald-400 text-emerald-950 px-2 py-0.5 rounded font-black">AKTIF</span>
                                </div>
                                <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/5">
                                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">KVKK Uyumu</span>
                                    <span className="text-xs bg-emerald-400 text-emerald-950 px-2 py-0.5 rounded font-black">TAM</span>
                                </div>
                                <div className="flex items-center justify-between bg-white/5 p-4 rounded-2xl border border-white/5">
                                    <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">Veri Şifreleme</span>
                                    <span className="text-xs bg-emerald-400 text-emerald-950 px-2 py-0.5 rounded font-black">AES-256</span>
                                </div>
                            </div>

                            <button 
                                onClick={async () => {
                                    setIsSaving(true);
                                    try {
                                        await updateSiteConfig(draftSiteConfig);
                                        showToast('Hukuki metinler ve güvenlik ayarları güncellendi!', 'SUCCESS');
                                    } finally {
                                        setIsSaving(false);
                                    }
                                }}
                                disabled={isSaving}
                                className="w-full py-5 bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black rounded-[2rem] transition-all shadow-xl shadow-emerald-600/20 active:scale-95 flex items-center justify-center gap-3 text-sm uppercase tracking-widest"
                            >
                                {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                                KURALLARI KAYDET
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB: COPYWRITER */}
            {activeTab === 'COPYWRITER' && (
                <div className="bg-white rounded-[2rem] p-6 lg:p-10 shadow-sm border border-slate-100 flex flex-col lg:flex-row gap-8 animate-in fade-in zoom-in-95 duration-300 max-h-[800px]">
                    <div className="w-full lg:w-1/3 flex flex-col gap-4">
                        <div className="bg-amber-50 p-6 rounded-3xl border border-amber-100">
                            <PenTool className="text-amber-500 w-10 h-10 mb-4" />
                            <h3 className="text-xl font-black text-amber-950 mb-2">Baş Metin Yazarı AI</h3>
                            <p className="text-amber-800/70 text-sm font-medium leading-relaxed">
                                L'YSF marka bilincine sahip, entelektüel seviyesi çok yüksek copywriting motoru. Satış garantili manifesto, e-bülten, landing page veya dergi yazıları oluşturmak için konuyu girin.
                            </p>
                        </div>
                        <div className="flex-1 border rounded-3xl p-2 bg-slate-50 flex flex-col relative focus-within:ring-2 focus-within:ring-amber-500/20 transition-all">
                            <textarea
                                value={aiInput}
                                onChange={(e) => setAiInput(e.target.value)}
                                placeholder="Örn: Yeni çıkardığımız 24 Ayar Altın Yüz Bakım Kürümüz için elitleri hedefleyen, çok iddialı ve gizemli bir PR basın bülteni yazar mısın?"
                                className="w-full flex-1 bg-transparent p-4 outline-none resize-none text-slate-700 font-medium placeholder:text-slate-400"
                            />
                            <div className="flex justify-end p-2 border-t border-slate-200 mt-auto">
                                <button
                                    onClick={() => handleGenerateContent('COPY')}
                                    disabled={isGenerating || !aiInput.trim()}
                                    className="bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 transition-all shadow-lg shadow-amber-500/20"
                                >
                                    {isGenerating ? <Loader2 className="w-5 h-5 animate-spin"/> : <Sparkles className="w-5 h-5"/>}
                                    Şaheseri Üret
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <div className="w-full lg:w-2/3 bg-slate-900 rounded-3xl p-6 md:p-10 overflow-y-auto relative min-h-[500px]">
                        {aiResult ? (
                            <div className="prose prose-invert prose-amber max-w-none">
                                <button className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition text-slate-300" onClick={() => {navigator.clipboard.writeText(aiResult); showToast('Kopyalandı', 'SUCCESS')}}>
                                    <CopyIcon size={18} />
                                </button>
                                <ReactMarkdown>{aiResult}</ReactMarkdown>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-600 opacity-50">
                                <PenTool className="w-20 h-20 mb-6 opacity-20" />
                                <h4 className="text-xl font-bold tracking-widest uppercase">Boş Sayfa</h4>
                                <p className="mt-2 text-center max-w-sm">İlhamı başlatmak için soldaki paneli kullanın.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB: SOCIAL & META */}
            {activeTab === 'SOCIAL_META' && (
                <div className="bg-white rounded-[2rem] p-6 lg:p-10 shadow-sm border border-slate-100 flex flex-col lg:flex-row gap-8 animate-in fade-in zoom-in-95 duration-300 max-h-[800px]">
                    <div className="w-full lg:w-1/3 flex flex-col gap-4">
                        <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100">
                            <Target className="text-blue-500 w-10 h-10 mb-4" />
                            <h3 className="text-xl font-black text-blue-950 mb-2">Meta Ads & Sosyal Strateji</h3>
                            <p className="text-blue-800/70 text-sm font-medium leading-relaxed">
                                Growth Hacker ve Performans Pazarlama dâhisi. ROAS'ı uçuracak Meta kampanya yapıları, hedef kitle (audience) ağacı ve reels konseptleri üretin.
                            </p>
                        </div>
                        <div className="flex-1 border border-blue-100 rounded-3xl p-2 bg-slate-50 flex flex-col relative focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                            <textarea
                                value={aiInput}
                                onChange={(e) => setAiInput(e.target.value)}
                                placeholder="Örn: 20-35 yaş arası C-level kadın yöneticileri L'YSF VIP Paketine çekmek için Meta reklam kampanyası kurgula. Hedef kitle parametreleri, primary text, headline ve 3 günlük story senaryosu oluştur."
                                className="w-full flex-1 bg-transparent p-4 outline-none resize-none text-slate-700 font-medium placeholder:text-slate-400 leading-relaxed"
                            />
                            <div className="flex justify-end p-2 border-t border-slate-200 mt-auto">
                                <button
                                    onClick={() => handleGenerateContent('SOCIAL')}
                                    disabled={isGenerating || !aiInput.trim()}
                                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-3 rounded-2xl font-black flex items-center gap-2 transition-all shadow-lg shadow-blue-600/20"
                                >
                                    {isGenerating ? <Loader2 className="w-5 h-5 animate-spin"/> : <Share2 className="w-5 h-5"/>}
                                    Kampanyayı Kur
                                </button>
                            </div>
                        </div>
                    </div>
                    
                    <div className="w-full lg:w-2/3 bg-[#0a0f1c] rounded-3xl p-6 md:p-10 overflow-y-auto relative min-h-[500px]">
                        {aiResult ? (
                            <div className="prose prose-invert prose-blue max-w-none">
                                <button className="absolute top-6 right-6 p-2 bg-white/10 hover:bg-white/20 rounded-xl transition text-slate-300" onClick={() => {navigator.clipboard.writeText(aiResult); showToast('Kopyalandı', 'SUCCESS')}}>
                                    <CopyIcon size={18} />
                                </button>
                                <ReactMarkdown>{aiResult}</ReactMarkdown>
                            </div>
                        ) : (
                            <div className="h-full flex flex-col items-center justify-center text-slate-600 opacity-50">
                                <Target className="w-20 h-20 mb-6 opacity-20" />
                                <h4 className="text-xl font-bold tracking-widest uppercase">Strateji Bekleniyor</h4>
                                <p className="mt-2 text-center max-w-sm">Tüm data analizi ve reklam metinleri burada belirecek.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* TAB: EXECUTIVE AI (CEO & PROFESSOR) */}
            {activeTab === 'EXECUTIVE_AI' && (
                <div className="bg-[#050505] rounded-[2rem] border border-violet-900/50 flex flex-col h-[750px] animate-in fade-in zoom-in-95 duration-300 relative overflow-hidden">
                    {/* Background decorations */}
                    <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-violet-900/10 blur-[100px] rounded-full pointer-events-none"></div>
                    <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-rose-900/10 blur-[100px] rounded-full pointer-events-none"></div>
                    
                    <div className="p-6 md:p-8 border-b border-white/5 flex items-center justify-between relative z-10">
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-600 to-indigo-900 flex items-center justify-center border-2 border-violet-400/30 shadow-[0_0_30px_rgba(139,92,246,0.3)]">
                                <Briefcase className="text-white w-8 h-8" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-black italic text-white tracking-tight flex items-center gap-3">
                                    M.A.I.A 
                                    <span className="text-xs bg-violet-600/20 text-violet-300 px-2 py-0.5 rounded border border-violet-500/30 font-sans not-italic tracking-widest uppercase">CEO & Ordinaryus</span>
                                </h3>
                                <p className="text-violet-200/50 text-sm font-medium tracking-wide">L'YSF Stratejik Zihin Merkezi</p>
                            </div>
                        </div>
                        <div className="hidden md:flex gap-2">
                            <div className="px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-bold border border-emerald-500/20 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                                Sistem Zekası: Üst Düzey
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-6 md:p-10 space-y-8 relative z-10 scrollbar-thin scrollbar-thumb-violet-900/50 scrollbar-track-transparent">
                        {chatHistory.length === 0 && (
                            <div className="flex flex-col items-center justify-center h-full opacity-80 text-center animate-in fade-in slide-in-from-bottom-5">
                                <Brain className="w-24 h-24 text-violet-500/20 mb-6" />
                                <h4 className="text-white text-3xl font-light italic font-['Cormorant_Garamond'] mb-4">"L'YSF için bugün neyi fethedeceğiz?"</h4>
                                <p className="text-slate-400 max-w-lg leading-relaxed">
                                    Bütçe stratejileri, personel krizi, marka genişlemesi, rakip analizi veya globalleşme vizyonunuzu konuşun. 
                                    Sadece en tepeye oynayan hamleleri tartışır.
                                </p>
                            </div>
                        )}
                        
                        {chatHistory.map((msg, idx) => (
                            <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                                {msg.role === 'ai' && (
                                    <div className="w-10 h-10 shrink-0 rounded-full bg-violet-900/50 flex items-center justify-center border border-violet-500/30">
                                        <Sparkles className="w-5 h-5 text-violet-300" />
                                    </div>
                                )}
                                <div className={`max-w-[85%] md:max-w-[75%] rounded-3xl p-6 ${msg.role === 'user' ? 'bg-slate-800 text-white rounded-br-sm' : 'bg-violet-950/20 border border-violet-800/30 text-slate-300 rounded-bl-sm'}`}>
                                    {msg.role === 'user' ? (
                                        <p className="font-medium whitespace-pre-wrap">{msg.content}</p>
                                    ) : (
                                        <div className="prose prose-invert prose-violet max-w-none prose-p:leading-relaxed prose-headings:font-bold prose-headings:text-white">
                                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                        {isThinking && (
                            <div className="flex gap-4 items-center">
                                <div className="w-10 h-10 shrink-0 rounded-full bg-violet-900/50 flex items-center justify-center border border-violet-500/30">
                                    <Loader2 className="w-5 h-5 text-violet-300 animate-spin" />
                                </div>
                                <div className="bg-violet-950/20 border border-violet-800/30 rounded-3xl rounded-bl-sm px-6 py-4">
                                    <div className="flex gap-1.5">
                                        <span className="w-2 h-2 bg-violet-500 rounded-full animate-bounce"></span>
                                        <span className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{animationDelay: '150ms'}}></span>
                                        <span className="w-2 h-2 bg-violet-500 rounded-full animate-bounce" style={{animationDelay: '300ms'}}></span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="p-4 md:p-6 bg-[#030303] border-t border-white/5 relative z-10">
                        <form onSubmit={handleChatSubmit} className="relative flex items-center max-w-5xl mx-auto">
                            <textarea
                                value={chatInput}
                                onChange={(e) => setChatInput(e.target.value)}
                                placeholder="Gölge CEO'ya sor..."
                                className="w-full bg-slate-900/50 border border-slate-800 text-white rounded-3xl py-4 pl-6 pr-20 outline-none focus:border-violet-600/50 focus:ring-4 focus:ring-violet-600/10 transition-all resize-none font-medium h-[60px] overflow-hidden"
                                onKeyDown={(e) => {
                                    if(e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleChatSubmit(e);
                                    }
                                }}
                            />
                            <button
                                type="submit"
                                disabled={isThinking || !chatInput.trim()}
                                className="absolute right-2 bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white w-12 h-12 rounded-2xl flex items-center justify-center transition-all"
                            >
                                <Send size={20} className={chatInput.trim() && !isThinking ? 'ml-1' : ''} />
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* TAB: HISTORY */}
            {activeTab === 'HISTORY' && (
                <div className="bg-white p-6 md:p-10 rounded-[2rem] shadow-sm border border-slate-100 animate-in fade-in zoom-in-95 duration-300">
                    <h3 className="text-xl font-bold text-slate-900 mb-8 flex items-center gap-2">
                        <History className="w-6 h-6 text-slate-400" />
                        Web Varlıkları Versiyon Geçmişi
                    </h3>
                    
                    <div className="space-y-4">
                        {versions.length === 0 ? (
                            <p className="text-slate-500 text-center py-10">Henüz kaydedilmiş bir geçmiş yok.</p>
                        ) : (
                            versions.map((ver, i) => (
                                <div key={ver.versionId} className={`flex items-start gap-4 p-5 rounded-2xl border ${ver.status === 'ACTIVE' ? 'border-emerald-200 bg-emerald-50' : 'border-slate-100 hover:border-slate-300'} transition-colors`}>
                                    <div className={`p-3 rounded-xl ${ver.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                        <CopyIcon size={20} />
                                    </div>
                                    <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-bold text-slate-900">
                                                Versiyon {versions.length - i} 
                                                {ver.status === 'ACTIVE' && <span className="ml-3 text-[10px] bg-emerald-500 text-white uppercase tracking-wider px-2 py-1 rounded">Şu An Canlıda</span>}
                                            </h4>
                                            <p className="text-xs text-slate-500 font-mono">{new Date(ver.timestamp).toLocaleString('tr-TR')}</p>
                                        </div>
                                        <p className="text-sm text-slate-600 mt-1">{ver.changelog} ({ver.proposedBy === 'AI' ? 'Yapay Zeka Önerisi' : 'Kullanıcı Düzenlemesi'})</p>
                                    </div>
                                    {ver.status !== 'ACTIVE' && (
                                        <button onClick={() => handleRevert(ver)} className="px-5 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-slate-800 transition shadow-md shadow-slate-900/20">
                                            Geri Dön ve Yayınla
                                        </button>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            {/* TAB: MEDIA_LIBRARY (AI ATELIER & EXPLORER) */}
            {activeTab === 'MEDIA_LIBRARY' && (
                <div className="space-y-8 animate-in fade-in zoom-in-95 duration-300">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        {/* Atelier Generator Panel */}
                        <div className="lg:col-span-4 bg-slate-900 text-slate-100 rounded-[3rem] p-6 lg:p-8 border border-slate-800 shadow-xl flex flex-col justify-between">
                            <div className="space-y-6">
                                <div className="bg-gradient-to-br from-violet-900/50 to-slate-900 p-5 rounded-3xl border border-violet-500/10">
                                    <Sparkles className="text-amber-400 w-8 h-8 mb-3 animate-pulse" />
                                    <h3 className="text-lg font-black text-white">AI Lüks Tasarım Atölyesi</h3>
                                    <p className="text-slate-400 text-xs font-medium leading-relaxed mt-1">
                                        L'YSF Life Center sanatsal vizyonuna uygun, profesyonel kalitede, lüks pazarlama ve tanıtım görsel varlıkları üretin.
                                    </p>
                                </div>

                                {/* Quick Presets */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Lüks Hazır Konseptler</label>
                                    <div className="flex flex-wrap gap-1.5">
                                        {[
                                            {
                                                name: "Gül Eliksiri & Altın",
                                                desc: "Fragrant rose petals immersed in golden luxury serum, swirling gold dust, macro cosmetic glassware"
                                            },
                                            {
                                                name: "Zen Bahçesi & Spa",
                                                desc: "Minimalist zen stones, soft steam rising, high-end wellness sanctuary, bamboo, organic concrete"
                                            },
                                            {
                                                name: "Lüks Terapi Seti",
                                                desc: "Luxury gold-capped cosmetic bottles on light beige travertine stone, morning shadows, orchids"
                                            },
                                            {
                                                name: "Aromaterapi Yağı",
                                                desc: "Elite frosted glass dropper bottle with lavender and eucalyptus branches, cinematic warm morning light"
                                            },
                                            {
                                                name: "Akıllı Cilt Analizi",
                                                desc: "Abstract laser light scanning a beautiful crystal skin surface, soft glowing gold and silver colors"
                                            }
                                        ].map(preset => (
                                            <button
                                                key={preset.name}
                                                type="button"
                                                onClick={() => setMediaPrompt(preset.desc)}
                                                className="text-[9px] font-bold bg-white/5 hover:bg-violet-600/30 text-slate-300 px-2.5 py-1.5 rounded-lg border border-white/5 transition-all truncate max-w-[200px]"
                                                title={preset.desc}
                                            >
                                                + {preset.name}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Prompt Input */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Görsel Kompozisyonu (İngilizce Önerilir)</label>
                                    <textarea
                                        value={mediaPrompt}
                                        onChange={(e) => setMediaPrompt(e.target.value)}
                                        placeholder="Örn: 24k gold leaf particles floating around a high end luxury face cream jar, editorial lighting..."
                                        className="w-full h-24 p-4 bg-black/40 border border-white/10 rounded-2xl outline-none text-xs font-medium text-white placeholder:text-slate-500 focus:ring-1 focus:ring-violet-500/50 resize-none leading-relaxed"
                                    />
                                </div>

                                {/* Aspect Ratio & Category selectors */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Boyut Oranı (Aspect)</label>
                                        <select
                                            value={mediaAspectRatio}
                                            onChange={(e) => setMediaAspectRatio(e.target.value)}
                                            className="w-full p-3 bg-white/5 border border-white/10 rounded-xl outline-none text-xs font-semibold text-white focus:ring-1 focus:ring-violet-500/50"
                                        >
                                            <option value="1:1" className="bg-slate-900 text-white">1:1 Kare (Sosyal / Logo)</option>
                                            <option value="16:9" className="bg-slate-900 text-white">16:9 Geniş (Açılış / Banner)</option>
                                            <option value="4:3" className="bg-slate-900 text-white">4:3 Klasik (Kart / Hizmet)</option>
                                            <option value="9:16" className="bg-slate-900 text-white">9:16 Dikey (Kampanya / Reels)</option>
                                        </select>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Amac & Kategori</label>
                                        <select
                                            value={mediaCategory}
                                            onChange={(e) => setMediaCategory(e.target.value)}
                                            className="w-full p-3 bg-white/5 border border-white/10 rounded-xl outline-none text-xs font-semibold text-white focus:ring-1 focus:ring-violet-500/50"
                                        >
                                            <option value="Elixir" className="bg-slate-900 text-white">Elixir (Güzellik Suyu)</option>
                                            <option value="Protocols" className="bg-slate-900 text-white">Protocols (Klasik Tedavi)</option>
                                            <option value="Evolution" className="bg-slate-900 text-white">Evolution (Yenilenme)</option>
                                            <option value="Sanctuary" className="bg-slate-900 text-white">Sanctuary (VIP Tapınak)</option>
                                            <option value="Logo" className="bg-slate-900 text-white">Logo (Giriş/Marka Görseli)</option>
                                            <option value="Campaign" className="bg-slate-900 text-white">Campaign (Sosyal Kampanyalar)</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Custom Luxury Stylization */}
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">Atmosfer & Renk Paleti</label>
                                    <select
                                        value={luxuryStylization}
                                        onChange={(e) => setLuxuryStylization(e.target.value)}
                                        className="w-full p-3 bg-white/5 border border-white/10 rounded-xl outline-none text-xs font-semibold text-white focus:ring-1 focus:ring-violet-500/50"
                                    >
                                        <option value="Sıcak Altın / Rose Gold" className="bg-slate-900">Sıcak Altın & Siyah / Rose Gold (Vurgulu)</option>
                                        <option value="Gizemli Gece / Cosmic Dark" className="bg-slate-900">Gizemli Gece / Cosmic Dark Blue & Violet Sparks</option>
                                        <option value="Saf Beyaz / Minimalist Zen" className="bg-slate-900">Saf Beyaz & Bej / Minimalist Zen Stone Aesthetics</option>
                                        <option value="Zümrüt Yeşili / Botany Luxury" className="bg-slate-900">Zümrüt Yeşili & Altın Isı / Botany Luxury (Doğal)</option>
                                        <option value="Hafif Lavanta & Amber / Serenity" className="bg-slate-900">Yumuşak Lavanta & Sıcak Amber / Serenity Aura</option>
                                    </select>
                                </div>

                                {/* Generation Button */}
                                <button
                                    type="button"
                                    onClick={handleGenerateBrandImage}
                                    disabled={isGeneratingMedia || !mediaPrompt.trim()}
                                    className="w-full py-4 bg-gradient-to-r from-amber-500 to-violet-600 hover:from-amber-400 hover:to-violet-500 text-slate-950 font-black rounded-2xl transition-all shadow-lg active:scale-95 disabled:opacity-40 select-none text-xs uppercase tracking-widest flex items-center justify-center gap-2"
                                >
                                    {isGeneratingMedia ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                                            Görsel Hazırlanıyor...
                                        </>
                                    ) : (
                                        <>
                                            <Wand2 className="w-4 h-4 text-slate-950" />
                                            LÜKS GÖRSELİ ÜRET
                                        </>
                                    )}
                                </button>
                            </div>

                            {/* Loading State & Step-by-step indicator */}
                            {isGeneratingMedia && (
                                <div className="mt-6 p-4 rounded-2xl bg-white/5 border border-white/5 text-center text-xs text-amber-300 font-sans italic space-y-1 animate-pulse">
                                    <p>✦ Gül özleri distile ediliyor...</p>
                                    <p className="text-[10px] text-slate-400">Marka yapay zekası lüks yansımaları işliyor.</p>
                                </div>
                            )}

                            {/* Preview Space */}
                            {generatedPreviewUrl && (
                                <div className="mt-6 border border-amber-500/30 bg-amber-500/5 p-5 rounded-3xl space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-300">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                                            Marka Taslak Görseli
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[9px] text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md font-mono">Hazır</span>
                                            <span className="text-[9px] text-slate-400 font-mono">{mediaAspectRatio}</span>
                                        </div>
                                    </div>

                                    {/* Responsive Image Preview Container */}
                                    <div 
                                        onClick={() => {
                                            setSelectedLightboxItem({
                                                id: 'preview',
                                                url: generatedPreviewUrl,
                                                prompt: mediaPrompt,
                                                aspectRatio: mediaAspectRatio,
                                                category: mediaCategory,
                                                notes: customMediaNotes,
                                                createdAt: new Date().toISOString()
                                            });
                                        }}
                                        className="overflow-hidden rounded-2xl bg-slate-950 border border-white/10 relative group min-h-[250px] flex items-center justify-center cursor-pointer"
                                    >
                                        {!mediaImageLoaded && (
                                            <div className="absolute inset-0 bg-slate-900/90 flex flex-col items-center justify-center space-y-3 z-10 p-6 text-center">
                                                <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin"></div>
                                                <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest animate-pulse font-sans">Premium Görsel Yükleniyor...</span>
                                            </div>
                                        )}
                                        <img
                                            src={generatedPreviewUrl}
                                            alt="AI Brand Preview"
                                            referrerPolicy="no-referrer"
                                            onLoad={() => setMediaImageLoaded(true)}
                                            onError={() => setMediaImageLoaded(true)}
                                            className={`w-full h-auto max-h-[450px] object-contain transition-all duration-700 group-hover:scale-105 ${mediaImageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}
                                        />
                                        
                                        {/* Hover Overlay indicating it can be clicked to display full screen */}
                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex flex-col items-center justify-center gap-2 text-white font-sans z-15">
                                            <Sparkles className="text-amber-400 w-8 h-8 animate-bounce" />
                                            <span className="text-xs font-black uppercase tracking-wider">TAM EKRAN DETAYLI GÖR</span>
                                            <span className="text-[9px] text-slate-400 font-medium">Büyük ekranda sanatçılar gibi inceleyin & düzenleyin</span>
                                        </div>
                                    </div>

                                    {/* YAPAY ZEKA DÜZELTME VE İYİLEŞTİRME SİHİRBAZI */}
                                    <div className="p-4 bg-slate-900/60 border border-white/10 rounded-2xl space-y-3">
                                        <div className="flex items-center gap-1.5">
                                            <PenTool size={11} className="text-violet-400" />
                                            <span className="text-[9px] font-black text-violet-300 uppercase tracking-widest">
                                                Yapay Zeka Sanat Yönetmeni (Düzeltme & İyileştirme)
                                            </span>
                                        </div>
                                        
                                        <p className="text-[9px] text-slate-400 leading-relaxed">
                                            Bu görsel üzerinde değişiklik mi yapmak istiyorsunuz? İstediğiniz kozmetik veya atmosferik değişikliği Türkçe yazın, gerisini AI Halletsin:
                                        </p>

                                        {/* Quick Suggestion Tags */}
                                        <div className="flex flex-wrap gap-1">
                                            {[
                                                { label: "Yoğun Altın Tozu", cmd: "gold leaf particles floating intensly, luxury shiny gold reflection" },
                                                { label: "Daha Çiçeksi / Gül", cmd: "add highly detailed fresh pink roses in the background" },
                                                { label: "Arka Planı Koyulaştır", cmd: "deep cosmic charcoal dark backdrop with subtle lighting" },
                                                { label: "Aydınlığı Arttır", cmd: "bright commercial high-end soft studio lighting and lens flares" },
                                                { label: "Minimalist Taş / Zen", cmd: "placed elegantly on top of raw sandstone marble block, zen vibes" }
                                            ].map(opt => (
                                                <button
                                                    key={opt.label}
                                                    type="button"
                                                    disabled={isCorrecting || isGeneratingMedia}
                                                    onClick={() => handleApplyCorrection(opt.cmd)}
                                                    className="text-[8px] font-bold bg-white/5 hover:bg-violet-500/20 text-slate-300 px-2 py-1 rounded-md border border-white/5 transition-colors disabled:opacity-40"
                                                >
                                                    ✦ {opt.label}
                                                </button>
                                            ))}
                                        </div>

                                        {/* Custom Correction Input */}
                                        <div className="flex gap-2">
                                            <input
                                                type="text"
                                                value={correctionPrompt}
                                                onChange={(e) => setCorrectionPrompt(e.target.value)}
                                                disabled={isCorrecting || isGeneratingMedia}
                                                placeholder="Örn: Arka plana mor orkideler ekle ve şişeyi daha şeffaf yap..."
                                                className="flex-1 bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-[10px] font-medium text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500/50"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => handleApplyCorrection()}
                                                disabled={isCorrecting || isGeneratingMedia || !correctionPrompt.trim()}
                                                className="px-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-30 text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all flex items-center justify-center gap-1 whitespace-nowrap"
                                            >
                                                {isCorrecting ? <Loader2 size={10} className="animate-spin" /> : <Sparkles size={10} />}
                                                Uygula
                                            </button>
                                        </div>
                                    </div>

                                    {/* Editable AI Generated Campaign notes */}
                                    <div className="space-y-1.5">
                                        <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                            <FileText size={10} className="text-amber-400" /> Yapay Zeka Kampanya Notları (Düzenlenebilir)
                                        </label>
                                        <textarea
                                            value={customMediaNotes}
                                            onChange={(e) => setCustomMediaNotes(e.target.value)}
                                            className="w-full h-16 p-2 text-[10px] leading-relaxed bg-black/40 border border-white/5 rounded-xl text-slate-300 outline-none placeholder:text-slate-600 focus:border-amber-500/20"
                                            placeholder="Marka felsefesi buraya otomatik eklenir..."
                                        />
                                    </div>

                                    {/* PUBLISHING & DEPLOYMENT DESTINATION SLOT SELECTOR */}
                                    <div className="bg-amber-950/20 border border-amber-500/10 p-4 rounded-2xl space-y-2">
                                        <label className="text-[9px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5">
                                            <Share2 size={10} /> Canlı Entegrasyon Kanali (Kabul & Yayınlama)
                                        </label>
                                        <p className="text-[8px] text-slate-400 leading-relaxed">
                                            Bu görseli taslak olarak onayladığınızda, sitenin hangi bölümünde canlı olarak hemen yayınlamak istersiniz?
                                        </p>
                                        <select
                                            value={publishToSlot}
                                            onChange={(e) => setPublishToSlot(e.target.value)}
                                            className="w-full p-2.5 bg-slate-900 border border-amber-500/20 rounded-xl text-[10px] font-bold text-amber-100 outline-none focus:border-amber-500"
                                        >
                                            <option value="NONE" className="text-slate-300 font-medium">Sadece Kütüphane Arşivine Kaydet (Canlı Sitede Yayınlama)</option>
                                            <option value="elixirImage" className="text-amber-300 font-bold">Güzellik İksiri (Elixir) Kampanyası Ana Resmi (Canlı Yayın)</option>
                                            <option value="protocolsImage" className="text-amber-300 font-bold">VIP Hizmet Protokolleri Görseli (Canlı Yayın)</option>
                                            <option value="evolutionImage" className="text-amber-300 font-bold">Yenilenme / Evolution Ritüel Resmi (Canlı Yayın)</option>
                                            <option value="sanctuaryImage" className="text-amber-300 font-bold">VIP Sanctuary Tapınak Arka Plan Fotoğrafı (Canlı Yayın)</option>
                                            <option value="logoUrl" className="text-amber-300 font-bold">Giriş / Hoşgeldiniz Marka Logosu (Canlı Yayın)</option>
                                        </select>
                                    </div>

                                    {/* Action buttons */}
                                    <div className="flex flex-col gap-2 pt-2">
                                        <button
                                            type="button"
                                            onClick={handleSaveAndPublishToSlot}
                                            className="w-full py-4 bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-slate-950 font-black rounded-xl text-[10px] uppercase tracking-widest transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
                                        >
                                            <Check size={12} className="text-slate-950" />
                                            {publishToSlot !== 'NONE' ? "GÖRSELİ KABUL ET & SİTEDE CANLI YAYINLA" : "GÖRSELİ KABUL ET & KÜTÜPHANEYE KAYDET"}
                                        </button>
                                        
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setGeneratedPreviewUrl('');
                                                setMediaPrompt('');
                                                setCustomMediaNotes('');
                                                setPublishToSlot('NONE');
                                                showToast('Taslak tasarım diskte iptal edildi.', 'INFO');
                                            }}
                                            className="w-full py-2 bg-transparent hover:bg-white/5 text-slate-400 hover:text-white rounded-lg text-[9px] uppercase tracking-widest transition-all font-mono"
                                        >
                                            ✕ Taslağı Sil ve Yeni Tasarım Başlat
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Media Collection Explorer Panel */}
                        <div className="lg:col-span-8 bg-white p-6 lg:p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col justify-between space-y-6">
                            <div className="space-y-6">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
                                    <div>
                                        <h3 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                                            <ImageIcon className="text-violet-600" />
                                            L'YSF Lüks Görsel Kütüphanesi
                                        </h3>
                                        <p className="text-xs text-slate-500 font-medium">Archived campaign, web design and ritual photography items with metadata.</p>
                                    </div>
                                    <div className="text-xs font-bold text-slate-400 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                                        Toplam Varlık: <span className="text-slate-900 font-black">{mediaLibraryItems.length} Adet</span>
                                    </div>
                                </div>

                                {/* Filters Panel */}
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                    {/* Text Search */}
                                    <div className="md:col-span-6 relative">
                                        <input
                                            type="text"
                                            value={mediaSearchQuery}
                                            onChange={(e) => setMediaSearchQuery(e.target.value)}
                                            placeholder="Konsept, not veya tag ara..."
                                            className="w-full pl-4 pr-8 py-2 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-violet-500 font-medium text-slate-700 placeholder:text-slate-400"
                                        />
                                        {mediaSearchQuery && (
                                            <button
                                                onClick={() => setMediaSearchQuery('')}
                                                className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600"
                                            >
                                                <X size={14} />
                                            </button>
                                        )}
                                    </div>

                                    {/* Category Filter */}
                                    <div className="md:col-span-3">
                                        <select
                                            value={mediaFilterCategory}
                                            onChange={(e) => setMediaFilterCategory(e.target.value)}
                                            className="w-full p-2 text-xs bg-white border border-slate-200 rounded-xl outline-none font-semibold text-slate-600 focus:border-violet-500"
                                        >
                                            <option value="ALL">Tüm Kategoriler</option>
                                            <option value="Elixir">Elixir Varlıkları</option>
                                            <option value="Protocols">Protocols Varlıkları</option>
                                            <option value="Evolution">Evolution Varlıkları</option>
                                            <option value="Sanctuary">Sanctuary Varlıkları</option>
                                            <option value="Logo">Logolar & Marka</option>
                                            <option value="Campaign">Kampanyalar</option>
                                        </select>
                                    </div>

                                    {/* Aspect Ratio Filter */}
                                    <div className="md:col-span-3">
                                        <select
                                            value={mediaFilterAspectRatio}
                                            onChange={(e) => setMediaFilterAspectRatio(e.target.value)}
                                            className="w-full p-2 text-xs bg-white border border-slate-200 rounded-xl outline-none font-semibold text-slate-600 focus:border-violet-500"
                                        >
                                            <option value="ALL">Tüm Boyutlar</option>
                                            <option value="1:1">Kare (1:1)</option>
                                            <option value="16:9">Geniş (16:9)</option>
                                            <option value="4:3">Klasik (4:3)</option>
                                            <option value="9:16">Dikey (9:16)</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Media Library Grid */}
                                {isLoadingMedia ? (
                                    <div className="flex flex-col items-center justify-center py-24 text-slate-400">
                                        <Loader2 className="w-12 h-12 animate-spin text-slate-300 mb-4" />
                                        <p className="text-xs font-semibold uppercase tracking-widest">Görsel Hazinesi Yükleniyor...</p>
                                    </div>
                                ) : (
                                    (() => {
                                        const filteredItems = mediaLibraryItems.filter(item => {
                                            const matchesCategory = mediaFilterCategory === 'ALL' || item.category === mediaFilterCategory;
                                            const matchesRatio = mediaFilterAspectRatio === 'ALL' || item.aspectRatio === mediaFilterAspectRatio;
                                            const matchesQuery = !mediaSearchQuery.trim() || 
                                                item.prompt.toLowerCase().includes(mediaSearchQuery.toLowerCase()) || 
                                                (item.notes && item.notes.toLowerCase().includes(mediaSearchQuery.toLowerCase())) ||
                                                item.category.toLowerCase().includes(mediaSearchQuery.toLowerCase());
                                            return matchesCategory && matchesRatio && matchesQuery;
                                        });

                                        if (filteredItems.length === 0) {
                                            return (
                                                <div className="flex flex-col items-center justify-center py-20 text-slate-400 border-2 border-dashed border-slate-100 rounded-3xl">
                                                    <ImageIcon size={64} className="opacity-10 mb-4 text-slate-400" />
                                                    <h4 className="text-sm font-black uppercase tracking-widest">Kütüphanede Eşleşen Görsel Bulunamadı</h4>
                                                    <p className="text-xs max-w-xs text-center mt-1 text-slate-500">Arama kelimenizi değiştirebilir veya lüks tasarım atölyesinden yenisini üretebilirsiniz.</p>
                                                </div>
                                            );
                                        }

                                        return (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-h-[820px] overflow-y-auto pr-2 scrollbar-thin">
                                                {filteredItems.map((item) => (
                                                    <div key={item.id} className="group border border-slate-100 hover:border-violet-100 bg-slate-50 hover:bg-slate-50/50 rounded-3xl p-4 transition-all hover:shadow-lg flex flex-col justify-between">
                                                        <div className="space-y-3">
                                                            {/* Image frame */}
                                                            <div 
                                                                onClick={() => setSelectedLightboxItem(item)}
                                                                className={`overflow-hidden rounded-2xl bg-slate-200 border border-slate-100 relative shadow-sm cursor-pointer group/img-frame`}
                                                            >
                                                                <img
                                                                    src={item.url}
                                                                    alt={item.prompt}
                                                                    referrerPolicy="no-referrer"
                                                                    className="w-full h-48 md:h-52 object-cover object-center transition-transform duration-500 group-hover/img-frame:scale-105 animate-fade-in"
                                                                />
                                                                
                                                                {/* Hover Overlay for library items to maximize */}
                                                                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover/img-frame:opacity-100 transition-all flex flex-col items-center justify-center gap-1.5 text-white text-center p-4">
                                                                    <Sparkles className="text-amber-300 w-5 h-5 animate-pulse" />
                                                                    <span className="text-[10px] font-black uppercase tracking-wider">DETAYLI SAHNEDE BÜYÜT</span>
                                                                </div>

                                                                <div className="absolute top-2 left-2 flex gap-1.5 z-10">
                                                                    <span className="text-[9px] font-black tracking-wider bg-slate-900/90 text-white px-2 py-0.5 rounded-md uppercase">
                                                                        {item.category}
                                                                    </span>
                                                                    <span className="text-[9px] font-black tracking-wider bg-violet-600/90 text-white px-2 py-0.5 rounded-md">
                                                                        {item.aspectRatio}
                                                                    </span>
                                                                </div>
                                                                <div className="absolute top-2 right-2 opacity-0 group-hover/img-frame:opacity-100 transition-opacity z-10">
                                                                    <button
                                                                        onClick={(e) => {
                                                                            e.stopPropagation(); // Avoid opening lightbox
                                                                            navigator.clipboard.writeText(item.url);
                                                                            showToast('Görsel URL adresi kopyalandı!', 'SUCCESS');
                                                                        }}
                                                                        className="p-1.5 bg-slate-900/90 text-white hover:bg-violet-600 rounded-md transition"
                                                                        title="Görsel Linkini Kopyala"
                                                                    >
                                                                        <CopyIcon size={12} />
                                                                    </button>
                                                                </div>
                                                            </div>

                                                            {/* Prompt Details */}
                                                            <div className="space-y-1">
                                                                <p className="text-[10px] font-bold text-slate-800 line-clamp-2" title={item.prompt}>
                                                                    {item.prompt}
                                                                </p>
                                                                {item.notes && (
                                                                    <p className="text-[9px] text-slate-500 leading-relaxed italic line-clamp-3 bg-white p-2 rounded-xl border border-slate-100">
                                                                        {item.notes}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Actions Drawer */}
                                                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2.5">
                                                            <div className="flex items-center gap-1.5">
                                                                <Calendar size={10} className="text-slate-400" />
                                                                <span className="text-[9px] font-mono text-slate-400">
                                                                    {new Date(item.createdAt).toLocaleDateString('tr-TR')}
                                                                </span>
                                                            </div>

                                                            <div className="flex items-center gap-1.5">
                                                                {/* Save as Website Asset directly! */}
                                                                <div className="relative group/apply">
                                                                    <button
                                                                        type="button"
                                                                        className="px-2.5 py-1.5 bg-violet-50 hover:bg-violet-600 text-violet-700 hover:text-white rounded-lg text-[9px] font-black transition-all flex items-center gap-1"
                                                                    >
                                                                        <ExternalLink size={9} /> Sitede Kullan
                                                                    </button>
                                                                    <div className="absolute bottom-full right-0 mb-1 hidden group-hover/apply:block bg-slate-900 text-white text-[9px] font-bold py-1.5 rounded-xl shadow-xl w-32 border border-slate-800 z-30">
                                                                        {[
                                                                            { label: "Logo URL", key: "logoUrl" },
                                                                            { label: "Elixir Görseli", key: "elixirImage" },
                                                                            { label: "Protocols", key: "protocolsImage" },
                                                                            { label: "Evolution", key: "evolutionImage" },
                                                                            { label: "Sanctuary", key: "sanctuaryImage" }
                                                                        ].map(field => (
                                                                            <button
                                                                                key={field.key}
                                                                                type="button"
                                                                                onClick={() => handleApplyMediaAsAsset(item.url, field.key)}
                                                                                className="w-full text-left px-3 py-1 hover:bg-violet-600 transition"
                                                                            >
                                                                                {field.label} Yap
                                                                            </button>
                                                                        ))}
                                                                    </div>
                                                                </div>

                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleDeleteMediaItem(item.id)}
                                                                    className="p-1 px-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"
                                                                    title="Görseli Sil"
                                                                >
                                                                    <Trash2 size={12} />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        );
                                    })()
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ULTRA-LUXURY FULL SCREEN LIGHTBOX MODAL */}
            {selectedLightboxItem && (
                <div 
                    id="lightbox-backdrop"
                    className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xl flex flex-col justify-between p-4 md:p-8 overflow-y-auto animate-in fade-in duration-300"
                    onClick={(e) => {
                        if ((e.target as HTMLElement).id === "lightbox-backdrop") {
                            setSelectedLightboxItem(null);
                        }
                    }}
                >
                    {/* Header Controls */}
                    <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4 select-none">
                        <div className="flex items-center gap-3">
                            <Sparkles className="text-amber-400 w-6 h-6 animate-pulse" />
                            <div>
                                <h3 className="text-base font-black text-white tracking-tight">L'YSF Lüks Yapay Zeka Tasarım Masası</h3>
                                <p className="text-slate-400 text-xs font-semibold">Büyük Ekran Detaylı Değerlendirme & Canlı Entegrasyon</p>
                            </div>
                        </div>
                        <button 
                            onClick={() => setSelectedLightboxItem(null)}
                            className="p-3 bg-white/10 hover:bg-rose-600 rounded-full text-slate-300 hover:text-white transition-all shadow-md active:scale-95 flex items-center justify-center group"
                            title="Kapat"
                        >
                            <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                        </button>
                    </div>

                    {/* Main Layout Area */}
                    <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center justify-center my-auto min-h-0">
                        {/* Left Column: Big Image Display */}
                        <div className="lg:col-span-8 flex flex-col items-center justify-center bg-black/60 rounded-[3rem] p-4 md:p-8 border border-white/5 shadow-2xl relative min-h-[400px] h-full">
                            <img 
                                src={selectedLightboxItem.url} 
                                alt={selectedLightboxItem.prompt} 
                                referrerPolicy="no-referrer"
                                className="max-h-[70vh] w-auto max-w-full rounded-2xl border border-white/10 object-contain shadow-2xl transition-all duration-300 hover:scale-[1.01]"
                            />
                            
                            {/* Visual Stats Tag */}
                            <div className="absolute bottom-6 left-6 right-6 flex flex-wrap gap-2 justify-center select-none bg-black/80 backdrop-blur-md px-4 py-2 rounded-2xl border border-white/15 max-w-max mx-auto">
                                <span className="text-[10px] font-black uppercase tracking-widest text-[#c5a059] bg-[#c5a059]/10 px-2.5 py-1 rounded-md">
                                    Boyut Oranı: {selectedLightboxItem.aspectRatio}
                                </span>
                                <span className="text-[10px] font-black uppercase tracking-widest text-violet-400 bg-violet-400/10 px-2.5 py-1 rounded-md">
                                    Kategori: {selectedLightboxItem.category}
                                </span>
                                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-400/10 px-2.5 py-1 rounded-md">
                                    Sanatsal Çözünürlük: Ultra 8K UHD
                                </span>
                            </div>
                        </div>

                        {/* Right Column: AI Production Center & Editor */}
                        <div className="lg:col-span-4 bg-slate-900 border border-white/10 rounded-[3rem] p-6 md:p-8 flex flex-col justify-between space-y-6 h-full shadow-2xl overflow-y-auto max-h-[85vh]">
                            <div className="space-y-6">
                                <div className="space-y-2">
                                    <div className="flex items-center gap-1.5 text-[#c5a059]">
                                        <Wand2 size={14} />
                                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Sanatsal Kompozisyon Promptu</span>
                                    </div>
                                    <div className="p-4 bg-black/50 border border-white/5 rounded-2xl relative group">
                                        <p className="text-slate-300 text-xs font-semibold leading-relaxed font-sans">{selectedLightboxItem.prompt}</p>
                                        <button 
                                            onClick={() => {
                                                navigator.clipboard.writeText(selectedLightboxItem.prompt);
                                                showToast('Tasarım promptu kopyalandı!', 'SUCCESS');
                                            }}
                                            className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 bg-slate-800 text-slate-400 hover:text-white rounded transition"
                                            title="Kopyala"
                                        >
                                            <CopyIcon size={12} />
                                        </button>
                                    </div>
                                </div>

                                {selectedLightboxItem.notes && (
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-1.5 text-[#c5a059]">
                                            <FileText size={14} />
                                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Kampanya Sosyal Medya Açıklaması</span>
                                        </div>
                                        <div className="p-4 bg-black/30 border border-white/5 rounded-2xl font-medium text-slate-400 text-xs leading-relaxed max-h-[140px] overflow-y-auto scrollbar-thin">
                                            {selectedLightboxItem.notes}
                                        </div>
                                    </div>
                                )}

                                {/* Live Publishing Slots directly in lightbox */}
                                <div className="bg-amber-950/20 border border-amber-500/10 p-5 rounded-3xl space-y-3">
                                    <label className="text-[10px] font-black text-amber-400 uppercase tracking-widest flex items-center gap-1.5 block">
                                        <Share2 size={12} className="inline mr-1" /> CANLI ENTEGRASYON KANALI (SİTEDE YAYINLA)
                                    </label>
                                    <p className="text-[10px] text-slate-400 leading-relaxed">
                                        Bu tasarımı tek tıkla sitenizin ilgili görsel alanında hemen canlı yayına alabilirsiniz:
                                    </p>
                                    <select
                                        value={publishToSlot}
                                        onChange={(e) => setPublishToSlot(e.target.value)}
                                        className="w-full p-3 bg-slate-950 border border-amber-500/20 rounded-xl text-xs font-bold text-amber-100 outline-none focus:border-amber-500"
                                    >
                                        <option value="NONE" className="text-slate-300 font-medium">Kütüphanede Bırak (Canlıda Yayınlama)</option>
                                        <option value="elixirImage" className="text-amber-300 font-bold">Güzellik İksiri (Elixir) Kampanyası Ana Resmi (Canlı Yayın)</option>
                                        <option value="protocolsImage" className="text-amber-300 font-bold">VIP Hizmet Protokolleri Görseli (Canlı Yayın)</option>
                                        <option value="evolutionImage" className="text-amber-300 font-bold">Yenilenme / Evolution Ritüel Resmi (Canlı Yayın)</option>
                                        <option value="sanctuaryImage" className="text-amber-300 font-bold">VIP Sanctuary Tapınak Arka Plan Fotoğrafı (Canlı Yayın)</option>
                                        <option value="logoUrl" className="text-amber-300 font-bold">Giriş / Hoşgeldiniz Marka Logosu (Canlı Yayın)</option>
                                    </select>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="space-y-3 pt-4 border-t border-white/10">
                                <button
                                    onClick={async () => {
                                        if (publishToSlot && publishToSlot !== 'NONE') {
                                            const updatedDraft = {
                                                ...draftSettings,
                                                [publishToSlot]: selectedLightboxItem.url
                                            };
                                            setDraftSettings(updatedDraft);
                                            await updateMediaSettings(updatedDraft);
                                            showToast(`✦ Görsel ${publishToSlot} alanında CANLI YAYINA ALINDI!`, 'SUCCESS');
                                        } else {
                                            showToast('Lütfen yayına almak için geçerli bir alan seçin.', 'WARNING');
                                        }
                                    }}
                                    disabled={publishToSlot === 'NONE'}
                                    className="w-full py-4 bg-gradient-to-r from-emerald-500 to-amber-500 hover:from-emerald-400 hover:to-amber-400 text-slate-950 font-black rounded-xl text-xs uppercase tracking-widest transition-all shadow-md active:scale-95 disabled:opacity-40 flex items-center justify-center gap-2"
                                >
                                    <Check size={14} className="text-slate-950" />
                                    SEÇİLİ ALANDA CANLI YAYINLA
                                </button>
                                
                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText(selectedLightboxItem.url);
                                            showToast('Görsel URL adresi panoya kopyalandı!', 'SUCCESS');
                                        }}
                                        className="py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1 border border-white/5"
                                    >
                                        <CopyIcon size={11} /> URL Kopyala
                                    </button>
                                    <a
                                        href={selectedLightboxItem.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="py-2.5 bg-white/5 hover:bg-white/10 text-white rounded-lg text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-1 border border-white/5 text-center"
                                    >
                                        <ExternalLink size={11} /> Orijinali Aç
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

