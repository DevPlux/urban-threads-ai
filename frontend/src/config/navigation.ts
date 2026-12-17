import {
  LayoutDashboard,
  Shirt,
  Package,
  ShoppingBag,
  UsersRound,
  MessagesSquare,
  Bot,
  Workflow,
  ChartNoAxesCombined,
  Settings,
  ContactRound,
  type LucideIcon,
} from "lucide-react";

import { PERMISSIONS, type Permission } from "@/config/permissions";

// ================================
// NAVIGATION TYPES
// ================================

export interface NavigationItem {
  title: string;
  href: string;
  icon: LucideIcon;
  permission?: Permission;
  ownerOnly?: boolean;
  comingSoon?: boolean;
}

export interface NavigationGroup {
  title: string;
  items: NavigationItem[];
}

// ================================
// DASHBOARD NAVIGATION
// ================================

export const dashboardNavigation: NavigationGroup[] = [
  {
    title: "Workspace",

    items: [
      {
        title: "Overview",
        href: "/dashboard",
        icon: LayoutDashboard,
        permission: PERMISSIONS.DASHBOARD_VIEW,
      },
      {
        title: "Products",
        href: "/products",
        icon: Shirt,
        permission: PERMISSIONS.PRODUCTS_VIEW,
        comingSoon: false,
      },
      {
        title: "Inventory",
        href: "/inventory",
        icon: Package,
        permission: PERMISSIONS.INVENTORY_VIEW,
        comingSoon: false,
      },
      {
        title: "Orders",
        href: "/orders",
        icon: ShoppingBag,
        comingSoon: true,
      },
      {
        title: "Customers",
        href: "/customers",
        icon: ContactRound,
        comingSoon: true,
      },
      {
        title: "Inbox",
        href: "/inbox",
        icon: MessagesSquare,
        comingSoon: true,
      },
    ],
  },
  {
    title: "Intelligence",

    items: [
      {
        title: "AI Assistant",
        href: "/ai-assistant",
        icon: Bot,
        comingSoon: true,
      },
      {
        title: "Automation",
        href: "/automation",
        icon: Workflow,
        comingSoon: true,
      },
      {
        title: "Analytics",
        href: "/analytics",
        icon: ChartNoAxesCombined,
        comingSoon: true,
      },
    ],
  },
  {
    title: "Administration",

    items: [
      {
        title: "Team",
        href: "/team",
        icon: UsersRound,
        permission: PERMISSIONS.TEAM_VIEW,
        comingSoon: true,
      },
      {
        title: "Settings",
        href: "/settings",
        icon: Settings,
        ownerOnly: true,
        comingSoon: true,
      },
    ],
  },
];

// ================================
// ACTIVE ROUTE CHECK
// ================================

export function isNavigationActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

// ================================
// CURRENT NAVIGATION ITEM
// ================================

export function getNavigationItem(
  pathname: string,
): NavigationItem | undefined {
  return dashboardNavigation
    .flatMap((group) => group.items)
    .filter((item) => isNavigationActive(pathname, item.href))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
