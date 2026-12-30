import { Head, Link } from '@inertiajs/react';
import {
    ChevronRight,
    CircleHelp,
    LockKeyhole,
    Palette,
    Settings2,
    UserRound,
} from 'lucide-react';
import { useState } from 'react';
import { usePage } from '@inertiajs/react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';

type Section = 'manage' | 'general' | 'about';

function EmptySection({
    title,
    description,
}: {
    title: string;
    description: string;
}) {
    return (
        <div className="flex min-h-44 flex-col items-center justify-center rounded-xl border border-dashed border-border px-6 py-10 text-center">
            <CircleHelp
                className="mb-3 size-6 text-muted-foreground"
                aria-hidden="true"
            />
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                {description}
            </p>
        </div>
    );
}

export default function More() {
    const page = usePage<{ locale: string }>();
    const { locale } = page.props;
    const url = page.url;
    const initialSection = new URLSearchParams(url.split('?')[1] ?? '').get(
        'section',
    );
    const [section, setSection] = useState<Section>(
        initialSection === 'general'
            ? 'general'
            : initialSection === 'about'
              ? 'about'
              : 'manage',
    );
    const copy =
        locale === 'en-GB'
            ? {
                  title: 'More options',
                  subtitle: 'Manage your application and account',
                  manage: 'Manage',
                  general: 'General',
                  about: 'About',
                  managementTitle: 'Financial management',
                  managementDescription:
                      'Accounts and Categories will appear here when their pages are available.',
                  preferences: 'Preferences',
                  preferencesDescription: 'Currency, time zone and display',
                  profile: 'Profile',
                  profileDescription: 'Name and sign-in email',
                  security: 'Security',
                  securityDescription: 'Password and account protection',
                  appearance: 'Appearance',
                  appearanceDescription: 'Light, dark or system theme',
                  aboutTitle: 'About Orbe',
                  aboutDescription:
                      'Company information and support resources will be available here when defined.',
              }
            : {
                  title: 'Mais opções',
                  subtitle: 'Gestão e configurações da aplicação',
                  manage: 'Gerir',
                  general: 'Geral',
                  about: 'Sobre',
                  managementTitle: 'Gestão financeira',
                  managementDescription:
                      'As áreas de Contas e Categorias serão apresentadas aqui quando as respetivas páginas estiverem disponíveis.',
                  preferences: 'Preferências',
                  preferencesDescription: 'Moeda, fuso horário e visualização',
                  profile: 'Perfil',
                  profileDescription: 'Nome e e-mail de acesso',
                  security: 'Segurança',
                  securityDescription: 'Palavra-passe e proteção da conta',
                  appearance: 'Aparência',
                  appearanceDescription: 'Tema claro, escuro ou automático',
                  aboutTitle: 'Sobre o Orbe',
                  aboutDescription:
                      'A informação institucional e os recursos de suporte serão disponibilizados quando estiverem definidos.',
              };
    const sections: { value: Section; label: string }[] = [
        { value: 'manage', label: copy.manage },
        { value: 'general', label: copy.general },
        { value: 'about', label: copy.about },
    ];
    const generalItems = [
        {
            title: copy.preferences,
            description: copy.preferencesDescription,
            href: '/settings/preferences',
            icon: Settings2,
        },
        {
            title: copy.profile,
            description: copy.profileDescription,
            href: '/settings/profile',
            icon: UserRound,
        },
        {
            title: copy.security,
            description: copy.securityDescription,
            href: '/settings/security',
            icon: LockKeyhole,
        },
        {
            title: copy.appearance,
            description: copy.appearanceDescription,
            href: '/settings/appearance',
            icon: Palette,
        },
    ];

    return (
        <>
            <Head title={copy.title} />
            <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
                <header>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        {copy.title}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {copy.subtitle}
                    </p>
                </header>
                <ToggleGroup
                    type="single"
                    value={section}
                    onValueChange={(value) => {
                        if (value) setSection(value as Section);
                    }}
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
                        <EmptySection
                            title={copy.managementTitle}
                            description={copy.managementDescription}
                        />
                    )}
                    {section === 'general' && (
                        <nav
                            aria-label="Configurações gerais"
                            className="divide-y divide-border"
                        >
                            {generalItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.title}
                                        href={item.href}
                                        className="group flex min-h-16 items-center gap-4 py-3 transition-colors outline-none focus-visible:rounded-lg focus-visible:ring-2 focus-visible:ring-ring"
                                    >
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
                                            <Icon
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-sm font-medium text-foreground">
                                                {item.title}
                                            </span>
                                            <span className="mt-0.5 block text-sm text-muted-foreground">
                                                {item.description}
                                            </span>
                                        </span>
                                        <ChevronRight
                                            className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                );
                            })}
                        </nav>
                    )}
                    {section === 'about' && (
                        <EmptySection
                            title={copy.aboutTitle}
                            description={copy.aboutDescription}
                        />
                    )}
                </section>
            </main>
        </>
    );
}
