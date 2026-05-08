import Common "common";
import Time "mo:core/Time";

module {
  // ── Company ──────────────────────────────────────────────────────────────
  public type Company = {
    id       : Common.CompanyId;
    name     : Text;
    planId   : Common.PlanId;
    ownerId  : Common.UserId;
    active   : Bool;
    createdAt : Common.Timestamp;
  };

  // ── Company member (user ↔ company relationship) ─────────────────────────
  public type CompanyMember = {
    companyId : Common.CompanyId;
    userId    : Common.UserId;
    role      : Common.Role;
    joinedAt  : Common.Timestamp;
  };

  // ── Expense ───────────────────────────────────────────────────────────────
  public type ExpenseStatus = { #Pending; #Approved; #Rejected };
  public type PaymentMode   = { #Cash; #Card; #BankTransfer; #UPI; #Other };

  public type Expense = {
    id          : Nat;
    companyId   : Common.CompanyId;
    userId      : Common.UserId;
    amount      : Nat;         // stored in smallest currency unit (paise/cents)
    categoryId  : Nat;
    vendorId    : ?Nat;
    branchId    : ?Nat;
    paymentMode : PaymentMode;
    date        : Common.Timestamp;
    notes       : Text;
    receiptUrl  : ?Text;
    status      : ExpenseStatus;
    createdAt   : Common.Timestamp;
    updatedAt   : Common.Timestamp;
    isDeleted   : Bool;
  };

  // ── Expense Category ──────────────────────────────────────────────────────
  public type CategoryName = {
    #OfficeSupplies; #Travel; #Meals; #Rent; #Utilities;
    #Maintenance; #Marketing; #Other;
  };

  public type ExpenseCategory = {
    id        : Nat;
    companyId : Common.CompanyId;
    name      : CategoryName;
  };

  // ── Vendor ────────────────────────────────────────────────────────────────
  public type Vendor = {
    id           : Nat;
    companyId    : Common.CompanyId;
    name         : Text;
    category     : Text;
    contactEmail : ?Text;
    contactPhone : ?Text;
  };

  // ── Branch ────────────────────────────────────────────────────────────────
  public type Branch = {
    id        : Nat;
    companyId : Common.CompanyId;
    name      : Text;
    location  : Text;
  };

  // ── Staff / Employee ──────────────────────────────────────────────────────
  public type StaffStatus = { #Active; #Inactive };

  public type Staff = {
    id          : Nat;
    companyId   : Common.CompanyId;
    name        : Text;
    email       : Text;
    designation : Text;
    baseSalary  : Nat;
    branchId    : ?Nat;
    status      : StaffStatus;
  };

  // ── Salary Record ─────────────────────────────────────────────────────────
  public type SalaryStatus = { #Paid; #Unpaid };

  public type Salary = {
    id         : Nat;
    staffId    : Nat;
    companyId  : Common.CompanyId;
    month      : Nat;   // 1-12
    year       : Nat;
    baseSalary : Nat;
    advance    : Nat;
    bonus      : Nat;
    deduction  : Nat;
    netPayable : Nat;
    status     : SalaryStatus;
    paidDate   : ?Common.Timestamp;
  };

  // ── Asset ─────────────────────────────────────────────────────────────────
  public type AssetCategory   = { #Laptop; #Mobile; #Printer; #Router; #Furniture; #AC; #CCTV; #Other };
  public type AssetCondition  = { #Good; #Fair; #Poor; #Damaged };

  public type Asset = {
    id                 : Nat;
    companyId          : Common.CompanyId;
    name               : Text;
    category           : AssetCategory;
    purchaseDate       : Common.Timestamp;
    purchaseCost       : Nat;
    assignedToStaffId  : ?Nat;
    warrantyExpiry     : ?Common.Timestamp;
    condition          : AssetCondition;
    maintenanceNotes   : Text;
  };

  // ── Budget ────────────────────────────────────────────────────────────────
  public type Budget = {
    id         : Nat;
    companyId  : Common.CompanyId;
    categoryId : Nat;
    month      : Nat;
    year       : Nat;
    amount     : Nat;
    usedAmount : Nat;
  };

  // ── Approval ──────────────────────────────────────────────────────────────
  public type ApprovalAction = { #Approved; #Rejected; #Verified };

  public type Approval = {
    id        : Nat;
    expenseId : Nat;
    actorId   : Common.UserId;
    role      : Common.Role;
    action    : ApprovalAction;
    comment   : Text;
    createdAt : Common.Timestamp;
  };

  // ── Audit Log ─────────────────────────────────────────────────────────────
  public type AuditLog = {
    id         : Nat;
    companyId  : Common.CompanyId;
    actorId    : Common.UserId;
    entityType : Text;
    entityId   : Nat;
    action     : Text;
    details    : Text;
    createdAt  : Common.Timestamp;
  };

  // ── Subscription / Plan ───────────────────────────────────────────────────
  public type SubscriptionPlan = {
    planId   : Common.PlanId;
    maxUsers : Nat;    // 0 = unlimited
    features : [Text];
    priceUsd : Nat;    // cents per month
  };

  // ── Dashboard summary (returned to client) ────────────────────────────────
  public type DashboardSummary = {
    totalExpensesThisMonth  : Nat;
    salaryExpense           : Nat;
    rentExpense             : Nat;
    assetExpense            : Nat;
    pendingApprovals        : Nat;
    budgetExceededCount     : Nat;
    topCategories           : [(Text, Nat)];
  };

  // ── Filters ───────────────────────────────────────────────────────────────
  public type ExpenseFilter = {
    companyId  : Common.CompanyId;
    categoryId : ?Nat;
    vendorId   : ?Nat;
    branchId   : ?Nat;
    userId     : ?Common.UserId;
    status     : ?ExpenseStatus;
    fromDate   : ?Common.Timestamp;
    toDate     : ?Common.Timestamp;
  };
};
