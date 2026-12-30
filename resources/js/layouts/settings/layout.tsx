import type { PropsWithChildren } from 'react';

export default function SettingsLayout({ children }: PropsWithChildren) {
    return (
        <div className="mx-auto w-full min-w-0 max-w-3xl px-4 py-6 sm:px-6 lg:py-8">
            {children}
        </div>
    );
}
