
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
import { useRole } from "@/hooks/useRole";
import { useUser } from "@/firebase";

const mainNavGroups = [
  {
    label: "Main",
    items: [
      {
        href: "/",
        label: "Dashboard",
        icon: LayoutDashboard,
        allowedRoles: ["Super Admin", "Admin", "Consultant"],
      },
      { 
        href: "/students", 
        label: "Students", 
        icon: Users,
        allowedRoles: ["Super Admin", "Admin", "Consultant"],
      },
      { 
        href: "/applications", 
        label: "Applications", 
        icon: FileText,
        allowedRoles: ["Super Admin", "Admin", "Consultant"],
       },
      { 
        href: "/tasks", 
        label: "Tasks", 
        icon: ClipboardCheck,
        allowedRoles: ["Super Admin", "Admin", "Consultant"],
       },
    ],
  },
  {
    label: "Analysis",
    items: [
      { 
        href: "/reports", 
        label: "Analytics", 
        icon: LineChart,
        allowedRoles: ["Super Admin", "Admin"],
      },
      { 
        href: "/payments", 
        label: "Payments", 
        icon: Wallet,
        allowedRoles: ["Super Admin", "Admin", "Finance Officer"],
      },
    ],
  },
];

const settingsNavItem = { 
    href: "/settings", 
    label: "Settings", 
    icon: Settings,
    allowedRoles: ["Super Admin", "Admin"],
};

export function SidebarNav() {
  const pathname = usePathname();
  const { user } = useUser();
  const { role, isRoleLoading } = useRole(user?.uid);

  const renderNavItem = (item: any) => {
    if (isRoleLoading) {
      return null;
    }
    if (item.allowedRoles && !item.allowedRoles.includes(role!)) {
        return null;
    }
    
    const isActive =
      item.href === "/"
        ? pathname === item.href
        : pathname.startsWith(item.href);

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
          isActive={isActive}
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
  
  if (isRoleLoading) {
    return <p>Loading navigation...</p>
  }
  
  if(role === 'Client (Student)') {
    // For students, you might want to show a different, simplified navigation
    // or nothing at all if their main view is just their profile page.
    return (
        <SidebarGroup>
            <SidebarMenu>
                {/* Example: A student might only have access to their profile and messages */}
                 <SidebarMenuItem>
                    <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(`/students/`)}
                    tooltip="My Profile"
                    >
                    <a href={`/students/1`}>
                        <Users />
                        <span>My Profile</span>
                    </a>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                 <SidebarMenuItem>
                    <SidebarMenuButton
                    asChild
                    isActive={pathname === '/settings'}
                    tooltip={"Settings"}
                    >
                    <a href={'/settings'}>
                        <Settings />
                        <span>Settings</span>
                    </a>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarGroup>
    )
  }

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
          {settingsNavItem.allowedRoles.includes(role!) && renderNavItem(settingsNavItem)}
        </SidebarMenu>
      </SidebarGroup>
    </>
  );
}
