'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { HardHat } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useContext, useEffect } from 'react';
import { AppContext } from '@/contexts/AppContext';

export default function Home() {
  const router = useRouter();
  const context = useContext(AppContext);

  useEffect(() => {
    if (context?.isAdmin) {
      router.push('/admin/dashboard');
    }
  }, [context?.isAdmin, router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-8">
      <div className="flex flex-col items-center text-center">
        <div className="mb-8 flex items-center justify-center rounded-full bg-primary p-6 text-primary-foreground">
          <HardHat className="h-16 w-16" />
        </div>
        <h1 className="font-headline text-5xl font-bold text-primary md:text-7xl">
          Hardware Hub
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
          Your one-stop solution for hardware sales and management.
        </p>
      </div>
      <div className="mt-12 flex flex-col gap-4 sm:flex-row">
        <Button asChild size="lg" className="font-bold">
          <Link href="/shop">Proceed for Buyers</Link>
        </Button>
        <Button asChild size="lg" variant="outline" className="font-bold">
          <Link href="/admin/login">Admin Login</Link>
        </Button>
      </div>
    </main>
  );
}
