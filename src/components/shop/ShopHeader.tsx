'use client';

import { ArrowLeft, ShoppingCart, Package, LogOut, User as UserIcon } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Logo } from '@/components/shared/Logo';
import { useAppContext } from '@/contexts/AppContext';
import { useEffect, useState } from 'react';
import { useUser, useAuth } from '@/firebase';
import { signOut } from 'firebase/auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';


type ShopHeaderProps = {
  onCartOpen: () => void;
};

export function ShopHeader({ onCartOpen }: ShopHeaderProps) {
  const { shopInfo, cart, orders, myOrderIds } = useAppContext();
  const [isClient, setIsClient] = useState(false);
  const { user } = useUser();
  const auth = useAuth();

  useEffect(() => {
    setIsClient(true);
  }, []);
  
  const cartItemCount = isClient ? cart.reduce((sum, item) => sum + 1, 0) : 0;
  
  const hasNewApproval = isClient && orders.some(o => 
    myOrderIds.includes(o.id) && 
    o.status === 'approved' && 
    !o.isApprovalSeen
  );

  const handleLogout = () => {
    if (auth) {
        signOut(auth);
    }
  }

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 p-4 backdrop-blur-sm">
      <div className="container mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild className="shrink-0">
            <Link href="/">
              <ArrowLeft />
              <span className="sr-only">Back to Home</span>
            </Link>
          </Button>
          <div className="hidden md:block">
            <Logo variant="header"/>
          </div>
        </div>

        <div className="flex-1 min-w-0 hidden md:flex md:justify-center">
          <div className="flex-col items-center text-center">
            <h1 className="font-headline text-2xl font-bold text-primary truncate">{shopInfo.name}</h1>
            {isClient ? (
              <p className="text-sm text-muted-foreground truncate">
                {shopInfo.owner} | {shopInfo.location} | {shopInfo.contact}
              </p>
            ) : (
              <div className="h-5 w-64 animate-pulse rounded-md bg-muted" />
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
           {user && (
            <Button variant="outline" asChild className="relative">
              <Link href="/my-orders">
                {hasNewApproval && <span className="absolute -top-1 -right-1 flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span></span>}
                <Package className="h-4 w-4" />
                <span className="ml-2 hidden sm:inline">My Orders</span>
              </Link>
            </Button>
           )}
          <Button variant="outline" onClick={onCartOpen} className="relative">
            <ShoppingCart className="h-4 w-4" />
            <span className="ml-2 hidden sm:inline">Your Cart</span>
            {isClient && cartItemCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full p-0"
              >
                {cartItemCount}
              </Badge>
            )}
            <span className="sr-only">Open Cart</span>
          </Button>
           {user ? (
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="overflow-hidden rounded-full">
                     <Avatar>
                        <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
                        <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuLabel>{user.displayName || 'My Account'}</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link href="/my-orders">My Orders</Link></DropdownMenuItem>
                  <DropdownMenuItem disabled>Settings</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
           ) : (
            <Button asChild>
              <Link href="/login">Login</Link>
            </Button>
           )}
        </div>
      </div>
    </header>
  );
}
