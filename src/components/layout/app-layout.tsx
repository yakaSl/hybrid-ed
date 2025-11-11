import { SidebarProvider, Sidebar, SidebarRail, SidebarInset, SidebarHeader, SidebarTrigger, SidebarContent, SidebarFooter } from "@/components/ui/sidebar";
import { SidebarNav } from "./sidebar-nav";
import { UserNav } from "../user-nav";
import { GraduationCap } from "lucide-react";
import { Notifications } from "./notifications";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="inset">
        <SidebarHeader>
          <div className="flex items-center gap-2 p-2">
            <div className="bg-primary text-primary-foreground p-2 rounded-lg">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="text-lg font-semibold text-foreground">StudyFlow</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarNav />
        </SidebarContent>
        <SidebarFooter>
          <UserNav />
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6 sticky top-0 bg-background/95 backdrop-blur z-10">
          <SidebarTrigger />
          <div className="ml-auto flex items-center gap-2">
            <Notifications />
            <UserNav />
          </div>
        </div>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
