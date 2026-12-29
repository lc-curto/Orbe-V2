import { Form, Head } from '@inertiajs/react';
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

export default function CurrencyOnboarding({
    currencies,
    locale,
}: {
    currencies: string[];
    locale: string;
}) {
    return (
        <>
            <Head title="Choose your main currency" />

            <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center gap-8 px-6 py-10">
                <div className="space-y-3">
                    <p className="text-sm font-medium text-muted-foreground">
                        Orbe · Account setup
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Choose your main currency
                    </h1>
                    <p className="text-sm leading-6 text-muted-foreground">
                        This currency will be used throughout your account.
                        You can change it later in Preferences. Changing the
                        currency only changes how amounts are displayed; it
                        does not convert or recalculate values.
                    </p>
                </div>

                <Form
                    action="/onboarding/currency"
                    method="post"
                    className="space-y-5"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Select
                                    name="currency_code"
                                    required
                                >
                                    <SelectTrigger
                                        className="w-full"
                                    >
                                        <SelectValue
                                            placeholder="Select a currency"
                                        />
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

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={processing}
                            >
                                Continue
                            </Button>
                        </>
                    )}
                </Form>
            </main>
        </>
    );
}
