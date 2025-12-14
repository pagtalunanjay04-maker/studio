'use client';

import { useState, useEffect, useContext } from 'react';
import { useRouter } from 'next/navigation';
import { AppContext } from '@/contexts/AppContext';
import { ShopHeader } from '@/components/shop/ShopHeader';
import { ProductGrid } from '@/components/shop/ProductGrid';
import { Cart } from '@/components/shop/Cart';

export default function HomePage() {
  const [isCartOpen, setCartOpen] = useState(false);
  const router = useRouter();
  const context = useContext(AppContext);

  useEffect(() => {
    if (context?.isAdmin) {
      router.push('/admin/dashboard');
    }
  }, [context?.isAdmin, router]);

  return (
    <div className="min-h-screen bg-background">
      <ShopHeader onCartOpen={() => setCartOpen(true)} />
      <main>
        <ProductGrid />
      </main>
      <Cart isOpen={isCartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}
