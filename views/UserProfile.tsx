import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSalon } from '../store/SalonContext';
import { User, Mail, Shield, Key, Camera, Bell, Moon, Sun, LogOut, Save, CheckCircle2, HelpCircle, RefreshCw, ChevronRight, Zap, Star, Award, TrendingUp, Activity, Wallet, Target, ShieldCheck } from 'lucide-react';
import { updatePassword } from 'firebase/auth';
import { auth, isDemoMode } from '../firebaseConfig';
import { UserRole, MembershipTier } from '../types';

export const UserProfile: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, currentRole, logout, showToast, isAuthenticated, updateUserProfile, userSettings, updateUserSettings, customers, staff } = useSalon();
  const [displayName, setDisplayName] = useState(currentUser?.displayName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  // Find the relevant data based on role (similar to PersonalDashboard)
  const customerData = useMemo(() => {
    if (currentRole === UserRole.CUSTOMER || currentRole === UserRole.CUSTOMER_VIP) {
      return customers.find(c => c.email === currentUser?.email) || customers[0];
    }
    return null;
  }, [currentRole, customers, currentUser]);

  const staffData = useMemo(() => {
    if ([UserRole.EXPERT, UserRole.RECEPTIONIST, UserRole.STAFF].includes(currentRole)) {
      return staff.find(s => s.name === currentUser?.displayName) || staff[0];
    }
    return null;
  }, [currentRole, staff, currentUser]);

  const notificationsEnabled = userSettings.notifications.push.appointments;
  const darkMode = userSettings.appearance.theme === 'dark';

  const setNotificationsEnabled = (enabled: boolean) => {
    const newSettings = {
      ...userSettings,
      notifications: {
        ...userSettings.notifications,
        push: {
          ...userSettings.notifications.push,
          appointments: enabled,
          chat: enabled,
          reminders: enabled
        }
      }
    };
    updateUserSettings(newSettings);
  };

  const setDarkMode = (isDark: boolean) => {
    const newSettings = {
      ...userSettings,
      appearance: {
        ...userSettings.appearance,
        theme: isDark ? 'dark' : 'light'
      }
    };
    updateUserSettings(newSettings);
  };

  const handleResetOnboarding = () => {
    localStorage.removeItem('hasCompletedOnboarding');
    window.location.reload();
  };

  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName || '');
      setEmail(currentUser.email || '');
    }
  }, [currentUser]);

  const handleSaveProfile = async () => {
    if (!auth || !auth.currentUser) return;

    try {
      await updateUserProfile({ displayName });
      
      if (newPassword) {
        if (newPassword !== confirmPassword) {
          showToast('Şifreler eşleşmiyor.', 'ERROR');
          return;
        }
        if (newPassword.length < 6) {
          showToast('Şifre en az 6 karakter olmalıdır.', 'ERROR');
          return;
        }
        await updatePassword(auth.currentUser, newPassword);
        showToast('Şifre güncellendi.', 'SUCCESS');
      }

      setIsEditing(false);
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      console.error("Profile Update Error:", error);
      showToast('Profil güncellenirken hata oluştu: ' + error.message, 'ERROR');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center h-full text-white">
        <p>Lütfen önce giriş yapın.</p>
      </div>
    );
  }

  const isLocalAuth = !currentUser && isAuthenticated;

  return (
    <div className="p-6 h-full overflow-y-auto bg-[#0f172a] text-white font-['Plus_Jakarta_Sans']">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-black tracking-tighter italic">Profilim</h1>
            <p className="text-slate-400 mt-2 font-medium">Kişisel bilgilerinizi ve performans verilerinizi yönetin.</p>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => showToast('Profil verileri senkronize ediliyor...', 'INFO')}
              className="p-3 bg-white/5 text-slate-400 rounded-xl hover:bg-white/10 transition-all"
            >
              <RefreshCw size={20} />
            </button>
            <button 
              onClick={logout}
              className="flex items-center gap-2 px-6 py-3 bg-rose-500/10 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all font-black uppercase tracking-widest text-xs"
            >
              <LogOut size={18} />
              <span>Çıkış Yap</span>
            </button>
          </div>
        </div>

        {/* Quick Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {customerData ? (
            <>
              <div className="bg-gradient-to-br from-indigo-500/20 to-transparent border border-indigo-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white">
                  <Star size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sadakat</p>
                  <p className="text-lg font-black italic">{customerData.dna.loyaltyPuan.toLocaleString()} Puan</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-emerald-500/20 to-transparent border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white">
                  <Wallet size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Harcama</p>
                  <p className="text-lg font-black italic">₺{customerData.dna.totalSpent.toLocaleString()}</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-amber-500/20 to-transparent border border-amber-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white">
                  <Award size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Üyelik</p>
                  <p className="text-lg font-black italic">{customerData.tier}</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-rose-500/20 to-transparent border border-rose-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-rose-500 rounded-xl flex items-center justify-center text-white">
                  <Zap size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Trend</p>
                  <p className="text-lg font-black italic">%{customerData.dna.luxuryTrendScore}</p>
                </div>
              </div>
            </>
          ) : staffData ? (
            <>
              <div className="bg-gradient-to-br from-indigo-500/20 to-transparent border border-indigo-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white">
                  <Star size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Performans</p>
                  <p className="text-lg font-black italic">%{staffData.performanceScore}</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-emerald-500/20 to-transparent border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Satış</p>
                  <p className="text-lg font-black italic">₺{staffData.totalSales.toLocaleString()}</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-amber-500/20 to-transparent border border-amber-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white">
                  <Award size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Komisyon</p>
                  <p className="text-lg font-black italic">₺{staffData.totalCommissions.toLocaleString()}</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-rose-500/20 to-transparent border border-rose-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-rose-500 rounded-xl flex items-center justify-center text-white">
                  <Zap size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Prim</p>
                  <p className="text-lg font-black italic">₺{staffData.totalPrim.toLocaleString()}</p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="bg-gradient-to-br from-indigo-500/20 to-transparent border border-indigo-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-500 rounded-xl flex items-center justify-center text-white">
                  <Star size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sadakat</p>
                  <p className="text-lg font-black italic">12.5k Puan</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-emerald-500/20 to-transparent border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white">
                  <TrendingUp size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Performans</p>
                  <p className="text-lg font-black italic">%98 Skor</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-amber-500/20 to-transparent border border-amber-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white">
                  <Award size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rozetler</p>
                  <p className="text-lg font-black italic">12 Adet</p>
                </div>
              </div>
              <div className="bg-gradient-to-br from-rose-500/20 to-transparent border border-rose-500/20 rounded-2xl p-4 flex items-center gap-4">
                <div className="w-10 h-10 bg-rose-500 rounded-xl flex items-center justify-center text-white">
                  <Zap size={20} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Enerji</p>
                  <p className="text-lg font-black italic">%85 Seviye</p>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Left Column: Identity Card */}
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 text-center relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-500/20 to-transparent"></div>
              
              <div className="relative z-10">
                <div className="w-24 h-24 mx-auto bg-slate-800 rounded-full border-4 border-[#0f172a] flex items-center justify-center mb-4 shadow-xl relative">
                  {currentUser?.photoURL ? (
                    <img src={currentUser.photoURL} alt="Profile" className="w-full h-full rounded-full object-cover" />
                  ) : (
                    <User size={40} className="text-slate-400" />
                  )}
                  {isEditing && (
                    <button className="absolute bottom-0 right-0 p-2 bg-rose-500 rounded-full text-white hover:bg-rose-600 transition-colors shadow-lg">
                      <Camera size={14} />
                    </button>
                  )}
                </div>
                
                <h2 className="text-xl font-bold text-white mb-1">
                  {isLocalAuth ? 'Yerel Yönetici' : (displayName || 'İsimsiz Kullanıcı')}
                </h2>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 text-xs font-bold border border-emerald-500/20">
                  <Shield size={12} />
                  {currentRole}
                </div>
              </div>
            </div>

            {/* Quick Stats or Info */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Hesap Durumu</h3>
              
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
                    <Key size={18} />
                  </div>
                  <span className="text-sm font-medium">Giriş Tipi</span>
                </div>
                <span className="text-xs font-bold text-white bg-white/10 px-2 py-1 rounded-lg">
                  {isLocalAuth ? 'Yerel Anahtar' : 'Firebase Auth'}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
                    <CheckCircle2 size={18} />
                  </div>
                  <span className="text-sm font-medium">Durum</span>
                </div>
                <span className="text-xs font-bold text-emerald-400">Aktif</span>
              </div>
            </div>
          </div>

          {/* Right Column: Edit Form & Settings */}
          <div className="md:col-span-2 space-y-6">
            
            {/* Personal Info Form */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <User size={20} className="text-rose-500" />
                  Kişisel Bilgiler
                </h3>
                {!isLocalAuth && (
                  <button 
                    onClick={() => setIsEditing(!isEditing)}
                    className="text-sm font-bold text-indigo-400 hover:text-indigo-300 transition-colors"
                  >
                    {isEditing ? 'İptal' : 'Düzenle'}
                  </button>
                )}
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">Ad Soyad</label>
                    <input 
                      type="text" 
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      disabled={!isEditing}
                      className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-400 uppercase">E-Posta</label>
                    <div className="relative">
                      <input 
                        type="email" 
                        value={email}
                        disabled={true} // Email change usually requires re-auth
                        className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 pl-10 text-slate-400 cursor-not-allowed"
                      />
                      <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                    </div>
                  </div>
                </div>

                {isEditing && (
                  <div className="pt-6 border-t border-white/10 space-y-6 animate-in fade-in slide-in-from-top-2">
                    <h4 className="text-sm font-bold text-white">Şifre Değiştir</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase">Yeni Şifre</label>
                        <input 
                          type="password" 
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="Değiştirmek istemiyorsanız boş bırakın"
                          className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-slate-400 uppercase">Şifre Tekrar</label>
                        <input 
                          type="password" 
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Yeni şifreyi tekrar girin"
                          className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-3 text-white focus:border-indigo-500 outline-none transition-all"
                        />
                      </div>
                    </div>
                    
                    <div className="flex justify-end pt-4">
                      <button 
                        onClick={handleSaveProfile}
                        className="flex items-center gap-2 px-6 py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-500/20"
                      >
                        <Save size={18} />
                        Değişiklikleri Kaydet
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Preferences / Settings */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <Key size={20} className="text-indigo-500" />
                Tercihler
              </h3>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${notificationsEnabled ? 'bg-amber-500/20 text-amber-500' : 'bg-slate-800 text-slate-500'}`}>
                      <Bell size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Bildirimler</h4>
                      <p className="text-xs text-slate-400">Uygulama içi bildirimleri al.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                    className={`w-12 h-6 rounded-full relative transition-colors ${notificationsEnabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${notificationsEnabled ? 'left-7' : 'left-1'}`}></div>
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl border border-white/5">
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-xl ${darkMode ? 'bg-indigo-500/20 text-indigo-500' : 'bg-amber-500/20 text-amber-500'}`}>
                      {darkMode ? <Moon size={20} /> : <Sun size={20} />}
                    </div>
                    <div>
                      <h4 className="font-bold text-white">Görünüm Modu</h4>
                      <p className="text-xs text-slate-400">{darkMode ? 'Karanlık mod aktif.' : 'Aydınlık mod aktif.'}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setDarkMode(!darkMode)}
                    className={`w-12 h-6 rounded-full relative transition-colors ${darkMode ? 'bg-indigo-500' : 'bg-slate-700'}`}
                  >
                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${darkMode ? 'left-7' : 'left-1'}`}></div>
                  </button>
                </div>
              </div>
            </div>

            {/* Help & Support */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <Activity size={20} className="text-indigo-500" />
                Dashboard Erişimi
              </h3>
              <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-6 text-center">
                <h4 className="font-bold text-white mb-2">Kişisel Dashboard'unuz Hazır</h4>
                <p className="text-xs text-slate-400 mb-4">Wellness verilerinizi ve finansal özetinizi tek bir yerden takip edin.</p>
                <button 
                  onClick={() => {
                    navigate('/personal-dashboard');
                  }}
                  className="w-full py-3 bg-indigo-500 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20"
                >
                  Dashboard'u Aç
                </button>
              </div>
            </div>

            {customerData && (
              <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/20 border border-indigo-500/30 rounded-3xl p-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                  <Award size={120} />
                </div>
                <div className="relative z-10">
                  <h3 className="text-xl font-black italic text-white mb-4 flex items-center gap-3">
                    <ShieldCheck className="text-indigo-400" /> VIP Üyelik Ayrıcalıkları
                  </h3>
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                      <p className="text-sm text-slate-300">Tüm hizmetlerde %15 indirim avantajı.</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                      <p className="text-sm text-slate-300">Öncelikli randevu ve VIP oda kullanımı.</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                      <p className="text-sm text-slate-300">Wellness Bar'da ücretsiz detoks içecekleri.</p>
                    </div>
                    <div className="pt-4">
                      <button className="px-6 py-2 bg-white text-indigo-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-50 transition-all">
                        Tüm Avantajları Keşfet
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {staffData && (
              <div className="bg-gradient-to-br from-emerald-600/20 to-teal-600/20 border border-emerald-500/30 rounded-3xl p-8 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:scale-110 transition-transform">
                  <TrendingUp size={120} />
                </div>
                <div className="relative z-10">
                  <h3 className="text-xl font-black italic text-white mb-4 flex items-center gap-3">
                    <TrendingUp className="text-emerald-400" /> Kariyer & Performans
                  </h3>
                  <div className="space-y-6">
                    <div>
                      <div className="flex justify-between text-xs font-bold mb-2">
                        <span className="text-slate-400 uppercase">Aylık Hedef İlerlemesi</span>
                        <span className="text-emerald-400">₺{staffData.totalSales.toLocaleString()} / ₺200.000</span>
                      </div>
                      <div className="w-full h-2 bg-black/40 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-500 rounded-full transition-all duration-1000" 
                          style={{ width: `${Math.min((staffData.totalSales / 200000) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Müşteri Memnuniyeti</p>
                        <p className="text-lg font-black italic text-white">4.9 / 5.0</p>
                      </div>
                      <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Tekrar Oranı</p>
                        <p className="text-lg font-black italic text-white">%85</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Help & Support */}
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8">
              <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                <HelpCircle size={20} className="text-amber-500" />
                Yardım & Destek
              </h3>
              <div className="space-y-4">
                <button 
                  onClick={handleResetOnboarding}
                  className="w-full flex items-center justify-between p-4 bg-black/20 rounded-xl border border-white/5 hover:bg-white/5 transition-all group"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-amber-500/20 text-amber-500 rounded-xl group-hover:bg-amber-500 group-hover:text-white transition-all">
                      <RefreshCw size={20} />
                    </div>
                    <div className="text-left">
                      <h4 className="font-bold text-white">Tur Rehberini Sıfırla</h4>
                      <p className="text-xs text-slate-400">Uygulama tanıtımını tekrar izleyin.</p>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-slate-500 group-hover:text-white transition-all" />
                </button>

                <div className="pt-4 border-t border-white/5">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-4 text-center">Gelişmiş Yapılandırma</p>
                  <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-2xl p-6 text-center">
                    <h4 className="font-bold text-white mb-2">Daha Fazla Ayar mı Lazım?</h4>
                    <p className="text-xs text-slate-400 mb-4">Bildirimler, gizlilik ve görünüm tercihlerini Ayarlar sayfasından yönetebilirsiniz.</p>
                    <button 
                      onClick={() => {
                        // This is a bit tricky since we don't have direct access to setTab here easily without passing it down
                        // But we can use a custom event or just rely on the sidebar
                        showToast('Lütfen yan menüden "Kişisel Ayarlar" sekmesine gidin.', 'INFO');
                      }}
                      className="px-6 py-2 bg-indigo-500 text-white rounded-xl text-xs font-bold hover:bg-indigo-600 transition-all"
                    >
                      Ayarlara Git
                    </button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};
