'use client';

import { useState } from 'react';
import { ShopHeader } from '@/components/shop/ShopHeader';
import { ProductGrid } from '@/components/shop/ProductGrid';
import { Cart } from '@/components/shop/Cart';

export default function ShopPage() {
  const [isCartOpen, setCartOpen] = useState(false);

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
