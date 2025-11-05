'use client';

import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAppContext } from '@/contexts/AppContext';
import type { Product } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Upload } from 'lucide-react';

const productSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.coerce.number().min(0.01, 'Price must be positive'),
  stock: z.coerce.number().min(0, 'Stock cannot be negative'),
  unit: z.enum(['piece', 'kg']),
});

type ProductFormProps = {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
};

export function ProductForm({ isOpen, onOpenChange, product }: ProductFormProps) {
  const { dispatch } = useAppContext();
  const { toast } = useToast();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
  });

  useEffect(() => {
    if (isOpen) {
      if (product) {
        form.reset({
          name: product.name,
          description: product.description,
          price: product.price,
          stock: product.stock,
          unit: product.unit,
        });
        setImagePreview(product.imageUrl);
      } else {
        form.reset({
          name: '',
          description: '',
          price: 0,
          stock: 0,
          unit: 'piece',
        });
        setImagePreview(null);
      }
      setImageFile(null);
    }
  }, [product, form, isOpen]);
  
  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };


  function onSubmit(values: z.infer<typeof productSchema>) {
    if (!imagePreview) {
        toast({
            title: "Image Required",
            description: "Please upload an image for the product.",
            variant: "destructive",
        });
        return;
    }
    
    const newProductData: Product = {
      ...values,
      id: product?.id || `prod_${Date.now()}`,
      imageUrl: imagePreview,
      imageHint: values.name.toLowerCase().split(' ').slice(0,2).join(' '),
    };
    
    if (product) {
      dispatch({ type: 'UPDATE_PRODUCT', payload: newProductData });
      toast({ title: 'Product Updated', description: `${values.name} has been updated.` });
    } else {
      dispatch({ type: 'ADD_PRODUCT', payload: newProductData });
      toast({ title: 'Product Added', description: `${values.name} has been added to inventory.` });
    }
    onOpenChange(false);
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-headline">{product ? 'Edit Product' : 'Add New Product'}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Product Name</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl><Textarea {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Price</FormLabel>
                    <FormControl><Input type="number" step="0.01" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="stock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stock</FormLabel>
                    <FormControl><Input type="number" step="1" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="unit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="piece">Piece</SelectItem>
                        <SelectItem value="kg">Kilo (kg)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
             <FormItem>
                <FormLabel>Image</FormLabel>
                <FormControl>
                    <div className="flex items-center gap-4">
                        <div className="relative h-24 w-24 flex-shrink-0 rounded-md border bg-muted">
                           {imagePreview ? (
                                <Image src={imagePreview} alt="Product preview" fill className="object-cover rounded-md" />
                           ) : (
                                <div className="flex h-full w-full items-center justify-center">
                                    <Upload className="h-8 w-8 text-muted-foreground" />
                                </div>
                           )}
                        </div>
                        <Input id="picture" type="file" accept="image/*" onChange={handleImageChange} className="w-full" />
                    </div>
                </FormControl>
                <FormMessage />
             </FormItem>
            <DialogFooter>
              <DialogClose asChild><Button type="button" variant="secondary">Cancel</Button></DialogClose>
              <Button type="submit">Save Product</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
