'use client';

import { useState } from 'react';
import { generateStockAlerts } from '@/ai/flows/predictive-stock-alerts';
import { useAppContext } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Bot, Lightbulb, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export function StockAlerts() {
  const { products, orders } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [alerts, setAlerts] = useState<any[]>([]);
  const { toast } = useToast();
  
  const ALERT_THRESHOLD = 0.2; // 20%

  const handleGenerateAlerts = async () => {
    setLoading(true);
    setAlerts([]);
    
    try {
      // For simplicity, we're using all orders as historical data.
      // In a real app, you might filter by a time period.
      const historicalSalesData = JSON.stringify(orders.map(o => ({
        date: o.date,
        items: o.items.map(i => ({ productId: i.productId, quantity: i.quantity }))
      })));

      const currentInventory = JSON.stringify(products.map(p => ({
        productId: p.id,
        name: p.name,
        stock: p.stock
      })));

      const result = await generateStockAlerts({
        historicalSalesData,
        currentInventory,
        alertThreshold: ALERT_THRESHOLD,
      });

      const parsedAlerts = JSON.parse(result.lowStockAlerts);
      setAlerts(parsedAlerts);

      if (parsedAlerts.length === 0) {
        toast({
            title: "Stock Levels Healthy",
            description: "AI analysis completed. No immediate stock risks found."
        });
      }

    } catch (error) {
      console.error('Failed to generate stock alerts:', error);
      toast({
        title: 'Error Generating Alerts',
        description: 'Could not get predictions from the AI model.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="col-span-1 lg:col-span-2 space-y-4 rounded-lg bg-card p-4 shadow-sm">
        <div className="flex items-center justify-between">
            <div className='flex items-center gap-2'>
                <Bot className="h-6 w-6 text-primary" />
                <h3 className="text-lg font-semibold font-headline">Predictive Stock Alerts</h3>
            </div>
            <Button onClick={handleGenerateAlerts} disabled={loading} size="sm">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Analyze Stock
            </Button>
        </div>

      {alerts.length > 0 && (
        <Alert>
          <Lightbulb className="h-4 w-4" />
          <AlertTitle>Low Stock Predictions</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-5">
              {alerts.map((alert, index) => (
                <li key={index}>
                  <strong>{alert.name}</strong> is predicted to run low. Current stock: {alert.stock}.
                </li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      { !loading && alerts.length === 0 &&
        <div className="text-center text-sm text-muted-foreground py-4">
            <p>Click "Analyze Stock" to get AI-powered predictions on items that might run low soon.</p>
        </div>
      }
    </div>
  );
}
