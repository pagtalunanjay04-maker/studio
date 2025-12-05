'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
  SheetDescription,
  SheetClose
} from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { formatCurrency } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { CheckoutDialog } from './CheckoutDialog';

type CartProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export function Cart({ isOpen, onOpenChange }: CartProps) {
  const { cart, products, dispatch } = useAppContext();
  const isMobile = useIsMobile();
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);

  const cartItems = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return { ...item, product };
  }).filter(item => item.product);

  const cartTotal = cartItems.reduce((total, item) => total + (item.product?.price || 0) * item.quantity, 0);

  const handleQuantityChange = (productId: string, newQuantity: number, stock: number) => {
    if (newQuantity > stock) {
        newQuantity = stock;
    }
    dispatch({ type: 'UPDATE_CART_QUANTITY', payload: { productId, quantity: newQuantity } });
  };
  
  const handleCheckoutSuccess = () => {
    setCheckoutOpen(false);
    onOpenChange(false);
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={onOpenChange}>
        <SheetContent side={isMobile ? 'bottom' : 'right'} className="flex flex-col">
          <SheetHeader>
            <SheetTitle className="font-headline text-2xl">My Order</SheetTitle>
            <SheetDescription>Review your items before checkout.</SheetDescription>
          </SheetHeader>
          {cartItems.length > 0 ? (
            <>
              <ScrollArea className="flex-grow my-4">
                <div className="pr-4">
                  {cartItems.map(item => {
                    const product = item.product!;
                    const remainingStock = product.stock - item.quantity;
                    return (
                        <div key={item.productId} className="flex items-start gap-4 py-4">
                            <Image src={product.imageUrl} alt={product.name} width={64} height={64} className="rounded-md object-cover" data-ai-hint={product.imageHint} />
                            <div className="flex-grow">
                                <p className="font-semibold">{product.name}</p>
                                <p className="text-sm text-muted-foreground">{formatCurrency(product.price)} / {product.unit}</p>
                                <p className="text-xs text-muted-foreground mt-1">Stock available: {remainingStock}</p>
                                <div className="flex items-center gap-2 mt-2">
                                    <Button size="icon" variant="outline" className="h-8 w-8" onClick={() => handleQuantityChange(product.id, item.quantity - (product.unit === 'kg' ? 0.1 : 1), product.stock)}><Minus size={16}/></Button>
                                    <Input
                                        type="number"
                                        value={product.unit === 'kg' ? item.quantity.toFixed(1) : item.quantity}
                                        onChange={(e) => handleQuantityChange(product.id, parseFloat(e.target.value) || 0, product.stock)}
                                        className="h-8 w-20 text-center"
                                        step={product.unit === 'kg' ? 0.1 : 1}
                                        min={product.unit === 'kg' ? 0.1 : 1}
                                        max={product.stock}
                                    />
                                    <Button 
                                      size="icon" 
                                      variant="outline" 
                                      className="h-8 w-8" 
                                      onClick={() => handleQuantityChange(product.id, item.quantity + (product.unit === 'kg' ? 0.1 : 1), product.stock)}
                                      disabled={item.quantity >= product.stock}
                                    >
                                      <Plus size={16}/>
                                    </Button>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="font-bold">{formatCurrency(product.price * item.quantity)}</p>
                                <Button size="icon" variant="ghost" className="h-8 w-8 mt-2 text-muted-foreground hover:text-destructive" onClick={() => dispatch({ type: 'REMOVE_FROM_CART', payload: product.id })}>
                                    <Trash2 size={16} />
                                </Button>
                            </div>
                        </div>
                    );
                  })}
                </div>
              </ScrollArea>
              <SheetFooter className="mt-auto">
                <div className="w-full space-y-4">
                  <Separator />
                  <div className="flex justify-between items-center text-lg font-bold">
                    <span>Total</span>
                    <span>{formatCurrency(cartTotal)}</span>
                  </div>
                  <Button className="w-full" size="lg" onClick={() => setCheckoutOpen(true)}>Checkout</Button>
                  <SheetClose asChild>
                    <Button className="w-full" variant="outline">Continue Shopping</Button>
                  </SheetClose>
                </div>
              </SheetFooter>
            </>
          ) : (
            <div className="flex-grow flex flex-col items-center justify-center text-center">
              <ShoppingCart className="h-16 w-16 text-muted-foreground" />
              <h3 className="mt-4 text-xl font-semibold">Your cart is empty</h3>
              <p className="text-muted-foreground mt-2">Add some products to get started.</p>
              <SheetClose asChild>
                 <Button className="mt-6" variant="secondary">Start Shopping</Button>
              </SheetClose>
            </div>
          )}
        </SheetContent>
      </Sheet>
      <CheckoutDialog 
        isOpen={isCheckoutOpen} 
        onOpenChange={setCheckoutOpen}
        onCheckoutSuccess={handleCheckoutSuccess}
      />
    </>
  );
}
