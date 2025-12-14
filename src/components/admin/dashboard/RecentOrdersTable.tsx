'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardContent, CardDescription, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Order } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

type RecentOrdersTableProps = {
  orders: Order[];
};

export function RecentOrdersTable({ orders }: RecentOrdersTableProps) {
  const visibleOrders = orders.filter(order => order.status !== 'archived-deleted');
  const recentOrders = visibleOrders.slice(0, 5);

  return (
    <Card className="bg-card/70 backdrop-blur-sm border-white/10 text-white">
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
        <CardDescription className="text-white/60">A list of your 5 most recent orders.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow className="border-white/10">
              <TableHead className="text-white/80">Customer</TableHead>
              <TableHead className="hidden sm:table-cell text-white/80">Status</TableHead>
              <TableHead className="hidden md:table-cell text-white/80">Date</TableHead>
              <TableHead className="text-right text-white/80">Total</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentOrders.length > 0 ? (
              recentOrders.map(order => (
                <TableRow key={order.id} className="border-white/10 hover:bg-white/5">
                  <TableCell>
                    <div className="font-medium">{order.customerName}</div>
                    <div className="hidden text-sm text-white/60 md:inline">
                      {order.customerContact}
                    </div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    <Badge variant={order.status === 'new' ? 'destructive' : 'secondary'} className="bg-opacity-70">
                      {order.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden md:table-cell">
                    {new Date(order.date).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">{formatCurrency(order.total)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="text-center h-24 text-white/70">
                  No recent orders.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
       {visibleOrders.length > 5 && (
        <CardFooter className="justify-end">
          <Button asChild variant="ghost" size="sm" className="text-white/80 hover:text-white hover:bg-white/10">
            <Link href="/admin/orders">
              See All Orders <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
