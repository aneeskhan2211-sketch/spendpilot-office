import { Role } from "@/backend";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/appStore";
import { Link, useLocation } from "@tanstack/react-router";
import {
  Banknote,
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  HardDrive,
  LayoutDashboard,
  PieChart,
  PlusCircle,
  Receipt,
  Settings,
  Shield,
  TrendingUp,
  UserCog,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  roles?: Role[];
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: "Main",
    items: [{ label: "Dashboard", path: "/dashboard", icon: LayoutDashboard }],
  },
  {
    title: "Expenses",
    items: [
      { label: "All Expenses", path: "/expenses", icon: Receipt },
      { label: "Add Expense", path: "/expenses/add", icon: PlusCircle },
    ],
  },
  {
    title: "HR & Assets",
    items: [
      {
        label: "Salary",
        path: "/salary",
        icon: Banknote,
        roles: [
          Role.Manager,
          Role.Accountant,
          Role.CompanyOwner,
          Role.SuperAdmin,
        ],
      },
      {
        label: "Staff",
        path: "/salary/staff",
        icon: Users,
        roles: [
          Role.Manager,
          Role.Accountant,
          Role.CompanyOwner,
          Role.SuperAdmin,
        ],
      },
      { label: "Assets", path: "/assets", icon: HardDrive },
    ],
  },
  {
    title: "Finance",
    items: [
      {
        label: "Budgets",
        path: "/budgets",
        icon: PieChart,
        roles: [Role.Accountant, Role.CompanyOwner, Role.SuperAdmin],
      },
      {
        label: "Approvals",
        path: "/approvals",
        icon: CheckCircle2,
        badge: 4,
        roles: [
          Role.Manager,
          Role.Accountant,
          Role.CompanyOwner,
          Role.SuperAdmin,
        ],
      },
      {
        label: "Reports",
        path: "/reports",
        icon: BarChart3,
        roles: [
          Role.Manager,
          Role.Accountant,
          Role.CompanyOwner,
          Role.SuperAdmin,
        ],
      },
    ],
  },
  {
    title: "Admin",
    items: [
      {
        label: "Super Admin",
        path: "/super-admin",
        icon: Shield,
        roles: [Role.SuperAdmin],
      },
      {
        label: "Users & Roles",
        path: "/settings/users",
        icon: UserCog,
        roles: [Role.CompanyOwner, Role.SuperAdmin],
      },
      {
        label: "Audit Logs",
        path: "/audit-logs",
        icon: ClipboardList,
        roles: [Role.Accountant, Role.CompanyOwner, Role.SuperAdmin],
      },
      { label: "Notifications", path: "/notifications", icon: Bell },
      {
        label: "Billing",
        path: "/billing",
        icon: CreditCard,
        roles: [Role.CompanyOwner, Role.SuperAdmin],
      },
      {
        label: "Settings",
        path: "/settings",
        icon: Settings,
        roles: [Role.CompanyOwner, Role.SuperAdmin],
      },
    ],
  },
];

export function Sidebar() {
  const location = useLocation();
  const { role } = useAuth();
  const { sidebarCollapsed, setSidebarCollapsed } = useAppStore();

  const isVisible = (item: NavItem) => {
    if (!item.roles) return true;
    return item.roles.includes(role);
  };

  return (
    <motion.aside
      data-ocid="sidebar"
      initial={false}
      animate={{ width: sidebarCollapsed ? 64 : 240 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className="flex-shrink-0 flex flex-col h-screen bg-sidebar border-r border-sidebar-border relative z-30 overflow-hidden"
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-sidebar-border">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center flex-shrink-0">
            <TrendingUp className="w-4 h-4 text-primary-foreground" />
          </div>
          <AnimatePresence initial={false}>
            {!sidebarCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="min-w-0"
              >
                <span className="font-display font-bold text-sm text-sidebar-foreground whitespace-nowrap">
                  SpendPilot
                </span>
                <span className="block text-[10px] text-muted-foreground font-mono tracking-wider uppercase">
                  Office
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden py-3 scrollbar-thin">
        {NAV_SECTIONS.map((section) => {
          const visibleItems = section.items.filter(isVisible);
          if (visibleItems.length === 0) return null;
          return (
            <div key={section.title} className="mb-1">
              {!sidebarCollapsed && (
                <div className="px-4 py-1.5">
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    {section.title}
                  </span>
                </div>
              )}
              {sidebarCollapsed && (
                <Separator className="my-1 mx-2 opacity-30" />
              )}
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    data-ocid={`sidebar.${item.label.toLowerCase().replace(/ & /g, "-").replace(/ /g, "-")}.link`}
                    className={cn(
                      "flex items-center gap-3 mx-2 my-0.5 px-2.5 py-2 rounded-md text-sm font-medium transition-smooth group",
                      isActive
                        ? "bg-sidebar-accent text-sidebar-primary"
                        : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    )}
                    title={sidebarCollapsed ? item.label : undefined}
                  >
                    <Icon
                      className={cn(
                        "w-4.5 h-4.5 flex-shrink-0 transition-colors",
                        isActive
                          ? "text-sidebar-primary"
                          : "text-muted-foreground group-hover:text-sidebar-accent-foreground",
                      )}
                    />
                    <AnimatePresence initial={false}>
                      {!sidebarCollapsed && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.1 }}
                          className="flex-1 truncate"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {!sidebarCollapsed && item.badge && (
                      <Badge
                        variant="destructive"
                        className="h-4 px-1.5 text-[10px] py-0"
                      >
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="p-3 border-t border-sidebar-border">
        <Button
          variant="ghost"
          size="sm"
          data-ocid="sidebar.collapse_button"
          className="w-full h-8 flex items-center justify-center text-muted-foreground hover:text-foreground"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4 mr-1.5" />
              <span className="text-xs">Collapse</span>
            </>
          )}
        </Button>
      </div>
    </motion.aside>
  );
}
