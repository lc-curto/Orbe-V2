import type { PropsWithChildren } from 'react';

export default function SettingsLayout({ children }: PropsWithChildren) {
    return <div className="w-full min-w-0 px-4 py-6 sm:px-6">{children}</div>;
}
