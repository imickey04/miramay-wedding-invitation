import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    AlertCircle,
    Download,
    Image as ImageIcon,
    Loader2,
    QrCode,
    RefreshCw,
    ShieldCheck,
    Trash2,
    Users,
} from 'lucide-react';
import JSZip from 'jszip';
import { supabase } from '../lib/supabaseClient';
import VenueQrCard from './VenueQrCard';

const PHOTO_STORAGE_KEY = 'miramay_candid_photos_v1';

export default function AdminRsvpDashboard({ side }) {
    const [activeTab, setActiveTab] = useState('responses'); // 'responses' | 'photos' | 'qr'
    const [rows, setRows] = useState([]);
    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [deletingId, setDeletingId] = useState(null);
    const [downloadingAll, setDownloadingAll] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const fetchAllData = useCallback(async () => {
        setLoading(true);
        setErrorMsg('');

        try {
            if (supabase) {
                let responsesQuery = supabase
                    .from('rsvps')
                    .select('*')
                    .order('created_at', { ascending: false });

                // Enforce strict side isolation when rendered inside Groom/Bride Admin Portal
                if (side) {
                    responsesQuery = responsesQuery.eq('side', side);
                }

                const [responsesRes, photoRes] = await Promise.all([
                    responsesQuery,
                    supabase
                        .from('candid_photos')
                        .select('id, data_url, caption, created_at')
                        .order('created_at', { ascending: false }),
                ]);

                if (responsesRes.error) throw responsesRes.error;
                if (photoRes.error) throw photoRes.error;

                setRows(responsesRes.data || []);
                setPhotos(photoRes.data || []);
            } else {
                const rawResponse =
                    localStorage.getItem(`mm_wedding_attendance_${side || 'groom'}_v1`) ||
                    localStorage.getItem('mm_wedding_rsvp_v1');
                setRows(rawResponse ? [JSON.parse(rawResponse)] : []);

                const rawPhotos = localStorage.getItem(PHOTO_STORAGE_KEY);
                const parsedPhotos = rawPhotos ? JSON.parse(rawPhotos) : [];
                setPhotos(
                    parsedPhotos.map((p) => ({
                        id: p.id,
                        data_url: p.dataUrl,
                        caption: p.caption,
                    }))
                );
            }
        } catch (err) {
            console.error('Failed to load dashboard data:', err);
            setErrorMsg('Could not load the latest guest responses or photos. Please refresh.');
        } finally {
            setLoading(false);
        }
    }, [side]);

    useEffect(() => {
        fetchAllData();
    }, [fetchAllData]);

    const { attendingCount, totalHeadcount } = useMemo(() => {
        let attending = 0;
        let headcount = 0;
        for (const row of rows) {
            if (row.attending) {
                attending += 1;
                headcount += Number(row.guests) || 0;
            }
        }
        return { attendingCount: attending, totalHeadcount: headcount };
    }, [rows]);

    const handleExportCSV = () => {
        const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
        const header = ['Name', 'Side', 'Status', 'Guests', 'Arrival / Note'];
        const csvLines = [
            header.join(','),
            ...rows.map((r) =>
                [
                    escapeCsv(r.name),
                    r.side || side || 'groom',
                    r.attending ? 'Attending' : 'Unable to Attend',
                    r.guests || 0,
                    escapeCsv(r.note),
                ].join(',')
            ),
        ];

        const blob = new Blob([csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `MiraMay-${side || 'Wedding'}-Guest-Responses.csv`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const handleDownloadPhoto = async (photo) => {
        try {
            const res = await fetch(photo.data_url);
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            const safeName = (photo.caption || 'candid-photo')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/^-|-$/g, '')
                .slice(0, 30);
            link.href = url;
            link.download = `MiraMay-${safeName || 'photo'}.jpg`;
            link.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Download failed:', err);
            window.open(photo.data_url, '_blank', 'noopener,noreferrer');
        }
    };

    const handleDownloadAllPhotos = async () => {
        if (photos.length === 0 || downloadingAll) return;

        setDownloadingAll(true);
        setErrorMsg('');
        try {
            const zip = new JSZip();

            await Promise.all(
                photos.map(async (photo, idx) => {
                    if (!photo.data_url) return;
                    try {
                        const res = await fetch(photo.data_url);
                        const blob = await res.blob();
                        const rawExt = blob.type.split('/')[1] || 'jpg';
                        const ext = rawExt === 'jpeg' ? 'jpg' : rawExt;
                        const safeName = (photo.caption || `candid-${idx + 1}`)
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '_')
                            .replace(/^_|_$/g, '')
                            .slice(0, 35);

                        const num = String(idx + 1).padStart(2, '0');
                        zip.file(`${num}_${safeName || 'photo'}.${ext}`, blob);
                    } catch (err) {
                        console.error('Skipped photo:', photo.data_url, err);
                    }
                })
            );

            const zipBlob = await zip.generateAsync({ type: 'blob' });
            const url = URL.createObjectURL(zipBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = 'MiraMay-Candid-Photos.zip';
            link.click();
            URL.revokeObjectURL(url);
        } catch (err) {
            console.error('ZIP creation failed:', err);
            setErrorMsg('Could not create ZIP archive. Please try again.');
        } finally {
            setDownloadingAll(false);
        }
    };

    const handleDeletePhoto = async (photo) => {
        if (!window.confirm(`Delete "${photo.caption || 'this photo'}" from the wedding wall?`)) {
            return;
        }

        setDeletingId(photo.id);
        setErrorMsg('');
        try {
            if (supabase) {
                const marker = '/wedding-photos/';
                if (photo.data_url?.includes(marker)) {
                    const rawPath = photo.data_url.split(marker)[1]?.split('?')[0];
                    if (rawPath) {
                        await supabase.storage
                            .from('wedding-photos')
                            .remove([decodeURIComponent(rawPath)]);
                    }
                }

                const { error } = await supabase
                    .from('candid_photos')
                    .delete()
                    .eq('id', photo.id);

                if (error) throw error;
            } else {
                const updated = photos.filter((p) => p.id !== photo.id);
                try {
                    localStorage.setItem(
                        PHOTO_STORAGE_KEY,
                        JSON.stringify(
                            updated.map((p) => ({
                                id: p.id,
                                dataUrl: p.data_url,
                                caption: p.caption,
                            }))
                        )
                    );
                } catch {
                    // Ignore storage errors
                }
            }

            setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
        } catch (err) {
            console.error('Failed to delete photo:', err);
            setErrorMsg('Could not delete photo. Please check your Supabase delete policies.');
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <section className="w-full">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-accentPrimary" />
                    <h2 className="font-serif text-2xl sm:text-3xl font-bold text-accentPrimary">
                        Guest Attendance &amp; Media
                    </h2>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        disabled={loading}
                        onClick={fetchAllData}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-borderTone bg-bgSecondary text-xs font-medium text-textPrimary hover:border-accentPrimary transition cursor-pointer disabled:opacity-60"
                    >
                        <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                        <span>Refresh</span>
                    </button>

                    {activeTab === 'responses' && (
                        <button
                            type="button"
                            onClick={handleExportCSV}
                            disabled={rows.length === 0}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accentPrimary text-bgPrimary text-xs font-medium hover:opacity-95 disabled:opacity-50 transition cursor-pointer"
                        >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export CSV</span>
                        </button>
                    )}

                    {activeTab === 'photos' && (
                        <button
                            type="button"
                            onClick={handleDownloadAllPhotos}
                            disabled={photos.length === 0 || downloadingAll}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-accentPrimary text-bgPrimary text-xs font-medium hover:opacity-95 disabled:opacity-50 transition cursor-pointer"
                        >
                            {downloadingAll ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                                <Download className="w-3.5 h-3.5" />
                            )}
                            <span>
                                {downloadingAll ? 'Zipping...' : `Download All (${photos.length})`}
                            </span>
                        </button>
                    )}
                </div>
            </div>

            {errorMsg && (
                <div className="mb-5 flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-700">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                </div>
            )}

            {/* Sub-Tab Switcher */}
            <div
                role="tablist"
                aria-label="Dashboard sections"
                className="flex flex-wrap items-center gap-2 mb-6 border-b border-borderTone pb-3"
            >
                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'responses'}
                    onClick={() => setActiveTab('responses')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                        activeTab === 'responses'
                            ? 'bg-accentPrimary text-bgPrimary shadow-xs'
                            : 'bg-bgSecondary text-textMuted hover:text-textPrimary border border-borderTone'
                    }`}
                >
                    <Users className="w-3.5 h-3.5" />
                    <span>Guest Responses ({rows.length})</span>
                </button>

                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'photos'}
                    onClick={() => setActiveTab('photos')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                        activeTab === 'photos'
                            ? 'bg-accentPrimary text-bgPrimary shadow-xs'
                            : 'bg-bgSecondary text-textMuted hover:text-textPrimary border border-borderTone'
                    }`}
                >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Manage Photos ({photos.length})</span>
                </button>

                <button
                    type="button"
                    role="tab"
                    aria-selected={activeTab === 'qr'}
                    onClick={() => setActiveTab('qr')}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition cursor-pointer ${
                        activeTab === 'qr'
                            ? 'bg-accentPrimary text-bgPrimary shadow-xs'
                            : 'bg-bgSecondary text-textMuted hover:text-textPrimary border border-borderTone'
                    }`}
                >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Venue QR Card</span>
                </button>
            </div>

            {/* TAB 1: Guest Responses */}
            {activeTab === 'responses' && (
                <>
                    <div className="grid grid-cols-3 gap-3 sm:gap-4 mb-6 text-center">
                        <div className="bg-bgSecondary border border-borderTone rounded-xl p-4">
                            <span className="block font-serif text-2xl sm:text-3xl font-bold text-accentPrimary">
                                {rows.length}
                            </span>
                            <span className="text-[11px] uppercase tracking-wider text-textMuted">
                                Responses
                            </span>
                        </div>
                        <div className="bg-bgSecondary border border-borderTone rounded-xl p-4">
                            <span className="block font-serif text-2xl sm:text-3xl font-bold text-accentPrimary">
                                {attendingCount}
                            </span>
                            <span className="text-[11px] uppercase tracking-wider text-textMuted">
                                Attending
                            </span>
                        </div>
                        <div className="bg-bgSecondary border border-borderTone rounded-xl p-4">
                            <span className="block font-serif text-2xl sm:text-3xl font-bold text-accentPrimary">
                                {totalHeadcount}
                            </span>
                            <span className="text-[11px] uppercase tracking-wider text-textMuted">
                                Total Guests
                            </span>
                        </div>
                    </div>

                    <div className="overflow-x-auto bg-bgSecondary/60 border border-borderTone rounded-2xl">
                        <table className="w-full text-left text-xs sm:text-sm">
                            <thead className="border-b border-borderTone text-[11px] uppercase tracking-wider text-textMuted">
                                <tr>
                                    <th className="px-4 py-3">Guest / Family</th>
                                    <th className="px-4 py-3">Side</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Count</th>
                                    <th className="px-4 py-3">Arrival / Note</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-borderTone/50">
                                {rows.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={5}
                                            className="px-4 py-8 text-center text-textMuted"
                                        >
                                            {loading
                                                ? 'Loading guest responses...'
                                                : 'No guest responses recorded yet.'}
                                        </td>
                                    </tr>
                                ) : (
                                    rows.map((r, idx) => (
                                        <tr key={r.id || idx}>
                                            <td className="px-4 py-3 font-medium text-textPrimary">
                                                {r.name}
                                            </td>
                                            <td className="px-4 py-3 capitalize text-textMuted">
                                                {r.side}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[11px] font-medium whitespace-nowrap ${
                                                        r.attending
                                                            ? 'bg-emerald-500/15 text-emerald-700'
                                                            : 'bg-amber-500/15 text-amber-700'
                                                    }`}
                                                >
                                                    {r.attending
                                                        ? 'Attending'
                                                        : 'Unable to Attend'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 font-semibold text-accentPrimary">
                                                {r.guests}
                                            </td>
                                            <td className="px-4 py-3 text-textMuted">
                                                {r.note || '—'}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </>
            )}

            {/* TAB 2: Manage Photos */}
            {activeTab === 'photos' && (
                <div>
                    {photos.length === 0 ? (
                        <div className="bg-bgSecondary/60 border border-borderTone rounded-2xl p-8 text-center text-sm text-textMuted">
                            {loading ? 'Loading guest photos...' : 'No guest photos uploaded yet.'}
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                            {photos.map((photo) => (
                                <div
                                    key={photo.id}
                                    className="bg-bgSecondary/70 border border-borderTone rounded-2xl overflow-hidden flex flex-col"
                                >
                                    <div className="aspect-[4/3] overflow-hidden bg-bgPrimary">
                                        <img
                                            src={photo.data_url}
                                            alt={photo.caption || 'Guest candid'}
                                            loading="lazy"
                                            decoding="async"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>

                                    <div className="p-3.5 flex flex-col gap-3 flex-1 justify-between">
                                        <div>
                                            <p className="font-serif text-sm font-semibold text-textPrimary line-clamp-2">
                                                {photo.caption || 'Candid Moment'}
                                            </p>
                                            {photo.created_at && (
                                                <p className="text-[11px] text-textMuted mt-0.5">
                                                    {new Date(photo.created_at).toLocaleString()}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => handleDownloadPhoto(photo)}
                                                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg border border-borderTone bg-bgPrimary text-xs font-medium text-textPrimary hover:border-accentPrimary transition cursor-pointer"
                                            >
                                                <Download className="w-3.5 h-3.5" />
                                                <span>Download</span>
                                            </button>

                                            <button
                                                type="button"
                                                disabled={deletingId === photo.id}
                                                onClick={() => handleDeletePhoto(photo)}
                                                className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-red-600/10 text-red-700 hover:bg-red-600/20 text-xs font-medium transition disabled:opacity-50 cursor-pointer"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                                <span>
                                                    {deletingId === photo.id ? '...' : 'Delete'}
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 3: Venue QR Card */}
            {activeTab === 'qr' && <VenueQrCard />}
        </section>
    );
}