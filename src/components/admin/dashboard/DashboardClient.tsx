'use client';

import { useAppContext } from '@/contexts/AppContext';
import { Package, ShoppingCart } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import { LiveClock } from './LiveClock';
import { MetricCard } from './MetricCard';
import { RecentOrdersTable } from './RecentOrdersTable';
import { StockAlerts } from './StockAlerts';
import { EditableMonthlySales } from './EditableMonthlySales';
import { MonthlySalesHistory } from './MonthlySalesHistory';
import { SalesChart } from './SalesChart';

export function DashboardClient() {
  const { products, orders, monthlySalesHistory } = useAppContext();

  const totalOrders = orders.length;
  const totalProducts = products.length;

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
          <RecentOrdersTable orders={orders} />
          <MonthlySalesHistory salesHistory={monthlySalesHistory} />
        </div>
      </div>
    </div>
  );
}
