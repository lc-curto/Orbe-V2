import { Form, Head, usePage } from '@inertiajs/react';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { formatCurrencyLabel } from '@/lib/currencies';

type PageProps = {
    currencies: string[];
    locale: string;
    preferences: {
        currency_code: string | null;
        locale: string | null;
    };
};

export default function Preferences({
    currencies,
    locale,
}: {
    currencies: string[];
    locale: string;
}) {
    const { preferences } = usePage<PageProps>().props;

    return (
        <>
            <Head title="Preferences" />

            <h1 className="sr-only">Preferences</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Preferences"
                    description="Manage the preferences that apply across your Orbe account."
                />


                <section className="space-y-4">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">Language</h2>
                        <p className="text-sm text-muted-foreground">
                            Choose the language used across your Orbe account.
                        </p>
                    </div>

                    <Form
                        action="/settings/preferences/locale"
                        method="patch"
                        options={{ preserveScroll: true }}
                        className="space-y-4"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-2">
                                    <Select
                                        name="locale"
                                        defaultValue={preferences.locale ?? locale}
                                        required
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Choose a language" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="pt-PT">Português (Portugal)</SelectItem>
                                            <SelectItem value="en-GB">English (UK)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <InputError message={errors.locale} />
                                </div>
                                <Button type="submit" disabled={processing}>
                                    Save language
                                </Button>
                            </>
                        )}
                    </Form>
                </section>

                <section className="space-y-4">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">Main currency</h2>
                        <p className="text-sm text-muted-foreground">
                            This currency is used across the application.
                            Changing it changes how amounts are displayed; it
                            does not convert or recalculate stored values.
                        </p>
                    </div>

                    <Form
                        action="/settings/preferences/currency"
                        method="patch"
                        options={{ preserveScroll: true }}
                        className="space-y-4"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-2">
                                    <Select
                                        name="currency_code"
                                        defaultValue={
                                            preferences.currency_code ??
                                            undefined
                                        }
                                        required
                                    >
                                        <SelectTrigger className="w-full">
                                            <SelectValue placeholder="Choose a currency" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {currencies.map((code) => (
                                                <SelectItem
                                                    key={code}
                                                    value={code}
                                                >
                                                    {formatCurrencyLabel(
                                                        code,
                                                        locale,
                                                    )}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={errors.currency_code}
                                    />
                                </div>

                                <Button type="submit" disabled={processing}>
                                    Save currency
                                </Button>
                            </>
                        )}
                    </Form>
                </section>
            </div>
        </>
    );
}
