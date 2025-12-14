'use client';

import Image from 'next/image';
import { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card';
import { formatCurrency } from '@/lib/utils';
import { useAppContext } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';

type PosProductCardProps = {
  product: Product;
};

export function PosProductCard({ product }: PosProductCardProps) {
  const { dispatch } = useAppContext();
  const { toast } = useToast();
  const isPerKg = product.unit === 'kg';
  const step = isPerKg ? 0.1 : 1;
  const minQuantity = isPerKg ? 0.1 : 1;

  const [quantity, setQuantity] = useState(minQuantity);

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity > product.stock) {
      setQuantity(product.stock);
    } else if (newQuantity < minQuantity) {
      setQuantity(minQuantity);
    } else {
      setQuantity(newQuantity);
    }
  };

  const handleAddToCart = () => {
    if (product.stock <= 0) {
      toast({
        title: 'Out of Stock',
        description: `${product.name} is currently unavailable.`,
        variant: 'destructive',
      });
      return;
    }
    dispatch({ type: 'ADD_TO_POS_CART', payload: { product, quantity } });
    toast({
      description: `${quantity} ${product.unit} of ${product.name} added to sale.`,
    });
  };

  return (
    <Card 
      className="flex flex-col overflow-hidden transition-shadow hover:shadow-md h-full"
    >
      <CardHeader className="p-0">
        <div className="relative aspect-video w-full">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
            data-ai-hint={product.imageHint}
          />
           {product.stock === 0 && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="text-white font-bold text-lg tracking-wider">OUT OF STOCK</span>
                </div>
            )}
        </div>
      </CardHeader>
      <CardContent className="p-3 flex-grow">
        <p className="font-semibold leading-tight">{product.name}</p>
        <p className="text-xs text-muted-foreground">{product.stock} in stock</p>
      </CardContent>
      <CardFooter className="p-3 pt-0 flex flex-col items-stretch gap-3">
        <div className="flex justify-between items-center">
            <p className="font-bold text-primary">
            {formatCurrency(product.price)}
            <span className="text-sm font-normal text-muted-foreground">/{product.unit}</span>
            </p>
            <div className="flex items-center gap-1.5">
                <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => handleQuantityChange(quantity - step)} disabled={product.stock <= 0}>
                    <Minus size={14} />
                </Button>
                <Input
                    type="number"
                    value={isPerKg ? quantity.toFixed(1) : quantity}
                    onChange={(e) => handleQuantityChange(parseFloat(e.target.value) || 0)}
                    className="h-7 w-14 text-center"
                    step={step}
                    min={minQuantity}
                    max={product.stock}
                    disabled={product.stock <= 0}
                />
                <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => handleQuantityChange(quantity + step)} disabled={quantity >= product.stock}>
                    <Plus size={14} />
                </Button>
            </div>
        </div>
         <Button onClick={handleAddToCart} disabled={product.stock <= 0} size="sm">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Sale
        </Button>
      </CardFooter>
    </Card>
  );
}
