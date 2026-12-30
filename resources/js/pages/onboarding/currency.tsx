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
            <Head title="Escolhe a tua moeda principal" />

            <main className="mx-auto flex min-h-svh w-full max-w-md flex-col justify-center gap-8 px-6 py-10">
                <div className="space-y-3">
                    <p className="text-sm font-medium text-muted-foreground">
                        Orbe · Configuração da conta
                    </p>
                    <h1 className="text-3xl font-semibold tracking-tight">
                        Escolhe a tua moeda principal
                    </h1>
                    <p className="text-sm leading-6 text-muted-foreground">
                        Esta moeda será utilizada em toda a tua conta. Podes
                        alterá-la mais tarde em Preferências. A alteração muda
                        apenas a apresentação dos montantes; não converte nem
                        recalcula os valores guardados.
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
                                <Select name="currency_code" required>
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Seleciona uma moeda" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {currencies.map((code) => (
                                            <SelectItem key={code} value={code}>
                                                {formatCurrencyLabel(
                                                    code,
                                                    locale,
                                                )}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={errors.currency_code} />
                            </div>

                            <Button
                                type="submit"
                                className="w-full"
                                disabled={processing}
                            >
                                Continuar
                            </Button>
                        </>
                    )}
                </Form>
            </main>
        </>
    );
}
