'use client';

import { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import type { Order } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Eye, MoreHorizontal, Trash2, CheckCircle, PackageCheck } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import { useAppContext } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '@/components/ui/textarea';

type OrdersTableProps = {
  orders: Order[];
  onViewOrder: (order: Order) => void;
};

const getStatusVariant = (status: Order['status']) => {
    switch (status) {
        case 'new':
            return 'destructive';
        case 'seen':
            return 'secondary';
        case 'approved':
            return 'default';
        case 'cancelled':
            return 'destructive'
        case 'archived':
        case 'archived-deleted':
            return 'outline';
        default:
            return 'default';
    }
}

export function OrdersTable({ orders, onViewOrder }: OrdersTableProps) {
  const { dispatch } = useAppContext();
  const { toast } = useToast();
  const [isApproveDialogOpen, setApproveDialogOpen] = useState(false);
  const [orderToApprove, setOrderToApprove] = useState<Order | null>(null);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryMessage, setDeliveryMessage] = useState('');

  const handleOpenApproveDialog = (order: Order) => {
    setOrderToApprove(order);
    setDeliveryDate('');
    setDeliveryMessage('');
    setApproveDialogOpen(true);
  };

  const handleApprove = () => {
    if (!orderToApprove || !deliveryDate) {
        toast({
            title: 'Delivery Date Required',
            description: 'Please enter a delivery date to approve the order.',
            variant: 'destructive'
        });
        return;
    }
    dispatch({ type: 'APPROVE_ORDER', payload: { orderId: orderToApprove.id, deliveryDate, deliveryMessage } });
    toast({
        title: 'Order Approved',
        description: `Order #${orderToApprove.id.split('_')[1]} has been approved and stock has been updated.`,
    });
    setApproveDialogOpen(false);
    setOrderToApprove(null);
  };

  const handleDelete = (orderId: string) => {
    dispatch({ type: 'DELETE_ORDER', payload: { orderId } });
    toast({
      title: 'Order Deleted',
      description: `Order #${orderId.split('_')[1]} has been removed.`,
      variant: 'destructive',
    });
  };

  const visibleOrders = orders.filter(o => o.status !== 'cancelled' && o.status !== 'archived-deleted');

  return (
    <>
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead className="hidden md:table-cell">Date</TableHead>
              <TableHead className="hidden sm:table-cell">Status</TableHead>
              <TableHead className="text-right">Total</TableHead>
              <TableHead className="w-[100px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleOrders.length > 0 ? (
              visibleOrders.map(order => (
                <TableRow
                  key={order.id}
                  className={cn(order.status === 'new' && 'bg-accent/50 hover:bg-accent/60')}
                >
                  <TableCell className="font-mono text-sm">#{order.id.split('_')[1]}</TableCell>
                  <TableCell>
                    <div className="font-medium">{order.customerName}</div>
                    <div className="text-sm text-muted-foreground hidden sm:inline">{order.customerContact}</div>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">{new Date(order.date).toLocaleDateString()}</TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(order.total)}</TableCell>
                  <TableCell className="text-right">
                    <AlertDialog>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => onViewOrder(order)}>
                            <Eye className="mr-2 h-4 w-4" /> View Details
                          </DropdownMenuItem>
                          {order.status === 'new' && (
                              <DropdownMenuItem onClick={() => handleOpenApproveDialog(order)}>
                                  <PackageCheck className="mr-2 h-4 w-4 text-green-600" /> Approve Order
                              </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem className="text-destructive focus:text-destructive">
                              <Trash2 className="mr-2 h-4 w-4" /> Delete
                            </DropdownMenuItem>
                          </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the order
                            from customer "{order.customerName}".
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(order.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No orders found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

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
    </>
  );
}
