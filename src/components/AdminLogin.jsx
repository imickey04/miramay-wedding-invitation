import { useEffect, useState } from 'react';
import { ShieldCheck, Mail, KeyRound, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function AdminLogin({ side, onLoginSuccess }) {
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState('email'); // 'email' | 'otp'
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [info, setInfo] = useState('');
    const [lockSeconds, setLockSeconds] = useState(0);

    // Live countdown timer when locked out
    useEffect(() => {
        if (lockSeconds <= 0) return;
        const timer = setInterval(() => {
            setLockSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [lockSeconds]);

    const formatTime = (secs) => {
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        return `${m}:${String(s).padStart(2, '0')}`;
    };

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');
        setInfo('');
        const cleanEmail = email.trim().toLowerCase();
        if (!cleanEmail) return;

        setLoading(true);
        try {
            // 1. Check whitelist & lockout status on server
            const { data: status, error: rpcErr } = await supabase.rpc('check_admin_otp_status', {
                p_email: cleanEmail,
                p_side: side,
            });

            if (rpcErr) throw rpcErr;

            if (!status?.allowed) {
                setError(`This email is not authorized for ${side === 'groom' ? 'Groom' : 'Bride'} Admin access.`);
                return;
            }

            if (status.locked) {
                setLockSeconds(status.remaining_seconds);
                setError('Too many failed attempts. Please wait until the lockout expires.');
                return;
            }

            // 2. Send 8-digit Email OTP
            const { error: otpErr } = await supabase.auth.signInWithOtp({
                email: cleanEmail,
                options: { shouldCreateUser: true },
            });

            if (otpErr) throw otpErr;

            setStep('otp');
            setInfo('A 8-digit OTP has been sent to your email.');
        } catch (err) {
            setError(err.message || 'Failed to send OTP. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError('');
        const cleanEmail = email.trim().toLowerCase();
        const cleanOtp = otp.trim();
        if (cleanOtp.length < 6) {
            setError('Please enter the OTP sent to your email.');
            return;
        }

        setLoading(true);
        try {
            // Re-check lockout before verifying
            const { data: status } = await supabase.rpc('check_admin_otp_status', {
                p_email: cleanEmail,
                p_side: side,
            });

            if (status?.locked) {
                setLockSeconds(status.remaining_seconds);
                setError('Account temporarily locked. Please wait.');
                return;
            }

            const { data, error: verifyErr } = await supabase.auth.verifyOtp({
                email: cleanEmail,
                token: cleanOtp,
                type: 'email',
            });

            if (verifyErr) {
                // Record failure on server (locks for 10 mins on 3rd strike)
                const { data: failData } = await supabase.rpc('record_admin_otp_failure', {
                    p_email: cleanEmail,
                });

                if (failData?.locked) {
                    setLockSeconds(failData.remaining_seconds || 600);
                    setError('3 unsuccessful attempts. Access locked for 10 minutes.');
                } else {
                    const left = 3 - (failData?.failed_attempts || 1);
                    setError(`Invalid or expired OTP. ${left} attempt${left === 1 ? '' : 's'} remaining.`);
                }
                return;
            }

            // Success: reset failure counter
            await supabase.rpc('reset_admin_otp_attempts', { p_email: cleanEmail });
            if (onLoginSuccess) onLoginSuccess(data.session);
        } catch (err) {
            setError(err.message || 'Verification failed.');
        } finally {
            setLoading(false);
        }
    };

    const sideTitle = side === 'groom' ? "Groom's Side Admin" : "Bride's Side Admin";

    return (
        <div className="min-h-screen bg-bgPrimary text-textPrimary flex items-center justify-center px-5 py-12">
            <div className="max-w-md w-full bg-bgSecondary/90 border border-borderTone rounded-3xl p-7 sm:p-8 shadow-sm">
                <div className="text-center mb-6">
                    <div className="w-12 h-12 rounded-full bg-accentPrimary/10 border border-accentSecondary/40 flex items-center justify-center mx-auto mb-4">
                        <ShieldCheck className="w-6 h-6 text-accentPrimary" />
                    </div>
                    <p className="font-serif text-2xl tracking-[0.14em] text-accentPrimary">
                        Mira<span className="text-accentSecondary">May</span>
                    </p>
                    <h1 className="font-serif text-lg font-semibold text-textPrimary mt-1">
                        {sideTitle}
                    </h1>
                </div>

                {lockSeconds > 0 ? (
                    <div className="rounded-2xl bg-red-500/10 border border-red-400/40 p-4 text-center">
                        <Clock className="w-6 h-6 text-red-600 mx-auto mb-2" />
                        <p className="text-sm font-medium text-red-700">
                            Too many failed attempts
                        </p>
                        <p className="text-xs text-red-600/90 mt-1">
                            Try again in <span className="font-semibold">{formatTime(lockSeconds)}</span>
                        </p>
                    </div>
                ) : step === 'email' ? (
                    <form onSubmit={handleSendOtp} className="space-y-4">
                        <div>
                            <label className="block text-xs uppercase tracking-wider text-textMuted mb-1.5">
                                Authorized Admin Email
                            </label>
                            <div className="relative">
                                <Mail className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your admin email"
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm focus:outline-none focus:border-accentPrimary"
                                />
                            </div>
                        </div>

                        {error && <p className="text-xs text-red-600">{error}</p>}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 rounded-xl bg-accentPrimary text-bgPrimary text-sm font-medium hover:opacity-95 transition disabled:opacity-50 cursor-pointer"
                        >
                            {loading ? 'Checking & Sending OTP...' : 'Send 8-Digit OTP'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-4">
                        <div>
                            <label className="block text-xs uppercase tracking-wider text-textMuted mb-1.5">
                                Enter OTP
                            </label>
                            <div className="relative">
                                <KeyRound className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    maxLength={8}
                                    required
                                    value={otp}
                                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                                    placeholder="00000000"
                                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm tracking-[0.25em] font-mono focus:outline-none focus:border-accentPrimary"
                                />
                            </div>
                        </div>

                        {info && <p className="text-xs text-emerald-700">{info}</p>}
                        {error && <p className="text-xs text-red-600">{error}</p>}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full py-2.5 rounded-xl bg-accentPrimary text-bgPrimary text-sm font-medium hover:opacity-95 transition disabled:opacity-50 cursor-pointer"
                        >
                            {loading ? 'Verifying...' : 'Verify & Login'}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setStep('email');
                                setOtp('');
                                setError('');
                            }}
                            className="w-full text-xs text-textMuted hover:text-accentPrimary transition cursor-pointer"
                        >
                            Use a different email / Resend OTP
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
}