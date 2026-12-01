const WEDDING_DETAILS = {
  title: 'Mayank & Mirali Wedding (MiraMay)',
  location: 'Moti Paneli, Gujarat, India',
  description:
    'Celebrating the wedding of Mayank & Mirali (January 19–20, 2027). We look forward to celebrating with you!',
  start: '20270119',
  end: '20270121', // Exclusive end date for all-day 2-day event (Jan 19–20)
};

export function getGoogleCalendarUrl(custom = {}) {
  const { title, location, description, start, end } = {
    ...WEDDING_DETAILS,
    ...custom,
  };

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    details: description,
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function downloadIcsFile(custom = {}) {
  const { title, location, description, start, end } = {
    ...WEDDING_DETAILS,
    ...custom,
  };

  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//MiraMay//Wedding Invitation//EN',
    'BEGIN:VEVENT',
    `DTSTART;VALUE=DATE:${start}`,
    `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'MiraMay-Wedding-2027.ics';
  link.click();
  URL.revokeObjectURL(url);
}