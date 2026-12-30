import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type SectionHeaderProps = {
    title: string;
    description?: string;
    action?: ReactNode;
    className?: string;
};

export function SectionHeader({
    title,
    description,
    action,
    className,
}: SectionHeaderProps) {
    return (
        <header
            className={cn(
                'flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between',
                className,
            )}
        >
            <div className="min-w-0 space-y-1">
                <h2 className="text-base font-semibold tracking-tight text-foreground">
                    {title}
                </h2>
                {description && (
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {action && (
                <div className="flex min-w-0 flex-wrap items-center gap-2 lg:shrink-0">
                    {action}
                </div>
            )}
        </header>
    );
}
