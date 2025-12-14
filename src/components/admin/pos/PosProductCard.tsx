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
      className="group flex h-full flex-col overflow-hidden transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-0.5"
    >
      <CardHeader className="p-0">
        <div className="relative aspect-square w-full overflow-hidden">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
            data-ai-hint={product.imageHint}
          />
           {product.stock === 0 && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <span className="text-white font-bold text-lg tracking-wider">OUT OF STOCK</span>
                </div>
            )}
            <div className="absolute bottom-0 w-full bg-gradient-to-t from-black/60 to-transparent p-2">
                <p className="font-semibold leading-tight text-white shadow-black [text-shadow:0_1px_3px_var(--tw-shadow-color)]">{product.name}</p>
                <p className="text-xs text-white/80">{product.stock} in stock</p>
            </div>
        </div>
      </CardHeader>
      <CardContent className="p-3 flex-grow">
         <p className="font-bold text-lg text-primary">
            {formatCurrency(product.price)}
            <span className="text-sm font-normal text-muted-foreground">/{product.unit}</span>
         </p>
      </CardContent>
      <CardFooter className="p-3 pt-0 flex flex-col items-stretch gap-3">
        <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
                <Button size="icon" variant="outline" className="h-8 w-8 rounded-full" onClick={() => handleQuantityChange(quantity - step)} disabled={product.stock <= 0}>
                    <Minus size={14} />
                </Button>
                <Input
                    type="number"
                    value={isPerKg ? quantity.toFixed(1) : quantity}
                    onChange={(e) => handleQuantityChange(parseFloat(e.target.value) || 0)}
                    className="h-8 w-16 text-center"
                    step={step}
                    min={minQuantity}
                    max={product.stock}
                    disabled={product.stock <= 0}
                />
                <Button size="icon" variant="outline" className="h-8 w-8 rounded-full" onClick={() => handleQuantityChange(quantity + step)} disabled={quantity >= product.stock}>
                    <Plus size={14} />
                </Button>
            </div>
            <Button onClick={handleAddToCart} disabled={product.stock <= 0} size="sm" className="transition-transform active:scale-95">
                <ShoppingCart className="mr-2 h-4 w-4" />
                Add to Sale
            </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
