import { useState } from 'react';
import { ChevronDown, Compass, Sun, PhoneCall, MessageCircle } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const CONTACTS_DATA = {
    groom: [
        {
            name: { en: 'Samirbhai Chanabhatti', gu: 'સમીરભાઈ ચનાભટ્ટી' },
            role: { en: "Groom's Father • Venue & Stay", gu: 'વરરાજાના પિતા • ઉતારા અને વ્યવસ્થા' },
            phone: '9925875055',
        },
        {
            name: { en: 'Manishbhai Chanabhatti', gu: 'મનીષભાઈ ચનાભટ્ટી' },
            role: { en: "Groom's Uncle • Family Coordinator", gu: 'વરરાજાના કાકા • વ્યવસ્થા સંકલન' },
            phone: '9979299595',
        },
    ],
    bride: [
        {
            name: { en: 'Sanjaybhai Sodha', gu: 'સંજયભાઈ સોઢા' },
            role: { en: "Bride's Father • Venue & Stay", gu: 'કન્યાના પિતા • ઉતારા અને વ્યવસ્થા' },
            phone: '9998783990',
        },
        {
            name: { en: 'Mohitbhai Adatiya', gu: 'મોહિતભાઈ અદતિયા' },
            role: { en: "Bride's Brother • Family Coordinator", gu: 'કન્યાના ભાઈ • વ્યવસ્થા સંકલન' },
            phone: '9913592165',
        },
    ],
};

export default function GuestGuide({ side }) {
    const { lang, t } = useLanguage();
    const [openId, setOpenId] = useState('travel');

    const contacts = CONTACTS_DATA[side] || CONTACTS_DATA.groom;

    const sections = [
        {
            id: 'travel',
            icon: Compass,
            title: { en: 'Travel & Stay', gu: 'મુસાફરી અને ઉતારો' },
            subtitle: {
                en: 'Nearest station, bus stand & recommended stay',
                gu: 'નજીકનું રેલવે સ્ટેશન, બસ સ્ટેન્ડ અને ઉતારાની માહિતી',
            },
            content: (
                <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="bg-bgPrimary/80 border border-borderTone rounded-xl p-4">
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-accentSecondary mb-1">
                                {lang === 'gu' ? 'રેલવે સ્ટેશન' : 'Nearest Railway Station'}
                            </span>
                            <p className="font-serif text-base font-semibold text-textPrimary">
                                {lang === 'gu'
                                    ? 'જૂનાગઢ રેલવે સ્ટેશન'
                                    : 'Junagadh Junction (JND)'}
                                
                            </p>
                            <p className="text-xs text-textMuted mt-1">
                                {lang === 'gu'
                                    ? 'સ્થળથી આશરે ૧૫ મિનિટના અંતરે.'
                                    : '~15 mins by auto or cab to the venues.'}
                            </p>
                        </div>

                        <div className="bg-bgPrimary/80 border border-borderTone rounded-xl p-4">
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-accentSecondary mb-1">
                                {lang === 'gu' ? 'બસ સ્ટેન્ડ' : 'Bus Stand'}
                            </span>
                            <p className="font-serif text-base font-semibold text-textPrimary">
                                {lang === 'gu'
                                    ? 'જૂનાગઢ બસ સ્ટેન્ડ'
                                    : 'Junagadh GSRTC Bus Stand'}
                                
                            </p>
                            <p className="text-xs text-textMuted mt-1">
                                {lang === 'gu'
                                    ? 'મુખ્ય બસ સ્ટેન્ડથી સરળતાથી ઉપલબ્ધ.'
                                    : 'Easily accessible from all major Gujarat routes.'}
                            </p>
                        </div>
                    </div>

                    <div>
                        <span className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-accentSecondary mb-2.5">
                            {lang === 'gu' ? 'આવાસોની વ્યવસ્થા' : 'Recommended Stay'}
                        </span>
                        <div className="bg-bgPrimary/80 border border-borderTone rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                                <p className="font-serif text-base font-semibold text-textPrimary">
                                    {lang === 'gu'
                                        ? 'શ્રી સનાતન હિન્દુ ધર્મશાળા, ગિરનાર તળેટી પાસે, ભવનાથ, જૂનાગઢ'
                                        : 'Shree Sanatan Hindu Dharmashala, Near Girnar Taleti, Bhavnath, Junagadh'}
                                    
                                </p>
                                <p className="text-xs text-textMuted mt-0.5">
                                    {lang === 'gu'
                                        ? 'ગિરનાર તળેટી પાસે, ભવનાથ, જૂનાગઢ'
                                        : 'Near Girnar Taleti, Bhavnath, Junagadh'}
                                </p>
                            </div>
                            <a
                                href="https://maps.google.com/?q=Shree+Sanatan+Hindu+Dharmashala+Bhavnath+Junagadh"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-accentPrimary hover:underline whitespace-nowrap"
                            >
                                <span>{t.openMaps} →</span>
                            </a>
                        </div>
                    </div>
                </div>
            ),
        },
        {
            id: 'weather',
            icon: Sun,
            title: { en: 'January Weather Note', gu: 'જાન્યુઆરી હવામાન નોંધ' },
            subtitle: {
                en: '12°C – 26°C • Pleasant days, crisp winter evenings',
                gu: '૧૨°C – ૨૬°C • ખુશનુમા દિવસો અને આહ્લાદક ઠંડી રાત્રિઓ',
            },
            content: (
                <div className="bg-bgPrimary/80 border border-borderTone rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center gap-5">
                    <div className="shrink-0 text-center sm:text-left border-b sm:border-b-0 sm:border-r border-borderTone pb-4 sm:pb-0 sm:pr-6 w-full sm:w-auto">
                        <span className="font-serif text-2xl sm:text-3xl font-normal text-accentPrimary block">
                            12°C – 26°C
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-textMuted mt-1 block">
                            {lang === 'gu' ? 'મધ્ય-જાન્યુઆરી • ગુજરાત' : 'Mid-January • Gujarat'}
                        </span>
                    </div>
                    <p className="text-xs sm:text-sm text-textMuted leading-relaxed">
                        {lang === 'gu'
                            ? 'મંડપ મુહૂર્ત અને લગ્ન પ્રસંગો દરમિયાન દિવસ ખુશનુમા રહેશે. સાંજ અને રાત્રિના ગરબા વખતે ખુલ્લા વાતાવરણમાં ઠંડી રહેતી હોવાથી હળવી શાલ, સ્ટોલ કે જેકેટ સાથે રાખવા હિતાવહ છે.'
                            : 'Mornings for Mandap Muhurat and ceremonies will be sunny and comfortable. Evenings for Raas-Garba get cool outdoors—we warmly recommend carrying a light shawl, stole, or jacket.'}
                    </p>
                </div>
            ),
        },
        {
            id: 'contacts',
            icon: PhoneCall,
            title: {
                en: 'Wedding-Day Contacts ("Need Help?")',
                gu: 'સંપર્ક સૂચિ ("મદદ જોઈતી હોય તો?")',
            },
            subtitle: {
                en: 'One-tap Call & WhatsApp for directions or stay',
                gu: 'માર્ગદર્શન કે ઉતારા માટે એક જ ક્લિકથી કોલ કે વોટ્સએપ કરો',
            },
            content: (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {contacts.map((c) => {
                        const cleanPhone = c.phone.replace(/\D/g, '');
                        const waText = encodeURIComponent(
                            lang === 'gu'
                                ? `નમસ્તે ${c.name[lang]}, લગ્ન પ્રસંગની માહિતી સંદર્ભે સંપર્ક કર્યો છે.`
                                : `Hello ${c.name.en}, reaching out regarding wedding details & hospitality.`
                        );

                        return (
                            <div
                                key={c.phone}
                                className="bg-bgPrimary/80 border border-borderTone rounded-xl p-4 flex flex-col justify-between gap-4"
                            >
                                <div>
                                    <p className="font-serif text-base font-semibold text-textPrimary">
                                        {c.name[lang]}
                                    </p>
                                    <p className="text-xs text-textMuted mt-0.5">{c.role[lang]}</p>
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                    <a
                                        href={`tel:+91${cleanPhone}`}
                                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg border border-borderTone bg-bgSecondary text-xs font-medium text-textPrimary hover:border-accentPrimary transition"
                                    >
                                        <PhoneCall className="w-3.5 h-3.5 text-accentSecondary" />
                                        <span>{lang === 'gu' ? 'કોલ કરો' : 'Call'}</span>
                                    </a>

                                    <a
                                        href={`https://wa.me/91${cleanPhone}?text=${waText}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-accentPrimary text-bgPrimary text-xs font-medium hover:opacity-95 transition"
                                    >
                                        <MessageCircle className="w-3.5 h-3.5" />
                                        <span>WhatsApp</span>
                                    </a>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ),
        },
    ];

    return (
        <section id="guide" className="max-w-2xl mx-auto px-5 py-14 border-t border-borderTone">
            <div className="text-center mb-8">
                <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accentSecondary block mb-2">
                    {lang === 'gu' ? 'મહત્વપૂર્ણ માહિતી' : 'Helpful Details'}
                </span>
                <h2 className="font-serif text-3xl font-bold text-accentPrimary">
                    {t.guestGuideHeading}
                </h2>
                <p className="text-xs sm:text-sm text-textMuted mt-2">
                    {lang === 'gu'
                        ? 'તમારી મુસાફરી સરળ રહે તે માટેની તમામ વિગતો અહીં આપવામાં આવી છે.'
                        : 'Everything you need for a smooth journey—tucked neatly below so you can tap only what you need.'}
                </p>
            </div>

            <div className="space-y-3">
                {sections.map((item) => {
                    const isOpen = openId === item.id;
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.id}
                            className="border border-borderTone rounded-2xl bg-bgSecondary/70 overflow-hidden shadow-2xs transition-all"
                        >
                            <button
                                type="button"
                                onClick={() => setOpenId(isOpen ? null : item.id)}
                                className="w-full px-5 py-4 flex items-center justify-between text-left cursor-pointer"
                            >
                                <div className="flex items-center gap-3.5 min-w-0">
                                    <div className="w-9 h-9 rounded-full bg-accentPrimary/10 border border-accentSecondary/40 flex items-center justify-center shrink-0">
                                        <Icon className="w-4 h-4 text-accentPrimary" />
                                    </div>
                                    <div className="min-w-0">
                                        <span className="font-serif text-base sm:text-lg font-semibold text-textPrimary block truncate">
                                            {item.title[lang]}
                                        </span>
                                        <span className="text-xs text-textMuted block truncate mt-0.5">
                                            {item.subtitle[lang]}
                                        </span>
                                    </div>
                                </div>

                                <ChevronDown
                                    className={`w-4 h-4 text-accentPrimary shrink-0 ml-3 transition-transform duration-200 ${
                                        isOpen ? 'rotate-180' : ''
                                    }`}
                                />
                            </button>

                            {isOpen && (
                                <div className="px-5 pb-5 border-t border-borderTone/50 pt-4 animate-fade-in">
                                    {item.content}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </section>
    );
}