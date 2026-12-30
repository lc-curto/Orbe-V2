import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { MobileBottomBar } from '@/components/mobile-bottom-bar';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <div className="hidden lg:block">
                <AppSidebar />
            </div>
            <AppContent
                variant="sidebar"
                className="min-w-0 overflow-x-clip pb-24 lg:pb-0"
            >
                <div className="hidden lg:block">
                    <AppSidebarHeader breadcrumbs={breadcrumbs} />
                </div>
                {children}
            </AppContent>
            <MobileBottomBar />
        </AppShell>
    );
}
