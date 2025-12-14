'use client';

import { useAppContext } from '@/contexts/AppContext';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';

export function StockAlerts() {
  const { products } = useAppContext();
  
  const outOfStockItems = products.filter(p => p.stock === 0);
  const lowStockItems = products.filter(p => p.stock > 0 && p.stock < 10);

  const hasAlerts = outOfStockItems.length > 0 || lowStockItems.length > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className='flex items-center gap-2'>
          <AlertTriangle className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold font-headline">Stock Status</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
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
                  <Alert className="border-orange-500 text-orange-900 dark:border-orange-500/50 dark:text-orange-200 [&>svg]:text-orange-500">
                  <AlertTitle className="font-bold text-orange-950 dark:text-orange-200">Low Stock</AlertTitle>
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
      </CardContent>
    </Card>
  );
}
