import { Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import {
    ArrowLeftRight,
    CreditCard,
    House,
    MoreHorizontal,
    Plus,
} from 'lucide-react';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard } from '@/routes';
import { useTranslation } from '@/lib/translations';

const itemClass =
    'flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2 text-[11px] font-medium leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

export function MobileBottomBar() {
    const { isCurrentUrl } = useCurrentUrl();
    const t = useTranslation();
    const [isVisible, setIsVisible] = useState(true);
    const previousScrollY = useRef(0);
    const accumulatedDelta = useRef(0);

    useEffect(() => {
        previousScrollY.current = window.scrollY;

        const handleScroll = () => {
            const currentScrollY = Math.max(0, window.scrollY);
            const delta = currentScrollY - previousScrollY.current;

            previousScrollY.current = currentScrollY;

            if (currentScrollY <= 48) {
                accumulatedDelta.current = 0;
                setIsVisible(true);
                return;
            }

            if (Math.abs(delta) < 2) return;

            accumulatedDelta.current += delta;

            if (accumulatedDelta.current > 12) {
                if (
                    !document.activeElement?.closest(
                        `nav[aria-label="${t('navigation.primary')}"]`,
                    )
                ) {
                    setIsVisible(false);
                }
                accumulatedDelta.current = 0;
            } else if (accumulatedDelta.current < -12) {
                setIsVisible(true);
                accumulatedDelta.current = 0;
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav
            aria-label={t("navigation.primary")}

            aria-hidden={!isVisible}
            inert={!isVisible}

            className={`fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] backdrop-blur transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none lg:hidden ${isVisible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-full opacity-0'}`}
        >
            <div className="mx-auto flex w-full max-w-xl items-end justify-between gap-1">
                <Link
                    href={dashboard()}
                    prefetch
                    aria-current={
                        isCurrentUrl(dashboard()) ? 'page' : undefined
                    }
                    className={`${itemClass} ${isCurrentUrl(dashboard()) ? 'text-primary' : 'text-muted-foreground'}`}
                >
                    <House className="size-5" aria-hidden="true" />
                    <span>{t('navigation.dashboard')}</span>
                </Link>

                <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    title={t("navigation.transactions_unavailable")}
                    className={`${itemClass} cursor-not-allowed text-muted-foreground/50`}
                >
                    <ArrowLeftRight className="size-5" aria-hidden="true" />
                    <span>{t('navigation.transactions')}</span>
                </button>

                <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    title={t("navigation.create_unavailable_title")}
                    className="relative -mt-5 flex size-14 shrink-0 items-center justify-center rounded-full border-4 border-background bg-primary text-primary-foreground shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <Plus className="size-6" aria-hidden="true" />
                    <span className="sr-only">
                        {t('navigation.create_unavailable')}
                    </span>
                </button>

                <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    title={t("navigation.cards_unavailable")}
                    className={`${itemClass} cursor-not-allowed text-muted-foreground/50`}
                >
                    <CreditCard className="size-5" aria-hidden="true" />
                    <span>{t('navigation.cards')}</span>
                </button>

                <Link
                    href="/more"
                    prefetch
                    aria-current={isCurrentUrl('/more') ? 'page' : undefined}
                    className={`${itemClass} ${isCurrentUrl('/more') ? 'text-primary' : 'text-muted-foreground'}`}
                >
                    <MoreHorizontal className="size-5" aria-hidden="true" />
                    <span>{t('navigation.more')}</span>
                </Link>
            </div>
        </nav>
    );
}
