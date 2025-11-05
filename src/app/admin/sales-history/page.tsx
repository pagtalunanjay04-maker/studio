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
import { useAppContext } from '@/contexts/AppContext';
import { formatCurrency } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function SalesHistoryPage() {
  const { monthlySalesHistory } = useAppContext();

  return (
    <div className="p-4 md:p-8">
        <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold font-headline">Monthly Sales History</h1>
             <Button asChild variant="outline">
                <Link href="/admin/dashboard">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Dashboard
                </Link>
            </Button>
        </div>
        <Card>
        <CardHeader>
            <CardTitle>All Posted Sales</CardTitle>
            <CardDescription>A complete log of all your posted monthly sales records.</CardDescription>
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
                {monthlySalesHistory.length > 0 ? (
                monthlySalesHistory.map(record => (
                    <TableRow key={record.id}>
                    <TableCell className="font-medium">{record.monthYear}</TableCell>
                    <TableCell>{new Date(record.postedAt).toLocaleString()}</TableCell>
                    <TableCell className="text-right font-medium">{formatCurrency(record.sales)}</TableCell>
                    </TableRow>
                ))
                ) : (
                <TableRow>
                    <TableCell colSpan={3} className="text-center h-24">
                    No sales history has been posted yet.
                    </TableCell>
                </TableRow>
                )}
            </TableBody>
            </Table>
        </CardContent>
        </Card>
    </div>
  );
}
