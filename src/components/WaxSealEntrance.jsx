import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { SIDE_CONFIG } from '../config/weddingData';
import { GaneshLotusCrest } from './DecorativeMotifs';

export default function WaxSealEntrance({ side, onOpen }) {
    const { lang, toggleLang, t } = useLanguage();
    const [stage, setStage] = useState('sealed'); // 'sealed' | 'dissolving' | 'parting' | 'done'
    const timersRef = useRef([]);

    const sideData = SIDE_CONFIG[side];

    // Prevent scrolling behind the closed cover and keep the page at the top
    useEffect(() => {
        if (stage !== 'done') {
            document.body.style.overflow = 'hidden';
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        } else {
            document.body.style.overflow = '';
        }

        return () => {
            document.body.style.overflow = '';
        };
    }, [stage]);

    // Clear animation timers if component unmounts early
    useEffect(() => {
        return () => {
            timersRef.current.forEach(clearTimeout);
        };
    }, []);

    const handleTapSeal = () => {
        if (stage !== 'sealed') return;
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        setStage('dissolving');
        onOpen();

        timersRef.current.push(
            setTimeout(() => setStage('parting'), 240),
            setTimeout(() => setStage('done'), 1550)
        );
    };

    if (stage === 'done') return null;

    return (
        <div
            className={`fixed inset-0 z-50 flex flex-col items-center justify-center px-6 text-center overflow-hidden ${stage !== 'sealed' ? 'pointer-events-none' : ''
                }`}
        >
            {/* Parting Left & Right Kankotri Doors with soft seam shadow */}
            <div
                className={`absolute inset-y-0 left-0 w-1/2 bg-bgSecondary border-r border-accentSecondary/30 shadow-[4px_0_24px_rgba(0,0,0,0.08)] transition-transform duration-[1300ms] ease-curtain ${stage === 'parting' ? '-translate-x-full' : 'translate-x-0'
                    }`}
            />
            <div
                className={`absolute inset-y-0 right-0 w-1/2 bg-bgSecondary border-l border-accentSecondary/30 shadow-[-4px_0_24px_rgba(0,0,0,0.08)] transition-transform duration-[1300ms] ease-curtain ${stage === 'parting' ? 'translate-x-full' : 'translate-x-0'
                    }`}
            />

            {/* Decorative double border frame */}
            <div className="absolute inset-4 sm:inset-8 border border-borderTone rounded-2xl pointer-events-none" />
            <div className="absolute inset-6 sm:inset-10 border border-borderTone/50 rounded-xl pointer-events-none" />

            {/* Top Control: Language Toggle */}
            <div
                className={`absolute top-9 sm:top-13 inset-x-0 z-20 flex items-center justify-center px-4 transition-all duration-500 ease-luxury ${stage !== 'sealed' ? 'opacity-0 -translate-y-2' : 'opacity-100 translate-y-0'
                    }`}
            >
                <button
                    type="button"
                    onClick={toggleLang}
                    className="px-4 py-1.5 rounded-full bg-accentPrimary text-white text-xs font-medium shadow-xs hover:opacity-95 transition cursor-pointer"
                >
                    {lang === 'en' ? 'ગુજરાતી' : 'English'}
                </button>
            </div>

            <div
                className={`relative z-10 max-w-md flex flex-col items-center mt-6 transition-all duration-500 ease-luxury ${stage !== 'sealed'
                        ? 'opacity-0 scale-105 blur-[2px]'
                        : 'opacity-100 scale-100 blur-0'
                    }`}
            >
                <GaneshLotusCrest />
                <p className="text-xs tracking-[0.22em] uppercase text-accentSecondary mb-3">
                    {t.sacredInvocation}
                </p>

                <p className="text-xs uppercase tracking-widest text-textMuted mb-2">
                    {t.sealedInviteNote}
                </p>

                <h1 className="font-serif text-4xl sm:text-5xl font-bold text-accentPrimary mb-8">
                    {sideData.coupleNames[lang]}
                </h1>

                {/* Interactive Wax Seal Button */}
                <button
                    type="button"
                    onClick={handleTapSeal}
                    aria-label={t.tapToOpen}
                    className="group relative w-28 h-28 rounded-full bg-accentPrimary text-bgPrimary shadow-xl border-4 border-accentSecondary/70 flex flex-col items-center justify-center cursor-pointer transition-transform duration-300 hover:scale-105 active:scale-95"
                >
                    {/* Inner embossed ring */}
                    <span className="absolute inset-1.5 rounded-full border border-accentSecondary/60" />

                    {/* Monogram */}
                    <span className="font-serif text-lg sm:text-xl font-bold tracking-wider text-bgPrimary">
                        Mira<span className="text-accentSecondary">May</span>
                    </span>
                    <span className="text-[8.5px] sm:text-[9px] tracking-[0.12em] text-bgPrimary/85 mt-0.5">
                        {lang === 'gu' ? '૧૯–૨૦·૦૧·૨૭' : '19–20·01·27'}
                    </span>
                </button>

                <p className="mt-6 text-xs tracking-widest uppercase text-accentPrimary font-medium animate-pulse">
                    {t.tapToOpen}
                </p>
            </div>
        </div>
    );
}