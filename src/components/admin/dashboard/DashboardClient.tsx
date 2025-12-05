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
import { MonthlySalesHistory } from './MonthlySalesHistory';


export function DashboardClient() {
  const { products, orders, monthlySalesHistory } = useAppContext();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const lastPostDate = monthlySalesHistory.length > 0 ? new Date(monthlySalesHistory[0].postedAt) : new Date(0);

  const currentPeriodOrders = orders.filter(order => new Date(order.date) > lastPostDate);
  const totalProducts = products.length;

  if (!isClient) {
    return (
        <div className="p-4 md:p-6 lg:p-8">
            <Skeleton className="h-10 w-64 mb-6" />
            <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-44 w-full" />
                <Skeleton className="h-44 w-full" />
                <Skeleton className="h-44 w-full" />
                <Skeleton className="h-44 w-full" />
            </div>
             <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-3 space-y-6">
                    <Skeleton className="h-48 w-full" />
                    <Skeleton className="h-96 w-full" />
                </div>
            </div>
        </div>
    )
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <h1 className="text-3xl font-bold font-headline mb-6">Dashboard</h1>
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
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-3 space-y-6">
          <StockAlerts />
          <RecentOrdersTable orders={orders} />
          <MonthlySalesHistory salesHistory={monthlySalesHistory} />
        </div>
      </div>
    </div>
  );
}
