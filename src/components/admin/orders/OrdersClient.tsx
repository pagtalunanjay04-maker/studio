'use client';

import { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { OrdersTable } from './OrdersTable';
import { OrderDetails } from './OrderDetails';
import { Order } from '@/lib/types';

export function OrdersClient() {
  const { orders, dispatch } = useAppContext();
  const [isDetailsOpen, setDetailsOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const handleViewOrder = (order: Order) => {
    if (order.status === 'new' || order.status === 'approved') {
      dispatch({ type: 'MARK_ORDER_SEEN', payload: { orderId: order.id } });
    }
    setSelectedOrder(order);
    setDetailsOpen(true);
  };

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
