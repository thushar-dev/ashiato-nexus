// Used by App.tsx, localesAndRoutes.test.ts, VisitorHomePage.tsx and other modules.
import React, { createContext, useContext, useEffect, useState } from 'react';

export type Locale = 'en' | 'kn' | 'hi';

interface LocaleStrings {
  welcomeTitle: string;
  welcomeDesc: string;
  newRegBtn: string;
  regTitle: string;
  regDesc: string;
  formHeading: string;
  fullName: string;
  organization: string;
  zone: string;
  purpose: string;
  submitBtn: string;
  voiceReady: string;
  voiceListening: string;
  voiceUnsupported: string;
  settingsTitle: string;
  settingsDesc: string;
  preferredLang: string;
}

export const TRANSLATIONS: Record<Locale, LocaleStrings> = {
  en: {
    welcomeTitle: 'Welcome',
    welcomeDesc: 'Your guided campus visit hub. Follow NextStep to see what is completed and what to do next.',
    newRegBtn: 'New Visit Registration',
    regTitle: 'Visit Registration',
    regDesc: 'Request campus access in English, Kannada, or Hindi. Manual entry is always available.',
    formHeading: 'Visitor & Appointment Details',
    fullName: 'Full Name *',
    organization: 'Organization / Institution *',
    zone: 'Destination Laboratory / Zone *',
    purpose: 'Purpose of Visit *',
    submitBtn: 'Submit Visit Registration',
    voiceReady: 'Voice Fill Purpose',
    voiceListening: 'Listening...',
    voiceUnsupported: 'Voice input unavailable in this browser; use manual entry.',
    settingsTitle: 'Language & Accessibility Settings',
    settingsDesc: 'Personalize language, visual theme, and assistive preferences.',
    preferredLang: 'Preferred Language',
  },
  kn: {
    welcomeTitle: 'ಸ್ವಾಗತ',
    welcomeDesc: 'ನಿಮ್ಮ ಮಾರ್ಗದರ್ಶಿತ ಕ್ಯಾಂಪಸ್ ಭೇಟಿ ಕೇಂದ್ರ. ಮುಂದಿನ ಹಂತವನ್ನು ತಿಳಿಯಲು NextStep ನೋಡಿ.',
    newRegBtn: 'ಹೊಸ ಭೇಟಿ ನೋಂದಣಿ',
    regTitle: 'ಭೇಟಿ ನೋಂದಣಿ',
    regDesc: 'ಇಂಗ್ಲಿಷ್, ಕನ್ನಡ ಅಥವಾ ಹಿಂದಿಯಲ್ಲಿ ಕ್ಯಾಂಪಸ್ ಪ್ರವೇಶಕ್ಕಾಗಿ ವಿನಂತಿಸಿ. ಕೈಯಾರೆ ನಮೂದಿಸಲು ಸದಾ ಲಭ್ಯವಿದೆ.',
    formHeading: 'ಸಂದರ್ಶಕರು ಮತ್ತು ಭೇಟಿ ವಿವರಗಳು',
    fullName: 'ಪೂರ್ಣ ಹೆಸರು *',
    organization: 'ಸಂಸ್ಥೆ *',
    zone: 'ಪ್ರಯೋಗಾಲಯ / ವಿಭಾಗ *',
    purpose: 'ಭೇಟಿಯ ಉದ್ದೇಶ *',
    submitBtn: 'ಭೇಟಿ ನೋಂದಣಿ ಸಲ್ಲಿಸಿ',
    voiceReady: 'ಧ್ವನಿ ಮೂಲಕ ಉದ್ದೇಶ ನಮೂದಿಸಿ',
    voiceListening: 'ಕೇಳುತ್ತಿದೆ...',
    voiceUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಇನ್‌ಪುಟ್ ಲಭ್ಯವಿಲ್ಲ; ಕೈಯಾರೆ ಟೈಪ್ ಮಾಡಿ.',
    settingsTitle: 'ಭಾಷೆ ಮತ್ತು ಪ್ರವೇಶ ಸೆಟ್ಟಿಂಗ್‌ಗಳು',
    settingsDesc: 'ಭಾಷೆ, ಥೀಮ್ ಮತ್ತು ಸಹಾಯಕ ಆದ್ಯತೆಗಳನ್ನು ಹೊಂದಿಸಿ.',
    preferredLang: 'ಆದ್ಯತೆಯ ಭಾಷೆ',
  },
  hi: {
    welcomeTitle: 'स्वागत है',
    welcomeDesc: 'आपका निर्देशित कैंपस विज़िट हब। अगला कदम देखने के लिए NextStep का पालन करें।',
    newRegBtn: 'नया विज़िट पंजीकरण',
    regTitle: 'विज़िट पंजीकरण',
    regDesc: 'अंग्रेजी, कन्नड़ या हिंदी में कैंपस प्रवेश का अनुरोध करें। मैनुअल प्रविष्टि हमेशा उपलब्ध है।',
    formHeading: 'आगंतुक और अपॉइंटमेंट विवरण',
    fullName: 'पूरा नाम *',
    organization: 'संस्था / संगठन *',
    zone: 'प्रयोगशाला / क्षेत्र *',
    purpose: 'यात्रा का उद्देश्य *',
    submitBtn: 'पंजीकरण सबमिट करें',
    voiceReady: 'आवाज़ से उद्देश्य भरें',
    voiceListening: 'सुन रहा है...',
    voiceUnsupported: 'इस ब्राउज़र में वॉइस इनपुट उपलब्ध नहीं है; मैनुअल टाइप करें।',
    settingsTitle: 'भाषा और सुलभता सेटिंग्स',
    settingsDesc: 'भाषा, थीम और सहायक प्राथमिकताएं चुनें।',
    preferredLang: 'पसंदीदा भाषा',
  },
};

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: LocaleStrings;
}

const LocaleContext = createContext<LocaleContextValue | undefined>(undefined);
const STORAGE_KEY = 'gatesync-locale';

export function LocaleProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window === 'undefined') return 'en';
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'en' || stored === 'kn' || stored === 'hi') return stored;
    return 'en';
  });

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, locale);
  }, [locale]);

  const setLocale = (next: Locale) => setLocaleState(next);

  return (
    <LocaleContext.Provider value={{ locale, setLocale, t: TRANSLATIONS[locale] }}>
      {children}
    </LocaleContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used within LocaleProvider');
  return ctx;
}
