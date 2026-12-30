import { usePage } from '@inertiajs/react';
import type { PageProps } from '@inertiajs/core';

type TranslationTree = {
    [key: string]: string | TranslationTree;
};

export function translate(
    translations: Record<string, unknown>,
    key: string,
): string {
    let current: string | TranslationTree | undefined =
        translations as TranslationTree;

    for (const segment of key.split('.')) {
        if (typeof current !== 'object' || current === null) {
            return key;
        }

        current = current[segment];
    }

    return typeof current === 'string' ? current : key;
}

export function useTranslation() {
    const { translations } = usePage<PageProps>().props;

    return (key: string) => translate(translations, key);
}
