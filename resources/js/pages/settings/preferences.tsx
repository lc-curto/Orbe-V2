import { Head, router, usePage } from '@inertiajs/react';
import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import { useEffect, useRef, useState } from 'react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { SearchableSelect } from '@/components/ui/searchable-select';
import { formatCurrencyLabel } from '@/lib/currencies';
import { useAppearance, type Appearance } from '@/hooks/use-appearance';
import { useTranslation } from '@/lib/translations';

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
    const t = useTranslation();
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

    const currentLocaleLabel =
        supportedLocales[preferences.locale ?? locale] ??
        'Português (Portugal)';

    const timezoneOptions = timezones.map((timezone) => ({
        value: timezone,
        label: timezone.replaceAll('_', ' '),
        keywords: timezone.replaceAll('/', ' ').replaceAll('_', ' '),
    }));

    return (
        <>
            <Head title={t('settings.preferences.title')} />
            <h1 className="sr-only">{t('settings.preferences.title')}</h1>
            <div className="w-full min-w-0 space-y-8">
                <Heading
                    variant="small"
                    title={t('settings.preferences.title')}
                    description={t('settings.preferences.description')}
                />

                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">
                            {t('settings.preferences.language')}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {t('settings.preferences.language_description')}
                        </p>
                    </div>
                    {Object.keys(supportedLocales).length > 1 ? (
                        <SearchableSelect
                            aria-label={t('settings.preferences.language')}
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
                    ) : (
                        <div className="rounded-lg border border-border px-3 py-3">
                            <p className="text-sm font-medium">
                                {currentLocaleLabel}
                            </p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {t('settings.preferences.language_unavailable')}
                            </p>
                        </div>
                    )}
                </section>

                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">
                            {t('settings.preferences.appearance')}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {t('settings.preferences.appearance_description')}
                        </p>
                    </div>
                    <div
                        className="grid grid-cols-3 gap-2"
                        role="group"
                        aria-label={t('settings.preferences.appearance')}
                    >
                        {(
                            [
                                ['light', t('settings.preferences.light')],
                                ['dark', t('settings.preferences.dark')],
                                ['system', t('settings.preferences.system')],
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
                            {t('settings.preferences.currency')}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {t('settings.preferences.currency_description')}
                        </p>
                    </div>
                    <SearchableSelect
                        aria-label={t('settings.preferences.currency')}
                        value={selectedCurrency}
                        onValueChange={setSelectedCurrency}
                        searchPlaceholder={t(
                            'settings.preferences.currency_search',
                        )}
                        emptyMessage={t('settings.preferences.no_results')}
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
                        {savingCurrency
                            ? t('common.saving')
                            : t('settings.preferences.save_currency')}
                    </Button>
                </section>

                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">
                            {t('settings.preferences.timezone')}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {t('settings.preferences.timezone_description')}
                        </p>
                    </div>
                    <SearchableSelect
                        aria-label={t('settings.preferences.timezone')}
                        value={selectedTimezone}
                        onValueChange={setSelectedTimezone}
                        searchPlaceholder={t(
                            'settings.preferences.timezone_search',
                        )}
                        emptyMessage={t('settings.preferences.no_timezone')}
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
                                ? t('common.saving')
                                : t('settings.preferences.save_timezone')}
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
                            {t('settings.preferences.detect_again')}
                        </Button>
                    </div>
                </section>

                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">
                            {t('settings.preferences.default_view')}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {t('settings.preferences.default_view_description')}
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
                        <span className="text-sm">
                            {t('navigation.transactions')}
                        </span>
                    </label>
                    <label className="flex min-h-11 items-center gap-3 rounded-md border px-3">
                        <input
                            type="radio"
                            name="transactions_default_view"
                            value="financial_route"
                            checked={defaultView === 'financial_route'}
                            onChange={() => setDefaultView('financial_route')}
                        />
                        <span className="text-sm">
                            {t('settings.preferences.financial_route')}
                        </span>
                    </label>
                </section>

                <section className="space-y-3">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">
                            {t('settings.preferences.values_privacy')}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            {t(
                                'settings.preferences.values_privacy_description',
                            )}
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
                            {t('settings.preferences.show_values')}
                        </span>
                    </label>
                </section>

                {Object.entries(errors).some(
                    ([key, value]) =>
                        key !== 'currency_code' && key !== 'timezone' && value,
                ) && (
                    <div role="alert" className="text-sm text-destructive">
                        {t('settings.preferences.save_error')}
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
                            ? t('common.saving')
                            : t('settings.preferences.save_display')}
                    </Button>
                </div>
            </div>
        </>
    );
}
