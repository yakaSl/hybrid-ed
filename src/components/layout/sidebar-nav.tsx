'use client';

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarSeparator,
  SidebarMenuSub,
  SidebarMenuSubButton,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  LayoutDashboard,
  Users,
  FileText,
  ClipboardCheck,
  LineChart,
  Wallet,
  Settings,
  ChevronDown,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";

const mainNavGroups = [
  {
    label: "Main",
    items: [
      {
        href: "/",
        label: "Dashboard",
        icon: LayoutDashboard,
        subItems: [
          { href: "/", label: "Overview" },
          { href: "/dashboard/analytics", label: "Analytics" },
        ],
      },
      { href: "/students", label: "Students", icon: Users },
      { href: "/applications", label: "Applications", icon: FileText },
      { href: "/tasks", label: "Tasks", icon: ClipboardCheck },
    ],
  },
  {
    label: "Analysis",
    items: [
      { href: "/reports", label: "Reports", icon: LineChart },
      { href: "/payments", label: "Payments", icon: Wallet },
    ],
  },
];

const settingsNavItem = { href: "/settings", label: "Settings", icon: Settings };

export function SidebarNav() {
  const pathname = usePathname();
  const [openGroups, setOpenGroups] = useState<string[]>(["Main"]);

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) =>
      prev.includes(label) ? prev.filter((g) => g !== label) : [...prev, label]
    );
  };

  const renderNavItem = (item: any) => {
    const isActive = item.subItems
      ? pathname.startsWith(item.href) && (pathname === item.href || item.subItems.some((si:any) => si.href === pathname))
      : pathname === item.href;

    const hasSubItems = item.subItems && item.subItems.length > 0;

    if (hasSubItems) {
      return (
        <Collapsible key={item.href} open={isActive} onOpenChange={() => {}}>
          <CollapsibleTrigger asChild>
            <SidebarMenuButton
              isActive={isActive}
              tooltip={item.label}
              className="justify-between"
            >
              <div className="flex items-center gap-2">
                <item.icon />
                <span>{item.label}</span>
              </div>
              <ChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  isActive && "rotate-180"
                )}
              />
            </SidebarMenuButton>
          </CollapsibleTrigger>
          <CollapsibleContent>
            <SidebarMenuSub>
              {item.subItems.map((subItem: any) => (
                <li key={subItem.href}>
                  <SidebarMenuSubButton
                    asChild
                    isActive={pathname === subItem.href}
                  >
                    <a href={subItem.href}>{subItem.label}</a>
                  </SidebarMenuSubButton>
                </li>
              ))}
            </SidebarMenuSub>
          </CollapsibleContent>
        </Collapsible>
      );
    }

    return (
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
    );
  };

  return (
    <>
      {mainNavGroups.map((group) => (
        <SidebarGroup key={group.label}>
          <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
          <SidebarMenu>{group.items.map(renderNavItem)}</SidebarMenu>
        </SidebarGroup>
      ))}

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
