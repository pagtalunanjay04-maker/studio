'use client';

import { useState, useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { Package, ShoppingCart } from 'lucide-react';
import { LiveClock } from './LiveClock';
import { MetricCard } from './MetricCard';
import { RecentOrdersTable } from './RecentOrdersTable';
import { StockAlerts } from './StockAlerts';
import { EditableMonthlySales } from './EditableMonthlySales';
import { Skeleton } from '@/components/ui/skeleton';


export function DashboardClient() {
  const { products, orders, monthlySalesHistory } = useAppContext();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // Filter for orders that are not yet archived into a sales history report
  const currentPeriodOrders = orders.filter(order => order.status !== 'archived' && order.status !== 'archived-deleted');

  const totalProducts = products.length;

  if (!isClient) {
    return (
        <div className="p-4 md:p-6 lg:p-8">
            <Skeleton className="h-10 w-64 mb-6 bg-white/10" />
            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-44 w-full bg-white/10" />
                <Skeleton className="h-44 w-full bg-white/10" />
                <Skeleton className="h-44 w-full bg-white/10" />
                <Skeleton className="h-44 w-full bg-white/10" />
            </div>
             <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-3 space-y-6">
                    <Skeleton className="h-48 w-full bg-white/10" />
                    <Skeleton className="h-96 w-full bg-white/10" />
                </div>
            </div>
        </div>
    )
  }

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-6">
      <h1 className="text-3xl font-bold font-headline text-white shadow-black [text-shadow:0_1px_2px_var(--tw-shadow-color)]">Dashboard</h1>
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <EditableMonthlySales currentPeriodOrders={currentPeriodOrders} />
        <MetricCard
          title="Total Orders (Current Period)"
          value={currentPeriodOrders.length.toString()}
          icon={ShoppingCart}
          description="Orders since last sales post"
        />
        <MetricCard
          title="Total Products"
          value={totalProducts.toString()}
          icon={Package}
          description="Number of unique products"
        />
        <LiveClock />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <StockAlerts />
          <RecentOrdersTable orders={orders} />
        </div>
      </div>
    </div>
  );
}
