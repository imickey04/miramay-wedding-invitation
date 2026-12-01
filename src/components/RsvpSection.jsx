import { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Users } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { supabase } from '../lib/supabaseClient';
import { launchGoldConfetti } from '../utils/confetti';

const GUEST_COUNTS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export default function RsvpSection({ side, initialGuestName = '' }) {
    const { lang, t } = useLanguage();
    const storageKey = `mm_wedding_attendance_${side}_v1`;

    const [savedResponse, setSavedResponse] = useState(() => {
        try {
            const raw = localStorage.getItem(storageKey);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    });

    const [name, setName] = useState(savedResponse?.name || initialGuestName);
    const [attending, setAttending] = useState(savedResponse?.attending ?? true);
    const [guests, setGuests] = useState(savedResponse?.guests || 2);
    const [note, setNote] = useState(savedResponse?.note || '');
    const [isEditing, setIsEditing] = useState(!savedResponse);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    // Pre-fill guest name if it resolves after mount
    useEffect(() => {
        if (!savedResponse && initialGuestName && !name) {
            setName(initialGuestName);
        }
    }, [initialGuestName, savedResponse, name]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmedName = name.trim();
        if (!trimmedName || isSubmitting) return;

        setIsSubmitting(true);
        setErrorMsg('');

        const payload = {
            name: trimmedName,
            attending,
            guests: attending ? Number(guests) : 0,
            note: note.trim(),
            side,
        };

        try {
            if (supabase) {
                const { error } = await supabase.from('rsvps').insert([payload]);
                if (error) throw error;
            }

            try {
                localStorage.setItem(
                    storageKey,
                    JSON.stringify({ ...payload, submittedAt: new Date().toISOString() })
                );
            } catch {
                // Ignore storage quota / private mode errors
            }

            setSavedResponse(payload);
            setIsEditing(false);
            if (attending) {
                launchGoldConfetti();
            }
        } catch (err) {
            console.error('Attendance submission failed:', err);
            setErrorMsg(
                lang === 'gu'
                    ? 'પ્રતિસાદ સાચવવામાં સમસ્યા આવી. કૃપા કરીને ફરી પ્રયાસ કરો.'
                    : 'Could not save your response right now. Please try again.'
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCancelEdit = () => {
        if (!savedResponse) return;
        setName(savedResponse.name);
        setAttending(savedResponse.attending);
        setGuests(savedResponse.guests || 2);
        setNote(savedResponse.note || '');
        setErrorMsg('');
        setIsEditing(false);
    };

    return (
        <section id="attendance" className="max-w-2xl mx-auto px-5 py-14 border-t border-borderTone">
            <h2 className="font-serif text-3xl font-bold text-accentPrimary text-center mb-2">
                {t.rsvpHeading}
            </h2>
            <p className="text-sm text-textMuted text-center mb-8 max-w-md mx-auto">
                {t.rsvpSubtitle}
            </p>

            {!isEditing && savedResponse ? (
                <div className="bg-bgSecondary/80 border border-borderTone rounded-2xl p-6 text-center max-w-md mx-auto shadow-xs">
                    <CheckCircle2 className="w-10 h-10 text-accentPrimary mx-auto mb-3" />
                    <h3 className="font-serif text-xl font-bold text-textPrimary mb-1">
                        {t.rsvpSavedTitle}
                    </h3>
                    <p className="text-sm text-accentPrimary font-medium">
                        {savedResponse.name} •{' '}
                        {savedResponse.attending
                            ? `${t.attendingYes} (${savedResponse.guests})`
                            : t.attendingNo}
                    </p>
                    {savedResponse.note && (
                        <p className="text-xs text-textMuted mt-2 italic">“{savedResponse.note}”</p>
                    )}
                    <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="mt-5 text-xs underline text-accentSecondary hover:text-accentPrimary cursor-pointer"
                    >
                        {t.editRsvp}
                    </button>
                </div>
            ) : (
                <form
                    onSubmit={handleSubmit}
                    className="bg-bgSecondary/70 border border-borderTone rounded-2xl p-6 space-y-4 max-w-lg mx-auto shadow-xs"
                >
                    {/* Attendance Toggle Pills */}
                    <div className="grid grid-cols-2 gap-2.5">
                        <button
                            type="button"
                            aria-pressed={attending}
                            disabled={isSubmitting}
                            onClick={() => setAttending(true)}
                            className={`py-2.5 px-3 rounded-xl text-xs font-medium border transition cursor-pointer disabled:opacity-60 ${
                                attending
                                    ? 'bg-accentPrimary text-bgPrimary border-accentPrimary'
                                    : 'bg-bgPrimary text-textMuted border-borderTone hover:border-accentPrimary/50'
                            }`}
                        >
                            {t.attendingYes}
                        </button>
                        <button
                            type="button"
                            aria-pressed={!attending}
                            disabled={isSubmitting}
                            onClick={() => setAttending(false)}
                            className={`py-2.5 px-3 rounded-xl text-xs font-medium border transition cursor-pointer disabled:opacity-60 ${
                                !attending
                                    ? 'bg-accentPrimary text-bgPrimary border-accentPrimary'
                                    : 'bg-bgPrimary text-textMuted border-borderTone hover:border-accentPrimary/50'
                            }`}
                        >
                            {t.attendingNo}
                        </button>
                    </div>

                    <input
                        type="text"
                        required
                        maxLength={50}
                        disabled={isSubmitting}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t.guestNamePlaceholder}
                        className="w-full px-4 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm text-textPrimary focus:outline-none focus:border-accentPrimary disabled:opacity-60"
                    />

                    {attending && (
                        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-bgPrimary border border-borderTone">
                            <label
                                htmlFor="guest-count"
                                className="inline-flex items-center gap-2 text-sm text-textPrimary"
                            >
                                <Users className="w-4 h-4 text-accentSecondary" />
                                <span>{t.guestCountLabel}</span>
                            </label>
                            <select
                                id="guest-count"
                                disabled={isSubmitting}
                                value={guests}
                                onChange={(e) => setGuests(Number(e.target.value))}
                                className="bg-bgSecondary border border-borderTone rounded-lg px-3 py-1 text-sm font-semibold text-accentPrimary disabled:opacity-60"
                            >
                                {GUEST_COUNTS.map((num) => (
                                    <option key={num} value={num}>
                                        {num}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <textarea
                        rows={2}
                        maxLength={180}
                        disabled={isSubmitting}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder={t.arrivalNotePlaceholder}
                        className="w-full px-4 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm text-textPrimary focus:outline-none focus:border-accentPrimary disabled:opacity-60"
                    />

                    {errorMsg && (
                        <p className="text-xs text-red-600 text-center">{errorMsg}</p>
                    )}

                    <div className="flex items-center gap-2.5">
                        {savedResponse && (
                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={handleCancelEdit}
                                className="px-5 py-3 rounded-full border border-borderTone text-xs font-medium text-textMuted hover:text-textPrimary transition cursor-pointer disabled:opacity-60"
                            >
                                {lang === 'gu' ? 'રદ કરો' : 'Cancel'}
                            </button>
                        )}
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="flex-1 inline-flex items-center justify-center gap-2 py-3 rounded-full bg-accentPrimary text-bgPrimary text-sm font-medium shadow-sm hover:opacity-95 transition cursor-pointer disabled:opacity-60"
                        >
                            {isSubmitting ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span>{lang === 'gu' ? 'સાચવી રહ્યા છીએ...' : 'Saving...'}</span>
                                </>
                            ) : (
                                t.submitRsvp
                            )}
                        </button>
                    </div>
                </form>
            )}
        </section>
    );
}