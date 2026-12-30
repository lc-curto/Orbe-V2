import { Head, router, usePage } from '@inertiajs/react';
import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import { useEffect, useRef, useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatCurrencyLabel } from '@/lib/currencies';
import { useAppearance, type Appearance } from '@/hooks/use-appearance';

type PreferencesData = {
    currency_code: string | null;
    locale: string | null;
    timezone: string | null;
    appearance: Appearance;
    values_visible: boolean;
    transactions_default_view: 'transactions' | 'financial_route';
};

type PageProps = InertiaPageProps & {
    preferences: PreferencesData;
};

type Props = {
    currencies: string[];
    locale: string;
    supportedLocales: Record<string, string>;
    timezones: string[];
};

export default function Preferences({
    currencies,
    locale,
    supportedLocales,
    timezones,
}: Props) {
    const { preferences } = usePage<PageProps>().props;
    const { updateAppearance } = useAppearance();
    const [selectedCurrency, setSelectedCurrency] = useState(
        preferences.currency_code ?? '',
    );
    const [selectedTimezone, setSelectedTimezone] = useState(
        preferences.timezone ??
            Intl.DateTimeFormat().resolvedOptions().timeZone ??
            'Europe/Lisbon',
    );
    const [appearance, setAppearance] = useState<Appearance>(
        preferences.appearance ?? 'system',
    );
    const [valuesVisible, setValuesVisible] = useState(
        preferences.values_visible,
    );
    const [defaultView, setDefaultView] = useState<
        'transactions' | 'financial_route'
    >(preferences.transactions_default_view);
    const [errors, setErrors] = useState<Record<string, string | undefined>>(
        {},
    );
    const [savingCurrency, setSavingCurrency] = useState(false);
    const [savingTimezone, setSavingTimezone] = useState(false);
    const [savingDisplay, setSavingDisplay] = useState(false);
    const detectedTimezone = useRef(
        Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Lisbon',
    );
    const autoDetectionStarted = useRef(false);

    useEffect(() => {
        if (preferences.timezone || autoDetectionStarted.current) {
            return;
        }

        autoDetectionStarted.current = true;
        router.patch(
            '/settings/preferences/timezone',
            { timezone: detectedTimezone.current },
            { preserveScroll: true, preserveState: true },
        );
    }, [preferences.timezone]);

    function saveCurrency() {
        setSavingCurrency(true);
        setErrors((current) => ({
            ...current,
            currency_code: undefined,
        }));

        router.patch(
            '/settings/preferences/currency',
            { currency_code: selectedCurrency },
            {
                preserveScroll: true,
                onError: (validationErrors) =>
                    setErrors((current) => ({
                        ...current,
                        currency_code: validationErrors.currency_code,
                    })),
                onFinish: () => setSavingCurrency(false),
            },
        );
    }

    function saveTimezone(timezone = selectedTimezone) {
        setSavingTimezone(true);
        setErrors((current) => ({
            ...current,
            timezone: undefined,
        }));

        router.patch(
            '/settings/preferences/timezone',
            { timezone },
            {
                preserveScroll: true,
                onSuccess: () => setSelectedTimezone(timezone),
                onError: (validationErrors) =>
                    setErrors((current) => ({
                        ...current,
                        timezone: validationErrors.timezone,
                    })),
                onFinish: () => setSavingTimezone(false),
            },
        );
    }

    function saveDisplay() {
        setSavingDisplay(true);
        setErrors({});

        router.patch(
            '/settings/preferences/display',
            {
                appearance,
                values_visible: valuesVisible,
                transactions_default_view: defaultView,
            },
            {
                preserveScroll: true,
                onSuccess: () => updateAppearance(appearance),
                onError: (validationErrors) => setErrors(validationErrors),
                onFinish: () => setSavingDisplay(false),
            },
        );
    }

    const timezoneOptions = timezones.map((timezone) => ({
        value: timezone,
        label: timezone.replaceAll('_', ' '),
        keywords: timezone.replaceAll('/', ' ').replaceAll('_', ' '),
    }));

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

                {Object.keys(supportedLocales).length > 1 && (
                    <section className="space-y-3">
                        <div className="space-y-1">
                            <h2 className="text-base font-medium">Idioma</h2>
                            <p className="text-sm text-muted-foreground">
                                Idioma da interface e das mensagens.
                            </p>
                        </div>
                        <SearchableSelect
                            aria-label="Idioma"
                            value={preferences.locale ?? locale}
                            onValueChange={(value) =>
                                router.patch(
                                    '/settings/preferences/locale',
                                    { locale: value },
                                    { preserveScroll: true },
                                )
                            }
                            options={Object.entries(supportedLocales).map(
                                ([value, label]) => ({ value, label }),
                            )}
                        />
                    </section>
                )}

                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">Aparência</h2>
                        <p className="text-sm text-muted-foreground">
                            Escolhe como o Orbe é apresentado.
                        </p>
                    </div>
                    <div
                        className="grid grid-cols-3 gap-2"
                        role="group"
                        aria-label="Aparência"
                    >
                        {(
                            [
                                ['light', 'Claro'],
                                ['dark', 'Escuro'],
                                ['system', 'Automático'],
                            ] as const
                        ).map(([value, label]) => (
                            <Button
                                key={value}
                                type="button"
                                variant={
                                    appearance === value ? 'default' : 'outline'
                                }
                                aria-pressed={appearance === value}
                                onClick={() => setAppearance(value)}
                            >
                                {label}
                            </Button>
                        ))}
                    </div>
                </section>

                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">
                            Moeda principal
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Utilizada na apresentação dos valores. A alteração
                            não converte montantes.
                        </p>
                    </div>
                    <SearchableSelect
                        aria-label="Moeda principal"
                        value={selectedCurrency}
                        onValueChange={setSelectedCurrency}
                        searchPlaceholder="Pesquisar moeda por nome ou código"
                        emptyMessage="Nenhum resultado."
                        options={currencies.map((code) => ({
                            value: code,
                            label: formatCurrencyLabel(code, locale),
                            keywords: code,
                        }))}
                    />
                    {errors.currency_code && (
                        <InputError message={errors.currency_code} />
                    )}
                    <Button
                        type="button"
                        onClick={saveCurrency}
                        disabled={
                            savingCurrency ||
                            !selectedCurrency ||
                            selectedCurrency === preferences.currency_code
                        }
                    >
                        {savingCurrency ? 'A guardar…' : 'Guardar moeda'}
                    </Button>
                </section>

                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">Fuso horário</h2>
                        <p className="text-sm text-muted-foreground">
                            Detetado automaticamente no primeiro acesso. Podes
                            alterá-lo manualmente.
                        </p>
                    </div>
                    <SearchableSelect
                        aria-label="Fuso horário"
                        value={selectedTimezone}
                        onValueChange={setSelectedTimezone}
                        searchPlaceholder="Pesquisar região, cidade ou fuso horário"
                        emptyMessage="Nenhum fuso horário encontrado."
                        options={timezoneOptions}
                    />
                    {errors.timezone && (
                        <InputError message={errors.timezone} />
                    )}
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            onClick={() => saveTimezone()}
                            disabled={
                                savingTimezone ||
                                selectedTimezone === preferences.timezone
                            }
                        >
                            {savingTimezone
                                ? 'A guardar…'
                                : 'Guardar fuso horário'}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => {
                                setSelectedTimezone(detectedTimezone.current);
                                saveTimezone(detectedTimezone.current);
                            }}
                            disabled={
                                savingTimezone ||
                                detectedTimezone.current ===
                                    preferences.timezone
                            }
                        >
                            Detetar novamente
                        </Button>
                    </div>
                </section>

                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">
                            Visualização de Transações
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Escolhe o ecrã apresentado ao entrar em Transações.
                        </p>
                    </div>
                    <label className="flex min-h-11 items-center gap-3 rounded-md border px-3">
                        <input
                            type="radio"
                            name="transactions_default_view"
                            value="transactions"
                            checked={defaultView === 'transactions'}
                            onChange={() => setDefaultView('transactions')}
                        />
                        <span className="text-sm">Transações</span>
                    </label>
                    <label className="flex min-h-11 items-center gap-3 rounded-md border px-3">
                        <input
                            type="radio"
                            name="transactions_default_view"
                            value="financial_route"
                            checked={defaultView === 'financial_route'}
                            onChange={() => setDefaultView('financial_route')}
                        />
                        <span className="text-sm">Rota Financeira</span>
                    </label>
                </section>

                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">
                            Privacidade dos valores
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Controla a apresentação dos valores monetários em
                            toda a aplicação.
                        </p>
                    </div>
                    <label className="flex min-h-11 items-center gap-3">
                        <input
                            type="checkbox"
                            checked={valuesVisible}
                            onChange={(event) =>
                                setValuesVisible(event.target.checked)
                            }
                            className="size-4 accent-primary"
                        />
                        <span className="text-sm">
                            Mostrar valores monetários
                        </span>
                    </label>
                </section>

                {Object.entries(errors).some(
                    ([key, value]) =>
                        key !== 'currency_code' && key !== 'timezone' && value,
                ) && (
                    <div role="alert" className="text-sm text-destructive">
                        Não foi possível guardar algumas preferências. Verifica
                        os campos e tenta novamente.
                    </div>
                )}
                <div className="border-t pt-5">
                    <Button
                        type="button"
                        onClick={saveDisplay}
                        disabled={
                            savingDisplay ||
                            (appearance === preferences.appearance &&
                                valuesVisible === preferences.values_visible &&
                                defaultView ===
                                    preferences.transactions_default_view)
                        }
                    >
                        {savingDisplay
                            ? 'A guardar…'
                            : 'Guardar preferências de apresentação'}
                    </Button>
                </div>
            </div>
        </>
    );
}
