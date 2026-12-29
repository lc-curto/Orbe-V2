export function formatCurrencyLabel(code: string): string {
    const names = new Intl.DisplayNames(['en'], {
        type: 'currency',
    });
    const name = names.of(code) ?? code;
    const symbol = new Intl.NumberFormat('en', {
        style: 'currency',
        currency: code,
    })
        .formatToParts(0)
        .find((part) => part.type === 'currency')?.value;

    return `${code} — ${name}${symbol ? ` (${symbol})` : ''}`;
}
