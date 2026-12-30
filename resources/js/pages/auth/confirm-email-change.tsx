import { Form, Head } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import InputError from '@/components/input-error';

export default function ConfirmEmailChange({ token }: { token: string }) {
    return (
        <>
            <Head title="Confirmar endereço de e-mail" />
            <main className="mx-auto flex min-h-svh max-w-md flex-col justify-center gap-6 px-6">
                <div className="space-y-2">
                    <h1 className="text-2xl font-semibold">
                        Confirmar endereço de e-mail
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Confirm that you want to use this email address for your
                        Orbe account.
                    </p>
                </div>
                <Form
                    action={`/email-change/${encodeURIComponent(token)}/confirm`}
                    method="post"
                >
                    {({ processing, errors }) => (
                        <div className="space-y-4">
                            <InputError message={errors.token} />
                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full"
                            >
                                Confirmar endereço de e-mail
                            </Button>
                        </div>
                    )}
                </Form>
            </main>
        </>
    );
}
