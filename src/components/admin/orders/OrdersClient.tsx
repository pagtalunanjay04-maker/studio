'use client';

import { useState } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { OrdersTable } from './OrdersTable';
import { OrderDetails } from './OrderDetails';
import { Order } from '@/lib/types';

export function OrdersClient() {
  const { orders } = useAppContext();
  const [isDetailsOpen, setDetailsOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setDetailsOpen(true);
  };

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-3xl font-bold font-headline mb-6">Order Management</h1>

      <OrdersTable orders={orders} onViewOrder={handleViewOrder} />

      <OrderDetails 
        order={selectedOrder}
        isOpen={isDetailsOpen}
        onOpenChange={setDetailsOpen}
      />
    </div>
  );
}
