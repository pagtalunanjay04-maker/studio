'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter
} from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Order } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { Printer } from 'lucide-react';
import { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useAppContext } from '@/contexts/AppContext';

type OrderDetailsProps = {
  order: Order | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export function OrderDetails({ order, isOpen, onOpenChange }: OrderDetailsProps) {
  const { shopInfo, dispatch } = useAppContext();
  const receiptRef = useRef(null);

  const handlePrint = useReactToPrint({
    content: () => receiptRef.current,
    documentTitle: `Receipt-Order-${order?.id}`,
  });
  
  if (!order) return null;
  
  if(order.status === 'new' && isOpen) {
    dispatch({ type: 'MARK_ORDER_SEEN', payload: order.id });
  }

  return (
    <Sheet open={isOpen} onOpenChange={onOpenChange}>
      <SheetContent className="sm:max-w-lg">
        <div ref={receiptRef} className="print:p-4 print:text-black">
          <SheetHeader className="text-left">
            <SheetTitle className="font-headline text-2xl print:text-3xl">Order #{order.id.split('_')[1]}</SheetTitle>
            <SheetDescription className="print:hidden">
              Details for order placed on {new Date(order.date).toLocaleString()}.
            </SheetDescription>
            <div className="print:block hidden text-center my-4">
                <h2 className="font-bold text-xl">{shopInfo.name}</h2>
                <p>{shopInfo.location} | {shopInfo.contact}</p>
                <p>Date: {new Date(order.date).toLocaleString()}</p>
            </div>
          </SheetHeader>
          <Separator className="my-4" />
          <ScrollArea className="h-[calc(100vh-250px)] pr-4 print:h-auto">
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold">Customer Details</h4>
                <p className="text-sm text-muted-foreground print:text-black">Name: {order.customerName}</p>
                <p className="text-sm text-muted-foreground print:text-black">Contact: {order.customerContact}</p>
                <p className="text-sm text-muted-foreground print:text-black">Location: {order.customerLocation}</p>
              </div>
              <Separator />
              <div>
                <h4 className="font-semibold">Order Items</h4>
                <ul className="space-y-2 mt-2">
                  {order.items.map(item => (
                    <li key={item.productId} className="flex justify-between items-center text-sm">
                      <div>
                        <p className="font-medium print:text-black">{item.name}</p>
                        <p className="text-muted-foreground print:text-black">{item.quantity} {item.unit} x {formatCurrency(item.price)}</p>
                      </div>
                      <p className="font-medium print:text-black">{formatCurrency(item.price * item.quantity)}</p>
                    </li>
                  ))}
                </ul>
              </div>
              <Separator />
              <div className="flex justify-between items-center font-bold text-lg">
                <h4>Total</h4>
                <p>{formatCurrency(order.total)}</p>
              </div>
            </div>
          </ScrollArea>
        </div>
        <SheetFooter className="mt-auto print:hidden">
          <Button onClick={handlePrint} className="w-full">
            <Printer className="mr-2 h-4 w-4" />
            Print Receipt
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
