import { createActor } from "@/backend";
import type {
  Approval,
  Asset,
  AuditLog,
  Branch,
  Budget,
  Company,
  DashboardSummary,
  Expense,
  ExpenseFilter,
  Salary,
  Staff,
  SubscriptionPlan,
  Vendor,
} from "@/backend";
import {
  ApprovalAction,
  AssetCategory,
  AssetCondition,
  CategoryName,
  PaymentMode,
  PlanId,
  Role,
  SalaryStatus,
  StaffStatus,
} from "@/backend";
import type { CompanyId } from "@/types";
import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

function useAc() {
  return useActor(createActor);
}

// ────────────────────── Dashboard ──────────────────────
export function useDashboard(companyId: CompanyId | null) {
  const { actor, isFetching } = useAc();
  const now = new Date();
  return useQuery<DashboardSummary | null>({
    queryKey: ["dashboard", companyId?.toString()],
    queryFn: async () => {
      if (!actor || !companyId) return null;
      return actor.getDashboard(
        companyId,
        BigInt(now.getMonth() + 1),
        BigInt(now.getFullYear()),
      );
    },
    enabled: !!actor && !isFetching && !!companyId,
  });
}

// ────────────────────── Expenses ──────────────────────
export function useExpenses(filter: ExpenseFilter | null) {
  const { actor, isFetching } = useAc();
  return useQuery<Expense[]>({
    queryKey: ["expenses", JSON.stringify(filter)],
    queryFn: async () => {
      if (!actor || !filter) return [];
      return actor.filterExpenses(filter);
    },
    enabled: !!actor && !isFetching && !!filter,
  });
}

export function useCreateExpense() {
  const { actor } = useAc();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      companyId: CompanyId;
      amount: bigint;
      categoryId: bigint;
      vendorId: bigint | null;
      branchId: bigint | null;
      paymentMode: PaymentMode;
      date: bigint;
      notes: string;
      receiptUrl: string | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.createExpense(
        params.companyId,
        params.amount,
        params.categoryId,
        params.vendorId,
        params.branchId,
        params.paymentMode,
        params.date,
        params.notes,
        params.receiptUrl,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["expenses"] }),
  });
}

export function useDeleteExpense() {
  const { actor } = useAc();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      companyId,
    }: { id: bigint; companyId: CompanyId }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.deleteExpense(id, companyId);
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["expenses"] }),
  });
}

// ────────────────────── Staff ──────────────────────
export function useStaff(companyId: CompanyId | null) {
  const { actor, isFetching } = useAc();
  return useQuery<Staff[]>({
    queryKey: ["staff", companyId?.toString()],
    queryFn: async () => {
      if (!actor || !companyId) return [];
      return actor.listStaff(companyId);
    },
    enabled: !!actor && !isFetching && !!companyId,
  });
}

export function useCreateStaff() {
  const { actor } = useAc();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      companyId: CompanyId;
      name: string;
      email: string;
      designation: string;
      baseSalary: bigint;
      branchId: bigint | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.createStaff(
        params.companyId,
        params.name,
        params.email,
        params.designation,
        params.baseSalary,
        params.branchId,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: (_, vars) =>
      qc.invalidateQueries({ queryKey: ["staff", vars.companyId.toString()] }),
  });
}

export function useSetStaffStatus() {
  const { actor } = useAc();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      companyId,
      status,
    }: { id: bigint; companyId: CompanyId; status: StaffStatus }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.setStaffStatus(id, companyId, status);
      if (res.__kind__ === "err") throw new Error(res.err);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["staff"] }),
  });
}

// ────────────────────── Assets ──────────────────────
export function useAssets(companyId: CompanyId | null) {
  const { actor, isFetching } = useAc();
  return useQuery<Asset[]>({
    queryKey: ["assets", companyId?.toString()],
    queryFn: async () => {
      if (!actor || !companyId) return [];
      return actor.listAssets(companyId);
    },
    enabled: !!actor && !isFetching && !!companyId,
  });
}

export function useCreateAsset() {
  const { actor } = useAc();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      companyId: CompanyId;
      name: string;
      category: AssetCategory;
      purchaseDate: bigint;
      purchaseCost: bigint;
      assignedTo: bigint | null;
      warrantyExpiry: bigint | null;
      condition: AssetCondition;
      notes: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.createAsset(
        params.companyId,
        params.name,
        params.category,
        params.purchaseDate,
        params.purchaseCost,
        params.assignedTo,
        params.warrantyExpiry,
        params.condition,
        params.notes,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["assets"] }),
  });
}

// ────────────────────── Budgets ──────────────────────
export function useBudgets(companyId: CompanyId | null) {
  const { actor, isFetching } = useAc();
  const now = new Date();
  return useQuery<Budget[]>({
    queryKey: ["budgets", companyId?.toString()],
    queryFn: async () => {
      if (!actor || !companyId) return [];
      return actor.listBudgets(
        companyId,
        BigInt(now.getMonth() + 1),
        BigInt(now.getFullYear()),
      );
    },
    enabled: !!actor && !isFetching && !!companyId,
  });
}

export function useUpsertBudget() {
  const { actor } = useAc();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      companyId: CompanyId;
      categoryId: bigint;
      month: bigint;
      year: bigint;
      amount: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.upsertBudget(
        params.companyId,
        params.categoryId,
        params.month,
        params.year,
        params.amount,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["budgets"] }),
  });
}

// ────────────────────── Salaries ──────────────────────
export function useSalaries(companyId: CompanyId | null) {
  const { actor, isFetching } = useAc();
  const now = new Date();
  return useQuery<Salary[]>({
    queryKey: ["salaries", companyId?.toString()],
    queryFn: async () => {
      if (!actor || !companyId) return [];
      return actor.listSalaries(
        companyId,
        null,
        BigInt(now.getMonth() + 1),
        BigInt(now.getFullYear()),
      );
    },
    enabled: !!actor && !isFetching && !!companyId,
  });
}

export function useMarkSalaryPaid() {
  const { actor } = useAc();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      companyId,
    }: { id: bigint; companyId: CompanyId }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.markSalaryPaid(id, companyId);
      if (res.__kind__ === "err") throw new Error(res.err);
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["salaries"] }),
  });
}

export function useCreateSalary() {
  const { actor } = useAc();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      staffId: bigint;
      companyId: CompanyId;
      month: bigint;
      year: bigint;
      baseSalary: bigint;
      advance: bigint;
      bonus: bigint;
      deduction: bigint;
    }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.createSalary(
        params.staffId,
        params.companyId,
        params.month,
        params.year,
        params.baseSalary,
        params.advance,
        params.bonus,
        params.deduction,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["salaries"] }),
  });
}

// ────────────────────── Approvals ──────────────────────
export function useApprovals() {
  const { actor, isFetching } = useAc();
  return useQuery<Approval[]>({
    queryKey: ["approvals"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listApprovals(null);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useApproveExpense() {
  const { actor } = useAc();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      expenseId: bigint;
      companyId: CompanyId;
      action: ApprovalAction;
      comment: string;
    }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.approveExpense(
        params.expenseId,
        params.companyId,
        params.action,
        params.comment,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["approvals"] });
      qc.invalidateQueries({ queryKey: ["expenses"] });
    },
  });
}

// ────────────────────── Vendors ──────────────────────
export function useVendors(companyId: CompanyId | null) {
  const { actor, isFetching } = useAc();
  return useQuery<Vendor[]>({
    queryKey: ["vendors", companyId?.toString()],
    queryFn: async () => {
      if (!actor || !companyId) return [];
      return actor.listVendors(companyId);
    },
    enabled: !!actor && !isFetching && !!companyId,
  });
}

export function useCreateVendor() {
  const { actor } = useAc();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: {
      companyId: CompanyId;
      name: string;
      category: string;
      email: string | null;
      phone: string | null;
    }) => {
      if (!actor) throw new Error("Not connected");
      const res = await actor.createVendor(
        params.companyId,
        params.name,
        params.category,
        params.email,
        params.phone,
      );
      if (res.__kind__ === "err") throw new Error(res.err);
      return res.ok;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["vendors"] }),
  });
}

// ────────────────────── Branches ──────────────────────
export function useBranches(companyId: CompanyId | null) {
  const { actor, isFetching } = useAc();
  return useQuery<Branch[]>({
    queryKey: ["branches", companyId?.toString()],
    queryFn: async () => {
      if (!actor || !companyId) return [];
      return actor.listBranches(companyId);
    },
    enabled: !!actor && !isFetching && !!companyId,
  });
}

// ────────────────────── Company ──────────────────────
export function useCompany(companyId: CompanyId | null) {
  const { actor, isFetching } = useAc();
  return useQuery<Company | null>({
    queryKey: ["company", companyId?.toString()],
    queryFn: async () => {
      if (!actor || !companyId) return null;
      return actor.getCompany(companyId);
    },
    enabled: !!actor && !isFetching && !!companyId,
  });
}

export function useMyCompanies() {
  const { actor, isFetching } = useAc();
  return useQuery<bigint[]>({
    queryKey: ["myCompanies"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyCompanies();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllCompanies() {
  const { actor, isFetching } = useAc();
  return useQuery<Company[]>({
    queryKey: ["allCompanies"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listCompanies();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaasStats() {
  const { actor, isFetching } = useAc();
  return useQuery<{
    activeCompanies: bigint;
    totalUsers: bigint;
    totalCompanies: bigint;
  } | null>({
    queryKey: ["saasStats"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getSaasStats();
    },
    enabled: !!actor && !isFetching,
  });
}

// ────────────────────── Audit Logs ──────────────────────
export function useAuditLogs(companyId: CompanyId | null) {
  const { actor, isFetching } = useAc();
  return useQuery<AuditLog[]>({
    queryKey: ["auditLogs", companyId?.toString()],
    queryFn: async () => {
      if (!actor || !companyId) return [];
      return actor.listAuditLogs(companyId);
    },
    enabled: !!actor && !isFetching && !!companyId,
  });
}

// ────────────────────── Plans ──────────────────────
export function usePlans() {
  const { actor, isFetching } = useAc();
  return useQuery<SubscriptionPlan[]>({
    queryKey: ["plans"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getPlans();
    },
    enabled: !!actor && !isFetching,
  });
}

// ────────────────────── Categories ──────────────────────
export function useCategories(companyId: CompanyId | null) {
  const { actor, isFetching } = useAc();
  return useQuery({
    queryKey: ["categories", companyId?.toString()],
    queryFn: async () => {
      if (!actor || !companyId) return [];
      return actor.listCategories(companyId);
    },
    enabled: !!actor && !isFetching && !!companyId,
  });
}

export {
  CategoryName,
  PaymentMode,
  AssetCategory,
  AssetCondition,
  StaffStatus,
  SalaryStatus,
  Role,
  PlanId,
  ApprovalAction,
};
