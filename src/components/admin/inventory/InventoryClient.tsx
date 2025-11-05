'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { PlusCircle } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { InventoryTable } from './InventoryTable';
import { ProductForm } from './ProductForm';
import { Product, Unit } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export function InventoryClient() {
  const { products } = useAppContext();
  const [isFormOpen, setFormOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [defaultUnit, setDefaultUnit] = useState<Unit>('piece');
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleOpenForm = (product: Product | null = null, unit: Unit = 'piece') => {
    setSelectedProduct(product);
    setDefaultUnit(unit);
    setFormOpen(true);
  };

  if (!isClient) {
    return (
        <div className="p-4 md:p-6 lg:p-8 space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                <Skeleton className="h-10 w-80" />
                <div className="flex gap-2 self-end sm:self-auto">
                    <Skeleton className="h-9 w-32" />
                    <Skeleton className="h-9 w-36" />
                </div>
            </div>
            <Skeleton className="h-96 w-full" />
        </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
        <h1 className="text-3xl font-bold font-headline">Inventory Management</h1>
        <div className="flex gap-2 self-end sm:self-auto">
          <Button onClick={() => handleOpenForm(null, 'piece')} size="sm">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add Product
          </Button>
          <Button onClick={() => handleOpenForm(null, 'kg')} variant="secondary" size="sm">
            <PlusCircle className="mr-2 h-4 w-4" />
            Add By Weight
          </Button>
        </div>
      </div>

      <InventoryTable products={products} onEdit={handleOpenForm} />
      
      <ProductForm 
        isOpen={isFormOpen}
        onOpenChange={setFormOpen}
        product={selectedProduct}
        defaultUnit={defaultUnit}
      />
    </div>
  );
}
