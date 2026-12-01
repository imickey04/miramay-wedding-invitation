import { useEffect, useRef, useState } from 'react';
import { Download, Check } from 'lucide-react';
import { SIDE_CONFIG } from '../config/weddingData';
import { useLanguage } from '../context/LanguageContext';
import GoldTiltCard from './GoldTiltCard';

export default function KeepsakeGenerator({ side, initialGuestName }) {
    const { lang, t } = useLanguage();
    const sideData = SIDE_CONFIG[side];

    const [guestName, setGuestName] = useState(initialGuestName || '');
    const [downloaded, setDownloaded] = useState(false);

    const canvasRef = useRef(null);

    // Sync if URL "?to=" parameter changes
    useEffect(() => {
        if (initialGuestName) {
            setGuestName(initialGuestName);
        }
    }, [initialGuestName]);

    // Re-draw the Kankotri PNG whenever name, side, or language changes
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        const W = 800;
        const H = 1000;
        canvas.width = W;
        canvas.height = H;

        const isBride = side === 'bride';
        const bgMain = isBride ? '#FFFDF9' : '#FAF7F2';
        const primary = isBride ? '#B81D33' : '#6B232B';
        const gold = isBride ? '#C99B3B' : '#B89352';
        const textDark = '#231F20';
        const textMuted = '#5C5452';

        // 1. Background
        ctx.fillStyle = bgMain;
        ctx.fillRect(0, 0, W, H);

        // 2. Royal Double Border
        ctx.strokeStyle = gold;
        ctx.lineWidth = 4;
        ctx.strokeRect(32, 32, W - 64, H - 64);

        ctx.strokeStyle = primary;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(46, 46, W - 92, H - 92);

        // Corner ornaments
        const corners = [
            [46, 46],
            [W - 46, 46],
            [46, H - 46],
            [W - 46, H - 46],
        ];
        ctx.fillStyle = gold;
        corners.forEach(([cx, cy]) => {
            ctx.beginPath();
            ctx.arc(cx, cy, 7, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.textAlign = 'center';

        // 3. Sacred Invocation
        ctx.fillStyle = gold;
        ctx.font = '600 18px sans-serif';
        ctx.fillText(t.sacredInvocation.toUpperCase(), W / 2, 125);

        const currentY = 230;

        // 4. Personalized Guest Name
        ctx.fillStyle = textMuted;
        ctx.font = '500 20px sans-serif';
        ctx.fillText(t.warmlyInviting.toUpperCase(), W / 2, currentY);

        const displayName = guestName.trim() || t.defaultGuest;
        ctx.fillStyle = primary;
        ctx.font = 'bold 42px Georgia, serif';
        ctx.fillText(displayName, W / 2, currentY + 55);

        // Divider line
        ctx.strokeStyle = gold;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(W / 2 - 120, currentY + 90);
        ctx.lineTo(W / 2 + 120, currentY + 90);
        ctx.stroke();

        // 5. Couple Names
        ctx.fillStyle = textMuted;
        ctx.font = '18px sans-serif';
        ctx.fillText(sideData.badge[lang], W / 2, currentY + 145);

        ctx.fillStyle = primary;
        ctx.font = 'bold 64px Georgia, serif';
        ctx.fillText(sideData.coupleNames[lang], W / 2, currentY + 225);

        // 6. Wedding Dates & Hometown
        ctx.fillStyle = textDark;
        ctx.font = '600 24px Georgia, serif';
        ctx.fillText(t.weddingDatesLabel, W / 2, currentY + 300);

        ctx.fillStyle = textMuted;
        ctx.font = '21px sans-serif';
        ctx.fillText(sideData.hometown[lang], W / 2, currentY + 345);

        // 7. Footer Seal
        ctx.fillStyle = gold;
        ctx.font = 'italic 18px Georgia, serif';
        ctx.fillText('MiraMay • Shubh Vivah 2027', W / 2, H - 85);
    }, [guestName, side, lang, sideData, t]);

    const handleDownloadPNG = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `Kankotri-${(guestName.trim() || 'Guest').replace(/\s+/g, '-')}.png`;
        link.click();

        setDownloaded(true);
        setTimeout(() => setDownloaded(false), 2500);
    };

    return (
        <section className="max-w-2xl mx-auto px-5 py-12 border-t border-borderTone text-center">
            <h2 className="font-serif text-3xl font-bold text-accentPrimary mb-2">
                {t.keepsakeHeading}
            </h2>
            <p className="text-sm text-textMuted mb-7">{t.keepsakeSubtitle}</p>

            {/* Guest Name Input */}
            <div className="max-w-md mx-auto mb-6">
                <input
                    type="text"
                    maxLength={45}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder={t.guestNamePlaceholder}
                    className="w-full px-4 py-2.5 rounded-xl bg-bgSecondary border border-borderTone text-sm text-textPrimary text-center focus:outline-none focus:border-accentPrimary"
                />
            </div>

            {/* Live Canvas Preview */}
            <div className="max-w-xs sm:max-w-sm mx-auto rounded-2xl gold-foil-card overflow-hidden shadow-lg border border-borderTone bg-bgSecondary">
                <GoldTiltCard maxTilt={8} className="w-full max-w-md mx-auto">
                    <canvas ref={canvasRef} className="w-full h-auto block" />
                </GoldTiltCard>
            </div>

            {/* Download PNG Button */}
            <button
                type="button"
                onClick={handleDownloadPNG}
                className="mt-6 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-accentPrimary text-bgPrimary text-sm font-medium shadow-md hover:opacity-95 transition cursor-pointer"
            >
                {downloaded ? (
                    <>
                        <Check className="w-4 h-4" />
                        <span>{t.cardDownloaded}</span>
                    </>
                ) : (
                    <>
                        <Download className="w-4 h-4" />
                        <span>{t.downloadCard}</span>
                    </>
                )}
            </button>
        </section>
    );
}