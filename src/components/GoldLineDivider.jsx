import { useEffect, useRef, useState } from 'react';

export default function GoldLineDivider({ variant = 'lotus', className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`w-full max-w-md mx-auto px-6 py-4 flex items-center justify-center ${
        visible ? 'gold-draw-active' : ''
      } ${className}`}
    >
      {variant === 'arch' ? (
        /* Minimalist Jharokha Arch Divider */
        <svg
          viewBox="0 0 320 44"
          fill="none"
          className="w-full h-11 overflow-visible"
        >
          {/* Left & Right Gold Threads */}
          <path
            d="M 10 30 L 116 30"
            pathLength="1"
            stroke="#B89352"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="gold-draw-path"
          />
          <path
            d="M 310 30 L 204 30"
            pathLength="1"
            stroke="#B89352"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="gold-draw-path"
          />

          {/* Outer Jharokha Arch */}
          <path
            d="M 122 30 C 122 18, 134 15, 142 15 C 147 8, 154 5, 160 4 C 166 5, 173 8, 178 15 C 186 15, 198 18, 198 30"
            pathLength="1"
            stroke="#B89352"
            strokeWidth="1.4"
            strokeLinecap="round"
            className="gold-draw-path gold-draw-delay-1"
          />

          {/* Inner Delicate Arch */}
          <path
            d="M 134 30 C 134 21, 144 19, 150 18 C 154 13, 157 11, 160 10 C 163 11, 166 13, 170 18 C 176 19, 186 21, 186 30"
            pathLength="1"
            stroke="#B89352"
            strokeOpacity="0.55"
            strokeWidth="1"
            strokeLinecap="round"
            className="gold-draw-path gold-draw-delay-2"
          />

          {/* Center Maroon & Gold Accent */}
          <circle cx="160" cy="24" r="2.6" fill="#6B232B" className="gold-draw-dot" />
          <circle cx="116" cy="30" r="1.8" fill="#B89352" className="gold-draw-dot" />
          <circle cx="204" cy="30" r="1.8" fill="#B89352" className="gold-draw-dot" />
        </svg>
      ) : (
        /* Minimalist Lotus Divider */
        <svg
          viewBox="0 0 320 44"
          fill="none"
          className="w-full h-11 overflow-visible"
        >
          {/* Left & Right Gold Threads */}
          <path
            d="M 10 24 L 122 24"
            pathLength="1"
            stroke="#B89352"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="gold-draw-path"
          />
          <path
            d="M 310 24 L 198 24"
            pathLength="1"
            stroke="#B89352"
            strokeWidth="1.2"
            strokeLinecap="round"
            className="gold-draw-path"
          />

          {/* Center Lotus Petal */}
          <path
            d="M 160 6 C 168 15, 168 25, 160 32 C 152 25, 152 15, 160 6 Z"
            pathLength="1"
            stroke="#B89352"
            strokeWidth="1.4"
            strokeLinejoin="round"
            className="gold-draw-path gold-draw-delay-1"
          />

          {/* Side Lotus Petals */}
          <path
            d="M 157 31 C 145 27, 138 19, 141 13 C 148 15, 154 22, 157 31 Z"
            pathLength="1"
            stroke="#B89352"
            strokeWidth="1.2"
            strokeLinejoin="round"
            className="gold-draw-path gold-draw-delay-2"
          />
          <path
            d="M 163 31 C 175 27, 182 19, 179 13 C 172 15, 166 22, 163 31 Z"
            pathLength="1"
            stroke="#B89352"
            strokeWidth="1.2"
            strokeLinejoin="round"
            className="gold-draw-path gold-draw-delay-2"
          />

          {/* Subtle Diamond Accents */}
          <path
            d="M 160 36 L 163 39 L 160 42 L 157 39 Z"
            fill="#6B232B"
            className="gold-draw-dot"
          />
          <circle cx="122" cy="24" r="1.8" fill="#B89352" className="gold-draw-dot" />
          <circle cx="198" cy="24" r="1.8" fill="#B89352" className="gold-draw-dot" />
        </svg>
      )}
    </div>
  );
}