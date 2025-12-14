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
import { Eye, MoreHorizontal, Trash2, CheckCircle, PackageCheck, Settings } from 'lucide-react';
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';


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

const getStatusClasses = (status: Order['status']) => {
    switch (status) {
        case 'new': // Pending
            return 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400';
        case 'approved': // Dispatch
            return 'bg-cyan-100 text-cyan-600 dark:bg-cyan-900/30 dark:text-cyan-400';
        case 'archived': // Completed
            return 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400';
        case 'seen':
            return 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300';
        case 'cancelled':
             return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400';
        default:
            return 'bg-gray-100 text-gray-800';
    }
}

const getStatusDisplay = (status: Order['status']) => {
  switch (status) {
      case 'new': return 'Pending';
      case 'approved': return 'Dispatch';
      case 'archived': return 'Completed';
      case 'archived-deleted': return 'Deleted';
      default: return status.charAt(0).toUpperCase() + status.slice(1);
  }
}

export function OrdersTable({ orders, onViewOrder }: OrdersTableProps) {
  const { dispatch } = useAppContext();
  const { toast } = useToast();
  const [isApproveDialogOpen, setApproveDialogOpen] = useState(false);
  const [orderToApprove, setOrderToApprove] = useState<Order | null>(null);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [deliveryMessage, setDeliveryMessage] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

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

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  const filteredOrders = orders.filter(o => {
    if (activeTab === 'all') return o.status !== 'cancelled' && o.status !== 'archived-deleted';
    if (activeTab === 'dispatch') return o.status === 'approved';
    if (activeTab === 'pending') return o.status === 'new';
    if (activeTab === 'completed') return o.status === 'archived';
    return false;
  });

  return (
    <>
      <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-4">
        <TabsList>
          <TabsTrigger value="all">All orders</TabsTrigger>
          <TabsTrigger value="dispatch">Dispatch</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>
      </Tabs>
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm">
        <Table>
          <TableHeader>
            <TableRow className="border-b-0">
              <TableHead className="w-24">ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.length > 0 ? (
              filteredOrders.map(order => (
                <TableRow
                  key={order.id}
                  className="border-b-0 hover:bg-primary/10"
                  onMouseEnter={() => setHoveredRow(order.id)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  <TableCell className="font-mono text-sm text-muted-foreground">#{order.id.split('_')[1]}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                            <AvatarFallback>{getInitials(order.customerName)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{order.customerName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{order.customerLocation}</TableCell>
                  <TableCell className="text-muted-foreground">{new Date(order.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</TableCell>
                  <TableCell className="font-medium">{formatCurrency(order.total)}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn("capitalize border-0 font-normal", getStatusClasses(order.status))}>
                        <span className="mr-1.5 h-2 w-2 rounded-full inline-block" style={{ backgroundColor: 'currentColor'}}></span>
                        {getStatusDisplay(order.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className={cn("flex justify-end items-center transition-opacity", hoveredRow === order.id ? "opacity-100" : "opacity-0")}>
                        {order.status === 'new' && (
                            <Button variant="default" size="sm" onClick={() => handleOpenApproveDialog(order)} className="mr-2 h-8">
                                Dispatch
                            </Button>
                        )}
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
                              <DropdownMenuItem>
                                <Settings className="mr-2 h-4 w-4" /> Edit
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center">
                  No orders found for this status.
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
