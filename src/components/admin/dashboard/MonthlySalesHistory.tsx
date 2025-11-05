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
import { MonthlySale } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

type MonthlySalesHistoryProps = {
  salesHistory: MonthlySale[];
};

export function MonthlySalesHistory({ salesHistory }: MonthlySalesHistoryProps) {
  const recentHistory = salesHistory.slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Sales History</CardTitle>
        <CardDescription>A log of your 5 most recently posted monthly sales records.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Month</TableHead>
              <TableHead>Date Posted</TableHead>
              <TableHead className="text-right">Sales Amount</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentHistory.length > 0 ? (
              recentHistory.map(record => (
                <TableRow key={record.id}>
                  <TableCell className="font-medium">{record.monthYear}</TableCell>
                  <TableCell>{new Date(record.postedAt).toLocaleString()}</TableCell>
                  <TableCell className="text-right font-medium">{formatCurrency(record.sales)}</TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={3} className="text-center h-24">
                  No sales history posted yet.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
      {salesHistory.length > 5 && (
        <CardFooter className="justify-end">
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/sales-history">
              See All History <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
