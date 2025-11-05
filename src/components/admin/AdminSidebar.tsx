'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarContent,
  SidebarFooter,
  SidebarMenuBadge,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Logo } from '@/components/shared/Logo';
import {
  LayoutDashboard,
  Boxes,
  ClipboardList,
  Settings,
  LogOut,
  UserCircle,
  PanelLeft,
} from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { dispatch, shopInfo, orders, products } = useAppContext();

  const handleLogout = () => {
    dispatch({ type: 'ADMIN_LOGOUT' });
    router.push('/admin/login');
  };

  const newOrderCount = orders.filter(order => order.status === 'new').length;
  
  const outOfStockCount = products.filter(p => p.stock === 0).length;
  const lowStockCount = products.filter(p => p.stock > 0 && p.stock < 10).length;

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { 
      href: '/admin/inventory', 
      label: 'Inventory', 
      icon: Boxes, 
      indicators: (
        <div className='flex items-center gap-1.5'>
          {outOfStockCount > 0 && <div className="h-2.5 w-2.5 rounded-full bg-red-500" title={`${outOfStockCount} item(s) out of stock`}></div>}
          {lowStockCount > 0 && <div className="h-2.5 w-2.5 rounded-full bg-orange-400" title={`${lowStockCount} item(s) on low stock`}></div>}
        </div>
      )
    },
    { href: '/admin/orders', label: 'Orders', icon: ClipboardList, badge: newOrderCount > 0 ? newOrderCount : undefined },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <Sidebar>
      <SidebarHeader className="flex items-center justify-between">
        <Logo />
        <SidebarTrigger variant="ghost" size="icon" className="hidden md:flex">
            <PanelLeft />
        </SidebarTrigger>
      </SidebarHeader>
      <SidebarContent className="p-2">
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                onClick={() => router.push(item.href)}
                isActive={pathname.startsWith(item.href)}
                tooltip={item.label}
              >
                <item.icon />
                <span>{item.label}</span>
                {item.badge && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
                {item.indicators && <div className="ml-auto">{item.indicators}</div>}
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
          <SidebarMenu>
             <SidebarMenuItem>
                <SidebarMenuButton tooltip="Admin User">
                    <UserCircle />
                    <span>{shopInfo.owner}</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
                <SidebarMenuButton onClick={handleLogout} tooltip="Logout">
                    <LogOut />
                    <span>Logout</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
