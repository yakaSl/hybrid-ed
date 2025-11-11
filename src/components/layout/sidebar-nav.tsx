'use client';

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
} from "@/components/ui/sidebar";
import {
  LayoutDashboard,
  Users,
  FileText,
  ClipboardCheck,
  LineChart,
  Wallet,
  Settings,
} from "lucide-react";
import { usePathname } from "next/navigation";

const mainNavItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/students", label: "Students", icon: Users },
  { href: "/applications", label: "Applications", icon: FileText },
  { href: "/tasks", label: "Tasks", icon: ClipboardCheck },
];

const secondaryNavItems = [
  { href: "/reports", label: "Reports", icon: LineChart },
  { href: "/payments", label: "Payments", icon: Wallet },
];

const settingsNavItem = { href: "/settings", label: "Settings", icon: Settings };


export function SidebarNav() {
  const pathname = usePathname();

  const renderNavItems = (items: typeof mainNavItems) => {
    return items.map((item) => (
      <SidebarMenuItem key={item.href}>
        <SidebarMenuButton
          asChild
          isActive={pathname === item.href}
          tooltip={item.label}
        >
          <a href={item.href}>
            <item.icon />
            <span>{item.label}</span>
          </a>
        </SidebarMenuButton>
      </SidebarMenuItem>
    ));
  }

  return (
    <>
    <SidebarGroup>
        <SidebarGroupLabel>Main</SidebarGroupLabel>
        <SidebarMenu>
          {renderNavItems(mainNavItems)}
        </SidebarMenu>
      </SidebarGroup>

      <SidebarSeparator />

      <SidebarGroup>
        <SidebarGroupLabel>Analysis</SidebarGroupLabel>
        <SidebarMenu>
            {renderNavItems(secondaryNavItems)}
        </SidebarMenu>
      </SidebarGroup>

      <SidebarSeparator />

      <SidebarGroup>
      <SidebarMenu>
        <SidebarMenuItem>
            <SidebarMenuButton
                asChild
                isActive={pathname === settingsNavItem.href}
                tooltip={settingsNavItem.label}
            >
                <a href={settingsNavItem.href}>
                    <settingsNavItem.icon />
                    <span>{settingsNavItem.label}</span>
                </a>
            </SidebarMenuButton>
        </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </>
  );
}
