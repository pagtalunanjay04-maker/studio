'use client';

import { useAppContext } from '@/contexts/AppContext';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

export function StockAlerts() {
  const { products } = useAppContext();
  
  const outOfStockItems = products.filter(p => p.stock === 0);
  const lowStockItems = products.filter(p => p.stock > 0 && p.stock < 10);

  const hasAlerts = outOfStockItems.length > 0 || lowStockItems.length > 0;

  return (
    <div className="space-y-4 rounded-lg bg-card p-4 shadow-sm">
      <div className='flex items-center gap-2'>
        <AlertTriangle className="h-6 w-6 text-primary" />
        <h3 className="text-lg font-semibold font-headline">Stock Status</h3>
      </div>

      {hasAlerts ? (
        <div className="grid gap-4 md:grid-cols-2">
            {outOfStockItems.length > 0 && (
                <Alert className="bg-red-50 border border-red-200 text-red-900 dark:bg-red-950 dark:border-red-900 dark:text-red-200 [&>svg]:text-red-600 dark:[&>svg]:text-red-400">
                <AlertTitle className="font-bold text-red-950 dark:text-red-100">Out of Stock</AlertTitle>
                <AlertDescription>
                    <ul className="list-disc pl-5 mt-2 text-sm">
                    {outOfStockItems.map(item => (
                        <li key={item.id}>{item.name}</li>
                    ))}
                    </ul>
                </AlertDescription>
                </Alert>
            )}
            {lowStockItems.length > 0 && (
                <Alert className="bg-yellow-50 border border-yellow-200 text-yellow-900 dark:bg-yellow-950 dark:border-yellow-900 dark:text-yellow-200 [&>svg]:text-yellow-600 dark:[&>svg]:text-yellow-400">
                <AlertTitle className="font-bold text-yellow-950 dark:text-yellow-100">Low Stock</AlertTitle>
                <AlertDescription>
                     <ul className="list-disc pl-5 mt-2 text-sm">
                    {lowStockItems.map(item => (
                        <li key={item.id}>{item.name} (Stock: {item.stock})</li>
                    ))}
                    </ul>
                </AlertDescription>
                </Alert>
            )}
        </div>
      ) : (
        <div className="text-center text-sm text-muted-foreground py-4">
          <p>All product stock levels are healthy.</p>
        </div>
      )}
    </div>
  );
}
