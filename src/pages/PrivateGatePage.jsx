import { Lock } from 'lucide-react';

export default function PrivateGatePage() {
    return (
        <div className="min-h-screen bg-bgPrimary text-textPrimary flex items-center justify-center px-5 py-12">
            <div className="max-w-md w-full bg-bgSecondary/80 border border-borderTone rounded-3xl p-8 text-center shadow-sm">
                <div className="w-12 h-12 rounded-full bg-accentPrimary/10 border border-accentSecondary/40 flex items-center justify-center mx-auto mb-5">
                    <Lock className="w-5 h-5 text-accentPrimary" />
                </div>

                <p className="font-serif text-3xl tracking-[0.14em] text-accentPrimary mb-2">
                    Mira<span className="text-accentSecondary">May</span>
                </p>
                <p className="text-xs uppercase tracking-[0.2em] text-accentSecondary mb-6">
                    January 19–20, 2027
                </p>

                <h1 className="font-serif text-xl font-semibold text-textPrimary mb-3">
                    Private Wedding Invitation
                </h1>
                <p className="text-sm text-textMuted leading-relaxed">
                    This celebration is by personal invitation only. Please open the customized
                    invitation link shared with you by the family.
                </p>
            </div>
        </div>
    );
}