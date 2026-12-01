import { useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { SIDE_CONFIG } from '../config/weddingData';
import { useLanguage } from '../context/LanguageContext';

export default function WhatsAppInviteBuilder({ side }) {
  const { lang, t } = useLanguage();
  const sideData = SIDE_CONFIG[side];

  const [guestInput, setGuestInput] = useState('');
  const [copied, setCopied] = useState(false);

  // Derived state: computed cleanly on every render without extra useEffect
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const trimmedName = guestInput.trim();
  const shareUrl = trimmedName
    ? `${origin}/${side}?to=${encodeURIComponent(trimmedName)}`
    : `${origin}/${side}`;

  const whatsappMessage =
    lang === 'gu'
      ? `${t.sacredInvocation}\n\nસ્નેહી ${trimmedName || t.defaultGuest},\n\n${sideData.hostLine.gu} — *${sideData.coupleNames.gu}* ના શુભ લગ્ન પ્રસંગે આપને સહપરિવાર પધારવા ભાવભર્યું આમંત્રણ છે.\n\n📅 ${t.weddingDatesLabel}\n📍 ${sideData.hometown.gu}\n\nઆપની ખાસ ડિજિટલ કંકોત્રી ખોલો:\n${shareUrl}`
      : `${t.sacredInvocation}\n\nDear ${trimmedName || t.defaultGuest},\n\n${sideData.hostLine.en} to the wedding celebrations of *${sideData.coupleNames.en}*.\n\n📅 ${t.weddingDatesLabel}\n📍 ${sideData.hometown.en}\n\nOpen your personalized Kankotri:\n${shareUrl}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback for older browsers
    }
  };

  const handleWhatsAppShare = () => {
    const waUrl = `https://wa.me/?text=${encodeURIComponent(whatsappMessage)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="max-w-2xl mx-auto px-5 py-12 border-t border-borderTone text-center">
      <h2 className="font-serif text-3xl font-bold text-accentPrimary mb-2">
        {t.shareHeading}
      </h2>
      <p className="text-sm text-textMuted mb-6">{t.shareSubtitle}</p>

      <div className="bg-bgSecondary/70 border border-borderTone rounded-2xl p-5 max-w-lg mx-auto space-y-4">
        <input
          type="text"
          maxLength={45}
          value={guestInput}
          onChange={(e) => setGuestInput(e.target.value)}
          placeholder={t.guestNamePlaceholder}
          className="w-full px-4 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm text-textPrimary focus:outline-none focus:border-accentPrimary"
        />

        {/* Live Generated Link Preview */}
        <div className="px-3.5 py-2 rounded-xl bg-bgPrimary border border-borderTone/70 text-xs text-textMuted font-mono truncate">
          {shareUrl}
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-borderTone bg-bgPrimary text-xs font-medium text-textPrimary hover:border-accentPrimary transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-accentPrimary" />
                <span>{t.copied}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-accentPrimary" />
                <span>{t.copyLink}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-accentPrimary text-bgPrimary text-xs font-medium shadow-xs hover:opacity-95 transition cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            <span>{t.sendWhatsApp}</span>
          </button>
        </div>
      </div>
    </section>
  );
}