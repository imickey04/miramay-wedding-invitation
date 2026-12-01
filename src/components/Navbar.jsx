import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
    const { lang, toggleLang, t } = useLanguage();
    const [isScrolled, setIsScrolled] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const handleScrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const navLinks = [
        { href: '#story', label: t.navStory },
        { href: '#events', label: t.navEvents },
        { href: '#guide', label: t.navGuide },
        { href: '#photos', label: t.navPhotos },
        { href: '#blessings', label: t.navBlessings },
    ];

    return (
        <header
            className={`sticky top-0 z-40 transition-all duration-300 border-b ${
                isScrolled
                    ? 'bg-bgPrimary/75 backdrop-blur-xl border-borderTone/50 shadow-sm'
                    : 'bg-bgPrimary/95 backdrop-blur-sm border-borderTone'
            }`}
        >
            {/* Top Bar */}
            <div className="max-w-5xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
                {/* MiraMay Monogram Logo */}
                <a
                    href="#top"
                    className="font-serif text-lg sm:text-2xl tracking-[0.1em] sm:tracking-[0.12em] text-accentPrimary font-semibold shrink-0"
                >
                    Mira<span className="text-accentSecondary font-normal">May</span>
                </a>

                {/* Desktop Section Navigation */}
                <nav
                    aria-label="Primary Navigation"
                    className={`hidden md:flex items-center gap-6 text-textMuted ${
                        lang === 'gu'
                            ? 'text-[16px] font-medium tracking-normal'
                            : 'text-[11px] uppercase tracking-[0.18em]'
                    }`}
                >
                    {navLinks.map((item) => (
                        <a
                            key={item.href}
                            href={item.href}
                            className="hover:text-accentPrimary transition-colors py-2"
                        >
                            {item.label}
                        </a>
                    ))}
                </nav>

                {/* Right Controls */}
                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                    {isScrolled && (
                        <button
                            type="button"
                            onClick={handleScrollToTop}
                            aria-label={t.scrollTop}
                            className="inline-flex items-center justify-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-full bg-bgSecondary/80 border border-borderTone text-[11px] font-medium text-accentPrimary hover:border-accentPrimary transition whitespace-nowrap cursor-pointer"
                        >
                            <ArrowUp className="w-3.5 h-3.5 shrink-0" />
                            <span className="hidden sm:inline">{t.scrollTop}</span>
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={toggleLang}
                        className="inline-flex items-center justify-center px-3 sm:px-3.5 py-1.5 rounded-full bg-accentPrimary text-bgPrimary text-[11px] sm:text-xs font-medium shadow-xs hover:opacity-95 transition whitespace-nowrap cursor-pointer"
                    >
                        {lang === 'en' ? 'ગુજરાતી' : 'English'}
                    </button>
                </div>
            </div>

            {/* Mobile Quick-Jump Strip */}
            <nav
                aria-label="Mobile Navigation"
                className={`md:hidden border-t px-3 py-2 flex items-center justify-start sm:justify-center gap-2.5 overflow-x-auto whitespace-nowrap text-textMuted transition-colors duration-300 ${
                    lang === 'gu'
                        ? 'text-[13px] font-medium tracking-normal'
                        : 'text-[10px] uppercase tracking-[0.14em]'
                } ${
                    isScrolled
                        ? 'border-borderTone/40 bg-transparent'
                        : 'border-borderTone/50 bg-bgPrimary/95'
                }`}
            >
                {navLinks.map((item, idx) => (
                    <span key={item.href} className="inline-flex items-center gap-2.5 shrink-0">
                        <a href={item.href} className="hover:text-accentPrimary py-0.5">
                            {item.label}
                        </a>
                        {idx < navLinks.length - 1 && (
                            <span className="text-accentSecondary/60" aria-hidden="true">
                                •
                            </span>
                        )}
                    </span>
                ))}
            </nav>
        </header>
    );
}