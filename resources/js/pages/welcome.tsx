import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, ShieldCheck, Wallet } from 'lucide-react';
import { dashboard, login, register } from '@/routes';

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <>
            <Head title="Gestão financeira pessoal" />
            <main className="flex min-h-svh flex-col bg-background text-foreground">
                <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
                    <Link
                        href="/"
                        className="text-xl font-semibold tracking-tight"
                    >
                        Orbe
                    </Link>
                    <nav
                        aria-label="Navegação da conta"
                        className="flex items-center gap-3"
                    >
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
                            >
                                Abrir aplicação{' '}
                                <ArrowRight
                                    className="size-4"
                                    aria-hidden="true"
                                />
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-medium text-muted-foreground hover:text-foreground"
                                >
                                    Iniciar sessão
                                </Link>
                                <Link
                                    href={register()}
                                    className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
                                >
                                    Criar conta
                                </Link>
                            </>
                        )}
                    </nav>
                </header>

                <section className="mx-auto flex w-full max-w-6xl flex-1 items-center px-5 py-16 sm:px-8 lg:py-24">
                    <div className="max-w-3xl space-y-8">
                        <div className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1.5 text-sm text-muted-foreground">
                            <Wallet className="size-4" aria-hidden="true" />
                            Gestão financeira pessoal
                        </div>
                        <div className="space-y-5">
                            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                                As tuas finanças, com mais clareza e controlo.
                            </h1>
                            <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
                                Organiza a tua vida financeira, acompanha os
                                teus movimentos e toma decisões com informação
                                clara.
                            </p>
                        </div>
                        {!auth.user && (
                            <div className="flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href={register()}
                                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground"
                                >
                                    Começar a utilizar{' '}
                                    <ArrowRight
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                                <Link
                                    href={login()}
                                    className="inline-flex min-h-12 items-center justify-center rounded-lg border border-border px-5 text-sm font-medium hover:bg-muted"
                                >
                                    Já tenho conta
                                </Link>
                            </div>
                        )}
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <ShieldCheck
                                className="size-4"
                                aria-hidden="true"
                            />
                            A tua conta e os teus dados protegidos.
                        </div>
                    </div>
                </section>
                <footer className="border-t border-border">
                    <div className="mx-auto flex w-full max-w-6xl items-center px-5 py-5 text-xs text-muted-foreground sm:px-8">
                        Orbe · Gestão financeira pessoal
                    </div>
                </footer>
            </main>
        </>
    );
}
