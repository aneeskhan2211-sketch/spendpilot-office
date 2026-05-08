import type { Principal } from "@icp-sdk/core/principal";

// Re-export from backend types
export type {
  Budget,
  Salary,
  AuditLog,
  Approval,
  Staff,
  Asset,
  SubscriptionPlan,
  Vendor,
  ExpenseCategory,
  Expense,
  ExpenseFilter,
  DashboardSummary,
  Company,
  CompanyMember,
  Branch,
} from "@/backend";

export {
  ApprovalAction,
  AssetCategory,
  AssetCondition,
  CategoryName,
  ExpenseStatus,
  PaymentMode,
  PlanId,
  Role,
  SalaryStatus,
  StaffStatus,
} from "@/backend";

export type UserId = Principal;
export type CompanyId = bigint;
export type Timestamp = bigint;

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: import("@/backend").Role;
  companyId: bigint;
  avatarUrl?: string;
}

export interface SidebarItem {
  label: string;
  icon: string;
  path: string;
  badge?: number;
  roles?: import("@/backend").Role[];
}

export type ThemeMode = "dark" | "light" | "system";

export interface AppState {
  currentUser: AuthUser | null;
  currentCompanyId: bigint | null;
  theme: ThemeMode;
  sidebarCollapsed: boolean;
}

export interface ChartDataPoint {
  month: string;
  total: number;
  salaries: number;
  tech: number;
  rent: number;
}

export interface KPIData {
  label: string;
  value: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  sparkline?: number[];
}
