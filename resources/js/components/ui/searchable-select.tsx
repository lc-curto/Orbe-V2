import { Check, ChevronsUpDown, Search } from 'lucide-react';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export type SearchableSelectOption = {
    value: string;
    label: string;
    keywords?: string;
    disabled?: boolean;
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
    clearable?: boolean;
    clearLabel?: string;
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
    clearable = false,
    clearLabel = 'Clear selection',
}: SearchableSelectProps) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const listboxId = useId();
    const selected = options.find((option) => option.value === value);

    const filtered = useMemo(() => {
        const term = query.trim().toLocaleLowerCase();
        const matches = term
            ? options.filter((option) =>
                  `${option.label} ${option.value} ${option.keywords ?? ''}`.toLocaleLowerCase().includes(term),
              )
            : options;

        return matches.filter((option) => !option.disabled);
    }, [options, query]);

    useEffect(() => {
        if (!open) return;

        searchRef.current?.focus();

        function handlePointerDown(event: PointerEvent) {
            if (event.target instanceof Node && !rootRef.current?.contains(event.target)) {
                setOpen(false);
                setQuery('');
            }
        }

        document.addEventListener('pointerdown', handlePointerDown);
        return () => document.removeEventListener('pointerdown', handlePointerDown);
    }, [open]);

    useEffect(() => {
        setActiveIndex(0);
    }, [query]);

    function closeAndRestoreFocus() {
        setOpen(false);
        setQuery('');
        triggerRef.current?.focus();
    }

    function selectOption(option: SearchableSelectOption) {
        onValueChange(option.value);
        closeAndRestoreFocus();
    }

    function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key === 'ArrowDown') {
            event.preventDefault();
            setActiveIndex((index) => Math.min(index + 1, filtered.length - 1));
        } else if (event.key === 'ArrowUp') {
            event.preventDefault();
            setActiveIndex((index) => Math.max(index - 1, 0));
        } else if (event.key === 'Home' && filtered.length > 0) {
            event.preventDefault();
            setActiveIndex(0);
        } else if (event.key === 'End' && filtered.length > 0) {
            event.preventDefault();
            setActiveIndex(filtered.length - 1);
        } else if (event.key === 'Enter' && filtered[activeIndex]) {
            event.preventDefault();
            selectOption(filtered[activeIndex]);
        } else if (event.key === 'Escape') {
            event.preventDefault();
            closeAndRestoreFocus();
        }
    }

    return (
        <div ref={rootRef} className="relative w-full">
            <Button
                ref={triggerRef}
                type="button"
                variant="outline"
                role="combobox"
                aria-expanded={open}
                aria-controls={listboxId}
                aria-haspopup="listbox"
                aria-label={ariaLabel}
                disabled={disabled}
                className="h-11 w-full justify-between font-normal"
                onClick={() => {
                    setOpen((current) => !current);
                    setQuery('');
                }}
                onKeyDown={(event) => {
                    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        setOpen(true);
                    }
                }}
            >
                <span className="truncate">{selected?.label ?? placeholder}</span>
                <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" aria-hidden="true" />
            </Button>
            {open && (
                <div className="absolute z-50 mt-1 w-full rounded-md border bg-popover p-1 text-popover-foreground shadow-md">
                    <div className="relative p-1">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                        <Input
                            ref={searchRef}
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={searchPlaceholder}
                            aria-label={searchPlaceholder}
                            aria-controls={listboxId}
                            aria-activedescendant={filtered[activeIndex] ? `${listboxId}-${activeIndex}` : undefined}
                            className="h-10 pl-9"
                        />
                    </div>
                    <div id={listboxId} role="listbox" aria-label={ariaLabel} className="max-h-60 overflow-y-auto p-1">
                        {filtered.length === 0 ? (
                            <p role="status" className="px-3 py-6 text-center text-sm text-muted-foreground">{emptyMessage}</p>
                        ) : filtered.map((option, index) => (
                            <div
                                id={`${listboxId}-${index}`}
                                role="option"
                                aria-selected={option.value === value}
                                key={option.value}
                                onMouseEnter={() => setActiveIndex(index)}
                                onClick={() => selectOption(option)}
                                className={cn(
                                    'flex min-h-10 cursor-pointer items-center rounded-sm px-3 text-left text-sm',
                                    index === activeIndex && 'bg-accent text-accent-foreground',
                                    option.value === value && 'font-medium',
                                )}
                            >
                                <span className="min-w-0 flex-1 truncate">{option.label}</span>
                                {option.value === value && <Check className="ml-2 size-4 shrink-0" aria-hidden="true" />}
                            </div>
                        ))}
                    </div>
                    {clearable && value && (
                        <div className="border-t border-border p-1">
                            <button
                                type="button"
                                className="min-h-10 w-full rounded-sm px-3 text-left text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                                onClick={() => {
                                    onValueChange('');
                                    closeAndRestoreFocus();
                                }}
                            >
                                {clearLabel}
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
