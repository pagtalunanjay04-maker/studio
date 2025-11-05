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


const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Name is too short'),
  customerContact: z.string().min(5, 'Contact info is required'),
  customerLocation: z.string().min(5, 'Delivery location is required'),
});

type CheckoutDialogProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onCheckoutSuccess: () => void;
};

export function CheckoutDialog({ isOpen, onOpenChange, onCheckoutSuccess }: CheckoutDialogProps) {
  const { cart, products, dispatch } = useAppContext();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof checkoutSchema>>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerName: '',
      customerContact: '',
      customerLocation: '',
    },
  });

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

  function onSubmit(values: z.infer<typeof checkoutSchema>) {
    dispatch({
      type: 'PLACE_ORDER',
      payload: {
        ...values,
        items: orderItems,
        total: orderTotal,
      },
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
      <DialogContent className="sm:max-w-[425px] bg-background">
        <DialogHeader>
          <DialogTitle className="font-headline">Complete Your Order</DialogTitle>
          <DialogDescription>
            Provide your details below to place your order. Total: {' '}
            <span className="font-bold text-primary">{formatCurrency(orderTotal)}</span>
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
              <Button type="submit">Place Order</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
