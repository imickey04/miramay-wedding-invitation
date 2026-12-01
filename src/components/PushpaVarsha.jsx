import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const PETAL_COLORS = [
    '#E11D48', // Crimson Rose
    '#B81D33', // Deep Rose
    '#F59E0B', // Marigold Gold
    '#FB923C', // Saffron Marigold
    '#D4AF37', // Warm Gold
];

export default function PushpaVarsha() {
    const { lang } = useLanguage();
    const [burst, setBurst] = useState([]);

    const triggerShower = () => {
        const batchId = Date.now();
        const petals = Array.from({ length: 34 }, (_, i) => ({
            id: `${batchId}-${i}`,
            left: `${Math.random() * 100}%`,
            size: 10 + Math.random() * 10,
            color: PETAL_COLORS[i % PETAL_COLORS.length],
            dur: `${2.2 + Math.random() * 1.4}s`,
            delay: `${Math.random() * 0.6}s`,
            drift: `${(Math.random() - 0.5) * 140}px`,
            spin: `${(Math.random() > 0.5 ? 1 : -1) * (240 + Math.random() * 360)}deg`,
        }));

        setBurst((prev) => [...prev, ...petals]);

        setTimeout(() => {
            setBurst((prev) => prev.filter((p) => !p.id.startsWith(`${batchId}-`)));
        }, 4200);
    };

    return (
        <>
            <button
                type="button"
                onClick={triggerShower}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-accentSecondary/60 bg-bgSecondary/80 text-accentPrimary text-xs font-medium shadow-xs hover:border-accentPrimary hover:bg-bgSecondary transition cursor-pointer"
            >
                <Sparkles className="w-3.5 h-3.5 text-accentSecondary" />
                <span>
                    {lang === 'gu' ? 'પુષ્પ વર્ષા કરો' : 'Shower Petals'}
                </span>
            </button>

            {/* Celebratory Petal Layer */}
            {burst.length > 0 && (
                <div
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
                >
                    {burst.map((p) => (
                        <span
                            key={p.id}
                            style={{
                                left: p.left,
                                top: '-24px',
                                width: `${p.size}px`,
                                height: `${p.size * 1.35}px`,
                                backgroundColor: p.color,
                                animationDelay: p.delay,
                                '--dur': p.dur,
                                '--drift': p.drift,
                                '--spin': p.spin,
                            }}
                            className="animate-pushpa-fall fixed rounded-tl-[75%] rounded-br-[75%] rounded-tr-[20%] rounded-bl-[20%] shadow-xs"
                        />
                    ))}
                </div>
            )}
        </>
    );
}