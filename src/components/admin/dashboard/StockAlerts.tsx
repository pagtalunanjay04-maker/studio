'use client';

import { useAppContext } from '@/contexts/AppContext';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { PackageWarning } from 'lucide-react';

export function StockAlerts() {
  const { products } = useAppContext();
  
  const outOfStockItems = products.filter(p => p.stock === 0);
  const lowStockItems = products.filter(p => p.stock > 0 && p.stock < 10);

  const hasAlerts = outOfStockItems.length > 0 || lowStockItems.length > 0;

  return (
    <div className="space-y-4 rounded-lg bg-card p-4 shadow-sm">
      <div className='flex items-center gap-2'>
        <PackageWarning className="h-6 w-6 text-primary" />
        <h3 className="text-lg font-semibold font-headline">Stock Status</h3>
      </div>

      {hasAlerts ? (
        <div className="grid gap-4 md:grid-cols-2">
            {outOfStockItems.length > 0 && (
                <Alert variant="destructive">
                <AlertTitle className="font-bold">Out of Stock</AlertTitle>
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
                <Alert className="border-orange-400 text-orange-700 [&>svg]:text-orange-700">
                <AlertTitle className="font-bold text-orange-800">Low Stock</AlertTitle>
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
