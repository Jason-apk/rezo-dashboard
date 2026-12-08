import { Bus, ChevronRight } from "lucide-react";
import { useState } from "react";
import { NavLink, useLocation } from "react-router";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { NAV_ITEMS, isRouteActive, type NavItem } from "@/config/navigation";
import { cn } from "@/lib/utils";

function NavLeaf({ item, to }: { item: NavItem; to: string }) {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={item.title}
        isActive={isRouteActive(pathname, to)}
        render={<NavLink to={to} onClick={() => setOpenMobile(false)} />}
      >
        <item.icon />
        <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function NavGroup({ item }: { item: NavItem }) {
  const { pathname } = useLocation();
  const { setOpenMobile } = useSidebar();
  const children = item.children ?? [];
  const hasActiveChild = children.some((c) => isRouteActive(pathname, c.to));
  const [open, setOpen] = useState(hasActiveChild);

  return (
    <Collapsible open={open} onOpenChange={setOpen} render={<SidebarMenuItem />}>
      <CollapsibleTrigger
        render={<SidebarMenuButton tooltip={item.title} isActive={hasActiveChild} />}
      >
        <item.icon />
        <span className="group-data-[collapsible=icon]:hidden">{item.title}</span>
        <ChevronRight
          className={cn(
            "ml-auto transition-transform group-data-[collapsible=icon]:hidden",
            open && "rotate-90",
          )}
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <SidebarMenuSub>
          {children.map((child) => (
            <SidebarMenuSubItem key={child.to}>
              <SidebarMenuSubButton
                isActive={isRouteActive(pathname, child.to)}
                render={<NavLink to={child.to} onClick={() => setOpenMobile(false)} />}
              >
                <span>{child.title}</span>
              </SidebarMenuSubButton>
            </SidebarMenuSubItem>
          ))}
        </SidebarMenuSub>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function AppSidebar() {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" className="pointer-events-none">
              <div className="flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Bus className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">REZO</span>
                <span className="truncate text-xs text-muted-foreground">Board de pilotage</span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {NAV_ITEMS.map((item) =>
                item.children?.length ? (
                  <NavGroup key={item.title} item={item} />
                ) : item.to ? (
                  <NavLeaf key={item.title} item={item} to={item.to} />
                ) : null,
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}