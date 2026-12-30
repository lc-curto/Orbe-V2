export const supportedLocales = [
    { code: 'pt-PT', nativeName: 'Português (Portugal)' },
    { code: 'en-GB', nativeName: 'English (UK)' },
] as const;

export type SupportedLocale = (typeof supportedLocales)[number]['code'];

export function isSupportedLocale(value: string): value is SupportedLocale {
    return supportedLocales.some((locale) => locale.code === value);
}

export function resolveLocale(
    saved: string | null | undefined,
    browserLanguages: readonly string[],
): SupportedLocale {
    if (saved && isSupportedLocale(saved)) return saved;
    for (const language of browserLanguages) {
        const normalized = language.toLowerCase();
        if (normalized.startsWith('pt')) return 'pt-PT';
        if (normalized.startsWith('en')) return 'en-GB';
    }
    return 'pt-PT';
}
