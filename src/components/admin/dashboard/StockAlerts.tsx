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
    <div className="space-y-4 rounded-lg bg-card/70 backdrop-blur-sm border border-white/10 text-white p-4 shadow-sm">
      <div className='flex items-center gap-2'>
        <AlertTriangle className="h-6 w-6 text-primary" />
        <h3 className="text-lg font-semibold font-headline">Stock Status</h3>
      </div>

      {hasAlerts ? (
        <div className="grid gap-4 md:grid-cols-2">
            {outOfStockItems.length > 0 && (
                <Alert className="bg-red-500/20 border border-red-500/30 text-white">
                <AlertTitle className="font-bold text-red-100">Out of Stock</AlertTitle>
                <AlertDescription className="text-red-200">
                    <ul className="list-disc pl-5 mt-2 text-sm">
                    {outOfStockItems.map(item => (
                        <li key={item.id}>{item.name}</li>
                    ))}
                    </ul>
                </AlertDescription>
                </Alert>
            )}
            {lowStockItems.length > 0 && (
                <Alert className="bg-yellow-500/20 border border-yellow-500/30 text-white">
                <AlertTitle className="font-bold text-yellow-100">Low Stock</AlertTitle>
                <AlertDescription className="text-yellow-200">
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
        <div className="text-center text-sm text-white/70 py-4">
          <p>All product stock levels are healthy.</p>
        </div>
      )}
    </div>
  );
}
