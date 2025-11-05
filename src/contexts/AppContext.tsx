'use client';

import { createContext, useReducer, ReactNode, Dispatch, use, useEffect, useMemo } from 'react';
import type { Product, CartItem, Order, ShopInfo, MonthlySale } from '@/lib/types';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { DEFAULT_PRODUCTS, DEFAULT_SHOP_INFO } from '@/lib/data';
import { useCollection, useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, doc, writeBatch } from 'firebase/firestore';
import { addDocumentNonBlocking, deleteDocumentNonBlocking, setDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';


type AppState = {
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  shopInfo: ShopInfo;
  monthlySalesHistory: MonthlySale[];
  isAdmin: boolean;
  isDataLoading: boolean;
};

type Action =
  | { type: 'SET_PRODUCTS'; payload: Product[] }
  | { type: 'SET_ORDERS'; payload: Order[] }
  | { type: 'SET_SHOP_INFO'; payload: ShopInfo }
  | { type: 'SET_SALES_HISTORY'; payload: MonthlySale[] }
  | { type: 'SET_DATA_LOADING'; payload: boolean }
  | { type: 'ADD_TO_CART'; payload: { productId: string; quantity: number } }
  | { type: 'UPDATE_CART_QUANTITY'; payload: { productId:string; quantity: number } }
  | { type: 'REMOVE_FROM_CART'; payload: string }
  | { type: 'CLEAR_CART' }
  | { type: 'PLACE_ORDER'; payload: { firestore: any; order: Omit<Order, 'id' | 'date' | 'status'> } }
  | { type: 'ADD_PRODUCT'; payload: { firestore: any; product: Product } }
  | { type: 'UPDATE_PRODUCT'; payload: { firestore: any; product: Product } }
  | { type: 'DELETE_PRODUCT'; payload: { firestore: any; productId: string } }
  | { type: 'UPDATE_SHOP_INFO'; payload: { firestore: any; shopInfo: ShopInfo } }
  | { type: 'ADMIN_LOGIN' }
  | { type: 'ADMIN_LOGOUT' }
  | { type: 'MARK_ORDER_SEEN'; payload: { firestore: any; orderId: string } }
  | { type: 'POST_MONTHLY_SALES'; payload: { firestore: any; salesData: { sales: number; monthYear: string } }}
  | { type: 'DELETE_ORDER'; payload: { firestore: any; orderId: string } }
  | { type: 'DELETE_MONTHLY_SALE'; payload: { firestore: any; saleId: string } };


const initialState: AppState = {
  products: [],
  cart: [],
  orders: [],
  shopInfo: DEFAULT_SHOP_INFO,
  monthlySalesHistory: [],
  isAdmin: false,
  isDataLoading: true,
};

const appReducer = (state: AppState, action: Action): AppState => {
  const { firestore } = (action.payload as any) || {};

  switch (action.type) {
    case 'SET_PRODUCTS':
        return { ...state, products: action.payload };
    case 'SET_ORDERS':
        return { ...state, orders: action.payload };
    case 'SET_SHOP_INFO':
        return { ...state, shopInfo: action.payload };
    case 'SET_SALES_HISTORY':
        return { ...state, monthlySalesHistory: action.payload };
    case 'SET_DATA_LOADING':
        return { ...state, isDataLoading: action.payload };
    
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
      const { firestore, order } = action.payload;
      const newOrder: Order = {
        ...order,
        id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        date: new Date().toISOString(),
        status: 'new'
      };
      
      const batch = writeBatch(firestore);
      
      const orderRef = doc(firestore, 'orders', newOrder.id);
      batch.set(orderRef, newOrder);

      order.items.forEach(item => {
          const product = state.products.find(p => p.id === item.productId);
          if (product) {
              const productRef = doc(firestore, 'products', item.productId);
              const newStock = product.stock - item.quantity;
              batch.update(productRef, { stock: newStock });
          }
      });
      
      batch.commit().catch(err => console.error("Failed to place order:", err));

      return { ...state, cart: [] };
    }
    
    case 'MARK_ORDER_SEEN': {
      const { firestore, orderId } = action.payload;
      const orderRef = doc(firestore, 'orders', orderId);
      updateDocumentNonBlocking(orderRef, { status: 'seen' });
      return state;
    }

    case 'ADD_PRODUCT': {
      const { firestore, product } = action.payload;
      const productRef = doc(firestore, 'products', product.id);
      setDocumentNonBlocking(productRef, product, {});
      return state;
    }

    case 'UPDATE_PRODUCT': {
      const { firestore, product } = action.payload;
      const productRef = doc(firestore, 'products', product.id);
      updateDocumentNonBlocking(productRef, product);
      return state;
    }

    case 'DELETE_PRODUCT': {
      const { firestore, productId } = action.payload;
      const productRef = doc(firestore, 'products', productId);
      deleteDocumentNonBlocking(productRef);
      return state;
    }
      
    case 'UPDATE_SHOP_INFO': {
      const { firestore, shopInfo } = action.payload;
      const shopInfoRef = doc(firestore, 'shop', 'info');
      setDocumentNonBlocking(shopInfoRef, shopInfo, { merge: true });
      return state;
    }

    case 'ADMIN_LOGIN':
      return { ...state, isAdmin: true };

    case 'ADMIN_LOGOUT':
      return { ...state, isAdmin: false };

    case 'POST_MONTHLY_SALES': {
      const { firestore, salesData } = action.payload;
      const newHistoryEntry: MonthlySale = {
        id: `ms_${Date.now()}`,
        monthYear: salesData.monthYear,
        sales: salesData.sales,
        postedAt: new Date().toISOString(),
      };
      const salesRef = doc(firestore, 'salesHistory', newHistoryEntry.id);
      setDocumentNonBlocking(salesRef, newHistoryEntry, {});
      return state;
    }
    
    case 'DELETE_ORDER': {
      const { firestore, orderId } = action.payload;
      const orderRef = doc(firestore, 'orders', orderId);
      deleteDocumentNonBlocking(orderRef);
      return state;
    }

    case 'DELETE_MONTHLY_SALE': {
      const { firestore, saleId } = action.payload;
      const saleRef = doc(firestore, 'salesHistory', saleId);
      deleteDocumentNonBlocking(saleRef);
      return state;
    }

    default:
      return state;
  }
};

type AppContextType = AppState & {
    dispatch: Dispatch<Action>;
};

export const AppContext = createContext<AppContextType | null>(null);

function useFirestoreData() {
    const firestore = useFirestore();

    const productsQuery = useMemoFirebase(() => collection(firestore, 'products'), [firestore]);
    const { data: products, isLoading: productsLoading } = useCollection<Product>(productsQuery);

    const ordersQuery = useMemoFirebase(() => collection(firestore, 'orders'), [firestore]);
    const { data: orders, isLoading: ordersLoading } = useCollection<Order>(ordersQuery);

    const salesHistoryQuery = useMemoFirebase(() => collection(firestore, 'salesHistory'), [firestore]);
    const { data: monthlySalesHistory, isLoading: salesHistoryLoading } = useCollection<MonthlySale>(salesHistoryQuery);
    
    const shopInfoRef = useMemoFirebase(() => doc(firestore, 'shop', 'info'), [firestore]);
    const { data: shopInfo, isLoading: shopInfoLoading } = useDoc<ShopInfo>(shopInfoRef);
    
    const sortedOrders = useMemo(() => {
        return orders ? [...orders].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()) : [];
    }, [orders]);
    
    const sortedSalesHistory = useMemo(() => {
        return monthlySalesHistory ? [...monthlySalesHistory].sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime()) : [];
    }, [monthlySalesHistory]);

    return {
        products: products || [],
        orders: sortedOrders,
        monthlySalesHistory: sortedSalesHistory,
        shopInfo: shopInfo || DEFAULT_SHOP_INFO,
        isLoading: productsLoading || ordersLoading || salesHistoryLoading || shopInfoLoading,
    };
}


export function AppProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useLocalStorage<CartItem[]>('cart', []);
  const [isAdmin, setIsAdmin] = useLocalStorage<boolean>('isAdmin', false);

  const firestoreData = useFirestoreData();
  const firestore = useFirestore();

  const [state, dispatch] = useReducer(appReducer, {
    ...initialState,
    cart,
    isAdmin,
  });

  useEffect(() => {
    dispatch({ type: 'SET_PRODUCTS', payload: firestoreData.products });
  }, [firestoreData.products]);

  useEffect(() => {
    dispatch({ type: 'SET_ORDERS', payload: firestoreData.orders });
  }, [firestoreData.orders]);
  
  useEffect(() => {
    dispatch({ type: 'SET_SALES_HISTORY', payload: firestoreData.monthlySalesHistory });
  }, [firestoreData.monthlySalesHistory]);

  useEffect(() => {
    if (firestoreData.shopInfo) {
      dispatch({ type: 'SET_SHOP_INFO', payload: firestoreData.shopInfo });
    }
  }, [firestoreData.shopInfo]);
  
  useEffect(() => {
    dispatch({ type: 'SET_DATA_LOADING', payload: firestoreData.isLoading });
  }, [firestoreData.isLoading]);

  useEffect(() => {
    setCart(state.cart);
  }, [state.cart, setCart]);

  useEffect(() => {
    setIsAdmin(state.isAdmin);
  }, [state.isAdmin, setIsAdmin]);

  const enhancedDispatch: Dispatch<Action> = (action) => {
    const payloadWithFirestore = { ...action.payload, firestore };
    dispatch({ ...action, payload: payloadWithFirestore as any});
  };

  return (
    <AppContext.Provider value={{ ...state, dispatch: enhancedDispatch }}>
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
