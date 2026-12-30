import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { PropsWithChildren } from 'react';

export default function SettingsLayout({ children }: PropsWithChildren) {
    return (
        <div className="mx-auto w-full min-w-0 max-w-3xl px-4 py-6 sm:px-6 lg:py-8">
            <Link
                href="/more?section=general"
                className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
                <ArrowLeft className="size-4" aria-hidden="true" />
                Voltar a Mais
            </Link>
            {children}
        </div>
    );
}
