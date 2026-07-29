import React from 'react';
import { Shield, Scale, FileText, MapPin, Phone, Mail, Globe, Instagram, Facebook, Linkedin, Twitter, Map } from 'lucide-react';
import { useSalon } from '../store/SalonContext';

export const LegalFooter: React.FC<{ onLegal?: (type: string) => void }> = ({ onLegal }) => {
    const { siteConfig } = useSalon();
    const c = siteConfig.legal.corporate;

    return (
        <footer className="bg-[#080808] text-white py-24 px-8 md:px-16 border-t border-white/5 relative overflow-hidden font-['Montserrat']">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(197,160,89,0.05),transparent)]"></div>
            
            <div className="max-w-7xl mx-auto relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-24">
                    {/* Brand & Address */}
                    <div className="space-y-10">
                        <div className="text-4xl font-['Cormorant_Garamond'] italic font-light tracking-tighter text-[#c5a059]">L'YSF.</div>
                        <div className="flex items-start gap-4 text-white/40">
                            <MapPin className="shrink-0 mt-1 text-[#c5a059]" size={20}/>
                            <p className="text-xs font-medium leading-relaxed tracking-widest uppercase">
                                {c.address.split(',').slice(0, 2).join(',')}<br/>
                                {c.address.split(',').slice(2).join(',')}
                            </p>
                        </div>
                        <div className="flex items-center gap-4 text-white/40">
                            <Phone className="shrink-0 text-[#c5a059]" size={20}/>
                            <p className="text-xs font-black tracking-widest">{c.phone}</p>
                        </div>
                    </div>

                    {/* Legal Links */}
                    <div className="space-y-10">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-[#c5a059]">YASAL</h4>
                        <ul className="space-y-5">
                            <li><button onClick={() => onLegal?.('KVKK')} className="text-[10px] font-black text-white/50 hover:text-white uppercase tracking-[0.2em] transition-all flex items-center gap-3"><FileText size={14}/> KVKK Aydınlatma Metni</button></li>
                            <li><button onClick={() => onLegal?.('COOKIE')} className="text-[10px] font-black text-white/50 hover:text-white uppercase tracking-[0.2em] transition-all flex items-center gap-3"><Shield size={14}/> Çerez Politikası</button></li>
                            <li><button onClick={() => onLegal?.('TERMS')} className="text-[10px] font-black text-white/50 hover:text-white uppercase tracking-[0.2em] transition-all flex items-center gap-3"><Scale size={14}/> Kullanım Koşulları</button></li>
                            <li><button onClick={() => onLegal?.('CONSENT')} className="text-[10px] font-black text-white/50 hover:text-white uppercase tracking-[0.2em] transition-all flex items-center gap-3"><Globe size={14}/> Açık Rıza Beyanı</button></li>
                        </ul>
                    </div>

                    {/* Corporate Info */}
                    <div className="space-y-10">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-[#c5a059]">KURUMSAL</h4>
                        <div className="space-y-4 text-[10px] font-bold text-white/40 uppercase tracking-widest leading-relaxed">
                            <p>Ticari Ünvan: <span className="text-white/60">{c.officialTitle}</span></p>
                            <p>MERSİS No: <span className="text-white/60">{c.mersisNo}</span></p>
                            <p>Vergi No: <span className="text-white/60">{c.taxNo}</span></p>
                            <p>Vergi Dairesi: <span className="text-white/60">{c.taxOffice}</span></p>
                            <p>KEP Adresi: <span className="text-white/60">{c.kepAddress}</span></p>
                        </div>
                    </div>

                    {/* Compliance */}
                    <div className="space-y-10">
                        <h4 className="text-[10px] font-black uppercase tracking-[0.5em] text-[#c5a059]">MEVZUAT</h4>
                        <p className="text-[10px] font-medium text-white/30 leading-relaxed italic uppercase tracking-[0.1em]">
                            {c.regulatoryNotice}
                        </p>
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-white/5 rounded-xl border border-white/10"><Shield className="text-[#c5a059]" size={20}/></div>
                            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40 leading-tight">GÜVENLİ ÖDEME &<br/>KVKK UYUMLU</p>
                        </div>
                    </div>
                </div>

                <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8">
                        <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.4em]">
                            © 2026 {siteConfig.content['brand.name'] || 'L\'YSF LIFE CENTER'}. ALL RIGHTS RESERVED.
                        </p>
                        <button onClick={() => onLegal?.('SITEMAP')} className="text-[10px] font-black text-[#c5a059]/60 hover:text-[#c5a059] uppercase tracking-[0.4em] transition-all flex items-center gap-2">
                            <Map size={12}/> SITEMAP
                        </button>
                    </div>
                    <div className="flex gap-8">
                        <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="text-white/20 hover:text-[#c5a059] transition-all transform hover:scale-110"><Instagram size={18}/></a>
                        <a href="mailto:info@lysf.com" className="text-white/20 hover:text-[#c5a059] transition-all transform hover:scale-110"><Mail size={18}/></a>
                        <a href={`tel:${c.phone}`} className="text-white/20 hover:text-[#c5a059] transition-all transform hover:scale-110"><Phone size={18}/></a>
                    </div>
                </div>
            </div>
        </footer>
    );
};
