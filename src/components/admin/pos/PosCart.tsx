'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Minus, Plus, ShoppingBag, Trash2, CreditCard } from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import { formatCurrency } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

const customerInfoSchema = z.object({
  customerName: z.string().min(2, 'Full name is required'),
  customerContact: z.string().min(1, 'Contact info is required'),
  customerLocation: z.string().min(1, 'Location is required'),
});

export function PosCart() {
  const { posCart, dispatch } = useAppContext();
  const { toast } = useToast();
  const [isCheckoutOpen, setCheckoutOpen] = useState(false);

  const form = useForm<z.infer<typeof customerInfoSchema>>({
    resolver: zodResolver(customerInfoSchema),
    defaultValues: {
      customerName: '',
      customerContact: '',
      customerLocation: '',
    },
  });

  const cartTotal = posCart.reduce((total, item) => total + item.price * item.quantity, 0);

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    dispatch({ type: 'UPDATE_POS_CART_QUANTITY', payload: { productId, quantity: newQuantity } });
  };

  const handleProcessSale = (values: z.infer<typeof customerInfoSchema>) => {
    dispatch({
      type: 'PROCESS_POS_SALE',
      payload: {
        items: posCart,
        total: cartTotal,
        customerName: values.customerName,
        customerContact: values.customerContact,
        customerLocation: values.customerLocation,
      },
    });
    toast({
      title: 'Sale Processed',
      description: `Sale for ${values.customerName} for ${formatCurrency(cartTotal)} completed.`,
    });
    setCheckoutOpen(false);
    form.reset();
  };

  const handleOpenCheckout = () => {
    form.reset({
      customerName: 'Walk-in Customer',
      customerContact: 'N/A',
      customerLocation: 'In-Store',
    });
    setCheckoutOpen(true);
  }

  return (
    <div className="flex h-full flex-col">
      <header className="border-b p-4">
        <h2 className="font-headline text-lg font-bold">Current Sale</h2>
      </header>

      {posCart.length > 0 ? (
        <>
          <ScrollArea className="flex-grow">
            <div className="space-y-4 p-4">
              {posCart.map(item => (
                <div key={item.productId} className="flex gap-4">
                  <div className="flex-grow">
                    <p className="font-semibold">{item.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatCurrency(item.price)} / {item.unit}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-7 w-7"
                        onClick={() =>
                          handleQuantityChange(
                            item.productId,
                            item.quantity - (item.unit === 'kg' ? 0.1 : 1)
                          )
                        }
                      >
                        <Minus size={14} />
                      </Button>
                      <Input
                        type="number"
                        value={item.unit === 'kg' ? item.quantity.toFixed(1) : item.quantity}
                        onChange={e =>
                          handleQuantityChange(item.productId, parseFloat(e.target.value) || 0)
                        }
                        className="h-7 w-16 text-center"
                        step={item.unit === 'kg' ? 0.1 : 1}
                        min={item.unit === 'kg' ? 0.1 : 1}
                        max={item.stock}
                      />
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-7 w-7"
                        onClick={() =>
                          handleQuantityChange(
                            item.productId,
                            item.quantity + (item.unit === 'kg' ? 0.1 : 1)
                          )
                        }
                      >
                        <Plus size={14} />
                      </Button>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{formatCurrency(item.price * item.quantity)}</p>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="mt-1 h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() =>
                        dispatch({ type: 'REMOVE_FROM_POS_CART', payload: item.productId })
                      }
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
          <footer className="mt-auto space-y-4 border-t bg-background p-4">
            <div className="flex items-center justify-between text-xl font-bold">
              <span>Total</span>
              <span>{formatCurrency(cartTotal)}</span>
            </div>
            <Button className="w-full" size="lg" disabled={cartTotal <= 0} onClick={handleOpenCheckout}>
              <CreditCard className="mr-2 h-5 w-5" />
              Process Sale
            </Button>
            <Button
              className="w-full"
              variant="outline"
              onClick={() => dispatch({ type: 'CLEAR_POS_CART' })}
            >
              Clear Sale
            </Button>
          </footer>
        </>
      ) : (
        <div className="flex flex-grow flex-col items-center justify-center p-4 text-center">
          <ShoppingBag className="h-16 w-16 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">Sale is empty</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Click on products to add them to the sale.
          </p>
        </div>
      )}

      <Dialog open={isCheckoutOpen} onOpenChange={setCheckoutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Customer Information</DialogTitle>
            <DialogDescription>
              Enter the customer's details for this sale. Total: {' '}
              <span className="font-bold text-primary">{formatCurrency(cartTotal)}</span>
            </DialogDescription>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleProcessSale)} className="space-y-4">
              <FormField
                control={form.control}
                name="customerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customerContact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., 09123456789" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="customerLocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Cebu City" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="secondary" onClick={() => setCheckoutOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit">Confirm Sale</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
