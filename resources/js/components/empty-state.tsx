import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

type EmptyStateProps = {
    title: string;
    description?: string;
    icon?: ReactNode;
    action?: ReactNode;
    className?: string;
};

export function EmptyState({
    title,
    description,
    icon,
    action,
    className,
}: EmptyStateProps) {
    return (
        <section
            className={cn(
                'flex min-h-40 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border px-5 py-8 text-center',
                className,
            )}
        >
            {icon && (
                <div
                    aria-hidden="true"
                    className="text-muted-foreground [&_svg]:size-8"
                >
                    {icon}
                </div>
            )}
            <div className="max-w-md space-y-1">
                <h3 className="text-base font-semibold text-foreground">
                    {title}
                </h3>
                {description && (
                    <p className="text-sm text-muted-foreground">
                        {description}
                    </p>
                )}
            </div>
            {action && <div className="pt-1">{action}</div>}
        </section>
    );
}
