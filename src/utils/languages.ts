import { z } from 'zod';

const SUPPORTED_LANGUAGES: readonly string[] = [
    'af', 'sq', 'am', 'ar', 'hy', 'bn', 'bs', 'ca', 'hr', 'cs', 'da', 'nl', 'en', 'eo', 'et', 'tl', 'fi', 'fr',
    'de', 'el', 'gu', 'hi', 'hu', 'is', 'it', 'ja', 'jw', 'kn', 'km', 'ko', 'la', 'lv', 'ml', 'mr', 'ne', 'pl',
    'pt', 'pa', 'ro', 'ru', 'sr', 'si', 'sk', 'sl', 'es', 'su', 'sw', 'sv', 'ta', 'te', 'tr', 'uk', 'ur', 'vi',
    'cy', 'xh', 'yi', 'zu', 'az', 'bg', 'dv', 'ga', 'he', 'id', 'ka', 'lt', 'mg', 'mi', 'mn', 'ms', 'no', 'rw',
    'th', 'tn', 'zh'
];

const LangStringSchema = z.string().refine(val => SUPPORTED_LANGUAGES.includes(val), {
    error: 'Language not supported',
});

function getAllLanguages() {
    return [...SUPPORTED_LANGUAGES];
}

const getLanguageName = (code: string, lang = 'en'): string => {
    if (!SUPPORTED_LANGUAGES.includes(code)) {
        return code;
    }
    const dn = new Intl.DisplayNames(lang, { type: 'language' });
    const name = dn.of(code);
    if (name) {
        return name.charAt(0).toUpperCase() + name.slice(1);
    }
    return code;
};

export const LanguagesUtils = {
    LangStringSchema,
    getAllLanguages,
    getLanguageName,
};
