import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export type SearchableSelectOption = {
    value: string;
    label: string;
    keywords?: string;
};

type SearchableSelectProps = {
    value?: string;
    onValueChange: (value: string) => void;
    options: SearchableSelectOption[];
    placeholder?: string;
    searchPlaceholder?: string;
    emptyMessage?: string;
    'aria-label': string;
    disabled?: boolean;
};

export function SearchableSelect({
    value,
    onValueChange,
    options,
    placeholder = 'Select an option',
    searchPlaceholder = 'Search...',
    emptyMessage = 'No results found.',
    'aria-label': ariaLabel,
    disabled,
}: SearchableSelectProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const selected = options.find((option) => option.value === value);
    const filtered = useMemo(() => {
        const term = query.trim().toLocaleLowerCase();
        if (!term) return options;
        return options.filter((option) =>
            `${option.label} ${option.value} ${option.keywords ?? ''}`.toLocaleLowerCase().includes(term),
        );
    }, [options, query]);

    return (
        <div className="relative w-full">
            <Button
                type="button"
                variant="outline"
                role="combobox"
                aria-expanded={open}
                aria-label={ariaLabel}
                disabled={disabled}
                className="h-11 w-full justify-between font-normal"
                onClick={() => setOpen((current) => !current)}
            >
                <span className="truncate">{selected?.label ?? placeholder}</span>
                <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" aria-hidden="true" />
            </Button>
            {open && (
                <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover p-1 text-popover-foreground shadow-md">
                    <div className="relative p-1">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <Input
                            autoFocus
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder={searchPlaceholder}
                            aria-label={searchPlaceholder}
                            className="h-10 pl-9"
                        />
                    </div>
                    <div role="listbox" aria-label={ariaLabel} className="max-h-60 overflow-y-auto p-1">
                        {filtered.length === 0 ? (
                            <p className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyMessage}</p>
                        ) : filtered.map((option) => (
                            <button
                                type="button"
                                role="option"
                                aria-selected={option.value === value}
                                key={option.value}
                                onClick={() => {
                                    onValueChange(option.value);
                                    setOpen(false);
                                    setQuery('');
                                }}
                                className={cn(
                                    'flex min-h-10 w-full items-center rounded-sm px-3 text-left text-sm hover:bg-accent hover:text-accent-foreground',
                                    option.value === value && 'bg-accent/60',
                                )}
                            >
                                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                                {option.value === value && <Check className="ml-2 size-4 shrink-0" aria-hidden="true" />}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
