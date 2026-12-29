import { useId, type ReactNode } from 'react';

import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type FormFieldProps = {
    label: string;
    children: ReactNode;
    id?: string;
    description?: string;
    error?: string;
    required?: boolean;
    className?: string;
    labelClassName?: string;
};

export function FormField({
    label,
    children,
    id,
    description,
    error,
    required = false,
    className,
    labelClassName,
}: FormFieldProps) {
    const generatedId = useId();
    const fieldId = id ?? `field-${generatedId}`;
    const descriptionId = description ? `${fieldId}-description` : undefined;
    const errorId = error ? `${fieldId}-error` : undefined;
    const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined;

    return (
        <div className={cn('grid gap-2', className)}>
            <Label htmlFor={fieldId} className={labelClassName}>
                {label}
                {required && (
                    <span aria-hidden="true" className="ml-1 text-destructive">
                        *
                    </span>
                )}
            </Label>

            <div
                data-slot="form-control"
                data-invalid={error ? 'true' : undefined}
                className="min-w-0"
            >
                {children}
            </div>

            {description && (
                <p id={descriptionId} className="text-sm text-muted-foreground">
                    {description}
                </p>
            )}

            {error && (
                <p id={errorId} role="alert" className="text-sm text-destructive">
                    {error}
                </p>
            )}
            {/*
              The consumer should set the same fieldId on the control and connect
              describedBy/aria-invalid to it. This wrapper deliberately does not
              clone arbitrary children or override their controlled props.
            */}
            <span className="sr-only" data-form-field-id={fieldId} data-describedby={describedBy} />
        </div>
    );
}
