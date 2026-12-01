export function PaperGrainOverlay() {
  return (
    <svg
      className="pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.03]"
      aria-hidden="true"
    >
      <filter id="kankotri-paper-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="3" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#kankotri-paper-grain)" />
    </svg>
  );
}

export function GaneshLotusCrest() {
  return (
    <div className="mb-4 text-accentSecondary" aria-hidden="true">
      <svg className="w-24 h-20 mx-auto" viewBox="0 0 140 120" fill="none">
        <path d="M25 96C25 56 44 26 70 16C96 26 115 56 115 96" stroke="currentColor" strokeWidth="1" opacity="0.55" />
        <circle cx="70" cy="26" r="2.2" className="fill-accentPrimary" />
        <path d="M70 34C70 34 61 48 61 60C61 66.5 65 71 70 71C75 71 79 66.5 79 60C79 48 70 34 70 34Z" stroke="currentColor" strokeWidth="1.3" />
        <path d="M70 71C61 71 52 63 48 51C56 52 63 58 65 65" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M70 71C79 71 88 63 92 51C84 52 77 58 75 65" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M70 46C67 52 68 59 73 61C75.5 62 75 65.5 72 66" className="stroke-accentPrimary" strokeWidth="1.2" strokeLinecap="round" />
        <line x1="32" y1="88" x2="60" y2="88" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        <line x1="80" y1="88" x2="108" y2="88" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        <rect x="66.5" y="84.5" width="7" height="7" transform="rotate(45 70 88)" className="stroke-accentPrimary" strokeWidth="1.1" />
      </svg>
    </div>
  );
}

export function ToranMotif() {
  return (
    <div className="w-full max-w-xl mx-auto mb-6" aria-hidden="true">
      <svg className="w-full h-12" viewBox="0 0 600 60" fill="none">
        <path d="M20 12 Q115 44 210 12 Q300 48 390 12 Q485 44 580 12" className="stroke-accentSecondary" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M20 12 Q115 28 210 12 Q300 32 390 12 Q485 28 580 12" className="stroke-accentPrimary" strokeWidth="0.9" strokeLinecap="round" opacity="0.7" />
        <path d="M115 30 L115 46 M210 12 L210 26 M300 32 L300 50 M390 12 L390 26 M485 30 L485 46" className="stroke-accentSecondary" strokeWidth="1" strokeLinecap="round" />
        <circle cx="300" cy="53" r="2.5" className="fill-accentPrimary" />
        <circle cx="115" cy="49" r="2" className="fill-accentSecondary" />
        <circle cx="485" cy="49" r="2" className="fill-accentSecondary" />
      </svg>
    </div>
  );
}

export function LotusDivider() {
  return (
    <div className="flex justify-center mb-6" aria-hidden="true">
      <svg className="w-40 h-12" viewBox="0 0 200 64" fill="none">
        <path d="M12 46 L72 46 M128 46 L188 46" className="stroke-accentSecondary" strokeWidth="1" opacity="0.7" />
        <path d="M100 10 C100 10 91 26 91 37 C91 42.5 95 46 100 46 C105 46 109 42.5 109 37 C109 26 100 10 100 10 Z" className="stroke-accentSecondary" strokeWidth="1.3" />
        <path d="M100 46 C91 46 82 39 78 28 C86 29 92 35 94 41" className="stroke-accentPrimary" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M100 46 C109 46 118 39 122 28 C114 29 108 35 106 41" className="stroke-accentPrimary" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function MandapMotif() {
  return (
    <div className="flex justify-center mb-6" aria-hidden="true">
      <svg className="w-44 h-16" viewBox="0 0 220 90" fill="none">
        <path d="M110 8 L110 18 M60 36 Q110 8 160 36" className="stroke-accentSecondary" strokeWidth="1.3" strokeLinecap="round" />
        <path d="M44 36 L176 36" className="stroke-accentPrimary" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M58 36 Q84 50 110 36 Q136 50 162 36" className="stroke-accentSecondary" strokeWidth="1" strokeLinecap="round" />
        <path d="M58 36 L58 78 M162 36 L162 78" className="stroke-accentSecondary" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M98 78 L104 68 L116 68 L122 78" className="stroke-accentPrimary" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M30 78 L190 78" className="stroke-accentSecondary" strokeWidth="1" opacity="0.75" />
      </svg>
    </div>
  );
}