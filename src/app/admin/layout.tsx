'use client';

import { useEffect, use } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { AppContext } from '@/contexts/AppContext';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { Skeleton } from '@/components/ui/skeleton';
import { PanelLeft } from 'lucide-react';
import { ThemeToggle } from '@/components/shared/ThemeToggle';

function AuthGuard({ children }: { children: React.ReactNode }) {
  const context = use(AppContext);
  const router = useRouter();

  useEffect(() => {
    // This check runs on the client after hydration
    if (context && context.isAdmin === false) {
      router.push('/admin/login');
    }
  }, [context, router]);

  // While waiting for client-side check, show a loader or nothing
  if (!context || context.isAdmin === false) {
    return (
        <div className="flex h-screen w-screen items-center justify-center bg-background">
            <div className="w-full max-w-md space-y-4 p-4">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-64 w-full" />
            </div>
        </div>
    );
  }

  return <>{children}</>;
}


export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return (
    <AuthGuard>
      <SidebarProvider>
        <AdminSidebar />
        <SidebarInset>
          <header className="sticky top-0 z-10 flex h-14 items-center justify-between gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
            <SidebarTrigger variant="outline" size="icon" className="md:hidden">
              <PanelLeft className="h-5 w-5" />
              <span className="sr-only">Toggle Menu</span>
            </SidebarTrigger>
            <div/>
            <ThemeToggle />
          </header>
          <div className="min-h-screen">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </AuthGuard>
  );
}
