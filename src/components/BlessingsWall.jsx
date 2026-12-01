import { Heart, ImagePlus, Send, X } from 'lucide-react';
import { INITIAL_BLESSINGS } from '../config/weddingData';
import { useLanguage } from '../context/LanguageContext';
import { compressImage } from '../utils/imageCompressor';
import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { launchGoldConfetti } from '../utils/confetti';

const BLESSINGS_KEY = 'mm_wedding_blessings_v1';

export default function BlessingsWall({ initialGuestName }) {
  const { t } = useLanguage();

  const [blessings, setBlessings] = useState(() => {
    try {
      const raw = localStorage.getItem(BLESSINGS_KEY);
      return raw ? JSON.parse(raw) : INITIAL_BLESSINGS;
    } catch {
      return INITIAL_BLESSINGS;
    }
  });

  useEffect(() => {
    if (!supabase) return;
    supabase
      .from('blessings')
      .select('id, name, relation, message, photo, created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data && data.length > 0) {
          setBlessings(data);
        }
      });
  }, []);

  const [name, setName] = useState(initialGuestName || '');
  const [relation, setRelation] = useState('');
  const [message, setMessage] = useState('');
  const [photo, setPhoto] = useState(null);
  const fileRef = useRef(null);

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImage(file, 500, 0.75);
      setPhoto(compressed);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;

    const entry = {
      name: name.trim(),
      relation: relation.trim(),
      message: message.trim(),
      photo,
    };

    if (supabase) {
      const { data, error } = await supabase
        .from('blessings')
        .insert([entry])
        .select('id, name, relation, message, photo, created_at')
        .single();

      if (!error && data) {
        setBlessings((prev) => [data, ...prev]);
      }
    } else {
      const localEntry = {
        ...entry,
        id: `b-${Date.now()}`,
        createdAt: new Date().toLocaleDateString(),
      };
      setBlessings((prev) => {
        const updated = [localEntry, ...prev];
        try {
          localStorage.setItem(BLESSINGS_KEY, JSON.stringify(updated));
        } catch {}
        return updated;
      });
    }

    setMessage('');
    setRelation('');
    setPhoto(null);
    launchGoldConfetti();
  };

  return (
    <section id="blessings" className="max-w-3xl mx-auto px-5 py-12 border-t border-borderTone">
      <h2 className="font-serif text-3xl font-bold text-accentPrimary text-center mb-2">
        {t.blessingsHeading}
      </h2>
      <p className="text-sm text-textMuted text-center mb-8">{t.blessingsSubtitle}</p>

      {/* Post Blessing Form */}
      <form
        onSubmit={handlePost}
        className="bg-bgSecondary/70 border border-borderTone rounded-2xl p-5 space-y-3.5 max-w-lg mx-auto mb-10"
      >
        <div className="grid sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            maxLength={45}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.yourNameLabel}
            className="w-full px-3.5 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm text-textPrimary focus:outline-none focus:border-accentPrimary"
          />
          <input
            type="text"
            maxLength={35}
            value={relation}
            onChange={(e) => setRelation(e.target.value)}
            placeholder={t.relationPlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm text-textPrimary focus:outline-none focus:border-accentPrimary"
          />
        </div>

        <textarea
          rows={3}
          required
          maxLength={280}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={t.blessingPlaceholder}
          className="w-full px-3.5 py-2.5 rounded-xl bg-bgPrimary border border-borderTone text-sm text-textPrimary focus:outline-none focus:border-accentPrimary"
        />

        {photo && (
          <div className="relative inline-block">
            <img
              src={photo}
              alt="Preview"
              className="h-20 w-20 object-cover rounded-xl border border-borderTone"
            />
            <button
              type="button"
              onClick={() => setPhoto(null)}
              className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-accentPrimary text-bgPrimary flex items-center justify-center cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoSelect}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-borderTone bg-bgPrimary text-xs font-medium text-textPrimary hover:border-accentPrimary transition cursor-pointer"
          >
            <ImagePlus className="w-4 h-4 text-accentPrimary" />
            <span>{t.addPhotoOptional}</span>
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-accentPrimary text-bgPrimary text-xs font-medium shadow-xs hover:opacity-95 transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{t.postBlessing}</span>
          </button>
        </div>
      </form>

      {/* Blessings Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        {blessings.map((item) => (
          <article
            key={item.id}
            className="bg-bgSecondary/60 border border-borderTone rounded-2xl p-5 flex flex-col justify-between"
          >
            <div>
              {item.photo && (
                <img
                  src={item.photo}
                  alt={item.name}
                  className="w-full h-44 object-cover rounded-xl mb-3.5 border border-borderTone/50"
                />
              )}
              <p className="text-sm text-textPrimary leading-relaxed italic">
                "{item.message}"
              </p>
            </div>

            <div className="mt-4 pt-3 border-t border-borderTone/50 flex items-center justify-between">
              <div>
                <p className="font-serif text-base font-bold text-accentPrimary">
                  {item.name}
                </p>
                {item.relation && (
                  <p className="text-[11px] text-textMuted">{item.relation}</p>
                )}
              </div>
              <Heart className="w-4 h-4 text-accentSecondary fill-accentSecondary/30" />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}