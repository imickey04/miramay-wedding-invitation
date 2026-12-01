import { ShieldAlert } from 'lucide-react';

export default function UnauthorizedPage() {
    return (
        <div className="min-h-screen bg-bgPrimary text-textPrimary flex items-center justify-center px-5 py-12">
            <div className="max-w-md w-full bg-bgSecondary/80 border border-borderTone rounded-3xl p-8 text-center shadow-sm">
                <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-400/40 flex items-center justify-center mx-auto mb-5">
                    <ShieldAlert className="w-6 h-6 text-red-600" />
                </div>

                <p className="font-serif text-2xl tracking-[0.14em] text-accentPrimary mb-4">
                    Mira<span className="text-accentSecondary">May</span>
                </p>

                <h1 className="font-serif text-xl font-semibold text-textPrimary mb-2">
                    Oops! Access Not Authorized
                </h1>
                <p className="text-sm text-textMuted leading-relaxed">
                    This invitation link is invalid or you do not have permission to view this
                    page. Please use the exact link sent to you.
                </p>
            </div>
        </div>
    );
}