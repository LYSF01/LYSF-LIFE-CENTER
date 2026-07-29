import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import ReactMarkdown from 'react-markdown';

interface LegalViewProps {
  type: string;
  onBack: () => void;
}

export const LegalView: React.FC<LegalViewProps> = ({ type, onBack }) => {
  const { siteConfig } = useSalon();

  // Load from siteConfig if available, falling back to static structured text
  const legalTexts: Record<string, { title: string; subtitle: string; content?: string; sections?: { title: string; content: string }[] }> = {
    privacy: {
      title: "Gizlilik Politikası",
      subtitle: "Veri Koruma ve Kullanıcı Hakları",
      sections: [
        {
          title: "1. Veri Toplama",
          content: "Hesap oluşturduğunuzda, rezervasyon yaptığınızda veya bizimle iletişime geçtiğinizde doğrudan bize sağladığınız bilgileri topluyoruz. Bu bilgiler adınızı, e-posta adresinizi, telefon numaranızı ve kişiselleştirilmiş yenilenme protokollerimiz için gerekli olan sağlıkla ilgili verileri içerebilir."
        },
        {
          title: "2. Verilerinizin Kullanımı",
          content: "Verileriniz, deneyiminizi kişiselleştirmek, imza hizmetlerimizi sunmak ve protokollerimizin güvenliğini ve etkinliğini sağlamak için kullanılır. Ayrıca randevularınız ve sistem güncellemeleri hakkında sizinle iletişim kurmak için de kullanıyoruz."
        },
        {
          title: "3. Kullanıcı Hakları",
          content: "KVKK ve küresel veri koruma düzenlemeleri kapsamında, kişisel verilerinize erişme, bunları düzeltme veya silme hakkına sahipsiniz. Ayrıca veri işlemeye itiraz edebilir veya hukuk departmanımızla iletişime geçerek veri taşınabilirliği talep edebilirsiniz."
        },
        {
          title: "4. Veri Güvenliği",
          content: "Bilgilerinizi yetkisiz erişim, değiştirme veya ifşadan korumak için en son güvenlik önlemlerini uyguluyoruz. Verileriniz, kısıtlı erişime sahip güvenli sunucularda saklanır."
        }
      ]
    },
    terms: {
      title: "Kullanım Şartları",
      subtitle: "L'YSF VIP Hizmetleri İçin Kurallar ve Yönergeler",
      sections: [
        {
          title: "1. Şartların Kabulü",
          content: "L'YSF VIP Life Center hizmetlerine erişerek veya bunları kullanarak, bu Kullanım Şartlarına ve tüm geçerli yasa ve düzenlemelere bağlı kalmayı kabul etmiş olursunuz."
        },
        {
          title: "2. Hizmet Uygunluğu",
          content: "Hizmetlerimiz en az 18 yaşında olan bireyler için tasarlanmıştır. Bazı protokoller, katılım öncesinde uzman onayı gerektirebilir."
        },
        {
          title: "3. Üye Davranışı",
          content: "Üyelerin merkezin huzur ve saygı atmosferini korumaları beklenir. Herhangi bir rahatsız edici davranış, üyeliğin veya hizmet erişiminin derhal sonlandırılmasına neden olabilir."
        },
        {
          title: "4. Fikri Mülkiyet",
          content: "L'YSF VIP tarafından sağlanan tüm formülasyonlar, protokoller ve dijital içerikler fikri mülkiyet yasalarıyla korunmaktadır. Yetkisiz çoğaltma veya dağıtım kesinlikle yasaktır."
        }
      ]
    },
    KVKK: {
      title: "KVKK Aydınlatma Metni",
      subtitle: "Kişisel Verilerin İşlenmesi ve Korunması Hakkında Bilgilendirme",
      content: siteConfig?.legal?.kvkkText || "Kişisel verileriniz, yürürlükteki kanunlara uygun olarak L'YSF bünyesinde işlenmekte ve korunmaktadır."
    },
    COOKIE: {
      title: "Çerez Politikası",
      subtitle: "Çerez Politikamız ve Tercihleriniz",
      content: siteConfig?.cookies?.message || "Sitemizin işlevselliğini artırmak ve size daha kişiselleştirilmiş bir lüks deneyim sunmak amacıyla çerezler kullanmaktayız."
    },
    TERMS: {
      title: "Kullanım Koşulları",
      subtitle: "Sözleşmeler ve VIP Hizmet Şartları",
      content: siteConfig?.legal?.termsText || "L'YSF VIP Life Center hizmet kullanım koşullarına ilişkin VIP direktifler."
    },
    CONSENT: {
      title: "Açık Rıza Beyanı",
      subtitle: "Kişisel Verilerin İşlenmesine Yönelik Açık Rıza Onayı",
      content: siteConfig?.legal?.explicitConsentText || "Deneyimlerinizin kişiselleştirilmesi amacıyla özel nitelikli kişisel verilerinizin işlenmesine rıza gösterdiğinizi beyan edersiniz."
    },
    SITEMAP: {
      title: "Site Haritası",
      subtitle: "Hızlı Gezinme ve Sayfa Şeması",
      content: siteConfig?.content?.['site.map'] || '• ANA SAYFA\n• THE ELIXIR\n• PROTOCOLS\n• EVOLUTION\n• SANCTUARY\n• RANDEVU AL\n• ÜYE GİRİŞİ\n• KVKK AYDINLATMA METNİ\n• ÇEREZ POLİTİKASI\n• KULLANIM KOŞULLARI'
    }
  };

  const lookupType = type as keyof typeof legalTexts;
  const activeContent = legalTexts[lookupType] || legalTexts.privacy;

  return (
    <div className="min-h-screen bg-[#050505] text-[#f5f2ed] font-['Montserrat'] py-32 px-12">
      <div className="max-w-4xl mx-auto">
        <motion.button
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={onBack}
          className="flex items-center gap-4 text-[#c5a059] text-[10px] font-bold uppercase tracking-[0.4em] mb-20 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          Back to Sanctuary
        </motion.button>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-12"
        >
          <div className="space-y-4">
            <span className="text-[#c5a059] text-[10px] font-bold tracking-[0.8em] uppercase block">Legal Documentation</span>
            <h1 className="text-6xl md:text-8xl font-['Cormorant_Garamond'] font-light italic leading-none">{activeContent.title}</h1>
            <p className="text-xl font-light text-white/30 italic">{activeContent.subtitle}</p>
          </div>

          <div className="h-[1px] bg-white/10 w-full" />

          <div className="space-y-20">
            {activeContent.content ? (
              <div className="prose prose-invert max-w-none text-lg font-light text-white/80 leading-relaxed tracking-widest space-y-4 markdown-body">
                <ReactMarkdown>{activeContent.content}</ReactMarkdown>
              </div>
            ) : activeContent.sections ? (
              activeContent.sections.map((section, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="space-y-6"
                >
                  <h3 className="text-xs font-bold uppercase tracking-[0.4em] text-[#c5a059]">{section.title}</h3>
                  <p className="text-lg font-light text-white/60 leading-relaxed tracking-widest">
                    {section.content}
                  </p>
                </motion.div>
              ))
            ) : (
              <p className="text-lg font-light text-white/50 italic">Doküman içeriği yüklenemedi.</p>
            )}
          </div>

          <div className="pt-20 border-t border-white/10 text-center">
            <p className="text-[10px] text-white/20 tracking-[0.4em] uppercase">
              Last Updated: March 2026 | L\'YSF VIP Life Center Legal Department
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
