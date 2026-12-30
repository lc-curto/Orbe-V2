import { Head, router, usePage } from '@inertiajs/react';
import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import { useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatCurrencyLabel } from '@/lib/currencies';
import { supportedLocales } from '@/lib/locales';

type PageProps = InertiaPageProps & {
    currencies: string[];
    locale: string;
    preferences: { currency_code: string | null; locale: string | null };
};

export default function Preferences({
    currencies,
    locale,
}: {
    currencies: string[];
    locale: string;
}) {
    const { preferences } = usePage<PageProps>().props;
    const [selectedLocale, setSelectedLocale] = useState(
        preferences.locale ?? locale,
    );
    const [selectedCurrency, setSelectedCurrency] = useState(
        preferences.currency_code ?? '',
    );
    const [localeError, setLocaleError] = useState<string>();
    const [currencyError, setCurrencyError] = useState<string>();
    const [savingLocale, setSavingLocale] = useState(false);
    const [savingCurrency, setSavingCurrency] = useState(false);

    const localeLabels = {
        'pt-PT': {
            title: 'Preferências',
            description: 'Gere as preferências da tua conta Orbe.',
            language: 'Idioma',
            languageHelp: 'Escolhe o idioma da aplicação.',
            currency: 'Moeda principal',
            currencyHelp: 'Utilizada na apresentação dos valores.',
            save: 'Guardar',
            search: 'Pesquisar idioma',
            noResults: 'Nenhum resultado.',
        },
        'en-GB': {
            title: 'Preferences',
            description: 'Manage the preferences for your Orbe account.',
            language: 'Language',
            languageHelp: 'Choose the language used by the application.',
            currency: 'Main currency',
            currencyHelp: 'Used to display monetary values.',
            save: 'Save',
            search: 'Search language',
            noResults: 'No results found.',
        },
    } as const;
    const t = localeLabels[locale === 'en-GB' ? 'en-GB' : 'pt-PT'];

    function saveLocale() {
        setSavingLocale(true);
        setLocaleError(undefined);
        router.patch(
            '/settings/preferences/locale',
            { locale: selectedLocale },
            {
                preserveScroll: true,
                onError: (errors) => setLocaleError(errors.locale),
                onFinish: () => setSavingLocale(false),
            },
        );
    }

    function saveCurrency() {
        setSavingCurrency(true);
        setCurrencyError(undefined);
        router.patch(
            '/settings/preferences/currency',
            { currency_code: selectedCurrency },
            {
                preserveScroll: true,
                onError: (errors) => setCurrencyError(errors.currency_code),
                onFinish: () => setSavingCurrency(false),
            },
        );
    }

    return (
        <>
            <Head title={t.title} />
            <h1 className="sr-only">{t.title}</h1>
            <div className="w-full min-w-0 space-y-8">
                <Heading
                    variant="small"
                    title={t.title}
                    description={t.description}
                />
                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">{t.language}</h2>
                        <p className="text-sm text-muted-foreground">
                            {t.languageHelp}
                        </p>
                    </div>
                    <SearchableSelect
                        aria-label={t.language}
                        value={selectedLocale}
                        onValueChange={setSelectedLocale}
                        searchPlaceholder={t.search}
                        emptyMessage={t.noResults}
                        options={supportedLocales.map((item) => ({
                            value: item.code,
                            label: item.nativeName,
                        }))}
                    />
                    {localeError && <InputError message={localeError} />}
                    <Button
                        type="button"
                        onClick={saveLocale}
                        disabled={savingLocale || selectedLocale === locale}
                    >
                        {t.save}
                    </Button>
                </section>
                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">{t.currency}</h2>
                        <p className="text-sm text-muted-foreground">
                            {t.currencyHelp}
                        </p>
                    </div>
                    <SearchableSelect
                        aria-label={t.currency}
                        value={selectedCurrency}
                        onValueChange={setSelectedCurrency}
                        searchPlaceholder={
                            locale === 'en-GB'
                                ? 'Search currency by name or code'
                                : 'Pesquisar moeda por nome ou código'
                        }
                        emptyMessage={t.noResults}
                        options={currencies.map((code) => ({
                            value: code,
                            label: formatCurrencyLabel(code, locale),
                            keywords: code,
                        }))}
                    />
                    {currencyError && <InputError message={currencyError} />}
                    <Button
                        type="button"
                        onClick={saveCurrency}
                        disabled={
                            savingCurrency ||
                            !selectedCurrency ||
                            selectedCurrency === preferences.currency_code
                        }
                    >
                        {t.save}
                    </Button>
                </section>
            </div>
        </>
    );
}
