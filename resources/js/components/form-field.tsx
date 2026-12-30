import {
    cloneElement,
    isValidElement,
    useId,
    type ReactElement,
    type ReactNode,
} from 'react';

import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

type FormControlProps = {
    id?: string;
    'aria-describedby'?: string;
    'aria-invalid'?: boolean;
};

type FormFieldProps = {
    label: string;
    children: ReactElement<FormControlProps> | ReactNode;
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
    const describedBy =
        [descriptionId, errorId].filter(Boolean).join(' ') || undefined;

    const control = isValidElement<FormControlProps>(children)
        ? cloneElement(children, {
              id: fieldId,
              'aria-describedby': describedBy,
              'aria-invalid': error ? true : undefined,
          })
        : children;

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
                {control}
            </div>

            {description && (
                <p id={descriptionId} className="text-sm text-muted-foreground">
                    {description}
                </p>
            )}

            {error && (
                <p
                    id={errorId}
                    role="alert"
                    className="text-sm text-destructive"
                >
                    {error}
                </p>
            )}
        </div>
    );
}
