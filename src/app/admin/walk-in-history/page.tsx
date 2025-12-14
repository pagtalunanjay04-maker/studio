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
} from '@/components/ui/dialog';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { useAppContext } from '@/contexts/AppContext';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, Eye, MapPin, MoreHorizontal, Trash2 } from 'lucide-react';
import { Order } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';

export default function WalkInHistoryPage() {
  const { orders, dispatch } = useAppContext();
  const { toast } = useToast();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isViewModalOpen, setViewModalOpen] = useState(false);

  const handleViewDetails = (order: Order) => {
    setSelectedOrder(order);
    setViewModalOpen(true);
  };
  
  const handleDelete = (order: Order) => {
    dispatch({ type: 'DELETE_ORDER', payload: { orderId: order.id } });
    toast({
        title: 'Walk-in Sale Deleted',
        description: `The sale record for ${order.customerName} has been removed.`,
        variant: 'destructive',
    });
  };
  
  const walkInOrders = orders.filter(o => o.id.startsWith('pos_') && o.status !== 'archived-deleted').sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <>
      <div className="p-4 md:p-8">
          <div className="flex items-center justify-between mb-6">
              <h1 className="text-3xl font-bold font-headline">Walk-In Sales History</h1>
              <Button asChild variant="outline">
                  <Link href="/admin/dashboard">
                      <ArrowLeft className="mr-2 h-4 w-4" />
                      Back to Dashboard
                  </Link>
              </Button>
          </div>
          <Card>
            <CardHeader>
                <CardTitle>POS Transactions</CardTitle>
                <CardDescription>A complete log of all sales made through the Point of Sale system.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead className="text-right">Total Amount</TableHead>
                    <TableHead className="w-[100px] text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {walkInOrders.length > 0 ? (
                    walkInOrders.map(order => (
                        <TableRow key={order.id}>
                        <TableCell className="font-mono">#{order.id.split('_')[1]}</TableCell>
                        <TableCell>{new Date(order.date).toLocaleString()}</TableCell>
                        <TableCell className="font-medium">{order.customerName}</TableCell>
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
                                    <DropdownMenuItem onClick={() => handleViewDetails(order)}>
                                      <Eye className="mr-2 h-4 w-4" /> View Details
                                    </DropdownMenuItem>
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
                                    This action cannot be undone. This will permanently delete this sales record and restock the items in inventory.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction onClick={() => handleDelete(order)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                        </TableCell>
                        </TableRow>
                    ))
                    ) : (
                    <TableRow>
                        <TableCell colSpan={5} className="text-center h-24">
                        No walk-in sales have been recorded yet.
                        </TableCell>
                    </TableRow>
                    )}
                </TableBody>
                </Table>
            </CardContent>
          </Card>
      </div>

      <Dialog open={isViewModalOpen} onOpenChange={setViewModalOpen}>
          <DialogContent className="sm:max-w-md">
              <DialogHeader>
                  <DialogTitle>Order Details for #{selectedOrder?.id.split('_')[1]}</DialogTitle>
                  <DialogDescription>
                      Customer: <span className="font-medium">{selectedOrder?.customerName}</span> ({selectedOrder?.customerContact})
                  </DialogDescription>
              </DialogHeader>
              <div className="py-4 space-y-4">
                  <div className="text-sm text-muted-foreground flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    <span>{selectedOrder?.customerLocation}</span>
                  </div>
                  <Separator />
                  <p className="font-medium text-sm">Items Purchased</p>
                  <ScrollArea className="max-h-[40vh] pr-6">
                      <div className="space-y-4">
                          {selectedOrder?.items.map(item => (
                              <div key={item.productId} className="text-sm">
                                <div className="flex justify-between items-center">
                                    <p className="font-semibold">{item.name}</p>
                                    <p className="font-medium text-foreground">{formatCurrency(item.price * item.quantity)}</p>
                                </div>
                                <div className="flex justify-between items-center text-muted-foreground">
                                    <p>{item.quantity} {item.unit} x {formatCurrency(item.price)}</p>
                                </div>
                                <Separator className="mt-2" />
                              </div>
                          ))}
                      </div>
                  </ScrollArea>
                  <div className="flex justify-between items-center font-bold pt-2 border-t">
                    <p>Total</p>
                    <p>{formatCurrency(selectedOrder?.total || 0)}</p>
                  </div>
              </div>
          </DialogContent>
      </Dialog>
    </>
  );
}
