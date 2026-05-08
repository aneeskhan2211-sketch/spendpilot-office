import Map     "mo:core/Map";
import List    "mo:core/List";
import Common  "types/common";
import Types   "types/core";
import CoreApi "mixins/core-api";

actor {
  // ── State ─────────────────────────────────────────────────────────────────
  let companies  : Map.Map<Common.CompanyId, Types.Company>  = Map.empty();
  let members    : List.List<Types.CompanyMember>            = List.empty();
  let expenses   : List.List<Types.Expense>                  = List.empty();
  let categories : List.List<Types.ExpenseCategory>          = List.empty();
  let vendors    : List.List<Types.Vendor>                   = List.empty();
  let branches   : List.List<Types.Branch>                   = List.empty();
  let staff      : List.List<Types.Staff>                    = List.empty();
  let salaries   : List.List<Types.Salary>                   = List.empty();
  let assets     : List.List<Types.Asset>                    = List.empty();
  let budgets    : List.List<Types.Budget>                   = List.empty();
  let approvals  : List.List<Types.Approval>                 = List.empty();
  let auditLogs  : List.List<Types.AuditLog>                 = List.empty();

  // Auto-increment counters (wrapped in record for mixin sharing by reference)
  let counters = {
    var nextCompanyId  : Nat = 1;
    var nextExpenseId  : Nat = 1;
    var nextCategoryId : Nat = 1;
    var nextVendorId   : Nat = 1;
    var nextBranchId   : Nat = 1;
    var nextStaffId    : Nat = 1;
    var nextSalaryId   : Nat = 1;
    var nextAssetId    : Nat = 1;
    var nextBudgetId   : Nat = 1;
    var nextApprovalId : Nat = 1;
    var nextAuditId    : Nat = 1;
    var seeded         : Bool = false;
  };

  // ── Mixin inclusion ───────────────────────────────────────────────────────
  include CoreApi(
    companies,
    members,
    expenses,
    categories,
    vendors,
    branches,
    staff,
    salaries,
    assets,
    budgets,
    approvals,
    auditLogs,
    counters,
  );
};
