import { Head, Link } from '@inertiajs/react';
import { ArrowDownUp, CircleHelp, LockKeyhole, Palette, Settings2, UserRound } from 'lucide-react';
import { useState } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { edit as editAppearance } from '@/routes/appearance';
import { edit as editPreferences } from '@/routes/preferences';
import { edit as editProfile } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';

type Section = 'manage' | 'general' | 'about';

const sections: { value: Section; label: string }[] = [
    { value: 'manage', label: 'Gerir' },
    { value: 'general', label: 'Geral' },
    { value: 'about', label: 'Sobre' },
];

const generalItems = [
    { title: 'Preferências', description: 'Moeda, fuso horário e visualização', href: editPreferences(), icon: Settings2 },
    { title: 'Perfil', description: 'Nome e e-mail de acesso', href: editProfile(), icon: UserRound },
    { title: 'Segurança', description: 'Palavra-passe e proteção da conta', href: editSecurity(), icon: LockKeyhole },
    { title: 'Aparência', description: 'Tema claro, escuro ou automático', href: editAppearance(), icon: Palette },
];

function EmptySection({ title, description }: { title: string; description: string }) {
    return (
        <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-10 text-center">
            <CircleHelp className="mb-3 size-6 text-muted-foreground" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
        </div>
    );
}

export default function More() {
    const [section, setSection] = useState<Section>('manage');

    return (
        <>
            <Head title="Mais opções" />
            <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
                <header>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">Mais opções</h1>
                    <p className="mt-1 text-sm text-muted-foreground">Gestão e configurações da aplicação</p>
                </header>
                <ToggleGroup
                    type="single"
                    value={section}
                    onValueChange={(value) => { if (value) setSection(value as Section); }}
                    aria-label="Secções de Mais opções"
                    className="grid h-12 w-full grid-cols-3 rounded-xl bg-muted p-1"
                >
                    {sections.map((item) => (
                        <ToggleGroupItem
                            key={item.value}
                            value={item.value}
                            className="h-full rounded-lg border-0 px-3 text-sm font-medium text-muted-foreground data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-sm"
                        >
                            {item.label}
                        </ToggleGroupItem>
                    ))}
                </ToggleGroup>
                <section aria-live="polite" className="min-w-0">
                    {section === 'manage' && (
                        <EmptySection title="Gestão financeira" description="As áreas de Contas e Categorias serão apresentadas aqui quando as respetivas páginas estiverem disponíveis." />
                    )}
                    {section === 'general' && (
                        <nav aria-label="Configurações gerais" className="divide-y divide-border">
                            {generalItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link key={item.title} href={item.href} className="group flex min-h-16 items-center gap-4 py-3 outline-none transition-colors focus-visible:rounded-lg focus-visible:ring-2 focus-visible:ring-ring">
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                                            <Icon className="size-5" aria-hidden="true" />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-medium text-foreground">{item.title}</span>
                                            <span className="mt-0.5 block text-sm text-muted-foreground">{item.description}</span>
                                        </span>
                                        <ArrowDownUp className="size-4 -rotate-45 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                                    </Link>
                                );
                            })}
                        </nav>
                    )}
                    {section === 'about' && (
                        <EmptySection title="Sobre o Orbe" description="A informação institucional e os recursos de suporte serão disponibilizados nesta secção quando estiverem definidos." />
                    )}
                </section>
            </main>
        </>
    );
}

More.layout = {
    breadcrumbs: [{ title: 'Mais', href: '/more' }],
};
