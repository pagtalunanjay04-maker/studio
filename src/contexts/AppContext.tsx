'use client';

import { createContext, useReducer, ReactNode, Dispatch, use, useEffect } from 'react';
import type { Product, CartItem, Order, ShopInfo, MonthlySale, PosCartItem } from '@/lib/types';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { DEFAULT_PRODUCTS, DEFAULT_SHOP_INFO } from '@/lib/data';

type AppState = {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  shopInfo: ShopInfo;
  monthlySalesHistory: MonthlySale[];
  isAdmin: boolean;
  myOrderIds: string[];
  posCart: PosCartItem[];
};

type Action =
  | { type: 'ADD_TO_CART'; payload: { productId: string; quantity: number } }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { productId:string; quantity: number } }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'CLEAR_CART' }
  | { type: 'PLACE_ORDER'; payload: { order: Omit<Order, 'id' | 'date' | 'status' | 'isApprovalSeen'> } }
  | { type: 'APPROVE_ORDER'; payload: { orderId: string; deliveryDate: string; deliveryMessage?: string; } }
  | { type: 'DECLINE_ORDER'; payload: { orderId: string; reason: string; } }
  | { type: 'CANCEL_ORDER'; payload: { orderId: string } }
  | { type: 'ADD_PRODUCT'; payload: { product: Product } }
  | { type: 'UPDATE_PRODUCT'; payload: { product: Product } }
  | { type: 'DELETE_PRODUCT'; payload: { productId: string } }
  | { type: 'UPDATE_SHOP_INFO'; payload: ShopInfo }
  | { type: 'ADMIN_LOGIN' }
  | { type: 'ADMIN_LOGOUT' }
  | { type: 'MARK_ORDER_SEEN'; payload: { orderId: string } }
  | { type: 'POST_MONTHLY_SALES'; payload: { salesData: { sales: number; monthYear: string; orderIds: string[]; orderCount: number; } } }
  | { type: 'DELETE_ORDER'; payload: { orderId: string } }
  | { type: 'DELETE_MONTHLY_SALE'; payload: { saleId: string } }
  | { type: 'MARK_APPROVALS_SEEN'; payload: { userId: string } }
  | { type: 'ADD_TO_POS_CART'; payload: { product: Product; quantity: number } }
  | { type: 'UPDATE_POS_CART_QUANTITY'; payload: { productId: string; quantity: number } }
  | { type: 'REMOVE_FROM_POS_CART'; payload: string }
  | { type: 'CLEAR_POS_CART' }
  | { type: 'PROCESS_POS_SALE'; payload: { items: PosCartItem[]; total: number; customerName: string; customerContact: string; customerLocation: string;} };

const initialState: AppState = {
  products: [],
  cart: [],
  orders: [],
  shopInfo: DEFAULT_SHOP_INFO,
  monthlySalesHistory: [],
  isAdmin: false,
  myOrderIds: [],
  posCart: [],
};

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const { productId, quantity } = action.payload;
      const existingItem = state.cart.find(item => item.productId === productId);
      const product = state.products.find(p => p.id === productId);
      const stock = product?.stock || 0;

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        return {
          ...state,
          cart: state.cart.map(item =>
            item.productId === productId
              ? { ...item, quantity: Math.min(newQuantity, stock) }
              : item
          ),
        };
      }
      return { ...state, cart: [...state.cart, { productId, quantity: Math.min(quantity, stock) }] };
    }

    case 'UPDATE_CART_QUANTITY': {
        const { productId, quantity } = action.payload;
        if (quantity <= 0) {
            return {
                ...state,
                cart: state.cart.filter(item => item.productId !== productId),
            };
        }
        return {
            ...state,
            cart: state.cart.map(item =>
                item.productId === productId ? { ...item, quantity } : item
            ),
        };
    }

    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter(item => item.productId !== action.payload),
      };

    case 'CLEAR_CART':
      return { ...state, cart: [] };

    case 'PLACE_ORDER': {
      const { order } = action.payload;
      const newOrder: Order = {
        ...order,
        id: `order_${Date.now()}`,
        date: new Date().toISOString(),
        status: 'new',
        isApprovalSeen: false,
      };
      
      // Stock is no longer deducted on order placement

      return {
        ...state,
        orders: [newOrder, ...state.orders],
        cart: [],
        myOrderIds: [newOrder.id, ...state.myOrderIds],
      };
    }
    
    case 'APPROVE_ORDER': {
        const { orderId, deliveryDate, deliveryMessage } = action.payload;
        const orderToApprove = state.orders.find(o => o.id === orderId);
        if (!orderToApprove || (orderToApprove.status !== 'new' && orderToApprove.status !== 'seen')) return state;

        const newProducts = state.products.map(p => {
            const itemInOrder = orderToApprove.items.find(item => item.productId === p.id);
            if (itemInOrder) {
                return { ...p, stock: p.stock - itemInOrder.quantity };
            }
            return p;
        });
        
        const updatedOrders = state.orders.map(o =>
            o.id === orderId ? { ...o, status: 'approved' as const, deliveryDate, deliveryMessage, isApprovalSeen: false } : o
        );

        return {
            ...state,
            products: newProducts,
            orders: updatedOrders,
        };
    }

    case 'DECLINE_ORDER': {
      const { orderId, reason } = action.payload;
       const orderToDecline = state.orders.find(o => o.id === orderId);
        if (!orderToDecline || (orderToDecline.status !== 'new' && orderToDecline.status !== 'seen')) return state;
      
      return {
        ...state,
        orders: state.orders.map(o =>
          o.id === orderId ? { ...o, status: 'declined', declineReason: reason, isApprovalSeen: false } : o
        ),
      };
    }
    
    case 'CANCEL_ORDER': {
      const orderToCancel = state.orders.find(o => o.id === action.payload.orderId);
      // Only new orders can be cancelled by the user.
      if (!orderToCancel || orderToCancel.status !== 'new') {
        return state;
      }
      return {
        ...state,
        orders: state.orders.map(o => o.id === action.payload.orderId ? { ...o, status: 'cancelled' } : o),
      };
    }
    
    case 'MARK_ORDER_SEEN':
      return {
        ...state,
        orders: state.orders.map(o =>
          o.id === action.payload.orderId && o.status === 'new' ? { ...o, status: 'seen' } : o
        ),
      };

    case 'MARK_APPROVALS_SEEN': {
        const { userId } = action.payload;
        if (!userId) return state;
        return {
            ...state,
            orders: state.orders.map(o => 
                o.customerId === userId && (o.status === 'approved' || o.status === 'declined') ? { ...o, isApprovalSeen: true } : o
            ),
        };
    }

    case 'ADD_PRODUCT':
      return {
        ...state,
        products: [action.payload.product, ...state.products],
      };

    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map(p =>
          p.id === action.payload.product.id ? action.payload.product : p
        ),
      };

    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter(p => p.id !== action.payload.productId),
      };
      
    case 'UPDATE_SHOP_INFO':
      return { ...state, shopInfo: action.payload };

    case 'ADMIN_LOGIN':
      return { ...state, isAdmin: true };

    case 'ADMIN_LOGOUT':
      return { ...state, isAdmin: false };

    case 'POST_MONTHLY_SALES': {
      const { sales, monthYear, orderIds, orderCount } = action.payload.salesData;
      const newHistoryEntry: MonthlySale = {
        id: `ms_${Date.now()}`,
        monthYear,
        sales,
        orderCount,
        orderIds,
        postedAt: new Date().toISOString(),
      };
      // Mark orders as archived
      const updatedOrders = state.orders.map(order => 
        orderIds.includes(order.id) ? { ...order, status: 'archived' } : order
      );
      return {
        ...state,
        orders: updatedOrders,
        monthlySalesHistory: [newHistoryEntry, ...state.monthlySalesHistory],
      };
    }
    
    case 'DELETE_ORDER': {
      const orderToDelete = state.orders.find(o => o.id === action.payload.orderId);
      if (!orderToDelete) return state;

      let newProducts = state.products;
      // If order was approved, restock items. If not, no stock change happened.
      if (orderToDelete.status === 'approved') {
        newProducts = state.products.map(p => {
          const itemInOrder = orderToDelete.items.find(item => item.productId === p.id);
          if (itemInOrder) {
            return { ...p, stock: p.stock + itemInOrder.quantity };
          }
          return p;
        });
      }
      
      const updatedOrders = state.orders.map(o => 
        o.id === action.payload.orderId ? { ...o, status: 'archived-deleted' } : o
      );
      
      return {
        ...state,
        products: newProducts,
        orders: updatedOrders,
      };
    }

    case 'DELETE_MONTHLY_SALE': {
      const saleToDelete = state.monthlySalesHistory.find(s => s.id === action.payload.saleId);
      if (!saleToDelete) return state;

      // Mark orders from the deleted sale as 'archived-deleted' so they don't reappear
      // in the current sales period calculation.
      const updatedOrders = state.orders.map(order => 
        saleToDelete.orderIds.includes(order.id) ? { ...order, status: 'archived-deleted' } : order
      );

      return {
        ...state,
        orders: updatedOrders,
        monthlySalesHistory: state.monthlySalesHistory.filter(s => s.id !== action.payload.saleId),
      };
    }

    // POS Actions
    case 'ADD_TO_POS_CART': {
      const { product, quantity } = action.payload;
      const existingItem = state.posCart.find(item => item.productId === product.id);

      if (existingItem) {
        const newQuantity = existingItem.quantity + quantity;
        return {
          ...state,
          posCart: state.posCart.map(item =>
            item.productId === product.id
              ? { ...item, quantity: Math.min(newQuantity, product.stock) }
              : item
          ),
        };
      }
      const newItem: PosCartItem = {
        productId: product.id,
        quantity: Math.min(quantity, product.stock),
        name: product.name,
        price: product.price,
        unit: product.unit,
        stock: product.stock,
      };
      return { ...state, posCart: [...state.posCart, newItem] };
    }

    case 'UPDATE_POS_CART_QUANTITY': {
      const { productId, quantity } = action.payload;
      const itemToUpdate = state.posCart.find(item => item.productId === productId);
      if (!itemToUpdate) return state;

      if (quantity <= 0) {
        return {
          ...state,
          posCart: state.posCart.filter(item => item.productId !== productId),
        };
      }
      return {
        ...state,
        posCart: state.posCart.map(item =>
          item.productId === productId ? { ...item, quantity: Math.min(quantity, item.stock) } : item
        ),
      };
    }

    case 'REMOVE_FROM_POS_CART':
      return {
        ...state,
        posCart: state.posCart.filter(item => item.productId !== action.payload),
      };

    case 'CLEAR_POS_CART':
      return { ...state, posCart: [] };

    case 'PROCESS_POS_SALE': {
      const { items, total, customerName, customerContact, customerLocation } = action.payload;
      const newProducts = state.products.map(p => {
        const itemInSale = items.find(item => item.productId === p.id);
        if (itemInSale) {
          return { ...p, stock: p.stock - itemInSale.quantity };
        }
        return p;
      });

      const newOrder: Order = {
        id: `pos_${Date.now()}`,
        customerId: 'walk-in',
        customerName: customerName,
        customerContact: customerContact,
        customerLocation: customerLocation,
        items: items.map(i => ({
          productId: i.productId,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          unit: i.unit,
        })),
        total,
        date: new Date().toISOString(),
        status: 'approved',
        isApprovalSeen: true,
      };

      return {
        ...state,
        products: newProducts,
        orders: [newOrder, ...state.orders],
        posCart: [],
      };
    }

    default:
      return state;
  }
};

type AppContextType = AppState & {
    dispatch: Dispatch<Action>;
};

export const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useLocalStorage<Product[]>('products', DEFAULT_PRODUCTS);
  const [cart, setCart] = useLocalStorage<CartItem[]>('cart', []);
  const [orders, setOrders] = useLocalStorage<Order[]>('orders', []);
  const [shopInfo, setShopInfo] = useLocalStorage<ShopInfo>('shopInfo', DEFAULT_SHOP_INFO);
  const [monthlySalesHistory, setMonthlySalesHistory] = useLocalStorage<MonthlySale[]>('monthlySalesHistory', []);
  const [isAdmin, setIsAdmin] = useLocalStorage<boolean>('isAdmin', false);
  const [myOrderIds, setMyOrderIds] = useLocalStorage<string[]>('myOrderIds', []);
  const [posCart, setPosCart] = useLocalStorage<PosCartItem[]>('posCart', []);


  const sortedOrders = orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const sortedSalesHistory = monthlySalesHistory.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());

  const [state, dispatch] = useReducer(appReducer, {
    ...initialState,
    products,
    cart,
    orders: sortedOrders,
    shopInfo,
    monthlySalesHistory: sortedSalesHistory,
    isAdmin,
    myOrderIds,
    posCart,
  });
  
  useEffect(() => {
    setProducts(state.products);
  }, [state.products, setProducts]);

  useEffect(() => {
    setCart(state.cart);
  }, [state.cart, setCart]);

  useEffect(() => {
    setOrders(state.orders);
  }, [state.orders, setOrders]);

  useEffect(() => {
    setShopInfo(state.shopInfo);
  }, [state.shopInfo, setShopInfo]);
  
  useEffect(() => {
    setMonthlySalesHistory(state.monthlySalesHistory);
  }, [state.monthlySalesHistory, setMonthlySalesHistory]);

  useEffect(() => {
    setIsAdmin(state.isAdmin);
  }, [state.isAdmin, setIsAdmin]);

  useEffect(() => {
    setMyOrderIds(state.myOrderIds);
  }, [state.myOrderIds, setMyOrderIds]);

  useEffect(() => {
    setPosCart(state.posCart);
  }, [state.posCart, setPosCart]);


  return (
    <AppContext.Provider value={{ ...state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export const useAppContext = () => {
    const context = use(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
}
