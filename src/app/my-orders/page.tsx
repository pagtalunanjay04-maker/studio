'use client';

import { useEffect, useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { Order } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ArrowLeft, Package, Receipt, ShoppingBag, XCircle, Truck, BellRing, User, Ban } from 'lucide-react';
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
import { useToast } from '@/hooks/use-toast';
import { ShopHeader } from '@/components/shop/ShopHeader';
import { Cart } from '@/components/shop/Cart';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { Skeleton } from '@/components/ui/skeleton';

const getStatusVariant = (status: Order['status']) => {
    switch (status) {
        case 'new':
            return 'secondary';
        case 'approved':
            return 'default';
        case 'seen':
            return 'secondary';
        case 'cancelled':
        case 'declined':
            return 'destructive';
        case 'archived':
        case 'archived-deleted':
            return 'outline';
        default:
            return 'default';
    }
}

const getStatusDisplay = (order: Order) => {
    const showNotification = (order.status === 'approved' || order.status === 'declined') && !order.isApprovalSeen;

    if (showNotification) {
        return (
            <div className='flex items-center gap-2'>
                <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
                <div className='relative flex items-center'>
                    <BellRing className="h-5 w-5 text-primary" />
                    <span className="absolute top-0 right-0 flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                </div>
            </div>
        )
    }
    return <Badge variant={getStatusVariant(order.status)}>{order.status}</Badge>
}

export default function MyOrdersPage() {
  const { orders, dispatch } = useAppContext();
  const [isClient, setIsClient] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const { toast } = useToast();
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    setIsClient(true);
    if (!isUserLoading && !user) {
        router.push('/login');
    }
    // When the user views this page, mark any new status changes as seen.
    if (user) {
        dispatch({ type: 'MARK_APPROVALS_SEEN', payload: { userId: user.uid } });
    }
  }, [dispatch, user, isUserLoading, router]);

  const myOrders = isClient && user ? orders.filter(o => o.customerId === user.uid) : [];

  const handleCancelOrder = (orderId: string) => {
    dispatch({ type: 'CANCEL_ORDER', payload: { orderId } });
    toast({
      title: 'Order Cancelled',
      description: `Your order #${orderId.split('_')[1]} has been successfully cancelled.`,
      variant: 'destructive',
    });
  };

  if (isUserLoading || !user) {
    return (
        <div className="min-h-screen bg-background">
            <ShopHeader onCartOpen={() => setCartOpen(true)} />
            <main className="container mx-auto p-4 md:p-8">
                <div className="flex items-center justify-between mb-6">
                    <Skeleton className="h-10 w-48" />
                    <Skeleton className="h-10 w-36" />
                </div>
                <div className="space-y-6">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-64 w-full" />
                </div>
            </main>
        </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <ShopHeader onCartOpen={() => setCartOpen(true)} />
      <main className="container mx-auto p-4 md:p-8">
        <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold font-headline">My Orders</h1>
            <Button asChild variant="outline">
            <Link href="/shop">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Shop
            </Link>
            </Button>
        </div>

        {myOrders.length > 0 ? (
          <div className="space-y-6">
            {myOrders.map(order => (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                    <div className='mb-2 sm:mb-0'>
                        <CardTitle>Order #{order.id.split('_')[1]}</CardTitle>
                        <CardDescription>Placed on {new Date(order.date).toLocaleString()}</CardDescription>
                    </div>
                    <div className="w-fit">{getStatusDisplay(order)}</div>
                  </div>
                </CardHeader>
                <CardContent>
                  {order.status === 'approved' && (
                    <Alert className="mb-4 bg-green-50 border-green-200 text-green-900 dark:bg-green-950 dark:border-green-900 dark:text-green-200 [&>svg]:text-green-600 dark:[&>svg]:text-green-400">
                      <Truck className="h-4 w-4" />
                      <AlertTitle className="font-bold text-green-950 dark:text-green-100">Your Order is Approved!</AlertTitle>
                      <AlertDescription>
                        {order.deliveryDate && <p className="font-semibold">Estimated delivery on: {new Date(order.deliveryDate).toLocaleDateString()}</p>}
                        {order.deliveryMessage && <p className="mt-1">{order.deliveryMessage}</p>}
                        {!order.deliveryMessage && !order.deliveryDate && <p>Your order is being prepared for delivery.</p>}
                      </AlertDescription>
                    </Alert>
                  )}
                   {order.status === 'declined' && (
                    <Alert variant="destructive" className="mb-4">
                      <Ban className="h-4 w-4" />
                      <AlertTitle className="font-bold">Your Order was Declined</AlertTitle>
                      <AlertDescription>
                        {order.declineReason && <p>{order.declineReason}</p>}
                        {!order.declineReason && <p>Please contact us for more information.</p>}
                      </AlertDescription>
                    </Alert>
                  )}
                  <div className="space-y-4">
                    {order.items.map(item => (
                      <div key={item.productId} className="flex justify-between items-center text-sm">
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-muted-foreground">{item.quantity} {item.unit} x {formatCurrency(item.price)}</p>
                        </div>
                        <p className="font-medium">{formatCurrency(item.price * item.quantity)}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t flex justify-between font-bold">
                    <span>Total</span>
                    <span>{formatCurrency(order.total)}</span>
                  </div>
                </CardContent>
                <CardFooter className="flex justify-end">
                  {order.status === 'new' && (
                     <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive">
                                <XCircle className="mr-2 h-4 w-4" />
                                Cancel Order
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                This action cannot be undone. This will permanently cancel your order.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Keep Order</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleCancelOrder(order.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                    Yes, Cancel It
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                  )}
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-16 rounded-lg border-2 border-dashed">
            <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-semibold">You haven't placed any orders yet.</h2>
            <p className="text-muted-foreground mt-2">Start shopping to see your orders here.</p>
            <Button asChild className="mt-6">
              <Link href="/shop">Start Shopping</Link>
            </Button>
          </div>
        )}
      </main>
      <Cart isOpen={isCartOpen} onOpenChange={setCartOpen} />
    </div>
  );
}
