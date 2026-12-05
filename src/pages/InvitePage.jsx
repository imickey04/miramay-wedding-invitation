import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Volume2, VolumeX, MapPin, Heart } from 'lucide-react';
import Navbar from '../components/Navbar';
import WaxSealEntrance from '../components/WaxSealEntrance';
import CountdownTimer from '../components/CountdownTimer';
import StoryTimeline from '../components/StoryTimeline';
import EventSchedule from '../components/EventSchedule';
import GuestGuide from '../components/GuestGuide';
import KeepsakeGenerator from '../components/KeepsakeGenerator';
import InvitationPdfCard, { triggerPdfDownload } from '../components/InvitationPdfCard';
import RsvpSection from '../components/RsvpSection';
import BlessingsWall from '../components/BlessingsWall';
import CandidPhotoWall from '../components/CandidPhotoWall';
import { ToranMotif } from '../components/DecorativeMotifs';
import RevealOnScroll from '../components/RevealOnScroll';
import FloatingPetals from '../components/FloatingPetals';
import LuxuryEffects from '../components/LuxuryEffects';
import PushpaVarsha from '../components/PushpaVarsha';
import VenueWeatherBadge from '../components/VenueWeatherBadge';
import GoldLineDivider from '../components/GoldLineDivider';
import ParallaxMandala from '../components/ParallaxMandala';
import TwilightBokeh from '../components/TwilightBokeh';
import PrivateGatePage from './PrivateGatePage';
import UnauthorizedPage from './UnauthorizedPage';
import { useLanguage } from '../context/LanguageContext';
import { SIDE_CONFIG } from '../config/weddingData';
import { ambientAudio } from '../utils/audioEngine';
import { supabase } from '../lib/supabase';

export default function InvitePage({ side }) {
    const { lang, setLang, t } = useLanguage();
    const [searchParams] = useSearchParams();
    const sideData = SIDE_CONFIG[side];

    const inviteCode = searchParams.get('invite')?.trim();
    const isPreviewParam = searchParams.get('preview') === 'admin';

    const [accessState, setAccessState] = useState('loading'); // 'loading' | 'private' | 'unauthorized' | 'granted'
    const [inviteData, setInviteData] = useState(null);
    const [isAdminPreview, setIsAdminPreview] = useState(false);

    const [isOpened, setIsOpened] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [pdfPromptMode, setPdfPromptMode] = useState(null); // null | 'downloaded' | 'repeat'

    useEffect(() => {
        let isMounted = true;

        const validateAccess = async () => {
            setAccessState('loading');
            setInviteData(null);
            setIsAdminPreview(false);

            // 1. Admin Preview Mode (?preview=admin) -> verify active session for this side
            if (isPreviewParam && !inviteCode) {
                const { data: sessionData } = await supabase.auth.getSession();
                const email = sessionData?.session?.user?.email;

                if (!email) {
                    if (isMounted) setAccessState('unauthorized');
                    return;
                }

                const { data: status } = await supabase.rpc('check_admin_otp_status', {
                    p_email: email,
                    p_side: side,
                });

                if (isMounted) {
                    if (status?.allowed) {
                        setIsAdminPreview(true);
                        setAccessState('granted');
                    } else {
                        setAccessState('unauthorized');
                    }
                }
                return;
            }

            // 2. Bare URL (/groom or /bride with no ?invite=) -> Private Gate
            if (!inviteCode) {
                if (isMounted) setAccessState('private');
                return;
            }

            // 3. Guest Invite Link (?invite=CODE) -> strictly match BOTH code and side
            const { data, error } = await supabase.rpc('get_invitation_by_code', {
                p_code: inviteCode,
                p_side: side,
            });

            if (!isMounted) return;

            if (error || !data || data.length === 0) {
                setAccessState('unauthorized');
            } else {
                const record = data[0];
                setInviteData(record);
                if (record.default_lang === 'gu' || record.default_lang === 'en') {
                    setLang?.(record.default_lang);
                }
                setAccessState('granted');
            }
        };

        validateAccess();

        return () => {
            isMounted = false;
        };
    }, [inviteCode, isPreviewParam, side, setLang]);

    useEffect(() => {
        return () => {
            ambientAudio.stop();
        };
    }, []);

    const handleOpenInvite = () => {
        setIsOpened(true);
        ambientAudio.start();
        setIsPlaying(true);

        const activePdfType = inviteData?.pdf_type || 'none';
        if (!isAdminPreview && activePdfType !== 'none') {
            const storageKey = `miramay_pdf_dl_${inviteCode || side}_${activePdfType}`;
            let hasDownloadedBefore = false;

            try {
                hasDownloadedBefore = localStorage.getItem(storageKey) === 'true';
            } catch {
                hasDownloadedBefore = false;
            }

            if (!hasDownloadedBefore) {
                triggerPdfDownload(
                    `/pdfs/${side}-${activePdfType}.pdf`,
                    `MiraMay-${side}-${activePdfType}.pdf`
                );
                try {
                    localStorage.setItem(storageKey, 'true');
                } catch { }
                setPdfPromptMode('downloaded');
            } else {
                setPdfPromptMode('repeat');
            }
        }
    };

    const handleToggleAudio = () => {
        setIsPlaying(ambientAudio.toggle());
    };

    if (accessState === 'loading') {
        return (
            <div className="min-h-screen bg-bgPrimary text-textMuted flex items-center justify-center text-sm">
                Opening your invitation...
            </div>
        );
    }

    if (accessState === 'private') {
        return <PrivateGatePage />;
    }

    if (accessState === 'unauthorized') {
        return <UnauthorizedPage />;
    }

    const guestName = inviteData?.guest_name || t.defaultGuest;
    const inviteType = inviteData?.invite_type || '';
    const remarks = inviteData?.remarks?.trim() || '';
    const allowedEvents = isAdminPreview ? null : inviteData?.allowed_events;
    const showKeepsake = isAdminPreview || Boolean(inviteData?.allow_keepsake);
    const showRsvp = isAdminPreview || inviteData?.show_rsvp !== false;
    const pdfType = inviteData?.pdf_type || 'none';

    return (
        <div
            id="top"
            className="min-h-screen bg-bgPrimary text-textPrimary font-sans pb-16 relative overflow-x-clip"
        >
            <FloatingPetals />
            <LuxuryEffects />
            <WaxSealEntrance side={side} onOpen={handleOpenInvite} />

            <Navbar side={side} />

            {/* Hero Section with Choreographed Post-Seal Cascade */}
            <main
                className={`relative overflow-hidden max-w-2xl mx-auto px-5 pt-14 pb-20 sm:pt-20 sm:pb-24 text-center ${isOpened ? 'hero-revealed' : ''
                    }`}
            >
                <ParallaxMandala
                    size={520}
                    opacity={0.05}
                    className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-0"
                />

                <div className="relative z-10 flex flex-col items-center gap-6 sm:gap-7">
                    {/* Step 1: Toran & Auspicious Invocation */}
                    <div className="hero-cascade-item hero-step-1 flex flex-col items-center gap-2">
                        <ToranMotif />
                        <p className="text-xs tracking-[0.22em] uppercase text-accentSecondary">
                            {t.sacredInvocation}
                        </p>
                    </div>

                    {/* Step 2: Warmly Inviting Guest Card */}
                    <div className="hero-cascade-item hero-step-2">
                        <div className="inline-flex flex-col items-center gap-1 px-6 py-3.5 rounded-2xl bg-bgSecondary/90 border border-borderTone">
                            <span className="text-[11px] uppercase tracking-widest text-textMuted">
                                {t.warmlyInviting}
                            </span>
                            <span className="font-serif text-xl sm:text-2xl font-semibold text-accentPrimary leading-snug">
                                {guestName}
                            </span>
                            {inviteType && (
                                <span className="mt-0.5 text-[11px] px-2.5 py-0.5 rounded-full bg-accentPrimary/10 text-accentPrimary font-medium">
                                    {inviteType}
                                </span>
                            )}
                        </div>
                    </div>

                    {/* Step 3: Shubh Vivah of + Symmetrical Couple & Parents */}
                    <div
                        className={`relative w-full hero-cascade-item hero-step-3 flex flex-col items-center ${lang === 'gu' ? 'gap-2 sm:gap-2.5' : 'gap-3.5 sm:gap-4'
                            }`}
                    >
                        <div className="ambient-diya-halo" aria-hidden="true" />

                        <p className="relative z-10 text-[11px] sm:text-xs font-medium tracking-[0.3em] uppercase text-accentPrimary">
                            {lang === 'gu' ? 'શુભ વિવાહ' : 'Shubh Vivah of'}
                        </p>

                        {/* Primary Person (Parents above Name) */}
                        <div
                            className={`relative z-10 flex flex-col items-center ${lang === 'gu' ? 'gap-1' : 'gap-2'
                                }`}
                        >
                            <p className="text-sm sm:text-base text-textMuted max-w-lg mx-auto leading-relaxed">
                                {sideData.primaryPerson.parents[lang]}
                            </p>
                            <h1
                                className={`font-serif font-normal tracking-wide text-5xl sm:text-7xl ${lang === 'gu' ? 'leading-[1.15]' : 'leading-[1.1]'
                                    }`}
                            >
                                <span className="text-gold-shimmer">
                                    {sideData.primaryPerson.name[lang]}
                                </span>
                            </h1>
                        </div>

                        {/* Connector (weds / સંગ) */}
                        <p
                            className={`relative z-10 font-serif italic font-normal text-accentSecondary text-2xl sm:text-3xl leading-none ${lang === 'gu' ? 'py-0' : 'py-0.5'
                                }`}
                        >
                            {sideData.connector[lang]}
                        </p>

                        {/* Secondary Person (Name above Parents) */}
                        <div
                            className={`relative z-10 flex flex-col items-center ${lang === 'gu' ? 'gap-1' : 'gap-2'
                                }`}
                        >
                            <h2
                                className={`font-serif font-normal tracking-wide text-5xl sm:text-7xl ${lang === 'gu' ? 'leading-[1.15]' : 'leading-[1.1]'
                                    }`}
                            >
                                <span className="text-gold-shimmer">
                                    {sideData.secondaryPerson.name[lang]}
                                </span>
                            </h2>
                            <p className="text-sm sm:text-base text-textMuted max-w-lg mx-auto leading-relaxed">
                                {sideData.secondaryPerson.parents[lang]}
                            </p>
                        </div>
                    </div>

                    {/* Step 4: Dates & Venue */}
                    <div className="hero-cascade-item hero-step-4 flex flex-col items-center gap-2">
                        <p className="text-sm sm:text-base font-medium text-accentSecondary tracking-wide">
                            {t.weddingDatesLabel}
                        </p>

                        <p className="inline-flex items-center justify-center gap-1.5 text-sm text-textMuted">
                            <MapPin className="w-4 h-4 text-accentSecondary" />
                            <span>{sideData.hometown[lang]}</span>
                        </p>
                    </div>

                    {/* Step 5: Countdown, Live Venue Weather & Personalized Remarks */}
                    <div className="w-full hero-cascade-item hero-step-5">
                        <CountdownTimer />

                        <div className="mt-5">
                            <VenueWeatherBadge showTip />
                        </div>

                        {remarks && (
                            <div className="max-w-md mx-auto mt-6 px-5 py-3.5 rounded-2xl bg-bgSecondary/75 border border-accentSecondary/30 text-xs sm:text-sm text-textPrimary italic leading-relaxed flex items-start justify-center gap-2 shadow-2xs">
                                <Heart className="w-3.5 h-3.5 text-accentSecondary shrink-0 mt-1" />
                                <span>“{remarks}”</span>
                            </div>
                        )}
                    </div>
                </div>
            </main>

            <GoldLineDivider variant="lotus" />
            <RevealOnScroll>
                <StoryTimeline />
            </RevealOnScroll>

            <GoldLineDivider variant="arch" />
            <RevealOnScroll>
                <EventSchedule side={side} allowedEvents={allowedEvents} />
            </RevealOnScroll>

            {pdfType !== 'none' && (
                <>
                    <GoldLineDivider variant="lotus" />
                    <RevealOnScroll>
                        <InvitationPdfCard
                            side={side}
                            pdfType={pdfType}
                            promptMode={pdfPromptMode}
                            onClosePrompt={() => setPdfPromptMode(null)}
                        />
                    </RevealOnScroll>
                </>
            )}

            <GoldLineDivider variant="lotus" />
            <RevealOnScroll>
                <GuestGuide side={side} />
            </RevealOnScroll>

            <GoldLineDivider variant="arch" />
            <RevealOnScroll>
                <CandidPhotoWall />
            </RevealOnScroll>

            {showKeepsake && (
                <>
                    <GoldLineDivider variant="lotus" />
                    <RevealOnScroll>
                        <KeepsakeGenerator
                            side={side}
                            initialGuestName={inviteData?.guest_name || ''}
                        />
                    </RevealOnScroll>
                </>
            )}

            {showRsvp && (
                <>
                    <GoldLineDivider variant="arch" />
                    <RevealOnScroll>
                        <RsvpSection side={side} initialGuestName={inviteData?.guest_name || ''} />
                    </RevealOnScroll>
                </>
            )}

            <GoldLineDivider variant="lotus" />
            <RevealOnScroll>
                <BlessingsWall initialGuestName={inviteData?.guest_name || ''} />
            </RevealOnScroll>

            <GoldLineDivider variant="arch" />

            <footer className="relative overflow-hidden max-w-2xl mx-auto px-5 pt-10 pb-6 border-t border-borderTone text-center">
                <TwilightBokeh count={5} />

                <div className="relative z-10">
                    <div className="mb-5">
                        <PushpaVarsha />
                    </div>

                    <p className="font-serif text-2xl tracking-[0.14em] text-accentPrimary mb-2">
                        Mira<span className="text-accentSecondary">May</span>
                    </p>
                    <p className="font-serif text-lg font-semibold text-textPrimary">
                        {sideData.coupleNames[lang]}
                    </p>
                    <p className="text-xs text-textMuted mt-1">{t.weddingDatesLabel}</p>

                    <p className="text-[11px] text-textMuted/70 tracking-wide mt-6 pt-4 border-t border-borderTone/50">
                        In every universe, it was always you ❤️ • Crafted by the Groom • © 2027
                    </p>
                </div>
            </footer>

            <button
                type="button"
                onClick={handleToggleAudio}
                aria-label={isPlaying ? 'Mute background music' : 'Play background music'}
                className="fixed bottom-5 right-5 z-40 w-11 h-11 rounded-full bg-accentPrimary text-bgPrimary shadow-lg border border-accentSecondary/60 flex items-center justify-center hover:scale-105 transition cursor-pointer"
            >
                {isPlaying ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </button>
        </div>
    );
}