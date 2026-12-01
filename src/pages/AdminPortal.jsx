import { useCallback, useEffect, useState } from 'react';
import {
    ExternalLink,
    Globe,
    LayoutDashboard,
    Loader2,
    LogOut,
    MailPlus,
    ShieldCheck,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import AdminLogin from '../components/AdminLogin';
import AdminRsvpDashboard from '../components/AdminRsvpDashboard';
import InvitationManager from '../components/InvitationManager';

const TABS = [
    { id: 'invitations', label: 'Invitation Manager', icon: MailPlus },
    { id: 'dashboard', label: 'Guest Responses', icon: LayoutDashboard },
    { id: 'website', label: 'Live Preview', icon: Globe },
];

export default function AdminPortal({ side }) {
    const [session, setSession] = useState(null);
    const [isAuthorizedForSide, setIsAuthorizedForSide] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [loggingOut, setLoggingOut] = useState(false);
    const [activeTab, setActiveTab] = useState('invitations'); // 'invitations' | 'dashboard' | 'website'

    const verifySessionSide = useCallback(
        async (currentSession) => {
            if (!currentSession?.user?.email) {
                setSession(null);
                setIsAuthorizedForSide(false);
                setCheckingAuth(false);
                return;
            }

            try {
                const { data: status, error } = await supabase.rpc('check_admin_otp_status', {
                    p_email: currentSession.user.email,
                    p_side: side,
                });

                if (!error && status?.allowed) {
                    setSession(currentSession);
                    setIsAuthorizedForSide(true);
                } else {
                    // Logged in as the other side's admin -> block cross-side access
                    setSession(null);
                    setIsAuthorizedForSide(false);
                }
            } catch (err) {
                console.error('Admin session verification failed:', err);
                setSession(null);
                setIsAuthorizedForSide(false);
            } finally {
                setCheckingAuth(false);
            }
        },
        [side]
    );

    useEffect(() => {
        let isMounted = true;
        setCheckingAuth(true);

        supabase.auth.getSession().then(({ data }) => {
            if (isMounted) verifySessionSide(data.session);
        });

        const { data: authListener } = supabase.auth.onAuthStateChange((_event, newSession) => {
            if (isMounted) verifySessionSide(newSession);
        });

        return () => {
            isMounted = false;
            authListener.subscription.unsubscribe();
        };
    }, [verifySessionSide]);

    const handleLogout = async () => {
        if (loggingOut) return;
        setLoggingOut(true);
        try {
            await supabase.auth.signOut();
            setSession(null);
            setIsAuthorizedForSide(false);
        } catch (err) {
            console.error('Logout failed:', err);
        } finally {
            setLoggingOut(false);
        }
    };

    if (checkingAuth) {
        return (
            <div className="min-h-screen bg-bgPrimary text-textMuted flex items-center justify-center gap-2 text-sm">
                <Loader2 className="w-4 h-4 animate-spin text-accentPrimary" />
                <span>Verifying admin session...</span>
            </div>
        );
    }

    if (!session || !isAuthorizedForSide) {
        return <AdminLogin side={side} onLoginSuccess={verifySessionSide} />;
    }

    const sideLabel = side === 'groom' ? "Groom's Side" : "Bride's Side";
    const previewUrl = `/${side}?preview=admin`;

    return (
        <div className="min-h-screen bg-bgPrimary text-textPrimary pb-16">
            {/* Top Admin Bar */}
            <header className="sticky top-0 z-40 bg-bgPrimary/95 backdrop-blur-md border-b border-borderTone">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                        <span className="font-serif text-xl sm:text-2xl tracking-[0.12em] text-accentPrimary font-semibold shrink-0">
                            Mira<span className="text-accentSecondary font-normal">May</span>
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accentPrimary/10 border border-accentSecondary/40 text-[11px] font-medium text-accentPrimary whitespace-nowrap">
                            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>{sideLabel} Admin</span>
                        </span>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                        <span className="hidden sm:inline text-xs text-textMuted truncate max-w-[220px]">
                            {session.user.email}
                        </span>
                        <button
                            type="button"
                            disabled={loggingOut}
                            onClick={handleLogout}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-borderTone text-xs font-medium text-textMuted hover:text-red-600 hover:border-red-400 transition cursor-pointer disabled:opacity-60"
                        >
                            {loggingOut ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <LogOut className="w-3.5 h-3.5" />
                            )}
                            <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
                        </button>
                    </div>
                </div>

                {/* 3-Tab Navigation Strip */}
                <div
                    role="tablist"
                    aria-label="Admin sections"
                    className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-2 overflow-x-auto border-t border-borderTone/50"
                >
                    {TABS.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                role="tab"
                                aria-selected={isActive}
                                onClick={() => setActiveTab(tab.id)}
                                className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-medium border-b-2 whitespace-nowrap transition cursor-pointer ${isActive
                                        ? 'border-accentPrimary text-accentPrimary'
                                        : 'border-transparent text-textMuted hover:text-textPrimary'
                                    }`}
                            >
                                <Icon className="w-4 h-4 shrink-0" />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </div>
            </header>

            {/* Tab Content */}
            <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
                {activeTab === 'invitations' && <InvitationManager side={side} />}

                {activeTab === 'dashboard' && (
                    <div className="space-y-8">
                        <AdminRsvpDashboard side={side} />
                    </div>
                )}

                {activeTab === 'website' && (
                    <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 bg-bgSecondary/70 border border-borderTone rounded-2xl px-5 py-3.5">
                            <p className="text-sm text-textMuted">
                                Live preview of the{' '}
                                <strong className="text-textPrimary">{sideLabel}</strong> website.
                            </p>
                            <a
                                href={previewUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-accentPrimary text-bgPrimary text-xs font-medium hover:opacity-95 transition"
                            >
                                <span>Open in New Tab</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                        </div>

                        <div className="rounded-2xl overflow-hidden border border-borderTone bg-bgSecondary shadow-sm h-[75vh]">
                            <iframe
                                key={side}
                                title={`${sideLabel} Website Preview`}
                                src={previewUrl}
                                className="w-full h-full border-0"
                            />
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}