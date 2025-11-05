'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Order } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { ChartTooltipContent } from '@/components/ui/chart';

type SalesChartProps = {
  orders: Order[];
};

export function SalesChart({ orders }: SalesChartProps) {
  const monthlySales = orders.reduce((acc, order) => {
    const month = new Date(order.date).toLocaleString('default', { month: 'short' });
    acc[month] = (acc[month] || 0) + order.total;
    return acc;
  }, {} as { [key: string]: number });

  const chartData = Object.keys(monthlySales).map(month => ({
    name: month,
    total: monthlySales[month],
  })).reverse();

  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader>
        <CardTitle>Monthly Sales</CardTitle>
        <CardDescription>A summary of your sales for the last months.</CardDescription>
      </CardHeader>
      <CardContent className="pl-2">
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={chartData}>
            <XAxis
              dataKey="name"
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              stroke="#888888"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) => `${formatCurrency(value as number)}`}
            />
            <Tooltip
              cursor={{ fill: 'hsl(var(--accent))', opacity: 0.2 }}
              content={<ChartTooltipContent formatter={(value) => formatCurrency(value as number)} />}
            />
            <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
