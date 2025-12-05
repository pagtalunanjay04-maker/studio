'use client';

import Image from 'next/image';
import { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { useAppContext } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { ShoppingCart } from 'lucide-react';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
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
    
    // For per-piece items, add one. For per-kg, we let them adjust in cart.
    const quantityToAdd = product.unit === 'piece' ? 1 : 0.1;

    dispatch({ type: 'ADD_TO_CART', payload: { productId: product.id, quantity: quantityToAdd } });
    
    toast({
      title: 'Item Added to Cart',
      description: `${product.name} has been added to your order.`,
      action: <ShoppingCart className="h-5 w-5 text-foreground" />,
    });
  };

  return (
    <Card className="flex h-full flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <CardHeader className="p-0">
        <div className="relative h-48 w-full">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover"
            data-ai-hint={product.imageHint}
          />
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-4">
        <div className="flex items-start justify-between gap-2">
            <CardTitle className="font-headline text-lg">{product.name}</CardTitle>
            <Badge variant={product.stock > 0 ? 'secondary' : 'destructive'}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </Badge>
        </div>
        {product.description && <p className="mt-2 text-sm text-muted-foreground">{product.description}</p>}
      </CardContent>
      <CardFooter className="flex items-center justify-between p-4 pt-0">
        <p className="text-xl font-bold text-primary">
          {formatCurrency(product.price)}
          <span className="text-sm font-normal text-muted-foreground">/{product.unit}</span>
        </p>
        <Button onClick={handleAddToCart} disabled={product.stock <= 0}>
          Buy
        </Button>
      </CardFooter>
    </Card>
  );
}
