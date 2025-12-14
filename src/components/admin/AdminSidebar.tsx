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
} from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';
import Link from 'next/link';

export function AdminSidebar() {
  const pathname = usePathname();
  const { orders } = useAppContext();

  const newOrderCount = orders.filter(order => order.status === 'new').length;

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/pos', label: 'POS', icon: Store },
    { href: '/admin/inventory', label: 'Inventory', icon: Boxes },
    { href: '/admin/orders', label: 'Orders', icon: ClipboardList, badge: newOrderCount > 0 ? newOrderCount : undefined },
    { href: '/admin/sales-history', label: 'Sales History', icon: BarChart2 },
    { href: '/admin/walk-in-history', label: 'Walk-in History', icon: History },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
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
      <SidebarFooter className="p-4">
        <div className="rounded-full bg-sidebar-accent w-8 h-8 flex items-center justify-center text-sidebar-accent-foreground font-bold">
            N
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
