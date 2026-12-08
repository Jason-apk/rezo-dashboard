import { Outlet, useLocation } from "react-router";
import { Separator } from "@/components/ui/separator";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { getPageTitle } from "@/config/navigation";

export function AppLayout() {
  const { pathname } = useLocation();

  return (
    <SidebarProvider>
      <AppSidebar />
      {/* h-svh + overflow-hidden : la page ne scrolle jamais, c'est la zone de contenu qui décide */}
      <SidebarInset className="h-svh overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-4" />
          <h1 className="text-sm font-medium">{getPageTitle(pathname)}</h1>
        </header>

        {/* Dashboard : cette zone scrolle. Carte : la page enfant prend h-full, donc rien ne scrolle. */}
        <div className="min-h-0 flex-1 relative overflow-auto">
          <Outlet />
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}