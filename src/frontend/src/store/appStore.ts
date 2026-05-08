import type { AuthUser, ThemeMode } from "@/types";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppStore {
  currentUser: AuthUser | null;
  currentCompanyId: bigint | null;
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  setCurrentUser: (user: AuthUser | null) => void;
  setCurrentCompanyId: (id: bigint | null) => void;
  setTheme: (theme: ThemeMode) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
  logout: () => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      currentUser: null,
      currentCompanyId: null,
      theme: "dark",
      sidebarCollapsed: false,
      setCurrentUser: (user) => set({ currentUser: user }),
      setCurrentCompanyId: (id) => set({ currentCompanyId: id }),
      setTheme: (theme) => set({ theme }),
      setSidebarCollapsed: (collapsed) => set({ sidebarCollapsed: collapsed }),
      logout: () => set({ currentUser: null, currentCompanyId: null }),
    }),
    {
      name: "spendpilot-store",
      partialize: (state) => ({
        currentUser: state.currentUser,
        currentCompanyId: state.currentCompanyId
          ? (state.currentCompanyId as unknown as string)
          : null,
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
      merge: (persisted, current) => {
        const p = persisted as Partial<AppStore> & {
          currentCompanyId?: string | bigint | null;
        };
        return {
          ...current,
          ...p,
          currentCompanyId:
            p.currentCompanyId != null
              ? BigInt(p.currentCompanyId as unknown as string)
              : null,
        };
      },
    },
  ),
);
