import type { Auth } from '@/types/auth';

declare module '@inertiajs/core' {
    interface PageProps {
        auth: Auth;
        name: string;
        locale: string;
        sidebarOpen: boolean;
    }
}

export {};
