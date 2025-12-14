'use client';

import Image from 'next/image';
import { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { useAppContext } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { Plus } from 'lucide-react';

type PosProductCardProps = {
  product: Product;
};

export function PosProductCard({ product }: PosProductCardProps) {
  const { dispatch } = useAppContext();
  const { toast } = useToast();

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast({
        title: 'Out of Stock',
        description: `${product.name} is currently unavailable.`,
        variant: 'destructive',
      });
      return;
    }
    dispatch({ type: 'ADD_TO_POS_CART', payload: { product, quantity: 1 } });
    toast({
      description: `${product.name} added to sale.`,
    });
  };

  return (
    <Card 
      className="flex flex-col overflow-hidden transition-shadow hover:shadow-md cursor-pointer h-full"
      onClick={handleAddToCart}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && handleAddToCart()}
    >
      <CardHeader className="p-0">
        <div className="relative aspect-square w-full">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
            data-ai-hint={product.imageHint}
          />
           {product.stock === 0 && (
                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">OUT OF STOCK</span>
                </div>
            )}
        </div>
      </CardHeader>
      <CardContent className="p-3 flex-grow">
        <p className="font-semibold leading-tight">{product.name}</p>
      </CardContent>
      <CardFooter className="p-3 pt-0 flex justify-between items-center">
        <p className="font-bold text-primary">
          {formatCurrency(product.price)}
          <span className="text-sm font-normal text-muted-foreground">/{product.unit}</span>
        </p>
        <p className="text-xs text-muted-foreground">{product.stock} in stock</p>
      </CardFooter>
    </Card>
  );
}
