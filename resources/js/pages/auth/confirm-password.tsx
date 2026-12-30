import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import Palavra-passeInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { store } from '@/routes/password/confirm';

export default function ConfirmPalavra-passe() {
    return (
        <>
            <Head title="Confirmar palavra-passe" />

            <Form {...store.form()} resetOnSuccess={['password']}>
                {({ processing, errors }) => (
                    <div className="space-y-6">
                        <div className="grid gap-2">
                            <Label htmlFor="password">Palavra-passe</Label>
                            <Palavra-passeInput
                                id="password"
                                name="password"
                                placeholder="Palavra-passe"
                                autoComplete="current-password"
                                autoFocus
                            />

                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center">
                            <Button
                                className="w-full"
                                disabled={processing}
                                data-test="confirm-password-button"
                            >
                                {processing && <Spinner />}
                                Confirmar palavra-passe
                            </Button>
                        </div>
                    </div>
                )}
            </Form>
        </>
    );
}

ConfirmPalavra-passe.layout = {
    title: 'Confirmar palavra-passe',
    description:
        'Esta é uma área segura da aplicação. Confirma a tua palavra-passe para continuar.',
};
