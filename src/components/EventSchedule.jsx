import { useMemo } from 'react';
import { CalendarPlus, MapPin, Download } from 'lucide-react';
import { EVENTS_DATA } from '../config/weddingData';
import { useLanguage } from '../context/LanguageContext';
import { downloadEventICS } from '../utils/calendarHelper';
import { MandapMotif } from './DecorativeMotifs';
import RevealOnScroll from './RevealOnScroll';
import { downloadIcsFile, getGoogleCalendarUrl } from '../utils/calendar';

function getDayMeta(event) {
    const rawDay = `${event.day || ''} ${event.dayLabel?.en || ''} ${event.dayLabel?.gu || ''}`;

    if (event.day === 1 || /19|૧૯|day\s*1|day\s*one/i.test(rawDay)) {
        return {
            key: 'day-1',
            order: 1,
            label: { en: 'Day One', gu: 'દિવસ ૧' },
            date: {
                en: 'Tuesday, January 19, 2027',
                gu: 'મંગળવાર, ૧૯ જાન્યુઆરી, ૨૦૨૭',
            },
        };
    }

    if (event.day === 2 || /20|૨૦|day\s*2|day\s*two/i.test(rawDay)) {
        return {
            key: 'day-2',
            order: 2,
            label: { en: 'Day Two', gu: 'દિવસ ૨' },
            date: {
                en: 'Wednesday, January 20, 2027',
                gu: 'બુધવાર, ૨૦ જાન્યુઆરી, ૨૦૨૭',
            },
        };
    }

    return {
        key: event.dayLabel?.en || 'other',
        order: 3,
        label: {
            en: event.dayLabel?.en || 'Celebration',
            gu: event.dayLabel?.gu || 'ઉજવણી',
        },
        date: { en: '', gu: '' },
    };
}

export default function EventSchedule({ side, allowedEvents }) {
    const { lang, t } = useLanguage();

    const groupedDays = useMemo(() => {
        const visibleEvents = EVENTS_DATA.filter((event) => {
            const matchesSide = event.side === 'all' || event.side === side;
            if (!matchesSide) return false;
            if (Array.isArray(allowedEvents)) {
                return allowedEvents.includes(event.id);
            }
            return true;
        });

        const groupsMap = new Map();
        visibleEvents.forEach((event) => {
            const meta = getDayMeta(event);
            if (!groupsMap.has(meta.key)) {
                groupsMap.set(meta.key, { ...meta, events: [] });
            }
            groupsMap.get(meta.key).events.push(event);
        });

        return Array.from(groupsMap.values()).sort((a, b) => a.order - b.order);
    }, [side, allowedEvents]);

    if (groupedDays.length === 0) return null;

    return (
        <section id="events" className="max-w-5xl mx-auto px-5 py-14 border-t border-borderTone">
            <MandapMotif />
            <h2 className="font-serif text-3xl font-bold text-accentPrimary text-center mb-6">
                {t.eventsHeading}
            </h2>

            {/* One-Tap Save the Date Bar */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 mb-12">
                <a
                    href={getGoogleCalendarUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accentPrimary text-bgPrimary text-xs font-medium shadow-xs hover:opacity-95 transition"
                >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>{t.addToCalendar}</span>
                </a>

                <button
                    type="button"
                    onClick={() => downloadIcsFile()}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-borderTone bg-bgSecondary text-xs font-medium text-textPrimary hover:border-accentPrimary transition cursor-pointer"
                >
                    <Download className="w-3.5 h-3.5" />
                    <span>{t.downloadIcs}</span>
                </button>
            </div>

            {/* Day-Wise Groups */}
            <div className="space-y-12">
                {groupedDays.map((group) => {
                    const count = group.events.length;
                    const gridClass =
                        count === 1
                            ? 'grid-cols-1 max-w-md mx-auto'
                            : count === 2
                                ? 'grid-cols-1 md:grid-cols-2'
                                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3';

                    return (
                        <div key={group.key}>
                            {/* Day Header Row */}
                            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-6 border-b border-borderTone/70">
                                <span className="text-xs font-semibold uppercase tracking-[0.22em] text-accentPrimary">
                                    {group.label[lang]}
                                </span>
                                {group.date[lang] && (
                                    <span className="font-serif text-base sm:text-lg text-textMuted">
                                        {group.date[lang]}
                                    </span>
                                )}
                            </div>

                            {/* Equal-Height Cards Grid */}
                            <div className={`grid gap-6 items-stretch ${gridClass}`}>
                                {group.events.map((event, idx) => {
                                    const categoryLabel =
                                        event.category?.[lang] || event.dayLabel?.[lang];
                                    const descriptionText = event.description?.[lang];
                                    const dressPaletteText =
                                        event.paletteText?.[lang] || event.attire?.[lang];

                                    return (
                                        <RevealOnScroll
                                            key={event.id}
                                            delay={idx * 100}
                                            className="h-full"
                                        >
                                            <article className="h-full bg-bgSecondary/65 border border-borderTone rounded-2xl p-6 flex flex-col justify-between shadow-xs">
                                                {/* Top Content: Category, Time Pill, Title & Description */}
                                                <div>
                                                    <div className="flex items-center justify-between gap-2 mb-4">
                                                        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accentSecondary">
                                                            {categoryLabel}
                                                        </span>
                                                        <span className="px-3 py-1 rounded-full bg-bgPrimary border border-borderTone/80 text-[11px] font-medium text-textPrimary whitespace-nowrap">
                                                            {event.timeLabel[lang]}
                                                        </span>
                                                    </div>

                                                    <h3 className="font-serif text-2xl font-normal text-textPrimary leading-snug mb-3">
                                                        {event.title[lang]}
                                                    </h3>

                                                    {descriptionText && (
                                                        <p className="text-sm text-textMuted leading-relaxed">
                                                            {descriptionText}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Bottom Pinned Block: Venue, Dress Palette & Stacked Buttons */}
                                                <div className="mt-6 pt-5 border-t border-borderTone/60">
                                                    <p className="flex items-start gap-2 text-xs text-textMuted leading-relaxed mb-3.5">
                                                        <MapPin className="w-3.5 h-3.5 text-accentSecondary shrink-0 mt-0.5" />
                                                        <span>{event.venue[lang]}</span>
                                                    </p>

                                                    {(dressPaletteText || event.swatches?.length > 0) && (
                                                        <div className="mb-5">
                                                            <div className="flex items-center gap-2 flex-wrap">
                                                                <span className="text-[10px] uppercase tracking-[0.16em] text-textMuted font-medium">
                                                                    {lang === 'gu'
                                                                        ? 'ડ્રેસ પેલેટ:'
                                                                        : 'Dress Palette:'}
                                                                </span>
                                                                {event.swatches?.length > 0 && (
                                                                    <div className="flex items-center gap-1.5">
                                                                        {event.swatches.map((hex) => (
                                                                            <span
                                                                                key={hex}
                                                                                style={{
                                                                                    backgroundColor:
                                                                                        hex,
                                                                                }}
                                                                                className="w-3.5 h-3.5 rounded-full border border-textPrimary/20"
                                                                                title={hex}
                                                                            />
                                                                        ))}
                                                                    </div>
                                                                )}
                                                            </div>
                                                            {dressPaletteText && (
                                                                <p className="text-xs font-medium text-textPrimary mt-1">
                                                                    {dressPaletteText}
                                                                </p>
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* Stacked Full-Width Action Buttons */}
                                                    <div className="flex flex-col gap-2.5">
                                                        <a
                                                            href={event.mapUrl}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="w-full inline-flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] py-2.5 px-4 rounded-xl border border-borderTone bg-bgPrimary/85 text-textPrimary hover:border-accentPrimary transition"
                                                        >
                                                            <MapPin className="w-3.5 h-3.5 text-textMuted" />
                                                            <span>{t.openMaps}</span>
                                                        </a>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                downloadEventICS(event, lang)
                                                            }
                                                            className="w-full inline-flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] py-2.5 px-4 rounded-xl bg-accentPrimary text-bgPrimary hover:opacity-95 transition cursor-pointer"
                                                        >
                                                            <CalendarPlus className="w-3.5 h-3.5" />
                                                            <span>{t.addCalendar}</span>
                                                        </button>
                                                    </div>
                                                </div>
                                            </article>
                                        </RevealOnScroll>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </section>
    );
}