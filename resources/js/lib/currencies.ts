export function formatCurrencyLabel(code: string, locale = 'en'): string {
    const names = new Intl.DisplayNames([locale], {
        type: 'currency',
    });
    const name = names.of(code) ?? code;
    const symbol = new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: code,
    })
        .formatToParts(0)
        .find((part) => part.type === 'currency')?.value;

    return `${code} — ${name}${symbol ? ` (${symbol})` : ''}`;
}
