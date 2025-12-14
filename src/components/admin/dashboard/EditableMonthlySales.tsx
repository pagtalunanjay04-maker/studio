'use client';

import { useState, useEffect } from 'react';
import { useAppContext } from '@/contexts/AppContext';
import { formatCurrency } from '@/lib/utils';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { History } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Order } from '@/lib/types';


type EditableMonthlySalesProps = {
    currentPeriodOrders: Order[];
};

export function EditableMonthlySales({ currentPeriodOrders }: EditableMonthlySalesProps) {
  const { dispatch } = useAppContext();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const monthYearLabel = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });

  const calculatedSales = currentPeriodOrders.reduce((sum, order) => sum + order.total, 0);

  const [salesValue, setSalesValue] = useState(calculatedSales);

  useEffect(() => {
    if (!isEditing) {
      setSalesValue(calculatedSales);
    }
  }, [calculatedSales, isEditing]);

  const handlePostToHistory = () => {
    const orderIds = currentPeriodOrders.map(o => o.id);
    dispatch({ 
        type: 'POST_MONTHLY_SALES', 
        payload: { 
            salesData: { 
                sales: salesValue, 
                monthYear: monthYearLabel, 
                orderIds: orderIds,
                orderCount: currentPeriodOrders.length
            } 
        }
    });
    toast({
        title: "Sales Posted",
        description: `${formatCurrency(salesValue)} for the current period has been added to history.`,
    });
    setIsEditing(false);
  };
  
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setSalesValue(isNaN(value) ? 0 : value);
    setIsEditing(false);
  }

  return (
    <Card className="bg-card/70 backdrop-blur-sm border-white/10 text-white">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-white/80">Current Period Sales</CardTitle>
        <div className="h-4 w-4 text-white/60 font-bold">₱</div>
      </CardHeader>
      <CardContent>
        <div 
          className={cn("text-2xl font-bold", isEditing && "hidden")}
          onClick={() => setIsEditing(true)}
          role="button"
          tabIndex={0}
          onFocus={() => setIsEditing(true)}
          >
          {formatCurrency(salesValue)}
        </div>
        <Input 
            type="number"
            value={salesValue}
            onChange={(e) => setSalesValue(parseFloat(e.target.value) || 0)}
            onBlur={handleBlur}
            onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
            className={cn("text-2xl font-bold h-auto p-0 border-0 focus-visible:ring-0 bg-transparent", !isEditing && "hidden")}
            autoFocus
            />
        <p className="text-xs text-white/60">
          Sales since last post
        </p>
      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={handlePostToHistory} disabled={currentPeriodOrders.length === 0}>
            <History className="mr-2 h-4 w-4" />
            Post to Monthly Sales History
        </Button>
      </CardFooter>
    </Card>
  );
}
