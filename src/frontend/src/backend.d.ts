import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Budget {
    id: bigint;
    categoryId: bigint;
    month: bigint;
    year: bigint;
    usedAmount: bigint;
    amount: bigint;
    companyId: CompanyId;
}
export interface Salary {
    id: bigint;
    status: SalaryStatus;
    month: bigint;
    staffId: bigint;
    deduction: bigint;
    year: bigint;
    netPayable: bigint;
    paidDate?: Timestamp;
    bonus: bigint;
    advance: bigint;
    baseSalary: bigint;
    companyId: CompanyId;
}
export type Timestamp = bigint;
export type Result_2 = {
    __kind__: "ok";
    ok: string;
} | {
    __kind__: "err";
    err: string;
};
export interface AuditLog {
    id: bigint;
    action: string;
    createdAt: Timestamp;
    actorId: UserId;
    entityId: bigint;
    details: string;
    entityType: string;
    companyId: CompanyId;
}
export type Result_5 = {
    __kind__: "ok";
    ok: Salary;
} | {
    __kind__: "err";
    err: string;
};
export type Result_1 = {
    __kind__: "ok";
    ok: boolean;
} | {
    __kind__: "err";
    err: string;
};
export type Result_4 = {
    __kind__: "ok";
    ok: Staff;
} | {
    __kind__: "err";
    err: string;
};
export type Result_11 = {
    __kind__: "ok";
    ok: Approval;
} | {
    __kind__: "err";
    err: string;
};
export interface Approval {
    id: bigint;
    action: ApprovalAction;
    expenseId: bigint;
    createdAt: Timestamp;
    role: Role;
    actorId: UserId;
    comment: string;
}
export interface Staff {
    id: bigint;
    status: StaffStatus;
    name: string;
    designation: string;
    email: string;
    branchId?: bigint;
    baseSalary: bigint;
    companyId: CompanyId;
}
export interface Asset {
    id: bigint;
    assignedToStaffId?: bigint;
    purchaseCost: bigint;
    purchaseDate: Timestamp;
    name: string;
    maintenanceNotes: string;
    warrantyExpiry?: Timestamp;
    category: AssetCategory;
    condition: AssetCondition;
    companyId: CompanyId;
}
export interface SubscriptionPlan {
    features: Array<string>;
    planId: PlanId;
    maxUsers: bigint;
    priceUsd: bigint;
}
export type Result_7 = {
    __kind__: "ok";
    ok: Company;
} | {
    __kind__: "err";
    err: string;
};
export interface Vendor {
    id: bigint;
    name: string;
    contactEmail?: string;
    category: string;
    contactPhone?: string;
    companyId: CompanyId;
}
export type Result_6 = {
    __kind__: "ok";
    ok: Expense;
} | {
    __kind__: "err";
    err: string;
};
export interface ExpenseCategory {
    id: bigint;
    name: CategoryName;
    companyId: CompanyId;
}
export type Result_12 = {
    __kind__: "ok";
    ok: null;
} | {
    __kind__: "err";
    err: string;
};
export interface Expense {
    id: bigint;
    categoryId: bigint;
    status: ExpenseStatus;
    isDeleted: boolean;
    receiptUrl?: string;
    userId: UserId;
    date: Timestamp;
    createdAt: Timestamp;
    updatedAt: Timestamp;
    vendorId?: bigint;
    notes: string;
    paymentMode: PaymentMode;
    branchId?: bigint;
    amount: bigint;
    companyId: CompanyId;
}
export type Result_9 = {
    __kind__: "ok";
    ok: Branch;
} | {
    __kind__: "err";
    err: string;
};
export interface ExpenseFilter {
    categoryId?: bigint;
    status?: ExpenseStatus;
    userId?: UserId;
    toDate?: Timestamp;
    vendorId?: bigint;
    fromDate?: Timestamp;
    branchId?: bigint;
    companyId: CompanyId;
}
export interface DashboardSummary {
    totalExpensesThisMonth: bigint;
    pendingApprovals: bigint;
    assetExpense: bigint;
    salaryExpense: bigint;
    topCategories: Array<[string, bigint]>;
    rentExpense: bigint;
    budgetExceededCount: bigint;
}
export type UserId = Principal;
export type CompanyId = bigint;
export type Result = {
    __kind__: "ok";
    ok: Budget;
} | {
    __kind__: "err";
    err: string;
};
export type Result_3 = {
    __kind__: "ok";
    ok: Vendor;
} | {
    __kind__: "err";
    err: string;
};
export type Result_10 = {
    __kind__: "ok";
    ok: Asset;
} | {
    __kind__: "err";
    err: string;
};
export interface Company {
    id: CompanyId;
    active: boolean;
    ownerId: UserId;
    planId: PlanId;
    name: string;
    createdAt: Timestamp;
}
export type Result_8 = {
    __kind__: "ok";
    ok: ExpenseCategory;
} | {
    __kind__: "err";
    err: string;
};
export interface CompanyMember {
    userId: UserId;
    joinedAt: Timestamp;
    role: Role;
    companyId: CompanyId;
}
export interface Branch {
    id: bigint;
    name: string;
    location: string;
    companyId: CompanyId;
}
export enum ApprovalAction {
    Approved = "Approved",
    Rejected = "Rejected",
    Verified = "Verified"
}
export enum AssetCategory {
    AC = "AC",
    Router = "Router",
    Furniture = "Furniture",
    CCTV = "CCTV",
    Printer = "Printer",
    Laptop = "Laptop",
    Other = "Other",
    Mobile = "Mobile"
}
export enum AssetCondition {
    Fair = "Fair",
    Good = "Good",
    Poor = "Poor",
    Damaged = "Damaged"
}
export enum CategoryName {
    Rent = "Rent",
    Travel = "Travel",
    Maintenance = "Maintenance",
    Meals = "Meals",
    OfficeSupplies = "OfficeSupplies",
    Other = "Other",
    Marketing = "Marketing",
    Utilities = "Utilities"
}
export enum ExpenseStatus {
    Approved = "Approved",
    Rejected = "Rejected",
    Pending = "Pending"
}
export enum PaymentMode {
    UPI = "UPI",
    Card = "Card",
    Cash = "Cash",
    BankTransfer = "BankTransfer",
    Other = "Other"
}
export enum PlanId {
    Pro = "Pro",
    Starter = "Starter",
    Enterprise = "Enterprise",
    Business = "Business"
}
export enum Role {
    Employee = "Employee",
    SuperAdmin = "SuperAdmin",
    Manager = "Manager",
    CompanyOwner = "CompanyOwner",
    Accountant = "Accountant"
}
export enum SalaryStatus {
    Paid = "Paid",
    Unpaid = "Unpaid"
}
export enum StaffStatus {
    Inactive = "Inactive",
    Active = "Active"
}
export interface backendInterface {
    addCompanyMember(companyId: CompanyId, userId: UserId, role: Role): Promise<Result_12>;
    approveExpense(expenseId: bigint, companyId: CompanyId, action: ApprovalAction, comment: string): Promise<Result_11>;
    createAsset(companyId: CompanyId, name: string, category: AssetCategory, purchaseDate: Timestamp, purchaseCost: bigint, assignedTo: bigint | null, warrantyExpiry: Timestamp | null, condition: AssetCondition, notes: string): Promise<Result_10>;
    createBranch(companyId: CompanyId, name: string, location: string): Promise<Result_9>;
    createCategory(companyId: CompanyId, name: CategoryName): Promise<Result_8>;
    createCompany(name: string, planId: PlanId): Promise<Result_7>;
    createExpense(companyId: CompanyId, amount: bigint, categoryId: bigint, vendorId: bigint | null, branchId: bigint | null, paymentMode: PaymentMode, date: Timestamp, notes: string, receiptUrl: string | null): Promise<Result_6>;
    createSalary(staffId: bigint, companyId: CompanyId, month: bigint, year: bigint, baseSalary: bigint, advance: bigint, bonus: bigint, deduction: bigint): Promise<Result_5>;
    createStaff(companyId: CompanyId, name: string, email: string, designation: string, baseSalary: bigint, branchId: bigint | null): Promise<Result_4>;
    createVendor(companyId: CompanyId, name: string, category: string, email: string | null, phone: string | null): Promise<Result_3>;
    deleteExpense(id: bigint, companyId: CompanyId): Promise<Result_1>;
    filterExpenses(filter: ExpenseFilter): Promise<Array<Expense>>;
    getCompany(id: CompanyId): Promise<Company | null>;
    getDashboard(companyId: CompanyId, month: bigint, year: bigint): Promise<DashboardSummary>;
    getMyCompanies(): Promise<Array<CompanyId>>;
    getMyRole(companyId: CompanyId): Promise<Role | null>;
    getPlans(): Promise<Array<SubscriptionPlan>>;
    getSaasStats(): Promise<{
        activeCompanies: bigint;
        totalUsers: bigint;
        totalCompanies: bigint;
    }>;
    listApprovals(expenseId: bigint | null): Promise<Array<Approval>>;
    listAssets(companyId: CompanyId): Promise<Array<Asset>>;
    listAuditLogs(companyId: CompanyId): Promise<Array<AuditLog>>;
    listBranches(companyId: CompanyId): Promise<Array<Branch>>;
    listBudgets(companyId: CompanyId, month: bigint | null, year: bigint | null): Promise<Array<Budget>>;
    listCategories(companyId: CompanyId): Promise<Array<ExpenseCategory>>;
    listCompanies(): Promise<Array<Company>>;
    listCompanyMembers(companyId: CompanyId): Promise<Array<CompanyMember>>;
    listSalaries(companyId: CompanyId, staffId: bigint | null, month: bigint | null, year: bigint | null): Promise<Array<Salary>>;
    listStaff(companyId: CompanyId): Promise<Array<Staff>>;
    listVendors(companyId: CompanyId): Promise<Array<Vendor>>;
    markSalaryPaid(id: bigint, companyId: CompanyId): Promise<Result_1>;
    seedDemoData(): Promise<Result_2>;
    setCompanyActive(id: CompanyId, active: boolean): Promise<Result_1>;
    setStaffStatus(id: bigint, companyId: CompanyId, status: StaffStatus): Promise<Result_1>;
    updateAsset(id: bigint, companyId: CompanyId, condition: AssetCondition | null, assignedTo: bigint | null, notes: string | null): Promise<Result_1>;
    upsertBudget(companyId: CompanyId, categoryId: bigint, month: bigint, year: bigint, amount: bigint): Promise<Result>;
}
