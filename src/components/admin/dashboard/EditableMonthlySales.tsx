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


export function EditableMonthlySales() {
  const { orders, dispatch } = useAppContext();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const monthYearLabel = now.toLocaleString('default', { month: 'long', year: 'numeric' });

  const calculatedSales = orders
    .filter(order => {
        const orderDate = new Date(order.date);
        return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
    })
    .reduce((sum, order) => sum + order.total, 0);

  const [salesValue, setSalesValue] = useState(calculatedSales);

  useEffect(() => {
    if (!isEditing) {
      setSalesValue(calculatedSales);
    }
  }, [calculatedSales, isEditing]);

  const handlePostToHistory = () => {
    dispatch({ 
        type: 'POST_MONTHLY_SALES', 
        payload: { salesData: { sales: salesValue, monthYear: monthYearLabel } } as any
    });
    toast({
        title: "Sales Posted",
        description: `${formatCurrency(salesValue)} for ${monthYearLabel} has been added to history.`,
    });
    setIsEditing(false);
  };
  
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const value = parseFloat(e.target.value);
    setSalesValue(isNaN(value) ? 0 : value);
    setIsEditing(false);
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">Monthly Sales</CardTitle>
        <div className="h-4 w-4 text-muted-foreground font-bold">₱</div>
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
            className={cn("text-2xl font-bold h-auto p-0 border-0 focus-visible:ring-0", !isEditing && "hidden")}
            autoFocus
            />
        <p className="text-xs text-muted-foreground">
          Sales for {monthYearLabel}
        </p>
      </CardContent>
      <CardFooter>
        <Button className="w-full" onClick={handlePostToHistory}>
            <History className="mr-2 h-4 w-4" />
            Post to Monthly Sales History
        </Button>
      </CardFooter>
    </Card>
  );
}
