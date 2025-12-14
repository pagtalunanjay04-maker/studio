export type Unit = 'piece' | 'kg';

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  unit: Unit;
  imageUrl: string;
  imageHint: string;
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type OrderItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  unit: Unit;
};

export type Order = {
  id:string;
  customerId: string;
  customerName: string;
  customerContact: string;
  customerLocation: string;
  items: OrderItem[];
  total: number;
  date: string;
  status: 'new' | 'approved' | 'seen' | 'archived' | 'archived-deleted' | 'cancelled' | 'declined';
  deliveryDate?: string;
  deliveryMessage?: string;
  declineReason?: string;
  isApprovalSeen: boolean;
};

export type ShopInfo = {
  name: string;
  owner: string;
  location: string;
  contact: string;
};

export type MonthlySale = {
  id: string;
  monthYear: string;
  sales: number;
  orderCount: number;
  orderIds: string[];
  postedAt: string;
};

export type PosCartItem = {
  productId: string;
  quantity: number;
  name: string;
  price: number;
  unit: Unit;
  stock: number;
};
