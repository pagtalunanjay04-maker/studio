'use client';

import { OrdersClient } from "@/components/admin/orders/OrdersClient";
import { useAppContext } from "@/contexts/AppContext";

export default function OrdersPage() {
  const { orders } = useAppContext();

  // Filter out orders that are marked as deleted
  const visibleOrdersCount = orders.filter(o => o.status !== 'archived-deleted').length;

  return (
    <div className="p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold font-headline">Order</h1>
          {visibleOrdersCount > 0 && (
            <p className="text-muted-foreground">{visibleOrdersCount} {visibleOrdersCount === 1 ? 'order' : 'orders'} found</p>
          )}
        </div>
      </div>
      <OrdersClient />
    </div>
  );
}
