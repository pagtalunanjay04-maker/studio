'use client';

import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Order } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';

type SalesChartProps = {
  orders: Order[];
};

const chartConfig = {
  sales: {
    label: "Sales",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;


export function SalesChart({ orders }: SalesChartProps) {
  const monthlySales = orders.reduce((acc, order) => {
    const orderDate = new Date(order.date);
    const monthYear = orderDate.toLocaleString('default', { month: 'short', year: '2-digit' }).replace(' ', ' \'');
    acc[monthYear] = (acc[monthYear] || 0) + order.total;
    return acc;
  }, {} as { [key: string]: number });

  const allMonths = Array.from(new Set(orders.map(order => new Date(order.date).toLocaleString('default', { month: 'short', year: '2-digit' }).replace(' ', ' \'')))).sort((a,b) => {
      const [aMonth, aYear] = a.split(" '");
      const [bMonth, bYear] = b.split(" '");
      const aDate = new Date(`${aMonth} 1, 20${aYear}`);
      const bDate = new Date(`${bMonth} 1, 20${bYear}`);
      return aDate.getTime() - bDate.getTime();
  });

  const chartData = allMonths.map(month => ({
    name: month,
    sales: monthlySales[month] || 0,
  }));

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle>Monthly Sales</CardTitle>
        <CardDescription>A summary of your sales over the last few months.</CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart data={chartData}>
                <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-sales)" stopOpacity={0.8}/>
                        <stop offset="95%" stopColor="var(--color-sales)" stopOpacity={0.1}/>
                    </linearGradient>
                </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="name"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                padding={{ left: 20, right: 20 }}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                tickFormatter={(value) => `${formatCurrency(value as number)}`}
              />
              <ChartTooltip
                cursor={{ stroke: 'hsl(var(--primary))', strokeWidth: 1.5, strokeDasharray: '3 3' }}
                content={<ChartTooltipContent formatter={(value, name) => [formatCurrency(value as number), 'Sales']}/>}
              />
              <Area type="monotone" dataKey="sales" stroke="hsl(var(--primary))" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
