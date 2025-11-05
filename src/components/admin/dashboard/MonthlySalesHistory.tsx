'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MonthlySale } from '@/lib/types';
import { formatCurrency } from '@/lib/utils';

type MonthlySalesHistoryProps = {
  salesHistory: MonthlySale[];
};

export function MonthlySalesHistory({ salesHistory }: MonthlySalesHistoryProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Monthly Sales History</CardTitle>
        <CardDescription>A log of your posted monthly sales records.</CardDescription>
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
            {salesHistory.length > 0 ? (
              salesHistory.map(record => (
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
    </Card>
  );
}
