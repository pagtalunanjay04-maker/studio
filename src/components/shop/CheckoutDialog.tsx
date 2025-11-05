'use client';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useAppContext } from '@/contexts/AppContext';
import type { OrderItem } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { formatCurrency } from '@/lib/utils';
import { useState, useEffect } from 'react';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';

const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Name is too short'),
  customerContact: z.string().min(5, 'Contact info is required'),
  customerLocation: z.string().min(5, 'Delivery location is required'),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

type CheckoutDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onCheckoutSuccess: () => void;
};

export function CheckoutDialog({ isOpen, onOpenChange, onCheckoutSuccess }: CheckoutDialogProps) {
  const { cart, products, dispatch } = useAppContext();
  const { toast } = useToast();
  const [view, setView] = useState<'form' | 'summary'>('form');

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      customerContact: '',
      customerLocation: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      setView('form');
    }
  }, [isOpen]);

  const orderItems: OrderItem[] = cart.map(item => {
    const product = products.find(p => p.id === item.productId);
    return {
      productId: item.productId,
      name: product?.name || 'Unknown Product',
      price: product?.price || 0,
      quantity: item.quantity,
      unit: product?.unit || 'piece',
    };
  });

  const orderTotal = orderItems.reduce((total, item) => total + item.price * item.quantity, 0);

  function handleProceed(values: CheckoutFormValues) {
    setView('summary');
  }

  function handlePlaceOrder() {
    const values = form.getValues();
    dispatch({
      type: 'PLACE_ORDER',
      payload: {
        order: {
          ...values,
          items: orderItems,
          total: orderTotal,
        }
      } as any,
    });
    toast({
      title: 'Order Placed!',
      description: 'Your order has been submitted successfully.',
    });
    form.reset();
    onCheckoutSuccess();
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg bg-background">
        {view === 'form' && (
          <>
            <DialogHeader>
              <DialogTitle className="font-headline">Complete Your Order</DialogTitle>
              <DialogDescription>
                Provide your details below to place your order. Total: {' '}
                <span className="font-bold text-primary">{formatCurrency(orderTotal)}</span>
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleProceed)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="customerName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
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
                      <FormLabel>Contact (Phone or Email)</FormLabel>
                      <FormControl>
                        <Input placeholder="555-1234 or john@example.com" {...field} />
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
                      <FormLabel>Delivery Location</FormLabel>
                      <FormControl>
                        <Input placeholder="123 Main St, Anytown" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <DialogClose asChild>
                    <Button type="button" variant="secondary">
                      Cancel
                    </Button>
                  </DialogClose>
                  <Button type="submit">Proceed</Button>
                </DialogFooter>
              </form>
            </Form>
          </>
        )}

        {view === 'summary' && (
          <>
            <DialogHeader>
              <DialogTitle className="font-headline">Review Your Order</DialogTitle>
              <DialogDescription>
                Please confirm your order details below before placing your order.
              </DialogDescription>
            </DialogHeader>
            
            <ScrollArea className="max-h-[50vh] pr-4">
                <div className="space-y-4 my-4">
                <div>
                    <h4 className="font-semibold mb-2">Customer Details</h4>
                    <p className="text-sm"><strong>Name:</strong> {form.getValues('customerName')}</p>
                    <p className="text-sm"><strong>Contact:</strong> {form.getValues('customerContact')}</p>
                    <p className="text-sm"><strong>Location:</strong> {form.getValues('customerLocation')}</p>
                </div>

                <Separator />

                <div>
                    <h4 className="font-semibold mb-2">Order Items</h4>
                    <ul className="space-y-2">
                    {orderItems.map(item => (
                        <li key={item.productId} className="flex justify-between items-center text-sm">
                        <div>
                            <p className="font-medium">{item.name}</p>
                            <p className="text-muted-foreground">{item.quantity} {item.unit} x {formatCurrency(item.price)}</p>
                        </div>
                        <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
                        </li>
                    ))}
                    </ul>
                </div>

                <Separator />

                <div className="flex justify-between items-center font-bold text-lg">
                    <h4>Total</h4>
                    <p>{formatCurrency(orderTotal)}</p>
                </div>
                </div>
            </ScrollArea>

            <DialogFooter className="flex-col sm:flex-col sm:space-x-0 gap-2">
              <Button onClick={handlePlaceOrder} className="w-full">Place Order</Button>
              <Button onClick={() => setView('form')} variant="secondary" className="w-full">Go Back to Credentials</Button>
              <DialogClose asChild>
                <Button variant="outline" className="w-full">Go Back to Shop</Button>
              </DialogClose>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
