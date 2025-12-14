'use client';

import { usePathname } from 'next/navigation';
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarFooter,
  SidebarMenuBadge,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/shared/Logo';
import {
  LayoutDashboard,
  Boxes,
  ClipboardList,
  Settings,
  History,
  Store,
  BookUser,
} from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import Link from 'next/link';

export function AdminSidebar() {
  const pathname = usePathname();
  const { orders, products } = useAppContext();

  const newOrderCount = orders.filter(order => order.status === 'new').length;
  
  const outOfStockCount = products.filter(p => p.stock === 0).length;
  const lowStockCount = products.filter(p => p.stock > 0 && p.stock < 10).length;

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/pos', label: 'POS', icon: Store },
    { 
      href: '/admin/inventory', 
      label: 'Inventory', 
      icon: Boxes, 
      indicators: (
        <div className='flex items-center gap-1.5'>
          {outOfStockCount > 0 && <div className="h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse" title={`${outOfStockCount} item(s) out of stock`}></div>}
          {lowStockCount > 0 && <div className="h-2.5 w-2.5 rounded-full bg-orange-400" title={`${lowStockCount} item(s) on low stock`}></div>}
        </div>
      )
    },
    { href: '/admin/orders', label: 'Orders', icon: ClipboardList, badge: newOrderCount > 0 ? newOrderCount : undefined },
    { href: '/admin/sales-history', label: 'Sales History', icon: History },
    { href: '/admin/walk-in-history', label: 'Walk-In History', icon: BookUser },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <Sidebar>
      <SidebarHeader>
        <Logo />
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(item.href)}
                    tooltip={item.label}
                >
                    <Link href={item.href}>
                        <item.icon />
                        <span>{item.label}</span>
                        {item.badge && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
                        {item.indicators && <div className="ml-auto">{item.indicators}</div>}
                    </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border" />
    </Sidebar>
  );
}
