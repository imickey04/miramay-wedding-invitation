import { useRef, useState } from 'react';
import { Camera, CheckCircle2, ImagePlus, Loader2, Sparkles } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { compressImage } from '../utils/imageCompressor';
import { supabase } from '../lib/supabase';

const MAX_BATCH = 10;

export default function UploadCandidPage() {
  const { lang, setLang } = useLanguage();
  const fileInputRef = useRef(null);

  const [caption, setCaption] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState({ current: 0, total: 0 });
  const [errorMsg, setErrorMsg] = useState('');
  const [uploadedPhotos, setUploadedPhotos] = useState([]);

  const handleUpload = async (e) => {
    const rawFiles = Array.from(e.target.files || []);
    const imageFiles = rawFiles.filter((f) => f.type.startsWith('image/')).slice(0, MAX_BATCH);

    if (imageFiles.length === 0 || uploading) return;

    setErrorMsg('');
    setUploading(true);
    setUploadProgress({ current: 0, total: imageFiles.length });

    const cleanCaption =
      caption.trim() || (lang === 'gu' ? 'કેન્ડિડ પળ' : 'Candid Moment');

    try {
      const newlyUploaded = [];

      for (let i = 0; i < imageFiles.length; i++) {
        setUploadProgress({ current: i + 1, total: imageFiles.length });
        const file = imageFiles[i];

        const compressedDataUrl = await compressImage(file, 900, 0.75);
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

        if (error) throw error;

        if (data) {
          newlyUploaded.push({
            id: data.id,
            dataUrl: data.data_url,
            caption: data.caption,
          });
        }
      }

      setUploadedPhotos((prev) => [...newlyUploaded, ...prev]);
      setCaption('');
      e.target.value = '';
    } catch (err) {
      console.error('Photo upload failed:', err);
      setErrorMsg(
        lang === 'gu'
          ? 'ફોટો અપલોડ કરવામાં સમસ્યા આવી. કૃપા કરીને ફરી પ્રયાસ કરો.'
          : 'Something went wrong while uploading. Please try again.'
      );
    } finally {
      setUploading(false);
      setUploadProgress({ current: 0, total: 0 });
    }
  };

  return (
    <div className="min-h-screen bg-bgPrimary text-textPrimary font-sans flex flex-col">
      {/* Minimal Header */}
      <header className="w-full border-b border-borderTone bg-bgSecondary/80 backdrop-blur-md px-5 py-3.5">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          <span className="font-serif text-xl tracking-[0.14em] text-accentPrimary">
            Mira<span className="text-accentSecondary">May</span>
          </span>

          {setLang && (
            <button
              type="button"
              onClick={() => setLang(lang === 'gu' ? 'en' : 'gu')}
              className="px-3.5 py-1 rounded-full bg-accentPrimary text-bgPrimary text-xs font-medium cursor-pointer hover:opacity-95 transition"
            >
              {lang === 'gu' ? 'English' : 'ગુજરાતી'}
            </button>
          )}
        </div>
      </header>

      {/* Main Upload Card */}
      <main className="flex-1 max-w-xl w-full mx-auto px-5 py-10">
        <div className="text-center mb-8">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-accentSecondary mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            {lang === 'gu' ? 'મયંક અને મિરાલી • લગ્નોત્સવ' : 'Mayank & Mirali • Wedding'}
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-accentPrimary">
            {lang === 'gu' ? 'કેન્ડિડ પળો શેર કરો' : 'Share Your Candid Moments'}
          </h1>
          <p className="text-sm text-textMuted mt-2">
            {lang === 'gu'
              ? 'તમારા કેમેરામાં કેદ થયેલી સુંદર યાદો અહીં અપલોડ કરો — તે સીધી અમારી વેડિંગ વોલ પર દેખાશે.'
              : 'Upload your favorite snapshots from the celebrations — they will appear live on our wedding photo wall.'}
          </p>
        </div>

        <div className="bg-bgSecondary/80 border border-borderTone rounded-3xl p-5 sm:p-7 shadow-sm space-y-5">
          {/* Caption Input */}
          <div>
            <label className="block text-xs uppercase tracking-wider text-textMuted mb-1.5">
              {lang === 'gu' ? 'કેપ્શન / તમારું નામ (વૈકલ્પિક)' : 'Caption / Your Name (Optional)'}
            </label>
            <input
              type="text"
              maxLength={80}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              disabled={uploading}
              placeholder={
                lang === 'gu'
                  ? 'દા.ત., ગરબાની રમઝટ — રાહુલ'
                  : 'e.g., Garba night vibes — Rahul'
              }
              className="w-full px-4 py-3 rounded-xl bg-bgPrimary border border-borderTone text-sm text-textPrimary focus:outline-none focus:border-accentPrimary disabled:opacity-60"
            />
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleUpload}
            className="hidden"
          />

          {/* Tap-to-Upload Zone */}
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-10 px-4 rounded-2xl border-2 border-dashed border-accentSecondary/50 bg-bgPrimary/70 hover:border-accentPrimary hover:bg-bgPrimary transition flex flex-col items-center justify-center gap-3 cursor-pointer disabled:opacity-60"
          >
            {uploading ? (
              <>
                <Loader2 className="w-8 h-8 text-accentPrimary animate-spin" />
                <p className="text-sm font-medium text-textPrimary">
                  {lang === 'gu'
                    ? `અપલોડ થઈ રહ્યું છે (${uploadProgress.current}/${uploadProgress.total})...`
                    : `Uploading photo ${uploadProgress.current} of ${uploadProgress.total}...`}
                </p>
              </>
            ) : (
              <>
                <div className="w-12 h-12 rounded-full bg-accentPrimary/10 border border-accentSecondary/40 flex items-center justify-center">
                  <ImagePlus className="w-6 h-6 text-accentPrimary" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-accentPrimary">
                    {lang === 'gu' ? 'ફોટા પસંદ કરવા અહીં ટચ કરો' : 'Tap to Select Photos'}
                  </p>
                  <p className="text-xs text-textMuted mt-1">
                    {lang === 'gu'
                      ? `એકસાથે વધુમાં વધુ ${MAX_BATCH} ફોટા અપલોડ કરી શકાય છે`
                      : `Select up to ${MAX_BATCH} photos at once`}
                  </p>
                </div>
              </>
            )}
          </button>

          {errorMsg && (
            <p className="text-xs text-red-600 text-center font-medium">{errorMsg}</p>
          )}
        </div>

        {/* Uploaded Confirmation Feed */}
        {uploadedPhotos.length > 0 && (
          <div className="mt-8 space-y-4">
            <div className="flex items-center justify-center gap-2 text-emerald-700 text-sm font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {lang === 'gu'
                  ? `${uploadedPhotos.length} ફોટા સફળતાપૂર્વક અપલોડ થયા!`
                  : `${uploadedPhotos.length} photo${uploadedPhotos.length > 1 ? 's' : ''} added to the wedding wall!`}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {uploadedPhotos.map((photo) => (
                <figure
                  key={photo.id}
                  className="bg-bgSecondary/60 rounded-xl border border-borderTone overflow-hidden"
                >
                  <div className="aspect-square overflow-hidden bg-bgPrimary/50">
                    <img
                      src={photo.dataUrl}
                      alt={photo.caption}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <figcaption className="p-2 text-xs text-textPrimary truncate text-center">
                    {photo.caption}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="py-6 text-center text-[11px] text-textMuted/70">
        <Camera className="w-3.5 h-3.5 inline-block mr-1 -mt-0.5 text-accentSecondary" />
        MiraMay • January 19–20, 2027
      </footer>
    </div>
  );
}