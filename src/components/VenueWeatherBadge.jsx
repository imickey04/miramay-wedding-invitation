import { useEffect, useState } from 'react';
import { Cloud, CloudRain, CloudSun, Sun } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

function getWeatherMeta(code) {
    if (code === 0) {
        return { Icon: Sun, en: 'Clear Sky', gu: 'સ્વચ્છ આકાશ' };
    }
    if (code >= 1 && code <= 3) {
        return { Icon: CloudSun, en: 'Partly Cloudy', gu: 'આંશિક વાદળછાયું' };
    }
    if (code >= 51 && code <= 82) {
        return { Icon: CloudRain, en: 'Light Showers', gu: 'હળવો વરસાદ' };
    }
    return { Icon: Cloud, en: 'Pleasant', gu: 'ખુશનુમા હવામાન' };
}

export default function VenueWeatherBadge({ showTip = false }) {
    const { lang } = useLanguage();
    const [weather, setWeather] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        fetch(
            'https://api.open-meteo.com/v1/forecast?latitude=21.5222&longitude=70.4579&current_weather=true',
            { signal: controller.signal }
        )
            .then((res) => (res.ok ? res.json() : null))
            .then((data) => {
                if (data?.current_weather) {
                    setWeather({
                        temp: Math.round(data.current_weather.temperature),
                        code: data.current_weather.weathercode,
                    });
                }
            })
            .catch(() => { });

        return () => controller.abort();
    }, []);

    if (!weather) return null;

    const { Icon, en, gu } = getWeatherMeta(weather.code);

    return (
        <div className="inline-flex flex-col items-center gap-1.5">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-bgSecondary/75 backdrop-blur-md border border-accentSecondary/45 shadow-xs text-xs font-medium text-textPrimary">
                <Icon className="w-3.5 h-3.5 text-accentSecondary shrink-0" />
                <span className="font-semibold text-accentPrimary">{weather.temp}°C</span>
                <span className="text-accentSecondary/70">•</span>
                <span>{lang === 'gu' ? gu : en}</span>
                <span className="text-accentSecondary/70">•</span>
                <span className="text-textMuted">
                    {lang === 'gu' ? 'જૂનાગઢ' : 'Junagadh'}
                </span>
            </div>

            {showTip && (
                <p className="text-[11px] text-textMuted text-center">
                    {lang === 'gu'
                        ? 'દિવસે ખુશનુમા અને રાત્રે ઠંડક — સાંજના પ્રસંગો માટે હળવી શાલ સાથે રાખશો.'
                        : 'Pleasant days, cool evenings — pack a light shawl for the night ceremonies.'}
                </p>
            )}
        </div>
    );
}