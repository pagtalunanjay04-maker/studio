'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatCurrency } from '@/lib/utils';
import { useAppContext } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { Input } from '../ui/input';
import { useUser } from '@/firebase';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { cn } from '@/lib/utils';

type ProductCardProps = {
  product: Product;
};

export function ProductCard({ product }: ProductCardProps) {
  const { dispatch } = useAppContext();
  const { toast } = useToast();
  const { user } = useUser();
  const isPerKg = product.unit === 'kg';
  const step = isPerKg ? 0.1 : 1;
  const minQuantity = isPerKg ? 0.1 : 1;
  
  const [quantity, setQuantity] = useState(minQuantity);
  const [isAuthAlertOpen, setAuthAlertOpen] = useState(false);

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
    if (!user) {
      setAuthAlertOpen(true);
      return;
    }

    if (product.stock <= 0) {
      toast({
        title: 'Out of Stock',
        description: `${product.name} is currently unavailable.`,
        variant: 'destructive',
      });
      return;
    }

    dispatch({ type: 'ADD_TO_CART', payload: { productId: product.id, quantity } });
    
    toast({
      title: 'Item Added to Cart',
      description: `${quantity} x ${product.name} has been added to your order.`,
      action: <ShoppingCart className="h-5 w-5 text-foreground" />,
    });
  };

  return (
    <>
    <Card className="group flex h-full flex-col overflow-hidden transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1">
      <CardHeader className="p-0">
        <div className="relative h-48 w-full overflow-hidden">
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
            data-ai-hint={product.imageHint}
          />
           <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>
      </CardHeader>
      <CardContent className="flex-grow p-4">
        <div className="flex items-start justify-between gap-2">
            <CardTitle className="font-headline text-lg">{product.name}</CardTitle>
            <Badge variant={product.stock > 0 ? 'secondary' : 'destructive'} className={cn(product.stock > 0 && "border-green-500/50 bg-green-100 text-green-900 dark:bg-green-900/20 dark:text-green-200")}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
            </Badge>
        </div>
        {product.description && <p className="mt-2 text-sm text-muted-foreground text-balance">{product.description}</p>}
      </CardContent>
      <CardFooter className="flex flex-col items-stretch gap-4 p-4 pt-0">
        <div className="flex items-center justify-between">
            <p className="text-xl font-bold text-primary">
            {formatCurrency(product.price)}
            <span className="text-sm font-normal text-muted-foreground">/{product.unit}</span>
            </p>
            <div className="flex items-center gap-2">
                <Button size="icon" variant="outline" className="h-8 w-8 rounded-full transition-transform active:scale-90" onClick={() => handleQuantityChange(quantity - step)} disabled={product.stock <= 0}>
                    <Minus size={16} />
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
                <Button size="icon" variant="outline" className="h-8 w-8 rounded-full transition-transform active:scale-90" onClick={() => handleQuantityChange(quantity + step)} disabled={quantity >= product.stock}>
                    <Plus size={16} />
                </Button>
            </div>
        </div>
        <Button onClick={handleAddToCart} disabled={product.stock <= 0} className="w-full transition-transform active:scale-95">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
        </Button>
      </CardFooter>
    </Card>

    <AlertDialog open={isAuthAlertOpen} onOpenChange={setAuthAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle>Authentication Required</AlertDialogTitle>
                <AlertDialogDescription>
                    Users are required to sign up or log in before they can purchase products and manage their orders.
                </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction asChild>
                    <Link href="/login">Login / Sign Up</Link>
                </AlertDialogAction>
            </AlertDialogFooter>
        </AlertDialogContent>
    </AlertDialog>
    </>
  );
}
