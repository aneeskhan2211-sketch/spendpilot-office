import { Toaster } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

// Layouts
import { AppLayout } from "@/components/layout/AppLayout";
import { AuthLayout } from "@/components/layout/AuthLayout";

import { AddExpensePage } from "@/pages/AddExpensePage";
import { ApprovalsPage } from "@/pages/ApprovalsPage";
import { AssetsPage } from "@/pages/AssetsPage";
import { AuditLogsPage } from "@/pages/AuditLogsPage";
import { BillingPage } from "@/pages/BillingPage";
import { BudgetsPage } from "@/pages/BudgetsPage";
// Pages — App
import { DashboardPage } from "@/pages/DashboardPage";
import { ExpensesPage } from "@/pages/ExpensesPage";
import { NotificationsPage } from "@/pages/NotificationsPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SalaryPage } from "@/pages/SalaryPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { StaffPage } from "@/pages/StaffPage";
import { SuperAdminPage } from "@/pages/SuperAdminPage";
import { UsersPage } from "@/pages/UsersPage";

// Pages — Public
import { LandingPage } from "@/pages/public/LandingPage";
import { LoginPage } from "@/pages/public/LoginPage";
import { OnboardingPage } from "@/pages/public/OnboardingPage";
import { PricingPage } from "@/pages/public/PricingPage";
import { SignupPage } from "@/pages/public/SignupPage";
import { InternetIdentityProvider } from "@caffeineai/core-infrastructure";

// Root route
const rootRoute = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  return (
    <>
      <Outlet />
      <Toaster position="top-right" richColors />
    </>
  );
}

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => (
    <AuthLayout>
      <LandingPage />
    </AuthLayout>
  ),
});

const pricingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/pricing",
  component: () => (
    <AuthLayout>
      <PricingPage />
    </AuthLayout>
  ),
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: () => (
    <AuthLayout>
      <LoginPage />
    </AuthLayout>
  ),
});

const signupRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/signup",
  component: () => (
    <AuthLayout>
      <SignupPage />
    </AuthLayout>
  ),
});

const onboardingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/onboarding",
  component: () => (
    <AuthLayout>
      <OnboardingPage />
    </AuthLayout>
  ),
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard",
  component: () => (
    <AppLayout>
      <DashboardPage />
    </AppLayout>
  ),
});

const expensesRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/expenses",
  component: () => (
    <AppLayout>
      <ExpensesPage />
    </AppLayout>
  ),
});

const addExpenseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/expenses/add",
  component: () => (
    <AppLayout>
      <AddExpensePage />
    </AppLayout>
  ),
});

const salaryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/salary",
  component: () => (
    <AppLayout>
      <SalaryPage />
    </AppLayout>
  ),
});

const staffRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/salary/staff",
  component: () => (
    <AppLayout>
      <StaffPage />
    </AppLayout>
  ),
});

const assetsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/assets",
  component: () => (
    <AppLayout>
      <AssetsPage />
    </AppLayout>
  ),
});

const budgetsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/budgets",
  component: () => (
    <AppLayout>
      <BudgetsPage />
    </AppLayout>
  ),
});

const approvalsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/approvals",
  component: () => (
    <AppLayout>
      <ApprovalsPage />
    </AppLayout>
  ),
});

const reportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/reports",
  component: () => (
    <AppLayout>
      <ReportsPage />
    </AppLayout>
  ),
});

const superAdminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/super-admin",
  component: () => (
    <AppLayout>
      <SuperAdminPage />
    </AppLayout>
  ),
});

const settingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings",
  component: () => (
    <AppLayout>
      <SettingsPage />
    </AppLayout>
  ),
});

const usersRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/settings/users",
  component: () => (
    <AppLayout>
      <UsersPage />
    </AppLayout>
  ),
});

const auditLogsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/audit-logs",
  component: () => (
    <AppLayout>
      <AuditLogsPage />
    </AppLayout>
  ),
});

const notificationsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/notifications",
  component: () => (
    <AppLayout>
      <NotificationsPage />
    </AppLayout>
  ),
});

const billingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/billing",
  component: () => (
    <AppLayout>
      <BillingPage />
    </AppLayout>
  ),
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  pricingRoute,
  loginRoute,
  signupRoute,
  onboardingRoute,
  dashboardRoute,
  expensesRoute,
  addExpenseRoute,
  salaryRoute,
  staffRoute,
  assetsRoute,
  budgetsRoute,
  approvalsRoute,
  reportsRoute,
  superAdminRoute,
  settingsRoute,
  usersRoute,
  auditLogsRoute,
  notificationsRoute,
  billingRoute,
]);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return (
    <InternetIdentityProvider>
      <QueryClientProvider client={queryClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
    </InternetIdentityProvider>
  );
}
