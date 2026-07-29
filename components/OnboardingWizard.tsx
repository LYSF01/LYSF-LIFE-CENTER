
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, Phone, Mail, Instagram, MapPin, Calendar, 
  Sparkles, Heart, Activity, ShieldCheck, ArrowRight, 
  CheckCircle2, Loader2, Camera, Info, BrainCircuit,
  Target, Zap, Smile, Utensils, Moon, Scale, X
} from 'lucide-react';
import { Customer, MembershipTier, WellnessMood } from '../types';

interface OnboardingWizardProps {
  customer: Customer;
  onComplete: (updatedCustomer: Customer) => void;
  onClose: () => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({ customer, onComplete, onClose }) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Customer>({ ...customer });
  const [wellnessGoals, setWellnessGoals] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalSteps = 5;

  const handleNext = () => {
    if (step < totalSteps) setStep(step + 1);
    else handleFinish();
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    // Simulate API call or processing
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const updatedCustomer = {
      ...formData,
      onboardingCompleted: true,
      dna: {
        ...formData.dna,
        wellnessGoals: wellnessGoals
      }
    };
    
    onComplete(updatedCustomer);
    setIsSubmitting(false);
  };

  const toggleGoal = (goal: string) => {
    setWellnessGoals(prev => 
      prev.includes(goal) ? prev.filter(g => g !== goal) : [...prev, goal]
    );
  };

  const steps = [
    {
      title: "Profilinizi Doğrulayalım",
      subtitle: "Size en iyi hizmeti verebilmek için iletişim bilgilerinizin doğruluğundan emin olalım.",
      icon: User,
      color: "text-indigo-500",
      bg: "bg-indigo-500/10"
    },
    {
      title: "Wellness Hedefleriniz",
      subtitle: "L'YSF Life Center'da neleri başarmak istersiniz? Hedeflerinize göre size özel bir yol haritası çıkaracağız.",
      icon: Target,
      color: "text-rose-500",
      bg: "bg-rose-500/10"
    },
    {
      title: "Yaşam Tarzı Analizi",
      subtitle: "Günlük alışkanlıklarınız, wellness yolculuğunuzun temelini oluşturur.",
      icon: BrainCircuit,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10"
    },
    {
      title: "Vücut Analizi & Başlangıç",
      subtitle: "Gelişiminizi takip edebilmek için başlangıç verilerinizi kaydedelim.",
      icon: Scale,
      color: "text-amber-500",
      bg: "bg-amber-500/10"
    },
    {
      title: "Yasal Onam & KVKK",
      subtitle: "Verilerinizin güvenliği ve yasal süreçler için onayınızı almamız gerekiyor.",
      icon: ShieldCheck,
      color: "text-blue-500",
      bg: "bg-blue-500/10"
    }
  ];

  const currentStep = steps[step - 1];

  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 md:p-10 bg-slate-900/90 backdrop-blur-2xl overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="bg-white w-full max-w-4xl rounded-[3rem] shadow-3xl overflow-hidden flex flex-col md:flex-row min-h-[600px]"
      >
        {/* Sidebar - Progress */}
        <div className="w-full md:w-80 bg-slate-50 p-10 flex flex-col border-r border-slate-100">
          <div className="mb-12">
            <div className="w-12 h-12 bg-slate-900 rounded-2xl flex items-center justify-center text-white font-black text-xl mb-4">L</div>
            <h3 className="text-xl font-black tracking-tighter text-slate-900">HOŞ GELDİNİZ</h3>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Onboarding Süreci</p>
          </div>

          <div className="space-y-6 flex-1">
            {steps.map((s, i) => (
              <div key={i} className={`flex items-center gap-4 transition-all ${step === i + 1 ? 'opacity-100 scale-105' : 'opacity-40'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${step === i + 1 ? s.bg + ' ' + s.color : 'bg-slate-200 text-slate-500'}`}>
                  {step > i + 1 ? <CheckCircle2 size={20} className="text-emerald-500" /> : <s.icon size={20} />}
                </div>
                <div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">ADIM {i + 1}</p>
                  <p className="text-sm font-bold text-slate-900">{s.title}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-10 border-t border-slate-200">
            <div className="flex justify-between items-end mb-2">
              <p className="text-xs font-black text-slate-400 uppercase tracking-widest">İlerleme</p>
              <p className="text-xl font-black text-slate-900">{Math.round((step / totalSteps) * 100)}%</p>
            </div>
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(step / totalSteps) * 100}%` }}
                className="h-full bg-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 p-8 md:p-16 flex flex-col relative">
          <button onClick={onClose} className="absolute top-8 right-8 p-2 hover:bg-slate-100 rounded-full transition-all text-slate-400">
            <X size={24} />
          </button>

          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-8"
              >
                <div className="space-y-2">
                  <div className={`w-16 h-16 ${currentStep.bg} ${currentStep.color} rounded-3xl flex items-center justify-center mb-6`}>
                    <currentStep.icon size={32} />
                  </div>
                  <h2 className="text-4xl font-black text-slate-900 tracking-tighter italic uppercase">{currentStep.title}</h2>
                  <p className="text-slate-500 font-medium text-lg leading-relaxed">{currentStep.subtitle}</p>
                </div>

                {/* Step 1: Basic Info */}
                {step === 1 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-2">Ad Soyad</label>
                      <input 
                        type="text" 
                        value={formData.fullName}
                        onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-2">Telefon</label>
                      <input 
                        type="tel" 
                        value={formData.phone}
                        onChange={(e) => setFormData({...formData, phone: e.target.value})}
                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-2">E-posta</label>
                      <input 
                        type="email" 
                        value={formData.email || ''}
                        onChange={(e) => setFormData({...formData, email: e.target.value})}
                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-2">Doğum Tarihi</label>
                      <input 
                        type="date" 
                        value={formData.birthDate || ''}
                        onChange={(e) => setFormData({...formData, birthDate: e.target.value})}
                        className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:border-indigo-500 transition-all"
                      />
                    </div>
                  </div>
                )}

                {/* Step 2: Wellness Goals */}
                {step === 2 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[
                      { id: 'weight_loss', label: 'Kilo Verme', icon: Scale },
                      { id: 'muscle_gain', label: 'Kas Kütlesi', icon: Activity },
                      { id: 'skin_health', label: 'Cilt Sağlığı', icon: Sparkles },
                      { id: 'stress_mgmt', label: 'Stres Yönetimi', icon: Moon },
                      { id: 'detox', label: 'Detoks & Arınma', icon: Zap },
                      { id: 'anti_aging', label: 'Anti-Aging', icon: Heart },
                      { id: 'nutrition', label: 'Beslenme Düzeni', icon: Utensils },
                      { id: 'mental_health', label: 'Zihinsel Sağlık', icon: Smile },
                    ].map((goal) => (
                      <button
                        key={goal.id}
                        onClick={() => toggleGoal(goal.label)}
                        className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 text-center ${
                          wellnessGoals.includes(goal.label) 
                            ? 'border-rose-500 bg-rose-50 text-rose-600' 
                            : 'border-slate-100 bg-slate-50 text-slate-400 hover:border-rose-200'
                        }`}
                      >
                        <goal.icon size={24} />
                        <span className="text-xs font-black uppercase tracking-tight">{goal.label}</span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Step 3: Lifestyle */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div className="space-y-4">
                      <p className="text-sm font-black uppercase tracking-widest text-slate-400">Günde kaç saat uyuyorsunuz?</p>
                      <div className="flex gap-2">
                        {[4, 5, 6, 7, 8, 9].map(h => (
                          <button 
                            key={h}
                            onClick={() => setFormData({...formData, dna: {...formData.dna, avgSleep: h}})}
                            className={`flex-1 py-4 rounded-2xl font-black transition-all ${formData.dna?.avgSleep === h ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {h}+
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-4">
                      <p className="text-sm font-black uppercase tracking-widest text-slate-400">Su tüketiminiz nasıl?</p>
                      <div className="flex gap-2">
                        {['Az (<1L)', 'Orta (1-2L)', 'İyi (>2L)'].map(w => (
                          <button 
                            key={w}
                            onClick={() => setFormData({...formData, dna: {...formData.dna, waterIntake: w}})}
                            className={`flex-1 py-4 rounded-2xl font-black transition-all ${formData.dna?.waterIntake === w ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}
                          >
                            {w}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 4: Body Analysis */}
                {step === 4 && (
                  <div className="space-y-8">
                    <div className="grid grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-2">Boy (cm)</label>
                        <input 
                          type="number" 
                          placeholder="175"
                          className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:border-amber-500 transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-2">Kilo (kg)</label>
                        <input 
                          type="number" 
                          placeholder="70"
                          className="w-full p-5 bg-slate-50 border border-slate-100 rounded-2xl font-bold outline-none focus:border-amber-500 transition-all"
                        />
                      </div>
                    </div>
                    <div className="p-10 border-2 border-dashed border-slate-200 rounded-[2.5rem] flex flex-col items-center justify-center gap-4 text-slate-400 hover:border-amber-300 hover:text-amber-500 transition-all cursor-pointer">
                      <Camera size={48} />
                      <p className="font-black uppercase tracking-widest text-sm">Profil Fotoğrafı / Güncel Durum Fotoğrafı Yükle</p>
                    </div>
                  </div>
                )}

                {/* Step 5: Legal */}
                {step === 5 && (
                  <div className="space-y-6">
                    <div className="p-8 bg-slate-50 rounded-[2rem] border border-slate-100 max-h-60 overflow-y-auto text-xs text-slate-500 leading-relaxed">
                      <h4 className="font-black text-slate-900 mb-4 uppercase tracking-widest">KVKK ve Aydınlatma Metni</h4>
                      <p>L'YSF Life Center olarak kişisel verilerinizin güvenliğine önem veriyoruz. 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında verileriniz sadece size özel wellness planları oluşturmak ve hizmet kalitemizi artırmak amacıyla kullanılacaktır...</p>
                      <p className="mt-4">Verileriniz üçüncü şahıslarla paylaşılmayacak olup, dilediğiniz zaman verilerinizin silinmesini talep etme hakkınız saklıdır.</p>
                    </div>
                    <label className="flex items-center gap-4 p-6 bg-blue-50 rounded-2xl border border-blue-100 cursor-pointer group">
                      <input type="checkbox" className="w-6 h-6 rounded-lg border-2 border-blue-300 text-blue-600 focus:ring-blue-500" />
                      <span className="text-sm font-bold text-blue-900 group-hover:text-blue-700 transition-colors">KVKK Aydınlatma metnini okudum ve onaylıyorum.</span>
                    </label>
                    <label className="flex items-center gap-4 p-6 bg-blue-50 rounded-2xl border border-blue-100 cursor-pointer group">
                      <input type="checkbox" className="w-6 h-6 rounded-lg border-2 border-blue-300 text-blue-600 focus:ring-blue-500" />
                      <span className="text-sm font-bold text-blue-900 group-hover:text-blue-700 transition-colors">Kampanya ve duyurulardan haberdar olmak istiyorum.</span>
                    </label>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer Actions */}
          <div className="mt-12 pt-8 border-t border-slate-100 flex justify-between items-center">
            <button 
              onClick={handleBack}
              disabled={step === 1 || isSubmitting}
              className={`px-8 py-4 rounded-2xl font-black text-sm uppercase tracking-widest transition-all ${step === 1 ? 'opacity-0' : 'text-slate-400 hover:text-slate-900'}`}
            >
              Geri
            </button>
            <button 
              onClick={handleNext}
              disabled={isSubmitting}
              className={`px-12 py-5 ${currentStep.bg} ${currentStep.color} rounded-2xl font-black text-sm uppercase tracking-widest flex items-center gap-3 shadow-xl hover:scale-105 active:scale-95 transition-all`}
            >
              {isSubmitting ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  {step === totalSteps ? 'TAMAMLA' : 'SONRAKİ'}
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
