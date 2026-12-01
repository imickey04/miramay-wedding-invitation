const ORBS = [
  { left: '8%', bottom: '6%', size: 64, dur: '9.5s', delay: '0s', drift: '18px', opacity: 0.32 },
  { left: '19%', bottom: '14%', size: 38, dur: '7.8s', delay: '1.6s', drift: '-14px', opacity: 0.4 },
  { left: '31%', bottom: '4%', size: 84, dur: '11.5s', delay: '3.2s', drift: '22px', opacity: 0.22 },
  { left: '46%', bottom: '10%', size: 46, dur: '8.6s', delay: '0.8s', drift: '-16px', opacity: 0.35 },
  { left: '61%', bottom: '2%', size: 72, dur: '10.8s', delay: '2.4s', drift: '14px', opacity: 0.26 },
  { left: '74%', bottom: '12%', size: 40, dur: '8.2s', delay: '4.1s', drift: '-20px', opacity: 0.38 },
  { left: '86%', bottom: '5%', size: 66, dur: '10.2s', delay: '1.2s', drift: '12px', opacity: 0.28 },
  { left: '93%', bottom: '16%', size: 34, dur: '7.4s', delay: '3.6s', drift: '-12px', opacity: 0.36 },
];

export default function TwilightBokeh({ count = 8, className = '' }) {
  const activeOrbs = ORBS.slice(0, count);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden z-0 ${className}`}
    >
      {activeOrbs.map((orb, idx) => (
        <span
          key={idx}
          style={{
            left: orb.left,
            bottom: orb.bottom,
            width: `${orb.size}px`,
            height: `${orb.size}px`,
            '--dur': orb.dur,
            '--delay': orb.delay,
            '--drift-x': orb.drift,
            '--max-opacity': orb.opacity,
            background:
              'radial-gradient(circle, rgba(255, 244, 210, 0.9) 0%, rgba(212, 175, 55, 0.45) 45%, transparent 72%)',
          }}
          className="animate-bokeh-float absolute rounded-full blur-[6px] will-change-transform"
        />
      ))}
    </div>
  );
}