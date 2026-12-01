import { useLanguage } from '../context/LanguageContext';
import RevealOnScroll from './RevealOnScroll';

const STORY_CHAPTERS = [
    {
        id: 'chapter-1',
        eyebrow: {
            en: 'Chapter One',
            gu: 'પ્રથમ અધ્યાય',
        },
        title: {
            en: 'Where It Began',
            gu: 'જ્યાંથી શરૂઆત થઈ',
        },
        body: {
            en: 'Two families, one warm conversation. What began with simple introductions soon unfolded into effortless laughter, shared values, and a quiet certainty that we had found home in each other.',
            gu: 'બે પરિવારો અને એક ઉષ્માભરી મુલાકાત. સાદા પરિચયથી શરૂ થયેલી વાતચીત થોડા જ સમયમાં નિર્દોષ હાસ્ય, સમાન સંસ્કારો અને એકમેકમાં પોતાનું ઘર મળી ગયાની સુંદર અનુભૂતિમાં ફેરવાઈ ગઈ.',
        },
        filled: false,
    },
    {
        id: 'chapter-2',
        eyebrow: {
            en: 'May 8, 2026 • Junagadh',
            gu: '૮ મે, ૨૦૨૬ • જૂનાગઢ',
        },
        title: {
            en: 'The Engagement',
            gu: 'સગાઈનો શુભ અવસર',
        },
        body: {
            en: 'A quiet promise surrounded by loved ones in Junagadh. With the blessings of our elders and the warmth of family, we exchanged rings and celebrated the union of two homes.',
            gu: 'જૂનાગઢમાં સ્વજનોની સાક્ષીએ લેવાયેલું એક મધુર વચન. વડીલોના આશીર્વાદ અને પરિવારના સ્નેહ વચ્ચે અમે વીંટી પહેરાવીને બે પરિવારોના પવિત્ર મિલનની ઉજવણી કરી.',
        },
        filled: false,
    },
    {
        id: 'chapter-3',
        eyebrow: {
            en: 'January 19 – 20, 2027',
            gu: '૧૯ – ૨૦ જાન્યુઆરી, ૨૦૨૭',
        },
        title: {
            en: 'The Wedding',
            gu: 'શુભ વિવાહ',
        },
        body: {
            en: 'Beginning our forever. As we take the sacred seven steps together, your presence, prayers, and blessings are the greatest gift we could ask for.',
            gu: 'અમારા જીવનભરના સાથની શરૂઆત. જ્યારે અમે પવિત્ર સપ્તપદીના સાત ફેરા ફરીશું, ત્યારે તમારી ઉપસ્થિતિ, પ્રાર્થના અને આશીર્વાદ અમારા માટે સૌથી અમૂલ્ય ભેટ રહેશે.',
        },
        filled: true,
    },
];

export default function StoryTimeline() {
    const { lang } = useLanguage();

    return (
        <section id="story" className="max-w-4xl mx-auto px-5 py-16 sm:py-20">
            {/* Section Heading */}
            <div className="text-center mb-14 sm:mb-16">
                <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-accentSecondary mb-2.5">
                    {lang === 'gu' ? 'અમારી સફર' : 'Our Journey'}
                </p>
                <h2 className="font-serif text-4xl sm:text-5xl font-normal text-textPrimary tracking-wide">
                    {lang === 'gu' ? 'અમારી કહાની' : 'Our Story'}
                </h2>
                <div className="w-24 h-px bg-accentSecondary/45 mx-auto mt-5" />
            </div>

            {/* Editorial Timeline */}
            <div className="relative">
                {/* Vertical Spine: Left on Mobile, Center on Desktop */}
                <div
                    className="absolute top-3 bottom-3 left-3 md:left-1/2 md:-translate-x-1/2 w-px bg-accentSecondary/35"
                    aria-hidden="true"
                />

                <div className="space-y-12 sm:space-y-16">
                    {STORY_CHAPTERS.map((chapter, idx) => {
                        const isTitleLeft = idx % 2 === 0;

                        return (
                            <RevealOnScroll key={chapter.id} delay={idx * 120}>
                                <div className="relative grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-start gap-y-2 md:gap-x-10 pl-10 md:pl-0">
                                    {/* Mobile Diamond Marker */}
                                    <span
                                        aria-hidden="true"
                                        className={`md:hidden absolute left-[7px] top-1.5 w-2.5 h-2.5 rotate-45 border ${
                                            chapter.filled
                                                ? 'bg-accentPrimary border-accentPrimary'
                                                : 'bg-bgPrimary border-textMuted/70'
                                        }`}
                                    />

                                    {/* Mobile Stacked View */}
                                    <div className="md:hidden">
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-accentPrimary mb-1">
                                            {chapter.eyebrow[lang]}
                                        </p>
                                        <h3 className="font-serif text-2xl font-normal text-textPrimary mb-2.5">
                                            {chapter.title[lang]}
                                        </h3>
                                        <p className="text-sm text-textMuted leading-relaxed">
                                            {chapter.body[lang]}
                                        </p>
                                    </div>

                                    {/* Desktop Left Column (Right-Aligned) */}
                                    <div className="hidden md:block text-right pr-2">
                                        {isTitleLeft ? (
                                            <>
                                                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accentPrimary mb-1.5">
                                                    {chapter.eyebrow[lang]}
                                                </p>
                                                <h3 className="font-serif text-3xl font-normal text-textPrimary leading-snug">
                                                    {chapter.title[lang]}
                                                </h3>
                                            </>
                                        ) : (
                                            <p className="text-sm text-textMuted leading-relaxed max-w-sm ml-auto">
                                                {chapter.body[lang]}
                                            </p>
                                        )}
                                    </div>

                                    {/* Desktop Center Diamond Marker */}
                                    <div className="hidden md:flex justify-center pt-1.5 relative z-10">
                                        <span
                                            aria-hidden="true"
                                            className={`w-2.5 h-2.5 rotate-45 border ${
                                                chapter.filled
                                                    ? 'bg-accentPrimary border-accentPrimary'
                                                    : 'bg-bgPrimary border-textMuted/70'
                                            }`}
                                        />
                                    </div>

                                    {/* Desktop Right Column (Left-Aligned) */}
                                    <div className="hidden md:block text-left pl-2">
                                        {isTitleLeft ? (
                                            <p className="text-sm text-textMuted leading-relaxed max-w-sm">
                                                {chapter.body[lang]}
                                            </p>
                                        ) : (
                                            <>
                                                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-accentPrimary mb-1.5">
                                                    {chapter.eyebrow[lang]}
                                                </p>
                                                <h3 className="font-serif text-3xl font-normal text-textPrimary leading-snug">
                                                    {chapter.title[lang]}
                                                </h3>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </RevealOnScroll>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}