import type { Product, ShopInfo } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export const DEFAULT_SHOP_INFO: ShopInfo = {
  name: 'Hardware Hub',
  owner: 'Admin',
  location: '123 Builder St, Construct City',
  contact: '555-0101',
};

const productPlaceholders = PlaceHolderImages;

// This data is now only used to seed the database if it's empty.
export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod_001',
    name: 'Claw Hammer',
    description: 'A classic claw hammer for general-purpose use.',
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
    description: '12-piece metric wrench set for various nuts and bolts.',
    price: 45.00,
    stock: 20,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'wrench-set')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'wrench-set')?.imageHint || 'wrench set'
  },
  {
    id: 'prod_004',
    name: 'Interior Paint (White)',
    description: '1-gallon can of premium, low-VOC white interior paint.',
    price: 35.00,
    stock: 40,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'paint-can')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'paint-can')?.imageHint || 'paint can'
  },
  {
    id: 'prod_005',
    name: 'Common Nails',
    description: 'Versatile nails for general construction and woodworking.',
    price: 5.50,
    stock: 100, // in kgs
    unit: 'kg',
    imageUrl: productPlaceholders.find(p => p.id === 'nails')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'nails')?.imageHint || 'nails'
  },
  {
    id: 'prod_006',
    name: 'Drywall Screws',
    description: 'Fine-thread screws for attaching drywall to metal studs.',
    price: 8.75,
    stock: 120, // in kgs
    unit: 'kg',
    imageUrl: productPlaceholders.find(p => p.id === 'screws')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'screws')?.imageHint || 'screws'
  },
  {
    id: 'prod_007',
    name: 'Retractable Tape Measure',
    description: '25-foot tape measure with a durable, easy-to-read blade.',
    price: 12.00,
    stock: 60,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'tape-measure')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'tape-measure')?.imageHint || 'tape measure'
  },
  {
    id: 'prod_008',
    name: 'Cordless Power Drill',
    description: '18V cordless drill with two batteries and a charger.',
    price: 89.99,
    stock: 15,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'power-drill')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'power-drill')?.imageHint || 'power drill'
  },
    {
    id: 'prod_009',
    name: 'Sandpaper Pack',
    description: 'Assorted grit pack for sanding wood, metal, and plastics.',
    price: 9.99,
    stock: 75,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'sandpaper')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'sandpaper')?.imageHint || 'sandpaper'
  },
    {
    id: 'prod_010',
    name: 'Safety Goggles',
    description: 'Clear, anti-fog safety goggles for eye protection.',
    price: 7.25,
    stock: 100,
    unit: 'piece',
    imageUrl: productPlaceholders.find(p => p.id === 'safety-goggles')?.imageUrl || '',
    imageHint: productPlaceholders.find(p => p.id === 'safety-goggles')?.imageHint || 'safety goggles'
  }
];
