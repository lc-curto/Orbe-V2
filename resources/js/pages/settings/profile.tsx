import { Form, Head, Link, usePage } from '@inertiajs/react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import DeleteUser from '@/components/delete-user';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';
import { send } from '@/routes/verification';

type PageProps = {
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

    return (
        <>
            <Head title="Profile settings" />

            <h1 className="sr-only">Profile settings</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Profile"
                    description="Update your name. Email changes require a separate confirmation process."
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
                                <Label htmlFor="name">Name</Label>

                                <Input
                                    id="name"
                                    className="mt-1 block w-full"
                                    defaultValue={auth.user.name}
                                    name="name"
                                    required
                                    autoComplete="name"
                                    placeholder="Full name"
                                />

                                <InputError
                                    className="mt-2"
                                    message={errors.name}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">Email address</Label>

                                <Input
                                    id="email"
                                    type="email"
                                    className="mt-1 block w-full"
                                    value={auth.user.email}
                                    readOnly
                                    disabled
                                    autoComplete="username"
                                    aria-describedby="email-change-note"
                                />
                                <p
                                    id="email-change-note"
                                    className="text-sm text-muted-foreground"
                                >
                                    To change this address, request a
                                    confirmation link sent to the new email.
                                </p>
                            </div>

                            {mustVerifyEmail && (
                                <div
                                    className="space-y-2"
                                    aria-live="polite"
                                >
                                    {auth.user.email_verified_at ? (
                                        <p className="text-sm text-muted-foreground">
                                            Email status:{' '}
                                            <span className="font-medium text-foreground">
                                                Verified
                                            </span>
                                        </p>
                                    ) : (
                                        <>
                                            <p className="text-sm text-muted-foreground">
                                                Email status:{' '}
                                                <span className="font-medium text-foreground">
                                                    Not verified
                                                </span>
                                            </p>
                                            <Link
                                                href={send()}
                                                as="button"
                                                className="text-sm text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                                            >
                                                Resend verification email
                                            </Link>
                                            {status ===
                                                'verification-link-sent' && (
                                                <p className="text-sm text-green-600">
                                                    A new verification link has
                                                    been sent.
                                                </p>
                                            )}
                                        </>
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
                            Change email address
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
                                        New email address
                                    </Label>
                                    <Input
                                        id="new-email"
                                        name="email"
                                        type="email"
                                        required
                                        autoComplete="email"
                                        placeholder="name@example.com"
                                    />
                                    <InputError message={errors.email} />
                                </div>
                                <Button type="submit" disabled={processing}>
                                    Send confirmation link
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
                                        Cancel request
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
                            The pending email change was cancelled.
                        </p>
                    )}
                </section>
            </div>

            <DeleteUser />
        </>
    );
}

Profile.layout = {
    breadcrumbs: [
        {
            title: 'Profile settings',
            href: edit(),
        },
    ],
};
