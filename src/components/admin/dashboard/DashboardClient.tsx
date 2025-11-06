'use client';

import { useState, useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { Package, ShoppingCart } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { LiveClock } from './LiveClock';
import { MetricCard } from './MetricCard';
import { RecentOrdersTable } from './RecentOrdersTable';
import { StockAlerts } from './StockAlerts';
import { EditableMonthlySales } from './EditableMonthlySales';
import { SalesChart } from './SalesChart';
import { Skeleton } from '@/components/ui/skeleton';
import { MonthlySalesHistory } from './MonthlySalesHistory';

export function DashboardClient() {
  const { products, orders, monthlySalesHistory } = useAppContext();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const totalOrders = orders.length;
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
                    <Skeleton className="h-80 w-full" />
                    <Skeleton className="h-80 w-full" />
                </div>
            </div>
        </div>
    )
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <h1 className="text-3xl font-bold font-headline mb-6">Dashboard</h1>
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <EditableMonthlySales />
        <MetricCard
          title="Total Orders"
          value={totalOrders.toString()}
          icon={ShoppingCart}
          description="Total number of orders placed"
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
          <SalesChart orders={orders} />
          <MonthlySalesHistory salesHistory={monthlySalesHistory} />
          <RecentOrdersTable orders={orders} />
        </div>
      </div>
    </div>
  );
}
