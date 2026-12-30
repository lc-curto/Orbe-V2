import { Form, Head, Link, usePage } from '@inertiajs/react';
import type { PageProps as InertiaPageProps } from '@inertiajs/core';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Auth } from '@/types';
import { send } from '@/routes/verification';

type PageProps = InertiaPageProps & {
    auth: Auth;
};

export default function Profile({
    mustVerifyEmail,
    status,
    pendingEmail,
}: {
    mustVerifyEmail: boolean;
    status?: string;
    pendingEmail?: string | null;
}) {
    const { auth } = usePage<PageProps>().props;
    const user = auth.user;

    if (!user) {
        return null;
    }

    return (
        <>
            <Head title="Definições do perfil" />

            <h1 className="sr-only">Definições do perfil</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Perfil"
                    description="Atualiza o teu nome. A alteração do e-mail requer uma confirmação separada."
                />

                <Form
                    {...ProfileController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    className="space-y-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-2">
                                <Label htmlFor="name">Nome</Label>

                                <Input
                                    id="name"
                                    className="mt-1 block w-full"
                                    defaultValue={user.name}
                                    name="name"
                                    required
                                    autoComplete="name"
                                    placeholder="Nome completo"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.name}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">
                                    Endereço de e-mail
                                </Label>

                                <Input
                                    id="email"
                                    type="email"
                                    className="mt-1 block w-full"
                                    value={user.email}
                                    readOnly
                                    disabled
                                    autoComplete="username"
                                    aria-describedby="email-change-note"
                                />
                                <p
                                    id="email-change-note"
                                    className="text-sm text-muted-foreground"
                                >
                                    This address is{' '}
                                    {user.email_verified_at
                                        ? 'verificado'
                                        : 'por verificar'}
                                    . To change it, request a confirmation link
                                    sent to the new email.
                                </p>
                            </div>

                            {mustVerifyEmail &&
                                user.email_verified_at === null && (
                                    <div>
                                        <p className="-mt-4 text-sm text-muted-foreground">
                                            Your email address is unverified.{' '}
                                            <Link
                                                href={send()}
                                                as="button"
                                                className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                            >
                                                Click here to re-send the
                                                verification email.
                                            </Link>
                                        </p>

                                        {status ===
                                            'verification-link-sent' && (
                                            <div className="mt-2 text-sm font-medium text-green-600">
                                                A new verification link has been
                                                sent to your email address.
                                            </div>
                                        )}
                                    </div>
                                )}

                            <div className="flex items-center gap-4">
                                <Button
                                    disabled={processing}
                                    data-test="update-profile-button"
                                >
                                    Save
                                </Button>
                            </div>
                        </>
                    )}
                </Form>

                <section className="space-y-4 border-t pt-6">
                    <div className="space-y-1">
                        <h2 className="text-base font-medium">
                            Alterar endereço de e-mail
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Your current address remains active until you
                            confirm the new one.
                        </p>
                    </div>
                    <Form
                        action="/settings/email-change"
                        method="post"
                        options={{ preserveScroll: true }}
                        className="space-y-3"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-2">
                                    <Label htmlFor="new-email">
                                        Novo endereço de e-mail
                                    </Label>
                                    <Input
                                        id="new-email"
                                        name="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        placeholder="nome@exemplo.com"
                                    />
                                    <InputError message={errors.email} />
                                </div>
                                <Button type="submit" disabled={processing}>
                                    Enviar link de confirmação
                                </Button>
                            </>
                        )}
                    </Form>
                    {pendingEmail && (
                        <div className="space-y-2 rounded-md border p-3">
                            <p className="text-sm">
                                Confirmation pending for{' '}
                                <strong>{pendingEmail}</strong>.
                            </p>
                            <Form
                                action="/settings/email-change"
                                method="delete"
                            >
                                {({ processing }) => (
                                    <Button
                                        type="submit"
                                        variant="outline"
                                        size="sm"
                                        disabled={processing}
                                    >
                                        Cancelar pedido
                                    </Button>
                                )}
                            </Form>
                        </div>
                    )}
                    {status === 'email-change-requested' && (
                        <p className="text-sm text-muted-foreground">
                            If the address is available, a confirmation link has
                            been sent.
                        </p>
                    )}
                    {status === 'email-change-cancelled' && (
                        <p className="text-sm text-muted-foreground">
                            A alteração pendente do e-mail foi cancelada.
                        </p>
                    )}
                </section>
            </div>

            <DeleteUser />
        </>
    );
}
