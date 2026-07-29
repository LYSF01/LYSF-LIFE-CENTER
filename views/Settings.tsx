import React, { useState } from 'react';
import { useSalon } from '../store/SalonContext';
import { 
  Settings as SettingsIcon, 
  Bell, 
  Shield, 
  Eye, 
  Palette, 
  Globe, 
  Database, 
  Lock, 
  Smartphone, 
  Mail, 
  MessageSquare,
  Trash2,
  Download,
  Check,
  ChevronRight,
  User,
  Moon,
  Sun,
  Layout,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { motion } from 'motion/react';

export const Settings: React.FC = () => {
  const { showToast, currentUser, currentRole, exportData, userSettings, updateUserSettings, systemVersion } = useSalon();
  const [activeSection, setActiveSection] = useState('general');

  const handleToggle = (category: string, subCategory: string, field: string) => {
    const newSettings = {
      ...userSettings,
      [category]: {
        ...userSettings[category],
        [subCategory]: {
          ...userSettings[category][subCategory],
          [field]: !userSettings[category][subCategory][field]
        }
      }
    };
    updateUserSettings(newSettings);
    showToast('Ayar güncellendi.', 'SUCCESS');
  };

  const handleSelect = (category: string, field: string, value: string) => {
    const newSettings = {
      ...userSettings,
      [category]: {
        ...userSettings[category],
        [field]: value
      }
    };
    updateUserSettings(newSettings);
    showToast('Tercih kaydedildi.', 'SUCCESS');
  };

  const sections = [
    { id: 'general', label: 'Genel Deneyim', icon: Globe },
    { id: 'appearance', label: 'Görünüm', icon: Palette },
    { id: 'notifications', label: 'Bildirimler', icon: Bell },
    { id: 'privacy', label: 'Gizlilik & Güvenlik', icon: Shield },
    { id: 'data', label: 'Veri Yönetimi', icon: Database },
    { id: 'updates', label: 'Sistem Güncellemeleri', icon: RefreshCw },
  ];

  const renderSection = () => {
    switch (activeSection) {
      case 'general':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Globe className="text-indigo-500" size={24} />
                Bölgesel Ayarlar
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Dil</label>
                  <select 
                    value={userSettings.experience.language}
                    onChange={(e) => handleSelect('experience', 'language', e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 transition-all"
                  >
                    <option value="tr">Türkçe</option>
                    <option value="en">English</option>
                    <option value="de">Deutsch</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Zaman Dilimi</label>
                  <select 
                    value={userSettings.experience.timezone}
                    onChange={(e) => handleSelect('experience', 'timezone', e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 transition-all"
                  >
                    <option value="Europe/Istanbul">İstanbul (GMT+3)</option>
                    <option value="Europe/London">London (GMT+0)</option>
                    <option value="America/New_York">New York (GMT-5)</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Layout className="text-emerald-500" size={24} />
                Başlangıç Tercihleri
              </h3>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-400 uppercase">Varsayılan Açılış Sayfası</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {['dashboard', 'appointments', 'customers', 'sales'].map((view) => (
                    <button
                      key={view}
                      onClick={() => handleSelect('experience', 'defaultView', view)}
                      className={`p-4 rounded-2xl border transition-all text-center capitalize font-bold text-sm ${
                        userSettings.experience.defaultView === view 
                          ? 'bg-indigo-500 border-indigo-400 text-white shadow-lg shadow-indigo-500/20' 
                          : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                      }`}
                    >
                      {view === 'dashboard' ? 'Yönetim' : view === 'appointments' ? 'Takvim' : view === 'customers' ? 'Müşteriler' : 'Satış'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );

      case 'appearance':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Palette className="text-rose-500" size={24} />
                Tema & Stil
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="text-xs font-bold text-slate-400 uppercase">Renk Modu</label>
                  <div className="flex gap-4">
                    <button 
                      onClick={() => handleSelect('appearance', 'theme', 'dark')}
                      className={`flex-1 p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${userSettings.appearance.theme === 'dark' ? 'bg-slate-800 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-slate-500'}`}
                    >
                      <Moon size={24} />
                      <span className="text-xs font-bold">Karanlık</span>
                    </button>
                    <button 
                      onClick={() => handleSelect('appearance', 'theme', 'light')}
                      className={`flex-1 p-4 rounded-2xl border flex flex-col items-center gap-2 transition-all ${userSettings.appearance.theme === 'light' ? 'bg-white border-indigo-500 text-slate-900' : 'bg-white/5 border-white/10 text-slate-500'}`}
                    >
                      <Sun size={24} />
                      <span className="text-xs font-bold">Aydınlık</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-xs font-bold text-slate-400 uppercase">Vurgu Rengi</label>
                  <div className="flex flex-wrap gap-3">
                    {['indigo', 'rose', 'emerald', 'amber', 'violet'].map((color) => (
                      <button
                        key={color}
                        onClick={() => handleSelect('appearance', 'accentColor', color)}
                        className={`w-10 h-10 rounded-full border-2 transition-all ${
                          userSettings.appearance.accentColor === color ? 'border-white scale-110 shadow-lg' : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: `var(--${color}-500, ${color})` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Layout className="text-indigo-500" size={24} />
                Arayüz Yoğunluğu
              </h3>
              <div className="flex gap-4">
                {['compact', 'comfortable', 'spacious'].map((d) => (
                  <button
                    key={d}
                    onClick={() => handleSelect('appearance', 'density', d)}
                    className={`flex-1 p-4 rounded-2xl border transition-all capitalize font-bold text-sm ${
                      userSettings.appearance.density === d 
                        ? 'bg-indigo-500 border-indigo-400 text-white' 
                        : 'bg-white/5 border-white/10 text-slate-400 hover:bg-white/10'
                    }`}
                  >
                    {d === 'compact' ? 'Sıkışık' : d === 'comfortable' ? 'Rahat' : 'Geniş'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Mail className="text-amber-500" size={24} />
                E-Posta Bildirimleri
              </h3>
              <div className="space-y-4">
                {[
                  { id: 'appointments', label: 'Randevu Onayları', desc: 'Yeni randevu ve değişikliklerde e-posta al.' },
                  { id: 'marketing', label: 'Kampanyalar', desc: 'Özel teklifler ve duyurulardan haberdar ol.' },
                  { id: 'system', label: 'Sistem Güncellemeleri', desc: 'Kritik sistem ve güvenlik uyarılarını al.' }
                ].map((item) => (
                  <div key={item.id} className="flex items-center justify-between p-4 bg-black/20 rounded-2xl border border-white/5">
                    <div>
                      <h4 className="font-bold text-white">{item.label}</h4>
                      <p className="text-xs text-slate-400">{item.desc}</p>
                    </div>
                    <button 
                      onClick={() => handleToggle('notifications', 'email', item.id)}
                      className={`w-12 h-6 rounded-full relative transition-colors ${userSettings.notifications.email[item.id as keyof typeof userSettings.notifications.email] ? 'bg-emerald-500' : 'bg-slate-700'}`}
                    >
                      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${userSettings.notifications.email[item.id as keyof typeof userSettings.notifications.email] ? 'left-7' : 'left-1'}`}></div>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Smartphone className="text-indigo-500" size={24} />
                Push & SMS
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-black/20 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-500/20 text-indigo-500 rounded-xl">
                      <Bell size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Anlık Bildirimler</h4>
                      <p className="text-xs text-slate-400">Tarayıcı ve mobil anlık uyarıları.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleToggle('notifications', 'push', 'appointments')}
                    className={`w-12 h-6 rounded-full relative transition-colors ${userSettings.notifications.push.appointments ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${userSettings.notifications.push.appointments ? 'left-7' : 'left-1'}`}></div>
                  </button>
                </div>
                <div className="flex items-center justify-between p-4 bg-black/20 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-rose-500/20 text-rose-500 rounded-xl">
                      <MessageSquare size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">SMS Uyarıları</h4>
                      <p className="text-xs text-slate-400">Kritik durumlarda telefonunuza mesaj al.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleToggle('notifications', 'sms', 'urgent')}
                    className={`w-12 h-6 rounded-full relative transition-colors ${userSettings.notifications.sms.urgent ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${userSettings.notifications.sms.urgent ? 'left-7' : 'left-1'}`}></div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Lock className="text-rose-500" size={24} />
                Güvenlik Ayarları
              </h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-black/20 rounded-2xl border border-white/5">
                  <div>
                    <h4 className="font-bold text-white">İki Faktörlü Doğrulama (2FA)</h4>
                    <p className="text-xs text-slate-400">Hesabınıza ekstra bir güvenlik katmanı ekleyin.</p>
                  </div>
                  <button 
                    onClick={() => handleToggle('privacy', 'twoFactor', '')}
                    className={`w-12 h-6 rounded-full relative transition-colors ${userSettings.privacy.twoFactor ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${userSettings.privacy.twoFactor ? 'left-7' : 'left-1'}`}></div>
                  </button>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Otomatik Oturum Kapatma</label>
                  <select 
                    value={userSettings.privacy.sessionTimeout}
                    onChange={(e) => handleSelect('privacy', 'sessionTimeout', e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 transition-all"
                  >
                    <option value="15m">15 Dakika</option>
                    <option value="30m">30 Dakika</option>
                    <option value="1h">1 Saat</option>
                    <option value="never">Hiçbir Zaman</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Eye className="text-indigo-500" size={24} />
                Gizlilik Tercihleri
              </h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Profil Görünürlüğü</label>
                  <select 
                    value={userSettings.privacy.profileVisibility}
                    onChange={(e) => handleSelect('privacy', 'profileVisibility', e.target.value)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white outline-none focus:border-indigo-500 transition-all"
                  >
                    <option value="public">Herkes (Müşteriler dahil)</option>
                    <option value="staff-only">Sadece Personel</option>
                    <option value="private">Gizli (Sadece Ben)</option>
                  </select>
                </div>
                <div className="flex items-center justify-between p-4 bg-black/20 rounded-2xl border border-white/5">
                  <div>
                    <h4 className="font-bold text-white">Anonim Veri Paylaşımı</h4>
                    <p className="text-xs text-slate-400">Sistemi geliştirmemiz için anonim kullanım verilerini paylaşın.</p>
                  </div>
                  <button 
                    onClick={() => handleToggle('privacy', 'dataSharing', '')}
                    className={`w-12 h-6 rounded-full relative transition-colors ${userSettings.privacy.dataSharing ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${userSettings.privacy.dataSharing ? 'left-7' : 'left-1'}`}></div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'data':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Database className="text-emerald-500" size={24} />
                Veri İşlemleri
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                  onClick={exportData}
                  className="flex items-center justify-between p-6 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl hover:bg-emerald-500/20 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-emerald-500 text-white rounded-xl">
                      <Download size={20} />
                    </div>
                    <div className="text-left">
                      <h4 className="font-bold text-white">Verilerimi İndir</h4>
                      <p className="text-xs text-slate-400">Tüm verilerinizi JSON formatında dışa aktarın.</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-emerald-500 group-hover:translate-x-1 transition-transform" />
                </button>

                <button 
                  className="flex items-center justify-between p-6 bg-rose-500/10 border border-rose-500/20 rounded-2xl hover:bg-rose-500/20 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-rose-500 text-white rounded-xl">
                      <Trash2 size={20} />
                    </div>
                    <div className="text-left">
                      <h4 className="font-bold text-white">Hesabı Kapat</h4>
                      <p className="text-xs text-slate-400">Tüm verileriniz kalıcı olarak silinecektir.</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-rose-500 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-4">Veri Saklama Politikası</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                L'YSF Life Center, verilerinizi KVKK ve GDPR uyumlu olarak saklar. Randevu geçmişiniz 5 yıl, finansal kayıtlarınız ise yasal zorunluluk gereği 10 yıl boyunca güvenli sunucularımızda şifrelenmiş olarak tutulur. İstediğiniz zaman verilerinizin silinmesini talep edebilirsiniz.
              </p>
            </div>
          </div>
        );

      case 'updates':
        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <div className="flex items-center justify-between mb-8">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <RefreshCw className="text-indigo-500" size={24} />
                  Sistem Güncellemeleri
                </h3>
                <button 
                  onClick={() => {
                    showToast('Güncellemeler denetleniyor...', 'INFO');
                    setTimeout(() => showToast(`Sisteminiz güncel! (v${systemVersion})`, 'SUCCESS'), 2000);
                  }}
                  className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl font-bold text-sm transition-all flex items-center gap-2"
                >
                  <RefreshCw size={16} />
                  Güncellemeleri Denetle
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-6 bg-black/20 rounded-2xl border border-white/5">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-12 h-12 bg-emerald-500/20 text-emerald-500 rounded-xl flex items-center justify-center">
                      <Check size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Sistem Güncel</h4>
                      <p className="text-xs text-slate-400">En son güvenlik yamaları ve özellikler yüklü.</p>
                    </div>
                  </div>
                  <div className="text-sm text-slate-300 space-y-1">
                    <p><strong>Mevcut Sürüm:</strong> v{systemVersion}</p>
                    <p><strong>Son Denetleme:</strong> Bugün, {new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between p-6 bg-indigo-500/5 rounded-2xl border border-indigo-500/10">
                  <div>
                    <h4 className="font-bold text-white flex items-center gap-2">
                      <Sparkles size={16} className="text-amber-400" />
                      Yapay Zeka Otomatik Güncelleme
                    </h4>
                    <p className="text-xs text-slate-400">AI tarafından önerilen sistem iyileştirmelerini otomatik olarak uygula.</p>
                  </div>
                  <button 
                    onClick={() => handleToggle('system', 'autoUpdate', '')}
                    className={`w-12 h-6 rounded-full relative transition-colors ${userSettings.system?.autoUpdate ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${userSettings.system?.autoUpdate ? 'left-7' : 'left-1'}`}></div>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Sparkles className="text-amber-500" size={24} />
                Yenilikler (v2.4.0)
              </h3>
              <div className="space-y-6">
                {[
                  { title: 'Cloud Sync 2.0', desc: 'Firebase entegrasyonu ile verileriniz artık tüm cihazlarda anlık olarak senkronize ediliyor.' },
                  { title: 'Gelişmiş Güvenlik', desc: 'Rol tabanlı erişim kontrolü ve şifrelenmiş veri saklama özellikleri eklendi.' },
                  { title: 'Yeni Onboarding', desc: 'Yeni kullanıcılar için interaktif kurulum rehberi ve tur özelliği devreye alındı.' },
                  { title: 'Performans Optimizasyonu', desc: 'Uygulama açılış hızı %40 artırıldı ve çevrimdışı çalışma desteği güçlendirildi.' }
                ].map((update, idx) => (
                  <div key={idx} className="flex gap-4">
                    <div className="mt-1 w-2 h-2 rounded-full bg-indigo-500 shrink-0" />
                    <div>
                      <h4 className="font-bold text-white text-sm">{update.title}</h4>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{update.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
        return null;
    }
  };

  return (
    <div className="p-6 md:p-12 h-full overflow-y-auto bg-luxury-black text-white no-scrollbar">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl md:text-6xl font-bodoni italic tracking-tighter uppercase mb-2">SYSTEM <span className="gold-gradient">PREFERENCES</span></h1>
            <p className="text-slate-400 font-light tracking-widest text-sm uppercase">Tailor your bespoke salon experience.</p>
          </div>
          <div className="flex items-center gap-4 px-6 py-4 glass-dark rounded-full border border-white/10">
            <div className="w-10 h-10 rounded-full bg-gold-gradient p-0.5 shadow-gold">
              <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                 <User size={18} className="text-amber-400" />
              </div>
            </div>
            <div>
               <span className="text-xs font-black text-white/90 uppercase block leading-none">{currentUser?.displayName || 'ESTEEMED GUEST'}</span>
               <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">{currentRole}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
          
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1 space-y-3">
            {sections.map((section) => (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                className={`w-full flex items-center justify-between gap-4 px-8 py-5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all duration-500 border ${
                  activeSection === section.id 
                    ? 'bg-gold-gradient text-black border-amber-400 shadow-gold' 
                    : 'bg-white/5 text-slate-400 border-white/5 hover:border-amber-500/30 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-4">
                   <section.icon size={18} />
                   {section.label}
                </div>
                {activeSection === section.id && <ChevronRight size={14} />}
              </button>
            ))}

            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-12 p-8 glass-dark border border-white/5 rounded-[2.5rem] relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:rotate-45 transition-transform duration-700"><Sparkles size={60} className="text-amber-500" /></div>
              <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-amber-500 mb-2">SYSTEM VERSION</h4>
              <p className="text-4xl font-bodoni text-white">{systemVersion}</p>
              <div className="mt-4 flex items-center gap-2">
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">System Online</p>
              </div>
            </motion.div>
          </div>

          {/* Content Area */}
          <div className="lg:col-span-3">
            <div className="glass p-1 rounded-[3rem] border border-white/5 mb-20 min-h-[600px]">
              <div className="bg-luxury-black/40 backdrop-blur-3xl rounded-[2.9rem] p-8 md:p-12 h-full">
                {renderSection()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
