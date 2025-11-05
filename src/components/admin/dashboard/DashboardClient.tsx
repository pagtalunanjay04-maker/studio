'use client';

import { useAppContext } from '@/contexts/AppContext';
import { DollarSign, Package, ShoppingCart } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { LiveClock } from './LiveClock';
import { MetricCard } from './MetricCard';
import { RecentOrdersTable } from './RecentOrdersTable';
import { SalesChart } from './SalesChart';
import { StockAlerts } from './StockAlerts';

export function DashboardClient() {
  const { products, orders } = useAppContext();

  const totalSales = orders.reduce((sum, order) => sum + order.total, 0);
  const totalOrders = orders.length;
  const totalProducts = products.length;

  return (
    <div className="p-4 md:p-8">
      <h1 className="text-3xl font-bold font-headline mb-6">Dashboard</h1>
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Sales"
          value={formatCurrency(totalSales)}
          icon={DollarSign}
          description="Total revenue from all orders"
        />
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
      <div className="mt-6 space-y-6">
        <StockAlerts />
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <SalesChart orders={orders} />
            <RecentOrdersTable orders={orders} />
        </div>
      </div>
    </div>
  );
}
