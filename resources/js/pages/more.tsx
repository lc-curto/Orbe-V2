import { Head, Link, usePage } from '@inertiajs/react';
import {
    ChevronRight,
    CircleHelp,
    LockKeyhole,
    Settings2,
    UserRound,
} from 'lucide-react';
import { useState } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { useTranslation } from '@/lib/translations';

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
    const url = usePage().url;
    const t = useTranslation();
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

    const sections: { value: Section; label: string }[] = [
        { value: 'manage', label: t('more.manage') },
        { value: 'general', label: t('more.general') },
        { value: 'about', label: t('more.about') },
    ];

    const generalItems = [
        {
            title: t('more.preferences'),
            description: t('more.preferences_description'),
            href: '/settings/preferences',
            icon: Settings2,
        },
        {
            title: t('more.profile'),
            description: t('more.profile_description'),
            href: '/settings/profile',
            icon: UserRound,
        },
        {
            title: t('more.security'),
            description: t('more.security_description'),
            href: '/settings/security',
            icon: LockKeyhole,
        },
    ];

    return (
        <>
            <Head title={t('more.title')} />
            <main className="mx-auto w-full max-w-3xl space-y-6 px-4 py-6 sm:px-6 lg:py-8">
                <header>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        {t('more.title')}
                    </h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {t('more.subtitle')}
                    </p>
                </header>
                <ToggleGroup
                    type="single"
                    value={section}
                    onValueChange={(value) => {
                        if (value) setSection(value as Section);
                    }}
                    aria-label={t('more.sections')}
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
                            title={t('more.management_title')}
                            description={t('more.management_description')}
                        />
                    )}
                    {section === 'general' && (
                        <nav
                            aria-label={t('more.general_settings')}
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
                            title={t('more.about_title')}
                            description={t('more.about_description')}
                        />
                    )}
                </section>
            </main>
        </>
    );
}
