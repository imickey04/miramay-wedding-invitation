import { useEffect, useMemo, useState } from 'react';
import {
    Check,
    ChevronLeft,
    ChevronRight,
    ClipboardCheck,
    Copy,
    Eye,
    FileText,
    Globe,
    MessageCircle,
    Plus,
    Search,
    Sparkles,
    Trash2,
    X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { EVENTS_DATA as EVENTS } from '../config/weddingData';

const INVITE_TYPES = ['You', 'You Both (Couple)', 'You & Your Family'];
const ITEMS_PER_PAGE = 10;

const LANG_OPTIONS = [
    { value: 'en', label: 'English', desc: 'Opens in English first' },
    { value: 'gu', label: 'ગુજરાતી (Gujarati)', desc: 'Opens in Gujarati first' },
];

const PDF_OPTIONS = [
    { value: 'none', label: 'No PDF', desc: 'Website invite only' },
    { value: 'kankotri', label: 'Full Kankotri', desc: 'All functions card' },
    { value: 'feast', label: 'Feast Card', desc: 'Hometown bhojan card' },
];

function generateInviteCode(length = 6) {
    const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
    let code = '';
    for (let i = 0; i < length; i++) {
        code += chars[Math.floor(Math.random() * chars.length)];
    }
    return code;
}

export default function InvitationManager({ side }) {
    // Filter events available for this admin's side + shared ('all')
    const sideEvents = useMemo(
        () => EVENTS.filter((ev) => ev.side === side || ev.side === 'all'),
        [side]
    );

    const eventTitleMap = useMemo(() => {
        const map = {};
        EVENTS.forEach((ev) => {
            map[ev.id] = ev.title?.en || ev.id;
        });
        return map;
    }, []);

    // Form State
    const [guestName, setGuestName] = useState('');
    const [inviteType, setInviteType] = useState('You & Your Family');
    const [defaultLang, setDefaultLang] = useState('en');
    const [remarks, setRemarks] = useState('');
    const [selectedEvents, setSelectedEvents] = useState(() => sideEvents.map((e) => e.id));
    const [allowKeepsake, setAllowKeepsake] = useState(true);
    const [showRsvp, setShowRsvp] = useState(true);
    const [pdfType, setPdfType] = useState('none');
    const [saving, setSaving] = useState(false);
    const [formError, setFormError] = useState('');
    const [formSuccess, setFormSuccess] = useState('');

    // Table & UI State
    const [invitations, setInvitations] = useState([]);
    const [loadingList, setLoadingList] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [copiedCode, setCopiedCode] = useState(null);
    const [previewInvite, setPreviewInvite] = useState(null);

    const fetchInvitations = async () => {
        setLoadingList(true);
        const { data, error } = await supabase
            .from('invitations')
            .select('*')
            .eq('side', side)
            .order('created_at', { ascending: false });

        if (!error && data) {
            setInvitations(data);
        }
        setLoadingList(false);
    };

    useEffect(() => {
        fetchInvitations();
        setCurrentPage(1);
    }, [side]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);

    const toggleEvent = (eventId) => {
        setSelectedEvents((prev) =>
            prev.includes(eventId) ? prev.filter((id) => id !== eventId) : [...prev, eventId]
        );
    };

    const handleSelectAllEvents = () => {
        if (selectedEvents.length === sideEvents.length) {
            setSelectedEvents([]);
        } else {
            setSelectedEvents(sideEvents.map((e) => e.id));
        }
    };

    const handleCreateInvite = async (e) => {
        e.preventDefault();
        setFormError('');
        setFormSuccess('');

        const trimmedName = guestName.trim();
        if (!trimmedName) {
            setFormError('Please enter the guest name.');
            return;
        }
        if (selectedEvents.length === 0) {
            setFormError('Please select at least one function for this guest.');
            return;
        }

        setSaving(true);
        try {
            const code = generateInviteCode(6);
            const { data, error } = await supabase
                .from('invitations')
                .insert([
                    {
                        code,
                        side,
                        guest_name: trimmedName,
                        invite_type: inviteType,
                        default_lang: defaultLang,
                        remarks: remarks.trim(),
                        allowed_events: selectedEvents,
                        allow_keepsake: allowKeepsake,
                        show_rsvp: showRsvp,
                        pdf_type: pdfType,
                    },
                ])
                .select()
                .single();

            if (error) throw error;

            setInvitations((prev) => [data, ...prev]);
            setCurrentPage(1);
            setGuestName('');
            setRemarks('');
            setFormSuccess(`Invitation created for ${trimmedName}!`);
            setTimeout(() => setFormSuccess(''), 3500);
        } catch (err) {
            setFormError(err.message || 'Failed to create invitation.');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete invitation for "${name}"? Their link will stop working.`)) {
            return;
        }
        const { error } = await supabase.from('invitations').delete().eq('id', id);
        if (!error) {
            setInvitations((prev) => prev.filter((item) => item.id !== id));
        }
    };

    const getInviteUrl = (code) => `${window.location.origin}/${side}?invite=${code}`;

    const handleCopyLink = async (code) => {
        await navigator.clipboard.writeText(getInviteUrl(code));
        setCopiedCode(code);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const handleWhatsAppShare = (inv) => {
        const url = getInviteUrl(inv.code);
        const text =
            inv.default_lang === 'gu'
                ? `નમસ્તે ${inv.guest_name} 🙏\n\nતા. ૧૯–૨૦ જાન્યુઆરી, ૨૦૨૭ ના રોજ ચિ. મયંક અને ચિ. મિરાલીના શુભ લગ્નોત્સવમાં પધારવા આપને ભાવભર્યું આમંત્રણ છે.\n\nતમારું આમંત્રણ અહીં જુઓ:\n${url}`
                : `Namaste ${inv.guest_name} 🙏\n\nWe warmly invite ${inv.invite_type.toLowerCase()} to celebrate the wedding of Mayank & Mirali on Jan 19–20, 2027.\n\nOpen your personalized invitation here:\n${url}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noreferrer');
    };

    const filteredInvitations = useMemo(() => {
        const q = searchTerm.trim().toLowerCase();
        if (!q) return invitations;
        return invitations.filter(
            (inv) =>
                inv.guest_name.toLowerCase().includes(q) ||
                inv.invite_type.toLowerCase().includes(q) ||
                (inv.remarks || '').toLowerCase().includes(q)
        );
    }, [invitations, searchTerm]);

    // Pagination Calculations
    const totalPages = Math.max(1, Math.ceil(filteredInvitations.length / ITEMS_PER_PAGE));
    const safePage = Math.min(currentPage, totalPages);
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    const paginatedInvitations = useMemo(
        () => filteredInvitations.slice(startIndex, startIndex + ITEMS_PER_PAGE),
        [filteredInvitations, startIndex]
    );

    const showingStart = filteredInvitations.length === 0 ? 0 : startIndex + 1;
    const showingEnd = Math.min(startIndex + ITEMS_PER_PAGE, filteredInvitations.length);

    return (
        <div className="space-y-8">
            {/* 1. CREATE INVITATION FORM */}
            <section className="bg-bgSecondary/80 border border-borderTone rounded-3xl p-5 sm:p-7 shadow-sm">
                <div className="mb-5">
                    <h2 className="font-serif text-xl font-semibold text-accentPrimary">
                        Create Personalized Invitation
                    </h2>
                    <p className="text-xs text-textMuted mt-0.5">
                        Generate a private, side-locked link with custom language, functions, optional RSVP/keepsake, and PDF attachment.
                    </p>
                </div>

                <form onSubmit={handleCreateInvite} className="space-y-6">
                    {/* Row 1: Name + Invite Type */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs uppercase tracking-wider text-textMuted mb-1.5">
                                Guest Name *
                            </label>
                            <input
                                type="text"
                                required
                                value={guestName}
                                onChange={(e) => setGuestName(e.target.value)}
                                placeholder="e.g., Mr. Rahul Sharma"
                                className="w-full px-4 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm focus:outline-none focus:border-accentPrimary"
                            />
                        </div>

                        <div>
                            <label className="block text-xs uppercase tracking-wider text-textMuted mb-1.5">
                                Invitation For *
                            </label>
                            <select
                                value={inviteType}
                                onChange={(e) => setInviteType(e.target.value)}
                                className="w-full px-4 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm focus:outline-none focus:border-accentPrimary"
                            >
                                {INVITE_TYPES.map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Row 2: Default Language */}
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-textMuted mb-2">
                            Default Invitation Language *
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {LANG_OPTIONS.map((opt) => {
                                const active = defaultLang === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setDefaultLang(opt.value)}
                                        className={`p-3 rounded-2xl border text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                                            active
                                                ? 'bg-accentPrimary/10 border-accentPrimary'
                                                : 'bg-bgPrimary/70 border-borderTone hover:border-accentSecondary'
                                        }`}
                                    >
                                        <div className="flex items-center gap-2.5">
                                            <Globe
                                                className={`w-4 h-4 shrink-0 ${
                                                    active ? 'text-accentPrimary' : 'text-textMuted'
                                                }`}
                                            />
                                            <div>
                                                <p className="text-sm font-medium text-textPrimary">
                                                    {opt.label}
                                                </p>
                                                <p className="text-[11px] text-textMuted">
                                                    {opt.desc}
                                                </p>
                                            </div>
                                        </div>
                                        <span
                                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                                                active
                                                    ? 'bg-accentPrimary border-accentPrimary text-bgPrimary'
                                                    : 'border-borderTone bg-bgPrimary'
                                            }`}
                                        >
                                            {active && <Check className="w-3 h-3" />}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Row 3: Personalized Remarks */}
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-textMuted mb-1.5">
                            Personalized Message / Remarks (Optional)
                        </label>
                        <textarea
                            rows={2}
                            value={remarks}
                            onChange={(e) => setRemarks(e.target.value)}
                            placeholder="e.g., Can't wait to see you on the dance floor at Sangeet!"
                            className="w-full px-4 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm focus:outline-none focus:border-accentPrimary resize-none"
                        />
                    </div>

                    {/* Row 4: Selectable Function Cards */}
                    <div>
                        <div className="flex items-center justify-between mb-2.5">
                            <label className="text-xs uppercase tracking-wider text-textMuted">
                                Select Allowed Functions ({selectedEvents.length}/{sideEvents.length}) *
                            </label>
                            <button
                                type="button"
                                onClick={handleSelectAllEvents}
                                className="text-xs font-medium text-accentPrimary hover:underline cursor-pointer"
                            >
                                {selectedEvents.length === sideEvents.length
                                    ? 'Deselect All'
                                    : 'Select All'}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {sideEvents.map((ev) => {
                                const isSelected = selectedEvents.includes(ev.id);
                                return (
                                    <button
                                        key={ev.id}
                                        type="button"
                                        onClick={() => toggleEvent(ev.id)}
                                        className={`text-left p-3.5 rounded-2xl border transition flex items-start justify-between gap-2 cursor-pointer ${
                                            isSelected
                                                ? 'bg-accentPrimary/10 border-accentPrimary shadow-xs'
                                                : 'bg-bgPrimary/70 border-borderTone hover:border-accentSecondary'
                                        }`}
                                    >
                                        <div>
                                            <p className="text-sm font-medium text-textPrimary">
                                                {ev.title?.en}
                                            </p>
                                            <p className="text-[11px] text-textMuted mt-0.5">
                                                {ev.dayLabel?.en} • {ev.timeLabel?.en}
                                            </p>
                                        </div>
                                        <span
                                            className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border ${
                                                isSelected
                                                    ? 'bg-accentPrimary border-accentPrimary text-bgPrimary'
                                                    : 'border-borderTone bg-bgPrimary'
                                            }`}
                                        >
                                            {isSelected && <Check className="w-3 h-3" />}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Row 5: Optional Sections (RSVP + Keepsake) */}
                    <div className="pt-2 border-t border-borderTone/60">
                        <label className="block text-xs uppercase tracking-wider text-textMuted mb-2">
                            Optional Sections
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            {/* RSVP Toggle */}
                            <button
                                type="button"
                                onClick={() => setShowRsvp((prev) => !prev)}
                                className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                                    showRsvp
                                        ? 'bg-accentPrimary/10 border-accentPrimary'
                                        : 'bg-bgPrimary/70 border-borderTone'
                                }`}
                            >
                                <div className="flex items-center gap-2.5">
                                    <ClipboardCheck className="w-4 h-4 text-accentPrimary shrink-0" />
                                    <div>
                                        <p className="text-sm font-medium text-textPrimary">
                                            RSVP Section
                                        </p>
                                        <p className="text-[11px] text-textMuted">
                                            Show attendance confirmation form
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                                        showRsvp
                                            ? 'bg-accentPrimary border-accentPrimary text-bgPrimary'
                                            : 'border-borderTone bg-bgPrimary'
                                    }`}
                                >
                                    {showRsvp && <Check className="w-3 h-3" />}
                                </span>
                            </button>

                            {/* Keepsake Toggle */}
                            <button
                                type="button"
                                onClick={() => setAllowKeepsake((prev) => !prev)}
                                className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition cursor-pointer ${
                                    allowKeepsake
                                        ? 'bg-accentPrimary/10 border-accentPrimary'
                                        : 'bg-bgPrimary/70 border-borderTone'
                                }`}
                            >
                                <div className="flex items-center gap-2.5">
                                    <Sparkles className="w-4 h-4 text-accentPrimary shrink-0" />
                                    <div>
                                        <p className="text-sm font-medium text-textPrimary">
                                            Digital Keepsake
                                        </p>
                                        <p className="text-[11px] text-textMuted">
                                            Allow personalized card download
                                        </p>
                                    </div>
                                </div>
                                <span
                                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                                        allowKeepsake
                                            ? 'bg-accentPrimary border-accentPrimary text-bgPrimary'
                                            : 'border-borderTone bg-bgPrimary'
                                    }`}
                                >
                                    {allowKeepsake && <Check className="w-3 h-3" />}
                                </span>
                            </button>
                        </div>
                    </div>

                    {/* Row 6: PDF Attachment Selector */}
                    <div>
                        <label className="block text-xs uppercase tracking-wider text-textMuted mb-2">
                            Attach Traditional Invitation PDF
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {PDF_OPTIONS.map((opt) => {
                                const active = pdfType === opt.value;
                                return (
                                    <button
                                        key={opt.value}
                                        type="button"
                                        onClick={() => setPdfType(opt.value)}
                                        className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                                            active
                                                ? 'bg-accentPrimary/10 border-accentPrimary'
                                                : 'bg-bgPrimary/70 border-borderTone hover:border-accentSecondary'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-textPrimary">
                                                {opt.label}
                                            </span>
                                            <FileText
                                                className={`w-3.5 h-3.5 ${
                                                    active ? 'text-accentPrimary' : 'text-textMuted'
                                                }`}
                                            />
                                        </div>
                                        <p className="text-[11px] text-textMuted mt-0.5">
                                            {opt.desc}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Feedback & Submit */}
                    {formError && <p className="text-xs text-red-600">{formError}</p>}
                    {formSuccess && <p className="text-xs text-emerald-700 font-medium">{formSuccess}</p>}

                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={saving}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-accentPrimary text-bgPrimary text-sm font-medium hover:opacity-95 transition disabled:opacity-50 cursor-pointer"
                        >
                            <Plus className="w-4 h-4" />
                            <span>{saving ? 'Generating Link...' : 'Create Invitation'}</span>
                        </button>
                    </div>
                </form>
            </section>

            {/* 2. SENT INVITATIONS DATATABLE */}
            <section className="bg-bgSecondary/80 border border-borderTone rounded-3xl p-5 sm:p-7 shadow-sm">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                    <div>
                        <h3 className="font-serif text-lg font-semibold text-accentPrimary">
                            Sent Invitations ({invitations.length})
                        </h3>
                        <p className="text-xs text-textMuted">
                            Copy links, share on WhatsApp, or preview each guest's exact view.
                        </p>
                    </div>

                    <div className="relative w-full sm:w-64">
                        <Search className="w-4 h-4 text-textMuted absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Search guest..."
                            className="w-full pl-9 pr-4 py-2 rounded-full bg-bgPrimary border border-borderTone text-xs focus:outline-none focus:border-accentPrimary"
                        />
                    </div>
                </div>

                {loadingList ? (
                    <p className="text-sm text-textMuted text-center py-8">Loading invitations...</p>
                ) : filteredInvitations.length === 0 ? (
                    <p className="text-sm text-textMuted text-center py-8">
                        No invitations found yet. Create your first one above!
                    </p>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-[800px]">
                                <thead>
                                    <tr className="border-b border-borderTone text-[11px] uppercase tracking-wider text-textMuted">
                                        <th className="py-3 pr-3 w-10">#</th>
                                        <th className="py-3 pr-4">Guest & Type</th>
                                        <th className="py-3 px-3">Remarks</th>
                                        <th className="py-3 px-3">Functions</th>
                                        <th className="py-3 px-3">Access & PDF</th>
                                        <th className="py-3 pl-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-borderTone/50 text-sm">
                                    {paginatedInvitations.map((inv, idx) => (
                                        <tr key={inv.id} className="hover:bg-bgPrimary/40 transition">
                                            <td className="py-3.5 pr-3 align-top text-xs font-medium text-textMuted tabular-nums">
                                                {startIndex + idx + 1}
                                            </td>

                                            <td className="py-3.5 pr-4 align-top">
                                                <p className="font-medium text-textPrimary">{inv.guest_name}</p>
                                                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                                    <span className="inline-block text-[11px] px-2 py-0.5 rounded-full bg-bgPrimary border border-borderTone text-textMuted">
                                                        {inv.invite_type}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-accentPrimary/10 text-accentPrimary font-medium">
                                                        <Globe className="w-2.5 h-2.5" />
                                                        {inv.default_lang === 'gu' ? 'ગુજરાતી' : 'EN'}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="py-3.5 px-3 align-top max-w-[200px]">
                                                {inv.remarks ? (
                                                    <p className="text-xs text-textMuted line-clamp-2">
                                                        {inv.remarks}
                                                    </p>
                                                ) : (
                                                    <span className="text-xs text-textMuted/50">—</span>
                                                )}
                                            </td>

                                            <td className="py-3.5 px-3 align-top max-w-[240px]">
                                                <div className="flex flex-wrap gap-1">
                                                    {(inv.allowed_events || []).map((evId) => (
                                                        <span
                                                            key={evId}
                                                            className="text-[10px] px-2 py-0.5 rounded-full bg-accentPrimary/10 text-accentPrimary font-medium"
                                                        >
                                                            {eventTitleMap[evId] || evId}
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>

                                            <td className="py-3.5 px-3 align-top">
                                                <div className="flex flex-col gap-1 items-start">
                                                    {inv.show_rsvp !== false && (
                                                        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-800 border border-emerald-500/30">
                                                            <ClipboardCheck className="w-2.5 h-2.5" />
                                                            RSVP
                                                        </span>
                                                    )}
                                                    {inv.allow_keepsake && (
                                                        <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-800 border border-amber-500/30">
                                                            <Sparkles className="w-2.5 h-2.5" />
                                                            Keepsake
                                                        </span>
                                                    )}
                                                    <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-bgPrimary border border-borderTone text-textMuted">
                                                        <FileText className="w-2.5 h-2.5" />
                                                        {inv.pdf_type === 'kankotri'
                                                            ? 'Full Kankotri'
                                                            : inv.pdf_type === 'feast'
                                                            ? 'Feast Card'
                                                            : 'No PDF'}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="py-3.5 pl-3 align-top">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopyLink(inv.code)}
                                                        title="Copy Invitation Link"
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-borderTone bg-bgPrimary text-xs text-textPrimary hover:border-accentPrimary transition cursor-pointer"
                                                    >
                                                        {copiedCode === inv.code ? (
                                                            <>
                                                                <Check className="w-3.5 h-3.5 text-emerald-600" />
                                                                <span className="text-emerald-700">Copied</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <Copy className="w-3.5 h-3.5" />
                                                                <span>Copy</span>
                                                            </>
                                                        )}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleWhatsAppShare(inv)}
                                                        title="Share on WhatsApp"
                                                        className="p-1.5 rounded-lg border border-emerald-600/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 transition cursor-pointer"
                                                    >
                                                        <MessageCircle className="w-4 h-4" />
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewInvite(inv)}
                                                        title="Preview Guest View"
                                                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-accentPrimary text-bgPrimary text-xs font-medium hover:opacity-95 transition cursor-pointer"
                                                    >
                                                        <Eye className="w-3.5 h-3.5" />
                                                        <span>Preview</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleDelete(inv.id, inv.guest_name)}
                                                        title="Delete Invitation"
                                                        className="p-1.5 rounded-lg border border-borderTone text-textMuted hover:text-red-600 hover:border-red-400 transition cursor-pointer"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Footer */}
                        {totalPages > 1 && (
                            <div className="mt-5 pt-4 border-t border-borderTone/60 flex flex-col sm:flex-row items-center justify-between gap-3">
                                <p className="text-xs text-textMuted">
                                    Showing{' '}
                                    <span className="font-medium text-textPrimary">
                                        {showingStart}–{showingEnd}
                                    </span>{' '}
                                    of{' '}
                                    <span className="font-medium text-textPrimary">
                                        {filteredInvitations.length}
                                    </span>{' '}
                                    invitations
                                </p>

                                <div className="flex items-center gap-1.5">
                                    <button
                                        type="button"
                                        disabled={safePage === 1}
                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-borderTone bg-bgPrimary text-xs font-medium text-textPrimary hover:border-accentPrimary transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        <ChevronLeft className="w-3.5 h-3.5" />
                                        <span>Prev</span>
                                    </button>

                                    <div className="flex items-center gap-1">
                                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                                            <button
                                                key={pageNum}
                                                type="button"
                                                onClick={() => setCurrentPage(pageNum)}
                                                className={`w-8 h-8 rounded-lg text-xs font-medium transition cursor-pointer ${
                                                    pageNum === safePage
                                                        ? 'bg-accentPrimary text-bgPrimary'
                                                        : 'border border-borderTone bg-bgPrimary text-textMuted hover:text-textPrimary hover:border-accentPrimary'
                                                }`}
                                            >
                                                {pageNum}
                                            </button>
                                        ))}
                                    </div>

                                    <button
                                        type="button"
                                        disabled={safePage === totalPages}
                                        onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-borderTone bg-bgPrimary text-xs font-medium text-textPrimary hover:border-accentPrimary transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        <span>Next</span>
                                        <ChevronRight className="w-3.5 h-3.5" />
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </section>

            {/* 3. GUEST PREVIEW MODAL */}
            {previewInvite && (
                <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
                    <div className="bg-bgPrimary border border-borderTone rounded-3xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden shadow-2xl">
                        <div className="px-5 py-3.5 border-b border-borderTone flex items-center justify-between gap-3 bg-bgSecondary/80">
                            <div>
                                <p className="text-sm font-semibold text-textPrimary">
                                    Previewing: {previewInvite.guest_name} ({previewInvite.invite_type})
                                </p>
                                <p className="text-[11px] text-textMuted">
                                    {getInviteUrl(previewInvite.code)}
                                </p>
                            </div>
                            <div className="flex items-center gap-2">
                                <a
                                    href={getInviteUrl(previewInvite.code)}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="px-3 py-1.5 rounded-full border border-borderTone text-xs font-medium text-accentPrimary hover:border-accentPrimary transition"
                                >
                                    Open in New Tab
                                </a>
                                <button
                                    type="button"
                                    onClick={() => setPreviewInvite(null)}
                                    className="p-1.5 rounded-full hover:bg-bgPrimary text-textMuted hover:text-textPrimary transition cursor-pointer"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        <iframe
                            title={`Preview for ${previewInvite.guest_name}`}
                            src={getInviteUrl(previewInvite.code)}
                            className="w-full flex-1 border-0"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}