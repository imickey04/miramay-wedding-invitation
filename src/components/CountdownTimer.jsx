import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { WEDDING_DATE_ISO } from '../config/weddingData';
import { useLanguage } from '../context/LanguageContext';

const GUJARATI_DIGITS = ['૦', '૧', '૨', '૩', '૪', '૫', '૬', '૭', '૮', '૯'];

function formatCountdownValue(value, lang) {
    const padded = String(value).padStart(2, '0');
    if (lang !== 'gu') return padded;
    return padded.replace(/\d/g, (digit) => GUJARATI_DIGITS[Number(digit)]);
}

export default function CountdownTimer() {
    const { lang, t } = useLanguage();
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    const [timerState, setTimerState] = useState('counting'); // 'counting' | 'wedding-day' | 'post-wedding'

    useEffect(() => {
        const updateTimer = () => {
            const now = new Date();
            const target = new Date(WEDDING_DATE_ISO).getTime();
            const difference = target - now.getTime();

            // Check if today is January 19 or January 20, 2027 (Wedding Days)
            const isJan19 =
                now.getFullYear() === 2027 && now.getMonth() === 0 && now.getDate() === 19;
            const isJan20 =
                now.getFullYear() === 2027 && now.getMonth() === 0 && now.getDate() === 20;

            if (isJan19 || isJan20) {
                setTimerState('wedding-day');
                return;
            }

            if (difference <= 0) {
                setTimerState('post-wedding');
                return;
            }

            setTimerState('counting');
            setTimeLeft({
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
                minutes: Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60)),
                seconds: Math.floor((difference % (1000 * 60)) / 1000),
            });
        };

        updateTimer();
        const interval = setInterval(updateTimer, 1000);
        return () => clearInterval(interval);
    }, []);

    const headingText = lang === 'gu' ? 'ઉજવણી માટેની પ્રતીક્ષા' : 'Counting Down to the Celebrations';

    return (
        <div className="max-w-xl mx-auto my-8 px-4 text-center">
            {timerState === 'counting' && (
                <>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-accentSecondary mb-6">
                        {headingText}
                    </p>
                    <div className="grid grid-cols-4 divide-x divide-accentSecondary/30 border-y border-accentSecondary/30 py-5">
                        <div className="px-2">
                            <span className="block font-serif text-3xl sm:text-4xl text-textPrimary font-normal tabular-nums">
                                {formatCountdownValue(timeLeft.days, lang)}
                            </span>
                            <span className="block text-[10px] sm:text-xs uppercase tracking-[0.2em] text-textMuted mt-1">
                                {t.days}
                            </span>
                        </div>

                        <div className="px-2">
                            <span className="block font-serif text-3xl sm:text-4xl text-textPrimary font-normal tabular-nums">
                                {formatCountdownValue(timeLeft.hours, lang)}
                            </span>
                            <span className="block text-[10px] sm:text-xs uppercase tracking-[0.2em] text-textMuted mt-1">
                                {t.hours}
                            </span>
                        </div>

                        <div className="px-2">
                            <span className="block font-serif text-3xl sm:text-4xl text-textPrimary font-normal tabular-nums">
                                {formatCountdownValue(timeLeft.minutes, lang)}
                            </span>
                            <span className="block text-[10px] sm:text-xs uppercase tracking-[0.2em] text-textMuted mt-1">
                                {t.minutes}
                            </span>
                        </div>

                        <div className="px-2">
                            <span className="block font-serif text-3xl sm:text-4xl text-accentPrimary font-medium tabular-nums">
                                {formatCountdownValue(timeLeft.seconds, lang)}
                            </span>
                            <span className="block text-[10px] sm:text-xs uppercase tracking-[0.2em] text-textMuted mt-1">
                                {t.seconds}
                            </span>
                        </div>
                    </div>
                </>
            )}

            {timerState === 'wedding-day' && (
                <div className="py-6 px-6 rounded-3xl bg-bgSecondary/90 border border-accentSecondary/40 shadow-sm animate-fade-in">
                    <div className="flex items-center justify-center gap-1.5 text-accentSecondary mb-2">
                        <Sparkles className="w-4 h-4" />
                        <span className="text-[10px] uppercase tracking-[0.24em] font-semibold">
                            {lang === 'gu' ? 'આજનો શુભ દિવસ' : 'Happening Today'}
                        </span>
                        <Sparkles className="w-4 h-4" />
                    </div>
                    <p className="font-serif text-xl sm:text-2xl font-normal text-accentPrimary">
                        {lang === 'gu'
                            ? 'શુભ લગ્નોત્સવનો પવિત્ર અવસર શરૂ થઈ ચૂક્યો છે!'
                            : 'The Wedding Celebrations Are Live Today!'}
                    </p>
                    <p className="text-xs text-textMuted mt-1.5">
                        {lang === 'gu'
                            ? 'કૃપા કરીને નીચે આપેલા પ્રસંગોની યાદી જુઓ.'
                            : 'Please check the ceremony schedule below for venues and timings.'}
                    </p>
                </div>
            )}

            {timerState === 'post-wedding' && (
                <div className="py-6 px-6 rounded-3xl bg-bgSecondary/90 border border-accentSecondary/40 shadow-sm">
                    <p className="font-serif text-xl sm:text-2xl font-normal text-accentPrimary">
                        {t.celebrationBegun}
                    </p>
                    <p className="text-xs text-textMuted mt-1">
                        {lang === 'gu'
                            ? 'અમારી ખુશીમાં સામેલ થવા બદલ આભાર!'
                            : 'Thank you for being part of our special memories!'}
                    </p>
                </div>
            )}
        </div>
    );
}