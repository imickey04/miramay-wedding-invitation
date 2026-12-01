import { useEffect, useState } from 'react';

export default function LuxuryEffects() {
    const [scrollProgress, setScrollProgress] = useState(0);
    const [sparkles, setSparkles] = useState([]);

    // 1. Gold Thread Scroll Progress
    useEffect(() => {
        const handleScroll = () => {
            const scrollTop = window.scrollY;
            const docHeight =
                document.documentElement.scrollHeight - window.innerHeight;
            const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
            setScrollProgress(pct);
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // 2. Tap-to-Sparkle Gold Dust
    useEffect(() => {
        const handlePointerDown = (e) => {
            // Skip sparkles when interacting with form inputs
            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return;

            const batchId = Date.now() + Math.random();
            const particles = Array.from({ length: 6 }, (_, i) => {
                const angle = (Math.PI * 2 * i) / 6 + (Math.random() - 0.5) * 0.5;
                const dist = 18 + Math.random() * 24;
                return {
                    id: `${batchId}-${i}`,
                    x: e.clientX,
                    y: e.clientY,
                    dx: `${Math.cos(angle) * dist}px`,
                    dy: `${Math.sin(angle) * dist}px`,
                    size: 4 + Math.random() * 4,
                };
            });

            setSparkles((prev) => [...prev.slice(-24), ...particles]);

            setTimeout(() => {
                setSparkles((prev) =>
                    prev.filter((p) => !p.id.startsWith(`${batchId}-`))
                );
            }, 720);
        };

        window.addEventListener('pointerdown', handlePointerDown);
        return () => window.removeEventListener('pointerdown', handlePointerDown);
    }, []);

    return (
        <>
            {/* Cotton Paper Grain */}
            <div
                aria-hidden="true"
                className="cotton-paper-grain pointer-events-none fixed inset-0 z-40"
            />

            {/* Gold Thread Scroll Progress Bar */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed top-0 left-0 right-0 h-[2.5px] z-50 bg-transparent"
            >
                <div
                    style={{ width: `${scrollProgress}%` }}
                    className="h-full bg-gradient-to-r from-[#B89352] via-[#E6C987] to-[#6B232B] transition-[width] duration-75 ease-out"
                />
            </div>

            {/* Tap-to-Sparkle Gold Dust */}
            <div
                aria-hidden="true"
                className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
            >
                {sparkles.map((s) => (
                    <span
                        key={s.id}
                        style={{
                            left: `${s.x}px`,
                            top: `${s.y}px`,
                            width: `${s.size}px`,
                            height: `${s.size}px`,
                            '--dx': s.dx,
                            '--dy': s.dy,
                        }}
                        className="gold-sparkle-dot fixed rounded-full bg-gradient-to-br from-[#F7E7B4] to-[#B89352] shadow-[0_0_6px_rgba(184,147,82,0.8)]"
                    />
                ))}
            </div>
        </>
    );
}