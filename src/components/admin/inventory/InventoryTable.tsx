'use client';

import Image from 'next/image';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';
import type { Product } from '@/lib/types';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAppContext } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

type InventoryTableProps = {
  products: Product[];
  onEdit: (product: Product) => void;
};

export function InventoryTable({ products, onEdit }: InventoryTableProps) {
    const { dispatch } = useAppContext();
    const { toast } = useToast();
    const [editingCell, setEditingCell] = useState<{ id: string; field: 'stock' | 'price' } | null>(null);
    const [editValue, setEditValue] = useState<number>(0);

    const handleDelete = (productId: string, productName: string) => {
        dispatch({ type: 'DELETE_PRODUCT', payload: { productId } });
        toast({
            title: "Product Deleted",
            description: `${productName} has been removed from inventory.`,
            variant: "destructive"
        })
    }

    const handleEditClick = (product: Product, field: 'stock' | 'price') => {
        setEditingCell({ id: product.id, field });
        setEditValue(product[field]);
    };

    const handleUpdate = (product: Product) => {
        if (editingCell) {
            const updatedProduct = { ...product, [editingCell.field]: editValue };
            dispatch({ type: 'UPDATE_PRODUCT', payload: { product: updatedProduct } });
            toast({
                title: `Product Updated`,
                description: `${product.name}'s ${editingCell.field} has been set to ${editingCell.field === 'price' ? formatCurrency(editValue) : editValue}.`
            });
            setEditingCell(null);
        }
    };
    
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, product: Product) => {
        if (e.key === 'Enter') {
            handleUpdate(product);
        } else if (e.key === 'Escape') {
            setEditingCell(null);
        }
    };

  return (
    <Card>
      <CardContent className="p-0">
        <Table>
            <TableHeader>
            <TableRow>
                <TableHead className="w-[80px] pl-6">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Stock</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="w-[100px] text-right pr-6">Actions</TableHead>
            </TableRow>
            </TableHeader>
            <TableBody>
            {products.length > 0 ? (
                products.map(product => {
                    const stockLevel = product.stock;
                    
                    let stockStatus: 'In Stock' | 'Low Stock' | 'Out of Stock' = 'In Stock';
                    if (stockLevel === 0) stockStatus = 'Out of Stock';
                    else if (stockLevel < 10) stockStatus = 'Low Stock';

                    return(
                        <TableRow key={product.id}>
                        <TableCell className="pl-6">
                            <Image
                                src={product.imageUrl}
                                alt={product.name}
                                width={48}
                                height={48}
                                className="rounded-md object-cover"
                                data-ai-hint={product.imageHint}
                            />
                        </TableCell>
                        <TableCell className="font-medium">{product.name}</TableCell>
                        <TableCell onClick={() => handleEditClick(product, 'stock')} className="cursor-pointer">
                            {editingCell?.id === product.id && editingCell?.field === 'stock' ? (
                                <Input
                                    type="number"
                                    value={editValue}
                                    onChange={(e) => setEditValue(parseFloat(e.target.value) || 0)}
                                    onBlur={() => handleUpdate(product)}
                                    onKeyDown={(e) => handleKeyDown(e, product)}
                                    autoFocus
                                    className="h-8 w-24"
                                />
                            ) : (
                                <div className="flex items-center gap-2">
                                <span className={cn(
                                    "text-sm font-medium",
                                    stockStatus === 'Out of Stock' && "text-red-500",
                                    stockStatus === 'Low Stock' && "text-orange-500"
                                )}>{product.stock}</span>
                                <span className="text-muted-foreground text-xs">
                                  {stockStatus === 'In Stock' ? 'in stock' : stockStatus}
                                </span>
                                </div>
                            )}
                        </TableCell>
                        <TableCell onClick={() => handleEditClick(product, 'price')} className="cursor-pointer font-medium">
                            {editingCell?.id === product.id && editingCell?.field === 'price' ? (
                                <Input
                                    type="number"
                                    value={editValue}
                                    onChange={(e) => setEditValue(parseFloat(e.target.value) || 0)}
                                    onBlur={() => handleUpdate(product)}
                                    onKeyDown={(e) => handleKeyDown(e, product)}
                                    autoFocus
                                    className="h-8 w-24"
                                    step="0.01"
                                />
                            ) : (
                              <>
                                {formatCurrency(product.price)}
                                <span className="text-muted-foreground text-xs">/{product.unit}</span>
                              </>
                            )}
                        </TableCell>
                        <TableCell className="text-right pr-6">
                        <AlertDialog>
                          <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="h-8 w-8 p-0">
                                    <span className="sr-only">Open menu</span>
                                    <MoreHorizontal className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => onEdit(product)}>
                                        <Pencil className="mr-2 h-4 w-4"/> Edit
                                    </DropdownMenuItem>
                                    <AlertDialogTrigger asChild>
                                        <DropdownMenuItem className="text-destructive focus:text-destructive">
                                            <Trash2 className="mr-2 h-4 w-4"/> Delete
                                        </DropdownMenuItem>
                                    </AlertDialogTrigger>
                                </DropdownMenuContent>
                            </DropdownMenu>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the product "{product.name}".
                                </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleDelete(product.id, product.name)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </TableCell>
                        </TableRow>
                    )
                })
            ) : (
                <TableRow>
                <TableCell colSpan={5} className="h-24 text-center">
                    No products in inventory.
                </TableCell>
                </TableRow>
            )}
            </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
