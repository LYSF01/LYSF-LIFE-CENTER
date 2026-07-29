
import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'TR' | 'EN' | 'AR';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  TR: {
    'nav.home': 'Ana Sayfa',
    'nav.store': 'L\'YSF Store',
    'nav.journal': 'L\'YSF Journal',
    'nav.portal': 'Müşteri Paneli',
    'nav.appointments': 'Randevular',
    'hero.title': 'Love Your Self First',
    'hero.subtitle': 'Güzellik ve Wellness\'ın Zirvesi',
    'btn.book': 'Randevu Al',
    'btn.explore': 'Keşfet',
    'footer.address': 'Exclusive VIP Location, Demirtaş Cumhuriyet',
    'prearrival.title': 'Geliş Öncesi VIP Formu',
    'prearrival.subtitle': 'Siz gelmeden her şey hazır olsun.',
    'store.title': 'L\'YSF E-Boutique',
    'store.subtitle': 'Lüks ve Zarafetin Buluşma Noktası',
    'journal.title': 'The L\'YSF Journal',
    'journal.subtitle': 'Lüks Yaşam ve Güzellik Rehberi',
  },
  EN: {
    'nav.home': 'Home',
    'nav.store': 'L\'YSF Store',
    'nav.journal': 'L\'YSF Journal',
    'nav.portal': 'Customer Portal',
    'nav.appointments': 'Appointments',
    'hero.title': 'Love Your Self First',
    'hero.subtitle': 'The Pinnacle of Beauty and Wellness',
    'btn.book': 'Book Now',
    'btn.explore': 'Explore',
    'footer.address': 'Exclusive VIP Location, Demirtaş Cumhuriyet',
    'prearrival.title': 'Pre-Arrival VIP Form',
    'prearrival.subtitle': 'Everything ready before you arrive.',
    'store.title': 'L\'YSF E-Boutique',
    'store.subtitle': 'Where Luxury Meets Elegance',
    'journal.title': 'The L\'YSF Journal',
    'journal.subtitle': 'Luxury Lifestyle and Beauty Guide',
  },
  AR: {
    'nav.home': 'الصفحة الرئيسية',
    'nav.store': 'متجر L\'YSF',
    'nav.journal': 'مجلة L\'YSF',
    'nav.portal': 'بوابة العملاء',
    'nav.appointments': 'المواعيد',
    'hero.title': 'حب نفسك أولاً',
    'hero.subtitle': 'قمة الجمال والعافية',
    'btn.book': 'احجز الآن',
    'btn.explore': 'استكشف',
    'footer.address': 'Exclusive VIP Location, Demirtaş Cumhuriyet',
    'prearrival.title': 'نموذج VIP قبل الوصول',
    'prearrival.subtitle': 'كل شيء جاهز قبل وصولك.',
    'store.title': 'متجر L\'YSF الإلكتروني',
    'store.subtitle': 'حيث تلتقي الفخامة بالأناka',
    'journal.title': 'مجلة L\'YSF',
    'journal.subtitle': 'دليل نمط الحياة الفاخر والجمال',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('lysf_lang');
    return (saved as Language) || 'TR';
  });

  useEffect(() => {
    localStorage.setItem('lysf_lang', language);
    document.documentElement.lang = language.toLowerCase();
    if (language === 'AR') {
      document.documentElement.dir = 'rtl';
    } else {
      document.documentElement.dir = 'ltr';
    }
  }, [language]);

  const t = (key: string) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
};
