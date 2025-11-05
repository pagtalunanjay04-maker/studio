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
} from '@/components/ui/sidebar';
import { Logo } from '@/components/shared/Logo';
import {
  LayoutDashboard,
  Boxes,
  ClipboardList,
  Settings,
  LogOut,
  UserCircle,
  Eye,
} from 'lucide-react';
import { useAppContext } from '@/contexts/AppContext';

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { dispatch, shopInfo, orders } = useAppContext();

  const handleLogout = () => {
    dispatch({ type: 'ADMIN_LOGOUT' });
    router.push('/admin/login');
  };

  const newOrderCount = orders.filter(order => order.status === 'new').length;

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/inventory', label: 'Inventory', icon: Boxes },
    { href: '/admin/orders', label: 'Orders', icon: ClipboardList, badge: newOrderCount > 0 ? newOrderCount : undefined },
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
                onClick={() => router.push(item.href)}
                isActive={pathname === item.href}
                tooltip={item.label}
              >
                <item.icon />
                <span>{item.label}</span>
                {item.badge && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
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
