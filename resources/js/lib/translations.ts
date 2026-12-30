import { usePage } from '@inertiajs/react';
import type { PageProps } from '@inertiajs/core';

type TranslationTree = {
    [key: string]: string | TranslationTree;
};

export function translate(
    translations: TranslationTree,
    key: string,
): string {
    const value = key.split('.').reduce<string | TranslationTree | undefined>(
        (current, segment) =>
            typeof current === 'object' && current !== null
                ? current[segment]
                : undefined,
        translations,
    );

    return typeof value === 'string' ? value : key;
}

export function useTranslation() {
    const { translations } = usePage<PageProps>().props;

    return (key: string) => translate(translations as TranslationTree, key);
}
