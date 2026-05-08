import List    "mo:core/List";
import Map     "mo:core/Map";
import Principal "mo:core/Principal";
import Common  "../types/common";
import Types   "../types/core";
import CoreLib "../lib/core";

// ─────────────────────────────────────────────────────────────────────────────
// Core API mixin
// Exposes all public endpoints for the SpendPilot Office SaaS.
// Receives every state slice as a parameter (no direct stable state here).
// ─────────────────────────────────────────────────────────────────────────────
mixin (
  companies   : Map.Map<Common.CompanyId, Types.Company>,
  members     : List.List<Types.CompanyMember>,
  expenses    : List.List<Types.Expense>,
  categories  : List.List<Types.ExpenseCategory>,
  vendors     : List.List<Types.Vendor>,
  branches    : List.List<Types.Branch>,
  staff       : List.List<Types.Staff>,
  salaries    : List.List<Types.Salary>,
  assets      : List.List<Types.Asset>,
  budgets     : List.List<Types.Budget>,
  approvals   : List.List<Types.Approval>,
  auditLogs   : List.List<Types.AuditLog>,
  counters    : {
    var nextCompanyId  : Nat;
    var nextExpenseId  : Nat;
    var nextCategoryId : Nat;
    var nextVendorId   : Nat;
    var nextBranchId   : Nat;
    var nextStaffId    : Nat;
    var nextSalaryId   : Nat;
    var nextAssetId    : Nat;
    var nextBudgetId   : Nat;
    var nextApprovalId : Nat;
    var nextAuditId    : Nat;
    var seeded         : Bool;
  },
) {
  // ── Role guard helpers ────────────────────────────────────────────────────
  func requireRole(caller : Principal, companyId : Common.CompanyId, allowed : [Common.Role]) : Common.Role {
    switch (CoreLib.getMemberRole(members, companyId, caller)) {
      case null { assert false; #Employee };
      case (?role) {
        let ok = allowed.find(func(r) {
          switch (r, role) {
            case (#SuperAdmin,    #SuperAdmin)    true;
            case (#CompanyOwner, #CompanyOwner)  true;
            case (#Manager,     #Manager)       true;
            case (#Accountant,  #Accountant)    true;
            case (#Employee,    #Employee)      true;
            case _ false;
          }
        });
        switch (ok) {
          case null { assert false; #Employee };
          case (?r)  r;
        };
      };
    };
  };

  func isSuperAdmin(caller : Principal) : Bool {
    switch (members.find(func(m) {
      Principal.equal(m.userId, caller) and
      (switch (m.role) { case (#SuperAdmin) true; case _ false })
    })) {
      case (?_) true;
      case null  false;
    };
  };

  // ── Company endpoints ─────────────────────────────────────────────────────
  public shared ({ caller }) func createCompany(
    name   : Text,
    planId : Common.PlanId,
  ) : async Common.Result<Types.Company> {
    if (caller.isAnonymous()) return #err("Anonymous callers not allowed");
    let c = CoreLib.createCompany(companies, counters, name, planId, caller);
    CoreLib.addMember(members, c.id, caller, #CompanyOwner);
    #ok(c);
  };

  public query func getCompany(
    id : Common.CompanyId,
  ) : async ?Types.Company {
    CoreLib.getCompany(companies, id);
  };

  public query func listCompanies() : async [Types.Company] {
    CoreLib.listCompanies(companies);
  };

  public shared ({ caller }) func setCompanyActive(
    id     : Common.CompanyId,
    active : Bool,
  ) : async Common.Result<Bool> {
    if (not isSuperAdmin(caller)) return #err("Only SuperAdmin can change company status");
    let ok = CoreLib.setCompanyActive(companies, id, active);
    if (ok) #ok(true) else #err("Company not found");
  };

  // ── Membership endpoints ──────────────────────────────────────────────────
  public shared ({ caller }) func addCompanyMember(
    companyId : Common.CompanyId,
    userId    : Common.UserId,
    role      : Common.Role,
  ) : async Common.Result<()> {
    ignore requireRole(caller, companyId, [#CompanyOwner, #Manager]);
    CoreLib.addMember(members, companyId, userId, role);
    #ok(());
  };

  public query ({ caller }) func getMyRole(
    companyId : Common.CompanyId,
  ) : async ?Common.Role {
    CoreLib.getMemberRole(members, companyId, caller);
  };

  public query func listCompanyMembers(
    companyId : Common.CompanyId,
  ) : async [Types.CompanyMember] {
    CoreLib.listCompanyMembers(members, companyId);
  };

  public query ({ caller }) func getMyCompanies() : async [Common.CompanyId] {
    CoreLib.getUserCompanies(members, caller);
  };

  // ── Expense endpoints ─────────────────────────────────────────────────────
  public shared ({ caller }) func createExpense(
    companyId   : Common.CompanyId,
    amount      : Nat,
    categoryId  : Nat,
    vendorId    : ?Nat,
    branchId    : ?Nat,
    paymentMode : Types.PaymentMode,
    date        : Common.Timestamp,
    notes       : Text,
    receiptUrl  : ?Text,
  ) : async Common.Result<Types.Expense> {
    ignore requireRole(caller, companyId,
      [#Employee, #Manager, #Accountant, #CompanyOwner]);
    let e = CoreLib.createExpense(expenses, counters, auditLogs, counters, {
      companyId; userId = caller; amount; categoryId;
      vendorId; branchId; paymentMode; date; notes; receiptUrl;
    });
    #ok(e);
  };

  public query ({ caller }) func filterExpenses(
    filter : Types.ExpenseFilter,
  ) : async [Types.Expense] {
    let role = CoreLib.getMemberRole(members, filter.companyId, caller);
    let effectiveFilter : Types.ExpenseFilter = switch (role) {
      case (?(#Employee)) { { filter with userId = ?caller } };
      case _ { filter };
    };
    CoreLib.filterExpenses(expenses, effectiveFilter);
  };

  public shared ({ caller }) func approveExpense(
    expenseId : Nat,
    companyId : Common.CompanyId,
    action    : Types.ApprovalAction,
    comment   : Text,
  ) : async Common.Result<Types.Approval> {
    let role = requireRole(caller, companyId, [#Manager, #Accountant, #CompanyOwner]);
    switch (role, action) {
      case (#Manager,    #Approved) {};
      case (#Manager,    #Rejected) {};
      case (#Accountant, #Verified) {};
      case (#CompanyOwner, _)       {};
      case _ { return #err("Your role cannot perform this action") };
    };
    switch (CoreLib.getExpense(expenses, expenseId, companyId)) {
      case null { return #err("Expense not found") };
      case (?e) {
        if (Principal.equal(e.userId, caller)) return #err("Cannot approve your own expense");
        let apr = CoreLib.createApproval(
          approvals, counters, expenses, auditLogs, counters,
          expenseId, caller, role, action, comment, companyId
        );
        switch (action) {
          case (#Approved) {
            CoreLib.recordBudgetUsage(budgets, companyId, e.categoryId, 5, 2026, e.amount);
          };
          case _ {};
        };
        #ok(apr);
      };
    };
  };

  public shared ({ caller }) func deleteExpense(
    id        : Nat,
    companyId : Common.CompanyId,
  ) : async Common.Result<Bool> {
    let role = requireRole(caller, companyId,
      [#Employee, #Manager, #Accountant, #CompanyOwner]);
    switch (CoreLib.getExpense(expenses, id, companyId)) {
      case null { return #err("Expense not found") };
      case (?e) {
        switch (role) {
          case (#Employee) {
            if (not Principal.equal(e.userId, caller)) return #err("Not your expense");
            switch (e.status) {
              case (#Pending) {};
              case _ { return #err("Only pending expenses can be deleted") };
            };
          };
          case _ {};
        };
        let ok = CoreLib.softDeleteExpense(expenses, id, companyId);
        if (ok) {
          ignore CoreLib.addAuditLog(
            auditLogs, counters, companyId, caller,
            "Expense", id, "delete", "Expense soft-deleted"
          );
          #ok(true);
        } else #err("Delete failed");
      };
    };
  };

  // ── Category endpoints ────────────────────────────────────────────────────
  public shared ({ caller }) func createCategory(
    companyId : Common.CompanyId,
    name      : Types.CategoryName,
  ) : async Common.Result<Types.ExpenseCategory> {
    ignore requireRole(caller, companyId, [#Manager, #Accountant, #CompanyOwner]);
    #ok(CoreLib.createCategory(categories, counters, companyId, name));
  };

  public query func listCategories(
    companyId : Common.CompanyId,
  ) : async [Types.ExpenseCategory] {
    CoreLib.listCategories(categories, companyId);
  };

  // ── Vendor endpoints ──────────────────────────────────────────────────────
  public shared ({ caller }) func createVendor(
    companyId : Common.CompanyId,
    name      : Text,
    category  : Text,
    email     : ?Text,
    phone     : ?Text,
  ) : async Common.Result<Types.Vendor> {
    ignore requireRole(caller, companyId, [#Manager, #Accountant, #CompanyOwner]);
    #ok(CoreLib.createVendor(vendors, counters, companyId, name, category, email, phone));
  };

  public query func listVendors(
    companyId : Common.CompanyId,
  ) : async [Types.Vendor] {
    CoreLib.listVendors(vendors, companyId);
  };

  // ── Branch endpoints ──────────────────────────────────────────────────────
  public shared ({ caller }) func createBranch(
    companyId : Common.CompanyId,
    name      : Text,
    location  : Text,
  ) : async Common.Result<Types.Branch> {
    ignore requireRole(caller, companyId, [#Manager, #CompanyOwner]);
    #ok(CoreLib.createBranch(branches, counters, companyId, name, location));
  };

  public query func listBranches(
    companyId : Common.CompanyId,
  ) : async [Types.Branch] {
    CoreLib.listBranches(branches, companyId);
  };

  // ── Staff endpoints ───────────────────────────────────────────────────────
  public shared ({ caller }) func createStaff(
    companyId   : Common.CompanyId,
    name        : Text,
    email       : Text,
    designation : Text,
    baseSalary  : Nat,
    branchId    : ?Nat,
  ) : async Common.Result<Types.Staff> {
    ignore requireRole(caller, companyId, [#Manager, #CompanyOwner]);
    #ok(CoreLib.createStaff(staff, counters, companyId, name, email, designation, baseSalary, branchId));
  };

  public query func listStaff(
    companyId : Common.CompanyId,
  ) : async [Types.Staff] {
    CoreLib.listStaff(staff, companyId);
  };

  public shared ({ caller }) func setStaffStatus(
    id        : Nat,
    companyId : Common.CompanyId,
    status    : Types.StaffStatus,
  ) : async Common.Result<Bool> {
    ignore requireRole(caller, companyId, [#Manager, #CompanyOwner]);
    let ok = CoreLib.setStaffStatus(staff, id, companyId, status);
    if (ok) #ok(true) else #err("Staff not found");
  };

  // ── Salary endpoints ──────────────────────────────────────────────────────
  public shared ({ caller }) func createSalary(
    staffId    : Nat,
    companyId  : Common.CompanyId,
    month      : Nat,
    year       : Nat,
    baseSalary : Nat,
    advance    : Nat,
    bonus      : Nat,
    deduction  : Nat,
  ) : async Common.Result<Types.Salary> {
    ignore requireRole(caller, companyId, [#Accountant, #CompanyOwner]);
    let sal = CoreLib.createSalary(salaries, counters, auditLogs, counters, {
      staffId; companyId; month; year; baseSalary;
      advance; bonus; deduction; actorId = caller;
    });
    #ok(sal);
  };

  public shared ({ caller }) func markSalaryPaid(
    id        : Nat,
    companyId : Common.CompanyId,
  ) : async Common.Result<Bool> {
    ignore requireRole(caller, companyId, [#Accountant, #CompanyOwner]);
    let ok = CoreLib.markSalaryPaid(salaries, id, companyId, auditLogs, counters, caller);
    if (ok) #ok(true) else #err("Salary record not found");
  };

  public query func listSalaries(
    companyId : Common.CompanyId,
    staffId   : ?Nat,
    month     : ?Nat,
    year      : ?Nat,
  ) : async [Types.Salary] {
    CoreLib.listSalaries(salaries, companyId, staffId, month, year);
  };

  // ── Asset endpoints ───────────────────────────────────────────────────────
  public shared ({ caller }) func createAsset(
    companyId      : Common.CompanyId,
    name           : Text,
    category       : Types.AssetCategory,
    purchaseDate   : Common.Timestamp,
    purchaseCost   : Nat,
    assignedTo     : ?Nat,
    warrantyExpiry : ?Common.Timestamp,
    condition      : Types.AssetCondition,
    notes          : Text,
  ) : async Common.Result<Types.Asset> {
    ignore requireRole(caller, companyId, [#Manager, #Accountant, #CompanyOwner]);
    #ok(CoreLib.createAsset(
      assets, counters, companyId, name, category,
      purchaseDate, purchaseCost, assignedTo, warrantyExpiry, condition, notes
    ));
  };

  public shared ({ caller }) func updateAsset(
    id         : Nat,
    companyId  : Common.CompanyId,
    condition  : ?Types.AssetCondition,
    assignedTo : ?Nat,
    notes      : ?Text,
  ) : async Common.Result<Bool> {
    ignore requireRole(caller, companyId, [#Manager, #Accountant, #CompanyOwner]);
    let ok = CoreLib.updateAsset(assets, id, companyId, condition, assignedTo, notes);
    if (ok) #ok(true) else #err("Asset not found");
  };

  public query func listAssets(
    companyId : Common.CompanyId,
  ) : async [Types.Asset] {
    CoreLib.listAssets(assets, companyId);
  };

  // ── Budget endpoints ──────────────────────────────────────────────────────
  public shared ({ caller }) func upsertBudget(
    companyId  : Common.CompanyId,
    categoryId : Nat,
    month      : Nat,
    year       : Nat,
    amount     : Nat,
  ) : async Common.Result<Types.Budget> {
    ignore requireRole(caller, companyId, [#Manager, #Accountant, #CompanyOwner]);
    #ok(CoreLib.upsertBudget(budgets, counters, companyId, categoryId, month, year, amount));
  };

  public query func listBudgets(
    companyId : Common.CompanyId,
    month     : ?Nat,
    year      : ?Nat,
  ) : async [Types.Budget] {
    CoreLib.listBudgets(budgets, companyId, month, year);
  };

  // ── Approval endpoints ────────────────────────────────────────────────────
  public query func listApprovals(
    expenseId : ?Nat,
  ) : async [Types.Approval] {
    CoreLib.listApprovals(approvals, expenseId);
  };

  // ── Audit log endpoints ───────────────────────────────────────────────────
  public query func listAuditLogs(
    companyId : Common.CompanyId,
  ) : async [Types.AuditLog] {
    CoreLib.listAuditLogs(auditLogs, companyId);
  };

  // ── Dashboard endpoint ────────────────────────────────────────────────────
  public query func getDashboard(
    companyId : Common.CompanyId,
    month     : Nat,
    year      : Nat,
  ) : async Types.DashboardSummary {
    CoreLib.buildDashboard(
      expenses, salaries, budgets, approvals, categories,
      companyId, month, year
    );
  };

  // ── Subscription plan catalogue ───────────────────────────────────────────
  public query func getPlans() : async [Types.SubscriptionPlan] {
    CoreLib.getPlans();
  };

  // ── Super-admin endpoints ─────────────────────────────────────────────────
  public query ({ caller }) func getSaasStats() : async {
    totalCompanies   : Nat;
    activeCompanies  : Nat;
    totalUsers       : Nat;
  } {
    if (not isSuperAdmin(caller)) {
      return { totalCompanies = 0; activeCompanies = 0; totalUsers = 0 };
    };
    let allCompanies = CoreLib.listCompanies(companies);
    var active = 0;
    for (c in allCompanies.values()) { if (c.active) active += 1 };
    {
      totalCompanies  = allCompanies.size();
      activeCompanies = active;
      totalUsers      = members.size();
    };
  };

  // ── Seed endpoint ─────────────────────────────────────────────────────────
  public shared ({ caller }) func seedDemoData() : async Common.Result<Text> {
    if (counters.seeded) return #err("Demo data already seeded");
    CoreLib.seedDemoData(
      companies, members, expenses, categories, vendors, branches,
      staff, salaries, assets, budgets, approvals, auditLogs, counters
    );
    #ok("Demo data seeded: Acme Corp with 5 users, 10 expenses, 5 staff, 8 assets, 5 budgets, 3 vendors, 2 branches");
  };
};
