import * as React from 'react';

import { cn } from '@/lib/utils';

type SurfaceProps = React.ComponentProps<'section'> & {
    variant?: 'default' | 'muted' | 'elevated';
    padding?: 'none' | 'sm' | 'default' | 'lg';
};

const variants = {
    default: 'border border-border bg-card text-card-foreground',
    muted: 'border border-border/70 bg-muted/40 text-foreground',
    elevated: 'border border-border bg-card text-card-foreground shadow-sm',
};

const paddings = {
    none: 'p-0',
    sm: 'p-3',
    default: 'p-4',
    lg: 'p-5 sm:p-6',
};

function Surface({
    className,
    variant = 'default',
    padding = 'default',
    ...props
}: SurfaceProps) {
    return (
        <section
            data-slot="surface"
            className={cn('min-w-0 rounded-xl', variants[variant], paddings[padding], className)}
            {...props}
        />
    );
}

export { Surface };
