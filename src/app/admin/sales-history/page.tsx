'use client';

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
  DialogDescription
} from '@/components/ui/dialog';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { useAppContext } from '@/contexts/AppContext';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft, MoreHorizontal, Trash2, Eye } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { MonthlySale, Order } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

export default function SalesHistoryPage() {
  const { monthlySalesHistory, orders, dispatch } = useAppContext();
  const { toast } = useToast();
  const [selectedRecord, setSelectedRecord] = useState<MonthlySale | null>(null);
  const [isViewModalOpen, setViewModalOpen] = useState(false);

  const handleDelete = (saleId: string, monthYear: string) => {
    dispatch({ type: 'DELETE_MONTHLY_SALE', payload: { saleId } });
    toast({
      title: 'Sales Record Deleted',
      description: `The record for ${monthYear} has been removed.`,
      variant: 'destructive',
    });
  };

  const handleViewDetails = (record: MonthlySale) => {
    setSelectedRecord(record);
    setViewModalOpen(true);
  };
  
  const ordersForSelectedRecord = selectedRecord ? orders.filter(o => selectedRecord.orderIds.includes(o.id)) : [];

  return (
    <>
    <div className="p-4 md:p-8">
        <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold font-headline">Monthly Sales History</h1>
             <Button asChild variant="outline">
                <Link href="/admin/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Link>
            </Button>
        </div>
        <Card>
        <CardHeader>
            <CardTitle>All Posted Sales</CardTitle>
            <CardDescription>A complete log of all your posted monthly sales records.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
            <TableHeader>
                <TableRow>
                <TableHead>Month</TableHead>
                <TableHead>Date Posted</TableHead>
                <TableHead>Order Count</TableHead>
                <TableHead className="text-right">Sales Amount</TableHead>
                <TableHead className="w-[100px] text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {monthlySalesHistory.length > 0 ? (
                monthlySalesHistory.map(record => (
                    <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.monthYear}</TableCell>
                    <TableCell>{new Date(record.postedAt).toLocaleString()}</TableCell>
                    <TableCell>{record.orderCount}</TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(record.sales)}</TableCell>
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
                                <DropdownMenuItem onClick={() => handleViewDetails(record)}>
                                  <Eye className="mr-2 h-4 w-4" /> View Orders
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
                                This action cannot be undone. This will permanently delete the sales record for {record.monthYear}.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(record.id, record.monthYear)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                    </TableRow>
                ))
                ) : (
                <TableRow>
                    <TableCell colSpan={5} className="text-center h-24">
                    No sales history has been posted yet.
                    </TableCell>
                </TableRow>
                )}
            </TableBody>
            </Table>
        </CardContent>
        </Card>
    </div>

    <Dialog open={isViewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent className="sm:max-w-xl">
            <DialogHeader>
                <DialogTitle>Orders for {selectedRecord?.monthYear}</DialogTitle>
                <DialogDescription>
                    A detailed list of all orders included in this sales period.
                </DialogDescription>
            </DialogHeader>
            <ScrollArea className="max-h-[60vh] pr-6">
                <div className="space-y-4 py-4">
                    {ordersForSelectedRecord.length > 0 ? ordersForSelectedRecord.map(order => (
                        <div key={order.id} className="text-sm">
                           <div className="flex justify-between items-center">
                                <p className="font-semibold">{order.customerName}</p>
                                <p className="font-mono text-xs text-muted-foreground">#{order.id.split('_')[1]}</p>
                           </div>
                           <div className="flex justify-between items-center text-muted-foreground">
                             <p>{new Date(order.date).toLocaleString()}</p>
                             <p className="font-medium text-foreground">{formatCurrency(order.total)}</p>
                           </div>
                           <Separator className="mt-2" />
                        </div>
                    )) : (
                        <p className="text-muted-foreground text-center">No orders found for this period.</p>
                    )}
                </div>
            </ScrollArea>
        </DialogContent>
    </Dialog>
    </>
  );
}
