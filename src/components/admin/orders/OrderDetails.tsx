'use client';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Order } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { Printer, CheckCircle, Ban } from 'lucide-react';
import { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { useAppContext } from '@/contexts/AppContext';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';


type OrderDetailsProps = {
  order: Order | null;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
};

export function OrderDetails({ order, isOpen, onOpenChange }: OrderDetailsProps) {
  const { shopInfo, dispatch } = useAppContext();
  const { toast } = useToast();
  const receiptRef = useRef(null);

  const [isApproveDialogOpen, setApproveDialogOpen] = useState(false);
  const [isDeclineDialogOpen, setDeclineDialogOpen] = useState(false);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryMessage, setDeliveryMessage] = useState('');
  const [declineReason, setDeclineReason] = useState('');

  const handlePrint = useReactToPrint({
    content: () => receiptRef.current,
    documentTitle: `Receipt-Order-${order?.id.split('_')[1]}`,
  });

  const handleOpenApproveDialog = () => {
    setDeliveryDate('');
    setDeliveryMessage('');
    setApproveDialogOpen(true);
  };
  
  const handleOpenDeclineDialog = () => {
    setDeclineReason('One or more items are out of stock.');
    setDeclineDialogOpen(true);
  }

  const handleApprove = () => {
    if (!order || !deliveryDate) {
        toast({
            title: 'Delivery Date Required',
            description: 'Please enter a delivery date to approve the order.',
            variant: 'destructive'
        });
        return;
    }
    dispatch({ type: 'APPROVE_ORDER', payload: { orderId: order.id, deliveryDate, deliveryMessage } });
    toast({
        title: 'Order Approved',
        description: `Order #${order.id.split('_')[1]} has been approved and stock has been updated.`,
    });
    setApproveDialogOpen(false);
    onOpenChange(false); // Close the sheet after approval
  };

  const handleDecline = () => {
    if (!order || !declineReason) {
        toast({
            title: 'Decline Reason Required',
            description: 'Please provide a reason for declining this order.',
            variant: 'destructive'
        });
        return;
    }
    dispatch({ type: 'DECLINE_ORDER', payload: { orderId: order.id, reason: declineReason } });
    toast({
        title: 'Order Declined',
        description: `Order #${order.id.split('_')[1]} has been declined.`,
        variant: 'destructive',
    });
    setDeclineDialogOpen(false);
    onOpenChange(false);
  };
  
  if (!order) return null;

  return (
    <>
      <Sheet open={isOpen} onOpenChange={onOpenChange}>
        <SheetContent className="sm:max-w-lg flex flex-col">
          <div className="flex-grow">
            <ScrollArea className="h-full pr-6">
                <div ref={receiptRef} className="print:p-4 print:text-black">
                    <SheetHeader className="text-left">
                    <SheetTitle className="font-headline text-2xl print:text-3xl">Order #{order.id.split('_')[1]}</SheetTitle>
                    <SheetDescription>
                        Details for order placed on {new Date(order.date).toLocaleString()}.
                    </SheetDescription>
                    <div className="print:block hidden text-center my-4">
                        <h2 className="font-bold text-xl">{shopInfo.name}</h2>
                        <p className="text-sm">{shopInfo.location}</p>
                        <p className="text-sm">{shopInfo.contact}</p>
                        <p className="text-xs mt-2">Date: {new Date(order.date).toLocaleString()}</p>
                    </div>
                    </SheetHeader>
                    <Separator className="my-4" />
                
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
                </div>
            </ScrollArea>
          </div>
          <SheetFooter className="mt-auto print:hidden pt-4 flex-col sm:flex-col sm:space-x-0 gap-2">
            {(order.status === 'new' || order.status === 'seen') && (
                <div className="flex flex-col sm:flex-row gap-2">
                    <Button onClick={handleOpenDeclineDialog} className="w-full" variant="destructive">
                        <Ban className="mr-2 h-4 w-4" />
                        Decline Order
                    </Button>
                    <Button onClick={handleOpenApproveDialog} className="w-full">
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Approve Order
                    </Button>
                </div>
            )}
            <Button onClick={handlePrint} className="w-full" variant="outline">
              <Printer className="mr-2 h-4 w-4" />
              Print Receipt
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      <Dialog open={isApproveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Approve Order</DialogTitle>
                <DialogDescription>
                    Enter the estimated delivery date and an optional message for the customer.
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="delivery-date" className="text-right">
                        Delivery Date
                    </Label>
                    <Input
                        id="delivery-date"
                        type="date"
                        value={deliveryDate}
                        onChange={(e) => setDeliveryDate(e.target.value)}
                        className="col-span-3"
                    />
                </div>
                 <div className="grid grid-cols-4 items-start gap-4">
                    <Label htmlFor="delivery-message" className="text-right pt-2">
                        Message
                    </Label>
                    <Textarea
                        id="delivery-message"
                        placeholder="e.g., Your items are packed and ready."
                        value={deliveryMessage}
                        onChange={(e) => setDeliveryMessage(e.target.value)}
                        className="col-span-3"
                    />
                </div>
            </div>
            <DialogFooter>
                <Button type="button" variant="secondary" onClick={() => setApproveDialogOpen(false)}>Cancel</Button>
                <Button type="button" onClick={handleApprove}>Approve</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isDeclineDialogOpen} onOpenChange={setDeclineDialogOpen}>
        <DialogContent className="sm:max-w-md">
            <DialogHeader>
                <DialogTitle>Decline Order</DialogTitle>
                <DialogDescription>
                    Provide a reason for declining this order. This will be shown to the customer.
                </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
                 <div className="grid grid-cols-4 items-start gap-4">
                    <Label htmlFor="decline-reason" className="text-right pt-2">
                        Reason
                    </Label>
                    <Textarea
                        id="decline-reason"
                        placeholder="e.g., One or more items are out of stock."
                        value={declineReason}
                        onChange={(e) => setDeclineReason(e.target.value)}
                        className="col-span-3"
                    />
                </div>
            </div>
            <DialogFooter>
                <Button type="button" variant="secondary" onClick={() => setDeclineDialogOpen(false)}>Cancel</Button>
                <Button type="button" variant="destructive" onClick={handleDecline}>Decline Order</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
