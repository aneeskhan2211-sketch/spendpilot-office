import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { DEMO_COMPANY } from "@/data/seed";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/appStore";
import {
  Bell,
  Building2,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
  User,
} from "lucide-react";
import { useState } from "react";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function TopNav() {
  const { user, logout } = useAuth();
  const { toggle, isDark } = useTheme();
  const { setSidebarCollapsed, sidebarCollapsed } = useAppStore();
  const [search, setSearch] = useState("");

  return (
    <header
      data-ocid="topnav"
      className="h-16 bg-card border-b border-border flex items-center gap-4 px-4 lg:px-6 flex-shrink-0 shadow-subtle z-20"
    >
      {/* Mobile hamburger */}
      <Button
        variant="ghost"
        size="icon"
        data-ocid="topnav.menu_button"
        className="lg:hidden"
        onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        aria-label="Toggle sidebar"
      >
        <Menu className="w-5 h-5" />
      </Button>

      {/* Company switcher */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            data-ocid="topnav.company_switcher"
            className="flex items-center gap-2 px-3 h-9 text-sm font-medium max-w-[200px]"
          >
            <Building2 className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="truncate">{DEMO_COMPANY.name}</span>
            <ChevronDown className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-64">
          <DropdownMenuLabel>Companies</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            data-ocid="topnav.company_switcher.item.1"
            className="cursor-pointer"
          >
            <Building2 className="w-4 h-4 mr-2 text-primary" />
            <span className="font-medium">{DEMO_COMPANY.name}</span>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem className="text-muted-foreground cursor-pointer">
            + Add company
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Search */}
      <div className="flex-1 max-w-md hidden sm:block">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            data-ocid="topnav.search_input"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expenses, staff, assets..."
            className="pl-9 h-9 bg-muted/50 border-input/50 focus:bg-background text-sm"
          />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        {/* Notifications */}
        <Button
          variant="ghost"
          size="icon"
          data-ocid="topnav.notifications_button"
          className="relative"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          <Badge className="absolute -top-0.5 -right-0.5 h-4 w-4 p-0 flex items-center justify-center text-[10px]">
            3
          </Badge>
        </Button>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon"
          data-ocid="topnav.theme_toggle"
          onClick={toggle}
          aria-label="Toggle theme"
        >
          {isDark ? (
            <Sun className="w-4.5 h-4.5" />
          ) : (
            <Moon className="w-4.5 h-4.5" />
          )}
        </Button>

        {/* Profile menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              data-ocid="topnav.profile_menu"
              className="flex items-center gap-2.5 px-2 h-9"
            >
              <Avatar className="w-7 h-7">
                <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
                  {user ? getInitials(user.name) : "AM"}
                </AvatarFallback>
              </Avatar>
              <div className="hidden lg:block text-left">
                <p className="text-xs font-semibold leading-tight">
                  {user?.name ?? "Arjun Mehta"}
                </p>
                <p className="text-[10px] text-muted-foreground leading-tight">
                  {user?.role ?? "Manager"}
                </p>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground hidden lg:block" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>
              <p className="font-semibold">{user?.name}</p>
              <p className="text-xs text-muted-foreground font-normal">
                {user?.email}
              </p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              data-ocid="topnav.profile_menu.profile"
              className="cursor-pointer"
            >
              <User className="w-4 h-4 mr-2" /> Profile
            </DropdownMenuItem>
            <DropdownMenuItem
              data-ocid="topnav.profile_menu.settings"
              className="cursor-pointer"
            >
              <Settings className="w-4 h-4 mr-2" /> Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              data-ocid="topnav.profile_menu.logout"
              className="cursor-pointer text-destructive focus:text-destructive"
              onClick={logout}
            >
              <LogOut className="w-4 h-4 mr-2" /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
