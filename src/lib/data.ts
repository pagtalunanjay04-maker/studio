import type { Product, ShopInfo } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export const DEFAULT_SHOP_INFO: ShopInfo = {
  name: 'Hardware Hub',
  owner: 'Admin',
  location: '123 Builder St, Construct City',
  contact: '555-0101',
};

const productPlaceholders = PlaceHolderImages;

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod_001',
    name: 'Claw Hammer',
    description: 'A sturdy 16oz claw hammer, perfect for general-purpose work.',
    price: 15.99,
    stock: 50,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'hammer')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'hammer')?.imageHint || 'hammer'
  },
  {
    id: 'prod_002',
    name: 'Screwdriver Set',
    description: '6-piece set with Phillips and flat-head screwdrivers.',
    price: 22.50,
    stock: 35,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'screwdriver-set')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'screwdriver-set')?.imageHint || 'screwdriver set'
  },
  {
    id: 'prod_003',
    name: 'Combination Wrench Set',
    description: '12-piece metric combination wrench set for versatile use.',
    price: 45.00,
    stock: 20,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'wrench-set')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'wrench-set')?.imageHint || 'wrench set'
  },
  {
    id: 'prod_004',
    name: 'Interior Paint (White)',
    description: '1-gallon bucket of premium white interior paint, low VOC.',
    price: 35.00,
    stock: 40,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'paint-can')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'paint-can')?.imageHint || 'paint can'
  },
  {
    id: 'prod_005',
    name: 'Common Nails',
    description: '1-inch common nails for various woodworking projects.',
    price: 5.50,
    stock: 100, // in kgs
    unit: 'kg',
    imageUrl: productPlaceholders.find(p => p.id === 'nails')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'nails')?.imageHint || 'nails'
  },
  {
    id: 'prod_006',
    name: 'Drywall Screws',
    description: '1.5-inch coarse thread drywall screws.',
    price: 8.75,
    stock: 120, // in kgs
    unit: 'kg',
    imageUrl: productPlaceholders.find(p => p.id === 'screws')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'screws')?.imageHint || 'screws'
  },
  {
    id: 'prod_007',
    name: 'Retractable Tape Measure',
    description: '25-foot heavy-duty retractable tape measure.',
    price: 12.00,
    stock: 60,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'tape-measure')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'tape-measure')?.imageHint || 'tape measure'
  },
  {
    id: 'prod_008',
    name: 'Cordless Power Drill',
    description: '20V cordless power drill with rechargeable battery and charger.',
    price: 89.99,
    stock: 15,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'power-drill')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'power-drill')?.imageHint || 'power drill'
  },
    {
    id: 'prod_009',
    name: 'Sandpaper Pack',
    description: 'Assorted grit sandpaper pack for finishing surfaces.',
    price: 9.99,
    stock: 75,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'sandpaper')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'sandpaper')?.imageHint || 'sandpaper'
  },
    {
    id: 'prod_010',
    name: 'Safety Goggles',
    description: 'Clear, anti-fog, scratch-resistant safety goggles.',
    price: 7.25,
    stock: 100,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'safety-goggles')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'safety-goggles')?.imageHint || 'safety-goggles'
  }
];
