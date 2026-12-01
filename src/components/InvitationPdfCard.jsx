import { useEffect } from 'react';
import { CheckCircle2, Download, FileText, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const PDF_META = {
    kankotri: {
        title: {
            en: 'Traditional Wedding Kankotri',
            gu: 'પરંપરાગત લગ્ન કંકોત્રી',
        },
        subtitle: {
            en: 'Complete wedding invitation card with all ceremony details.',
            gu: 'તમામ શુભ પ્રસંગોની વિગતો સાથેની સંપૂર્ણ લગ્ન કંકોત્રી.',
        },
        buttonLabel: {
            en: 'Download Kankotri PDF',
            gu: 'કંકોત્રી PDF ડાઉનલોડ કરો',
        },
    },
    feast: {
        title: {
            en: 'Wedding Feast Invitation Card',
            gu: 'સ્વરુચિ ભોજન આમંત્રણ પત્રિકા',
        },
        subtitle: {
            en: 'Traditional invitation card for the wedding feast (Swaruchi Bhojan).',
            gu: 'સ્વરુચિ ભોજન સમારંભ માટેની આમંત્રણ પત્રિકા.',
        },
        buttonLabel: {
            en: 'Download Feast Card PDF',
            gu: 'ભોજન આમંત્રણ PDF ડાઉનલોડ કરો',
        },
    },
};

export function triggerPdfDownload(url, fileName) {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

export default function InvitationPdfCard({
    side,
    pdfType,
    promptMode = null, // null | 'downloaded' | 'repeat'
    onClosePrompt,
}) {
    const { lang } = useLanguage();

    const meta = PDF_META[pdfType];
    const pdfUrl = `/pdfs/${side}-${pdfType}.pdf`;
    const downloadFileName = `MiraMay-${side}-${pdfType}.pdf`;

    // Auto-dismiss the first-visit "Downloading..." toast after 7 seconds
    useEffect(() => {
        if (promptMode !== 'downloaded') return;
        const timer = setTimeout(() => {
            onClosePrompt?.();
        }, 7000);
        return () => clearTimeout(timer);
    }, [promptMode, onClosePrompt]);

    if (!meta) return null;

    const handleConfirmDownload = () => {
        triggerPdfDownload(pdfUrl, downloadFileName);
        onClosePrompt?.();
    };

    return (
        <>
            {/* Permanent On-Page PDF Card */}
            <section className="max-w-3xl mx-auto px-5 py-10 border-t border-borderTone">
                <div className="bg-bgSecondary/80 border border-borderTone rounded-3xl p-6 sm:p-8 text-center shadow-xs">
                    <div className="w-12 h-12 rounded-full bg-accentPrimary/10 border border-accentSecondary/40 flex items-center justify-center mx-auto mb-4">
                        <FileText className="w-5 h-5 text-accentPrimary" />
                    </div>

                    <h2 className="font-serif text-2xl font-bold text-accentPrimary mb-2">
                        {meta.title[lang]}
                    </h2>
                    <p className="text-sm text-textMuted max-w-md mx-auto mb-6">
                        {meta.subtitle[lang]}
                    </p>

                    <a
                        href={pdfUrl}
                        download={downloadFileName}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-accentPrimary text-bgPrimary text-sm font-medium hover:opacity-95 transition"
                    >
                        <Download className="w-4 h-4" />
                        <span>{meta.buttonLabel[lang]}</span>
                    </a>
                </div>
            </section>

            {/* First Visit: Subtle Auto-Download Confirmation Toast */}
            {promptMode === 'downloaded' && (
                <div className="fixed bottom-20 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-md z-50">
                    <div className="bg-bgPrimary/95 backdrop-blur-md border border-accentSecondary/50 rounded-2xl p-4 shadow-xl flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-accentPrimary shrink-0 mt-0.5" />
                        <div className="flex-1 text-left">
                            <p className="text-xs sm:text-sm font-medium text-textPrimary">
                                {lang === 'gu'
                                    ? 'તમારી આમંત્રણ PDF ડાઉનલોડ થઈ રહી છે...'
                                    : 'Your invitation PDF is downloading...'}
                            </p>
                            <a
                                href={pdfUrl}
                                download={downloadFileName}
                                className="inline-block mt-1 text-xs text-accentPrimary underline underline-offset-2 hover:opacity-80"
                            >
                                {lang === 'gu'
                                    ? 'ડાઉનલોડ શરૂ ન થયું હોય તો અહીં ક્લિક કરો'
                                    : "Tap here if it didn't start automatically"}
                            </a>
                        </div>
                        <button
                            type="button"
                            onClick={onClosePrompt}
                            aria-label="Dismiss"
                            className="p-1 text-textMuted hover:text-textPrimary cursor-pointer"
                        >
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* Repeat Visit: Clean Floating Download Prompt */}
            {promptMode === 'repeat' && (
                <div className="fixed bottom-20 left-4 right-4 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 sm:w-full sm:max-w-md z-50">
                    <div className="bg-bgPrimary/95 backdrop-blur-md border border-borderTone rounded-2xl p-4 shadow-2xl">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-full bg-accentPrimary/10 border border-accentSecondary/40 flex items-center justify-center shrink-0 mt-0.5">
                                <FileText className="w-4 h-4 text-accentPrimary" />
                            </div>

                            <div className="flex-1 text-left">
                                <p className="font-serif text-sm sm:text-base font-semibold text-textPrimary leading-snug">
                                    {lang === 'gu'
                                        ? 'શું તમે આમંત્રણ PDF ડાઉનલોડ કરવા માંગો છો?'
                                        : 'Do you want to download the invitation PDF?'}
                                </p>
                                <p className="text-xs text-textMuted mt-0.5">
                                    {meta.title[lang]}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={onClosePrompt}
                                aria-label="Close"
                                className="p-1 text-textMuted hover:text-textPrimary cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>

                        <div className="flex items-center justify-end gap-2 mt-3.5">
                            <button
                                type="button"
                                onClick={onClosePrompt}
                                className="px-4 py-1.5 rounded-full border border-borderTone text-xs font-medium text-textMuted hover:text-textPrimary transition cursor-pointer"
                            >
                                {lang === 'gu' ? 'પછીથી' : 'Cancel'}
                            </button>
                            <button
                                type="button"
                                onClick={handleConfirmDownload}
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-accentPrimary text-bgPrimary text-xs font-medium hover:opacity-95 transition cursor-pointer"
                            >
                                <Download className="w-3.5 h-3.5" />
                                <span>{lang === 'gu' ? 'હા, ડાઉનલોડ કરો' : 'OK'}</span>
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}