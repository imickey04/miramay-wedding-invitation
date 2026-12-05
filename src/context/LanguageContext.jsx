import { createContext, useContext, useEffect, useState } from 'react';
import { UI_TEXT } from '../config/weddingData';

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
    const [lang, setLang] = useState('en');

    const toggleLang = () => {
        setLang((prev) => (prev === 'en' ? 'gu' : 'en'));
    };

    const t = UI_TEXT[lang];

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    return (
        <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used inside a LanguageProvider');
    }
    return context;
}