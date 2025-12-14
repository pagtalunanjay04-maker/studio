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
import { Minus, Plus, ShoppingCart, AlertTriangle } from 'lucide-react';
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
  const [isAlertOpen, setAlertOpen] = useState(false);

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
      setAlertOpen(true);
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
      <CardFooter className="flex flex-col items-stretch gap-4 p-4 pt-0">
        <div className="flex items-center justify-between">
            <p className="text-xl font-bold text-primary">
            {formatCurrency(product.price)}
            <span className="text-sm font-normal text-muted-foreground">/{product.unit}</span>
            </p>
            <div className="flex items-center gap-2">
                <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => handleQuantityChange(quantity - step)} disabled={product.stock <= 0}>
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
                <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => handleQuantityChange(quantity + step)} disabled={quantity >= product.stock}>
                    <Plus size={16} />
                </Button>
            </div>
        </div>
        <Button onClick={handleAddToCart} disabled={product.stock <= 0} className="w-full">
            <ShoppingCart className="mr-2 h-4 w-4" />
            Add to Cart
        </Button>
      </CardFooter>
    </Card>

    <AlertDialog open={isAlertOpen} onOpenChange={setAlertOpen}>
        <AlertDialogContent>
            <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="text-primary" />
                    Login Required
                </AlertDialogTitle>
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