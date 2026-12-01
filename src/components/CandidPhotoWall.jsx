import { useEffect, useRef, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, Loader2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { compressImage } from '../utils/imageCompressor';
import { supabase } from '../lib/supabase';

const PHOTO_STORAGE_KEY = 'miramay_candid_photos_v1';
const MAX_BATCH = 10;

const ART_CARDS = [
  {
    id: 'art-1',
    title: { en: 'The Engagement — May 8, 2026', gu: 'સગાઈની યાદગાર પળ — ૮ મે, ૨૦૨૬' },
    sub: { en: 'Junagadh • Rings & Promises', gu: 'જૂનાગઢ • બે પરિવારોનો સ્નેહમિલન' },
    art: (
      <svg className="w-full h-full" viewBox="0 0 320 220" fill="none">
        <rect width="320" height="220" className="fill-bgSecondary" />
        <rect x="14" y="14" width="292" height="192" rx="10" className="stroke-accentSecondary" strokeOpacity="0.35" />
        <circle cx="144" cy="108" r="34" className="stroke-accentSecondary" strokeWidth="1.6" />
        <circle cx="176" cy="108" r="34" className="stroke-accentPrimary" strokeWidth="1.6" />
        <circle cx="160" cy="70" r="3" className="fill-accentPrimary" />
      </svg>
    ),
  },
  {
    id: 'art-2',
    title: { en: 'Raas-Garba Nights', gu: 'રાસ-ગરબાની રમઝટ' },
    sub: { en: 'Folk melodies under winter stars', gu: 'શિયાળાની સાંજે લોકસંગીત અને દાંડિયા' },
    art: (
      <svg className="w-full h-full" viewBox="0 0 320 220" fill="none">
        <rect width="320" height="220" className="fill-bgSecondary" />
        <rect x="14" y="14" width="292" height="192" rx="10" className="stroke-accentSecondary" strokeOpacity="0.35" />
        <line x1="120" y1="68" x2="200" y2="148" className="stroke-accentPrimary" strokeWidth="2" strokeLinecap="round" />
        <line x1="200" y1="68" x2="120" y2="148" className="stroke-accentSecondary" strokeWidth="2" strokeLinecap="round" />
        <circle cx="160" cy="48" r="2.5" className="fill-accentSecondary" />
      </svg>
    ),
  },
  {
    id: 'art-3',
    title: { en: 'Sacred Hast Melap', gu: 'પવિત્ર હસ્તમેળાપ' },
    sub: { en: 'January 20, 2027 • Beginning Forever', gu: '૨૦ જાન્યુઆરી, ૨૦૨૭ • જીવનભરનો સાથ' },
    art: (
      <svg className="w-full h-full" viewBox="0 0 320 220" fill="none">
        <rect width="320" height="220" className="fill-bgSecondary" />
        <rect x="14" y="14" width="292" height="192" rx="10" className="stroke-accentSecondary" strokeOpacity="0.35" />
        <path d="M160 56 C160 56 144 82 144 102 C144 112 151 118 160 118 C169 118 176 112 176 102 C176 82 160 56 160 56 Z" className="stroke-accentSecondary" strokeWidth="1.5" />
        <path d="M160 118 C144 118 128 106 122 86 C136 88 148 98 151 108" className="stroke-accentPrimary" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M160 118 C176 118 192 106 198 86 C184 88 172 98 169 108" className="stroke-accentPrimary" strokeWidth="1.3" strokeLinecap="round" />
      </svg>
    ),
  },
];

export default function CandidPhotoWall() {
  const { lang, t } = useLanguage();
  const fileInputRef = useRef(null);
  const scrollRef = useRef(null);

  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [photos, setPhotos] = useState(() => {
    try {
      const raw = localStorage.getItem(PHOTO_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Load live photos from Supabase on mount
  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('candid_photos')
      .select('id, data_url, caption')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) {
          setPhotos(
            data.map((row) => ({
              id: row.id,
              dataUrl: row.data_url,
              caption: row.caption,
            }))
          );
        }
      });
  }, []);

  // Lightbox keyboard navigation (Escape, Left, Right)
  useEffect(() => {
    if (selectedIndex === null) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedIndex(null);
      if (e.key === 'ArrowRight') {
        setSelectedIndex((prev) => (prev + 1) % photos.length);
      }
      if (e.key === 'ArrowLeft') {
        setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedIndex, photos.length]);

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []).slice(0, MAX_BATCH);
    if (files.length === 0 || uploading) return;

    setUploading(true);
    setUploadProgress({ current: 0, total: files.length });

    const cleanCaption =
      caption.trim() || (lang === 'gu' ? 'કેન્ડિડ પળ' : 'Candid Moment');

    try {
      for (let i = 0; i < files.length; i++) {
        setUploadProgress({ current: i + 1, total: files.length });
        const file = files[i];

        const compressedDataUrl = await compressImage(file, 900, 0.75);

        if (supabase) {
          const blob = await (await fetch(compressedDataUrl)).blob();
          const fileName = `candid-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}.jpg`;

          const { error: uploadError } = await supabase.storage
            .from('wedding-photos')
            .upload(fileName, blob, { contentType: 'image/jpeg' });

          if (uploadError) throw uploadError;

          const { data: urlData } = supabase.storage
            .from('wedding-photos')
            .getPublicUrl(fileName);

          const { data, error } = await supabase
            .from('candid_photos')
            .insert([{ data_url: urlData.publicUrl, caption: cleanCaption }])
            .select('id, data_url, caption')
            .single();

          if (!error && data) {
            setPhotos((prev) => [
              { id: data.id, dataUrl: data.data_url, caption: data.caption },
              ...prev,
            ]);
          }
        } else {
          const newPhoto = {
            id: `p-${Date.now()}-${i}`,
            dataUrl: compressedDataUrl,
            caption: cleanCaption,
          };
          setPhotos((prev) => {
            const updated = [newPhoto, ...prev];
            try {
              localStorage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(updated));
            } catch {}
            return updated;
          });
        }
      }

      setCaption('');
      e.target.value = '';
    } catch (err) {
      console.error('Photo upload failed:', err);
    } finally {
      setUploading(false);
      setUploadProgress({ current: 0, total: 0 });
    }
  };

  const scrollGallery = (direction) => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -320 : 320,
      behavior: 'smooth',
    });
  };

  // Automatically drop the last placeholder card for each uploaded photo
  const visiblePlaceholders = ART_CARDS.slice(0, Math.max(0, 3 - photos.length));
  const useSideScroll = photos.length > 3;
  const selectedPhoto = selectedIndex !== null ? photos[selectedIndex] : null;

  return (
    <section id="photos" className="max-w-4xl mx-auto px-5 py-12 border-t border-borderTone">
      <h2 className="font-serif text-3xl font-bold text-accentPrimary text-center mb-2">
        {t.photosHeading}
      </h2>
      <p className="text-sm text-textMuted text-center mb-8">{t.photosSubtitle}</p>

      {/* Upload Bar */}
      <div className="bg-bgSecondary/70 border border-borderTone rounded-2xl p-4 mb-8 max-w-2xl mx-auto flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          maxLength={80}
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder={t.photoCaptionPlaceholder}
          disabled={uploading}
          className="flex-1 px-4 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm text-textPrimary focus:outline-none focus:border-accentPrimary disabled:opacity-60"
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleUpload}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-accentPrimary text-bgPrimary text-xs font-medium hover:opacity-95 transition cursor-pointer shrink-0 disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>
                {lang === 'gu'
                  ? `અપલોડ ${uploadProgress.current}/${uploadProgress.total}...`
                  : `Uploading ${uploadProgress.current}/${uploadProgress.total}...`}
              </span>
            </>
          ) : (
            <>
              <Camera className="w-4 h-4" />
              <span>{t.sharePhotoBtn}</span>
            </>
          )}
        </button>
      </div>

      {/* Gallery: Horizontal Side-Scroll when > 3 photos, otherwise 3-col Grid */}
      {useSideScroll ? (
        <div className="relative">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-textMuted">
              {photos.length} {lang === 'gu' ? 'ફોટા • સ્વાઇપ કરો' : 'photos • swipe or scroll'}
            </span>
            <div className="hidden sm:flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollGallery('left')}
                aria-label="Scroll left"
                className="w-8 h-8 rounded-full border border-borderTone bg-bgSecondary flex items-center justify-center text-accentPrimary hover:border-accentPrimary transition cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollGallery('right')}
                aria-label="Scroll right"
                className="w-8 h-8 rounded-full border border-borderTone bg-bgSecondary flex items-center justify-center text-accentPrimary hover:border-accentPrimary transition cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4 scroll-smooth"
          >
            {photos.map((photo, idx) => (
              <figure
                key={photo.id}
                onClick={() => setSelectedIndex(idx)}
                className="w-[82vw] sm:w-[290px] shrink-0 snap-start bg-bgSecondary/60 rounded-2xl border border-borderTone overflow-hidden shadow-xs hover:-translate-y-1 hover:shadow-md transition-all duration-300 cursor-pointer"
              >
                <div className="aspect-[4/3] overflow-hidden bg-bgPrimary/50">
                  <img
                    src={photo.dataUrl}
                    alt={photo.caption}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="p-3.5 font-serif text-base text-textPrimary truncate">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {photos.map((photo, idx) => (
            <figure
              key={photo.id}
              onClick={() => setSelectedIndex(idx)}
              className="bg-bgSecondary/60 rounded-2xl border border-borderTone overflow-hidden shadow-xs hover:-translate-y-1 hover:shadow-md transition-all duration-300 cursor-pointer"
            >
              <div className="aspect-[4/3] overflow-hidden bg-bgPrimary/50">
                <img
                  src={photo.dataUrl}
                  alt={photo.caption}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="p-3.5 font-serif text-base text-textPrimary">
                {photo.caption}
              </figcaption>
            </figure>
          ))}

          {visiblePlaceholders.map((card) => (
            <figure
              key={card.id}
              className="bg-bgSecondary/60 rounded-2xl border border-borderTone overflow-hidden shadow-xs opacity-85"
            >
              <div className="aspect-[4/3] overflow-hidden">{card.art}</div>
              <figcaption className="p-3.5">
                <p className="font-serif text-base font-semibold text-textPrimary">
                  {card.title[lang]}
                </p>
                <p className="text-xs text-textMuted mt-0.5">{card.sub[lang]}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}

      {/* Full-Screen Photo Lightbox Modal */}
      {selectedPhoto && (
        <div
          onClick={() => setSelectedIndex(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <button
            type="button"
            onClick={() => setSelectedIndex(null)}
            aria-label="Close photo"
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex((prev) => (prev - 1 + photos.length) % photos.length);
                }}
                aria-label="Previous photo"
                className="absolute left-3 sm:left-6 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedIndex((prev) => (prev + 1) % photos.length);
                }}
                aria-label="Next photo"
                className="absolute right-3 sm:right-6 w-10 h-10 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-3xl w-full flex flex-col items-center"
          >
            <img
              src={selectedPhoto.dataUrl}
              alt={selectedPhoto.caption}
              className="max-h-[78vh] w-auto rounded-2xl shadow-2xl border border-white/15"
            />
            <p className="mt-4 font-serif text-lg text-white/95 text-center">
              {selectedPhoto.caption}
            </p>
            <p className="text-xs text-white/60 mt-1">
              {selectedIndex + 1} / {photos.length}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}