'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Minus, Plus, ShoppingBag, Trash2, CreditCard } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export function PosCart() {
  const { posCart, products, dispatch } = useAppContext();
  const { toast } = useToast();

  const cartTotal = posCart.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    dispatch({ type: 'UPDATE_POS_CART_QUANTITY', payload: { productId, quantity: newQuantity } });
  };

  const handleProcessSale = () => {
    dispatch({ type: 'PROCESS_POS_SALE', payload: { items: posCart, total: cartTotal } });
    toast({
        title: 'Sale Processed',
        description: `Walk-in sale for ${formatCurrency(cartTotal)} completed. Inventory updated.`
    });
  };

  return (
    <div className="flex flex-col h-full">
      <header className="p-4 border-b">
        <h2 className="font-bold text-lg font-headline">Current Sale</h2>
      </header>

      {posCart.length > 0 ? (
        <>
          <ScrollArea className="flex-grow">
            <div className="p-4 space-y-4">
              {posCart.map(item => (
                <div key={item.productId} className="flex gap-4">
                  <div className="flex-grow">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-muted-foreground">{formatCurrency(item.price)} / {item.unit}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => handleQuantityChange(item.productId, item.quantity - (item.unit === 'kg' ? 0.1 : 1))}><Minus size={14}/></Button>
                      <Input
                          type="number"
                          value={item.unit === 'kg' ? item.quantity.toFixed(1) : item.quantity}
                          onChange={(e) => handleQuantityChange(item.productId, parseFloat(e.target.value) || 0)}
                          className="h-7 w-16 text-center"
                          step={item.unit === 'kg' ? 0.1 : 1}
                          min={item.unit === 'kg' ? 0.1 : 1}
                          max={item.stock}
                      />
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => handleQuantityChange(item.productId, item.quantity + (item.unit === 'kg' ? 0.1 : 1))}><Plus size={14}/></Button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatCurrency(item.price * item.quantity)}</p>
                    <Button size="icon" variant="ghost" className="h-8 w-8 mt-1 text-muted-foreground hover:text-destructive" onClick={() => dispatch({ type: 'REMOVE_FROM_POS_CART', payload: item.productId })}>
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
          <footer className="p-4 mt-auto border-t bg-background space-y-4">
            <div className="flex justify-between items-center text-xl font-bold">
              <span>Total</span>
              <span>{formatCurrency(cartTotal)}</span>
            </div>
             <AlertDialog>
                <AlertDialogTrigger asChild>
                    <Button className="w-full" size="lg" disabled={cartTotal <= 0}>
                        <CreditCard className="mr-2 h-5 w-5" />
                        Process Sale
                    </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Process this sale?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will deduct the items from inventory and record the sale for a total of <span className="font-bold">{formatCurrency(cartTotal)}</span>. This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleProcessSale}>Confirm Sale</AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
            <Button className="w-full" variant="outline" onClick={() => dispatch({ type: 'CLEAR_POS_CART' })}>
              Clear Sale
            </Button>
          </footer>
        </>
      ) : (
        <div className="flex-grow flex flex-col items-center justify-center text-center p-4">
          <ShoppingBag className="h-16 w-16 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">Sale is empty</h3>
          <p className="text-muted-foreground text-sm mt-1">Click on products to add them to the sale.</p>
        </div>
      )}
    </div>
  );
}
