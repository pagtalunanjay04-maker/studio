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
  BarChart2,
  Gift,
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
    { href: '/admin/orders', label: 'Order', icon: ClipboardList, badge: newOrderCount > 0 ? newOrderCount : undefined },
    { href: '/admin/sales-history', label: 'Statistic', icon: BarChart2 },
    { href: '/admin/inventory', label: 'Product', icon: Boxes },
    { href: '/admin/pos', label: 'Stock', icon: Store },
    { href: '/admin/walk-in-history', label: 'Offer', icon: Gift },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Logo variant="sidebar" />
      </SidebarHeader>
      <SidebarContent className="p-4">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                    asChild
                    size="lg"
                    isActive={pathname.startsWith(item.href)}
                    tooltip={item.label}
                    className="group"
                >
                    <Link href={item.href}>
                        <item.icon className="group-data-[active=true]:text-sidebar-primary-foreground" />
                        <span className="text-base font-normal">{item.label}</span>
                        {item.badge && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
                    </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border p-4 text-xs text-sidebar-foreground/60 space-y-2">
        <Link href="#" className="hover:text-sidebar-foreground">Facebook</Link>
        <Link href="#" className="hover:text-sidebar-foreground">Twitter</Link>
        <Link href="#" className="hover:text-sidebar-foreground">Google</Link>
      </SidebarFooter>
    </Sidebar>
  );
}
