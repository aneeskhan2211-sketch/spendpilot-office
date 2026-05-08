import { useAppStore } from "@/store/appStore";
import { Sidebar } from "./Sidebar";
import { TopNav } from "./TopNav";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { sidebarCollapsed, setSidebarCollapsed } = useAppStore();

  // Close mobile sidebar on route changes (width < md)
  const closeMobileSidebar = () => {
    if (window.innerWidth < 768) {
      setSidebarCollapsed(true);
    }
  };

  const isMobileOpen =
    !sidebarCollapsed &&
    typeof window !== "undefined" &&
    window.innerWidth < 768;

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Mobile backdrop overlay */}
      {isMobileOpen && (
        // biome-ignore lint/a11y/useKeyWithClickEvents: backdrop is a visual dismiss target
        <div
          data-ocid="sidebar.mobile_backdrop"
          className="fixed inset-0 z-20 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={closeMobileSidebar}
        />
      )}

      {/* Sidebar — always rendered, but on mobile it overlays via fixed position when open */}
      <div
        className={[
          "md:relative md:flex md:flex-shrink-0",
          !sidebarCollapsed
            ? "fixed inset-y-0 left-0 z-30 md:static"
            : "hidden md:flex",
        ].join(" ")}
      >
        <Sidebar />
      </div>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <TopNav />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
