import { Head, router, usePage } from '@inertiajs/react';
import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import { useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatCurrencyLabel } from '@/lib/currencies';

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
    const [selectedCurrency, setSelectedCurrency] = useState(
        preferences.currency_code ?? '',
    );
    const [currencyError, setCurrencyError] = useState<string>();
    const [savingCurrency, setSavingCurrency] = useState(false);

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
            <Head title="Preferências" />
            <h1 className="sr-only">Preferências</h1>
            <div className="w-full min-w-0 space-y-8">
                <Heading
                    variant="small"
                    title="Preferências"
                    description="Gere as preferências da tua conta Orbe."
                />
                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">Moeda principal</h2>
                        <p className="text-sm text-muted-foreground">
                            Utilizada na apresentação dos valores.
                        </p>
                    </div>
                    <SearchableSelect
                        aria-label="Moeda principal"
                        value={selectedCurrency}
                        onValueChange={setSelectedCurrency}
                        searchPlaceholder={
                            'Pesquisar moeda por nome ou código'
                        }
                        emptyMessage="Nenhum resultado."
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
                        Guardar
                    </Button>
                </section>
            </div>
        </>
    );
}
