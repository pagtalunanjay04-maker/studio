'use client';

import { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { OrdersTable } from './OrdersTable';
import { OrderDetails } from './OrderDetails';
import { Order } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

export function OrdersClient() {
  const { orders, dispatch, isDataLoading } = useAppContext();
  const [isDetailsOpen, setDetailsOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const handleViewOrder = (order: Order) => {
    if (order.status === 'new') {
      dispatch({ type: 'MARK_ORDER_SEEN', payload: { orderId: order.id } as any });
    }
    setSelectedOrder(order);
    setDetailsOpen(true);
  };
  
  if (isDataLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <>
      <OrdersTable orders={orders} onViewOrder={handleViewOrder} />

      <OrderDetails 
        order={selectedOrder}
        isOpen={isDetailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </>
  );
}
