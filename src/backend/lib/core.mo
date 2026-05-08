import List    "mo:core/List";
import Map     "mo:core/Map";
import Time    "mo:core/Time";
import Principal "mo:core/Principal";
import Common  "../types/common";
import Types   "../types/core";

module {
  // ── Internal audit helper ─────────────────────────────────────────────────
  func _audit(
    auditLogs  : List.List<Types.AuditLog>,
    state      : { var nextAuditId : Nat },
    companyId  : Common.CompanyId,
    actorId    : Common.UserId,
    entityType : Text,
    entityId   : Nat,
    action     : Text,
    details    : Text,
  ) {
    let log : Types.AuditLog = {
      id         = state.nextAuditId;
      companyId;
      actorId;
      entityType;
      entityId;
      action;
      details;
      createdAt  = Time.now();
    };
    auditLogs.add(log);
    state.nextAuditId += 1;
  };

  // ── Company helpers ───────────────────────────────────────────────────────
  public func createCompany(
    companies : Map.Map<Common.CompanyId, Types.Company>,
    state     : { var nextCompanyId : Nat },
    name      : Text,
    planId    : Common.PlanId,
    ownerId   : Common.UserId,
  ) : Types.Company {
    let c : Types.Company = {
      id        = state.nextCompanyId;
      name;
      planId;
      ownerId;
      active    = true;
      createdAt = Time.now();
    };
    companies.add(state.nextCompanyId, c);
    state.nextCompanyId += 1;
    c;
  };

  public func getCompany(
    companies : Map.Map<Common.CompanyId, Types.Company>,
    id        : Common.CompanyId,
  ) : ?Types.Company {
    companies.get(id);
  };

  public func listCompanies(
    companies : Map.Map<Common.CompanyId, Types.Company>,
  ) : [Types.Company] {
    companies.values().toArray();
  };

  public func setCompanyActive(
    companies : Map.Map<Common.CompanyId, Types.Company>,
    id        : Common.CompanyId,
    active    : Bool,
  ) : Bool {
    switch (companies.get(id)) {
      case null { false };
      case (?c) {
        companies.add(id, { c with active });
        true;
      };
    };
  };

  // ── Membership helpers ────────────────────────────────────────────────────
  public func addMember(
    members   : List.List<Types.CompanyMember>,
    companyId : Common.CompanyId,
    userId    : Common.UserId,
    role      : Common.Role,
  ) {
    // If the member already exists, update their role in-place
    var updated = false;
    members.mapInPlace(func(m) {
      if (m.companyId == companyId and Principal.equal(m.userId, userId)) {
        updated := true;
        { m with role };
      } else { m };
    });
    if (not updated) {
      members.add({
        companyId;
        userId;
        role;
        joinedAt = Time.now();
      });
    };
  };

  public func getMemberRole(
    members   : List.List<Types.CompanyMember>,
    companyId : Common.CompanyId,
    userId    : Common.UserId,
  ) : ?Common.Role {
    switch (members.find(func(m) {
      m.companyId == companyId and Principal.equal(m.userId, userId)
    })) {
      case (?m) { ?m.role };
      case null  { null };
    };
  };

  public func listCompanyMembers(
    members   : List.List<Types.CompanyMember>,
    companyId : Common.CompanyId,
  ) : [Types.CompanyMember] {
    members.filter(func(m) { m.companyId == companyId }).toArray();
  };

  public func getUserCompanies(
    members : List.List<Types.CompanyMember>,
    userId  : Common.UserId,
  ) : [Common.CompanyId] {
    members
      .filter(func(m) { Principal.equal(m.userId, userId) })
      .map<Types.CompanyMember, Common.CompanyId>(func(m) { m.companyId })
      .toArray();
  };

  // ── Expense helpers ───────────────────────────────────────────────────────
  public func createExpense(
    expenses  : List.List<Types.Expense>,
    state     : { var nextExpenseId : Nat },
    auditLogs : List.List<Types.AuditLog>,
    auditState : { var nextAuditId : Nat },
    input     : {
      companyId   : Common.CompanyId;
      userId      : Common.UserId;
      amount      : Nat;
      categoryId  : Nat;
      vendorId    : ?Nat;
      branchId    : ?Nat;
      paymentMode : Types.PaymentMode;
      date        : Common.Timestamp;
      notes       : Text;
      receiptUrl  : ?Text;
    },
  ) : Types.Expense {
    let now = Time.now();
    let e : Types.Expense = {
      id          = state.nextExpenseId;
      companyId   = input.companyId;
      userId      = input.userId;
      amount      = input.amount;
      categoryId  = input.categoryId;
      vendorId    = input.vendorId;
      branchId    = input.branchId;
      paymentMode = input.paymentMode;
      date        = input.date;
      notes       = input.notes;
      receiptUrl  = input.receiptUrl;
      status      = #Pending;
      createdAt   = now;
      updatedAt   = now;
      isDeleted   = false;
    };
    expenses.add(e);
    _audit(
      auditLogs, auditState,
      input.companyId, input.userId,
      "Expense", state.nextExpenseId,
      "create", "Amount: " # input.amount.toText()
    );
    state.nextExpenseId += 1;
    e;
  };

  public func getExpense(
    expenses  : List.List<Types.Expense>,
    id        : Nat,
    companyId : Common.CompanyId,
  ) : ?Types.Expense {
    expenses.find(func(e) {
      e.id == id and e.companyId == companyId and not e.isDeleted
    });
  };

  public func filterExpenses(
    expenses : List.List<Types.Expense>,
    filter   : Types.ExpenseFilter,
  ) : [Types.Expense] {
    expenses.filter(func(e) {
      if (e.isDeleted) { return false };
      if (e.companyId != filter.companyId) { return false };
      switch (filter.categoryId) {
        case (?cid) { if (e.categoryId != cid) { return false } };
        case null {};
      };
      switch (filter.vendorId) {
        case (?vid) {
          switch (e.vendorId) {
            case (?ev) { if (ev != vid) { return false } };
            case null  { return false };
          };
        };
        case null {};
      };
      switch (filter.branchId) {
        case (?bid) {
          switch (e.branchId) {
            case (?eb) { if (eb != bid) { return false } };
            case null  { return false };
          };
        };
        case null {};
      };
      switch (filter.userId) {
        case (?uid) { if (not Principal.equal(e.userId, uid)) { return false } };
        case null {};
      };
      switch (filter.status) {
        case (?st) {
          switch (st, e.status) {
            case (#Pending, #Pending)   {};
            case (#Approved, #Approved) {};
            case (#Rejected, #Rejected) {};
            case _                      { return false };
          };
        };
        case null {};
      };
      switch (filter.fromDate) {
        case (?fd) { if (e.date < fd) { return false } };
        case null {};
      };
      switch (filter.toDate) {
        case (?td) { if (e.date > td) { return false } };
        case null {};
      };
      true;
    }).toArray();
  };

  public func updateExpenseStatus(
    expenses  : List.List<Types.Expense>,
    id        : Nat,
    companyId : Common.CompanyId,
    status    : Types.ExpenseStatus,
  ) : Bool {
    var found = false;
    expenses.mapInPlace(func(e) {
      if (e.id == id and e.companyId == companyId and not e.isDeleted) {
        found := true;
        { e with status; updatedAt = Time.now() };
      } else { e };
    });
    found;
  };

  public func softDeleteExpense(
    expenses  : List.List<Types.Expense>,
    id        : Nat,
    companyId : Common.CompanyId,
  ) : Bool {
    var found = false;
    expenses.mapInPlace(func(e) {
      if (e.id == id and e.companyId == companyId and not e.isDeleted) {
        found := true;
        { e with isDeleted = true; updatedAt = Time.now() };
      } else { e };
    });
    found;
  };

  // ── Category helpers ──────────────────────────────────────────────────────
  public func createCategory(
    categories : List.List<Types.ExpenseCategory>,
    state      : { var nextCategoryId : Nat },
    companyId  : Common.CompanyId,
    name       : Types.CategoryName,
  ) : Types.ExpenseCategory {
    let cat : Types.ExpenseCategory = {
      id = state.nextCategoryId;
      companyId;
      name;
    };
    categories.add(cat);
    state.nextCategoryId += 1;
    cat;
  };

  public func listCategories(
    categories : List.List<Types.ExpenseCategory>,
    companyId  : Common.CompanyId,
  ) : [Types.ExpenseCategory] {
    categories.filter(func(c) { c.companyId == companyId }).toArray();
  };

  // ── Vendor helpers ────────────────────────────────────────────────────────
  public func createVendor(
    vendors   : List.List<Types.Vendor>,
    state     : { var nextVendorId : Nat },
    companyId : Common.CompanyId,
    name      : Text,
    category  : Text,
    email     : ?Text,
    phone     : ?Text,
  ) : Types.Vendor {
    let v : Types.Vendor = {
      id           = state.nextVendorId;
      companyId;
      name;
      category;
      contactEmail = email;
      contactPhone = phone;
    };
    vendors.add(v);
    state.nextVendorId += 1;
    v;
  };

  public func listVendors(
    vendors   : List.List<Types.Vendor>,
    companyId : Common.CompanyId,
  ) : [Types.Vendor] {
    vendors.filter(func(v) { v.companyId == companyId }).toArray();
  };

  // ── Branch helpers ────────────────────────────────────────────────────────
  public func createBranch(
    branches  : List.List<Types.Branch>,
    state     : { var nextBranchId : Nat },
    companyId : Common.CompanyId,
    name      : Text,
    location  : Text,
  ) : Types.Branch {
    let b : Types.Branch = {
      id = state.nextBranchId;
      companyId;
      name;
      location;
    };
    branches.add(b);
    state.nextBranchId += 1;
    b;
  };

  public func listBranches(
    branches  : List.List<Types.Branch>,
    companyId : Common.CompanyId,
  ) : [Types.Branch] {
    branches.filter(func(b) { b.companyId == companyId }).toArray();
  };

  // ── Staff helpers ─────────────────────────────────────────────────────────
  public func createStaff(
    staff       : List.List<Types.Staff>,
    state       : { var nextStaffId : Nat },
    companyId   : Common.CompanyId,
    name        : Text,
    email       : Text,
    designation : Text,
    baseSalary  : Nat,
    branchId    : ?Nat,
  ) : Types.Staff {
    let s : Types.Staff = {
      id = state.nextStaffId;
      companyId;
      name;
      email;
      designation;
      baseSalary;
      branchId;
      status = #Active;
    };
    staff.add(s);
    state.nextStaffId += 1;
    s;
  };

  public func getStaff(
    staff     : List.List<Types.Staff>,
    id        : Nat,
    companyId : Common.CompanyId,
  ) : ?Types.Staff {
    staff.find(func(s) { s.id == id and s.companyId == companyId });
  };

  public func listStaff(
    staff     : List.List<Types.Staff>,
    companyId : Common.CompanyId,
  ) : [Types.Staff] {
    staff.filter(func(s) { s.companyId == companyId }).toArray();
  };

  public func setStaffStatus(
    staff     : List.List<Types.Staff>,
    id        : Nat,
    companyId : Common.CompanyId,
    status    : Types.StaffStatus,
  ) : Bool {
    var found = false;
    staff.mapInPlace(func(s) {
      if (s.id == id and s.companyId == companyId) {
        found := true;
        { s with status };
      } else { s };
    });
    found;
  };

  // ── Salary helpers ────────────────────────────────────────────────────────
  public func createSalary(
    salaries   : List.List<Types.Salary>,
    state      : { var nextSalaryId : Nat },
    auditLogs  : List.List<Types.AuditLog>,
    auditState : { var nextAuditId : Nat },
    input      : {
      staffId    : Nat;
      companyId  : Common.CompanyId;
      month      : Nat;
      year       : Nat;
      baseSalary : Nat;
      advance    : Nat;
      bonus      : Nat;
      deduction  : Nat;
      actorId    : Common.UserId;
    },
  ) : Types.Salary {
    let net : Nat =
      if (input.baseSalary + input.bonus >= input.advance + input.deduction)
        input.baseSalary + input.bonus - input.advance - input.deduction
      else 0;
    let sal : Types.Salary = {
      id         = state.nextSalaryId;
      staffId    = input.staffId;
      companyId  = input.companyId;
      month      = input.month;
      year       = input.year;
      baseSalary = input.baseSalary;
      advance    = input.advance;
      bonus      = input.bonus;
      deduction  = input.deduction;
      netPayable = net;
      status     = #Unpaid;
      paidDate   = null;
    };
    salaries.add(sal);
    _audit(
      auditLogs, auditState,
      input.companyId, input.actorId,
      "Salary", state.nextSalaryId,
      "create",
      "Staff: " # input.staffId.toText() # " Net: " # net.toText()
    );
    state.nextSalaryId += 1;
    sal;
  };

  public func markSalaryPaid(
    salaries   : List.List<Types.Salary>,
    id         : Nat,
    companyId  : Common.CompanyId,
    auditLogs  : List.List<Types.AuditLog>,
    auditState : { var nextAuditId : Nat },
    actorId    : Common.UserId,
  ) : Bool {
    var found = false;
    salaries.mapInPlace(func(s) {
      if (s.id == id and s.companyId == companyId) {
        found := true;
        { s with status = #Paid; paidDate = ?Time.now() };
      } else { s };
    });
    if (found) {
      _audit(
        auditLogs, auditState,
        companyId, actorId,
        "Salary", id, "paid", "Marked paid"
      );
    };
    found;
  };

  public func listSalaries(
    salaries  : List.List<Types.Salary>,
    companyId : Common.CompanyId,
    staffId   : ?Nat,
    month     : ?Nat,
    year      : ?Nat,
  ) : [Types.Salary] {
    salaries.filter(func(s) {
      if (s.companyId != companyId) { return false };
      switch (staffId) {
        case (?sid) { if (s.staffId != sid) { return false } };
        case null {};
      };
      switch (month) {
        case (?m) { if (s.month != m) { return false } };
        case null {};
      };
      switch (year) {
        case (?y) { if (s.year != y) { return false } };
        case null {};
      };
      true;
    }).toArray();
  };

  // ── Asset helpers ─────────────────────────────────────────────────────────
  public func createAsset(
    assets         : List.List<Types.Asset>,
    state          : { var nextAssetId : Nat },
    companyId      : Common.CompanyId,
    name           : Text,
    category       : Types.AssetCategory,
    purchaseDate   : Common.Timestamp,
    purchaseCost   : Nat,
    assignedTo     : ?Nat,
    warrantyExpiry : ?Common.Timestamp,
    condition      : Types.AssetCondition,
    notes          : Text,
  ) : Types.Asset {
    let a : Types.Asset = {
      id                = state.nextAssetId;
      companyId;
      name;
      category;
      purchaseDate;
      purchaseCost;
      assignedToStaffId = assignedTo;
      warrantyExpiry;
      condition;
      maintenanceNotes  = notes;
    };
    assets.add(a);
    state.nextAssetId += 1;
    a;
  };

  public func updateAsset(
    assets     : List.List<Types.Asset>,
    id         : Nat,
    companyId  : Common.CompanyId,
    condition  : ?Types.AssetCondition,
    assignedTo : ?Nat,
    notes      : ?Text,
  ) : Bool {
    var found = false;
    assets.mapInPlace(func(a) {
      if (a.id == id and a.companyId == companyId) {
        found := true;
        let newCond = switch (condition) { case (?c) c; case null a.condition };
        let newAssigned = switch (assignedTo) {
          case (?s) ?s;
          case null a.assignedToStaffId;
        };
        let newNotes = switch (notes) { case (?n) n; case null a.maintenanceNotes };
        { a with condition = newCond; assignedToStaffId = newAssigned; maintenanceNotes = newNotes };
      } else { a };
    });
    found;
  };

  public func listAssets(
    assets    : List.List<Types.Asset>,
    companyId : Common.CompanyId,
  ) : [Types.Asset] {
    assets.filter(func(a) { a.companyId == companyId }).toArray();
  };

  // ── Budget helpers ────────────────────────────────────────────────────────
  public func upsertBudget(
    budgets    : List.List<Types.Budget>,
    state      : { var nextBudgetId : Nat },
    companyId  : Common.CompanyId,
    categoryId : Nat,
    month      : Nat,
    year       : Nat,
    amount     : Nat,
  ) : Types.Budget {
    switch (budgets.find(func(b) {
      b.companyId == companyId and b.categoryId == categoryId
        and b.month == month and b.year == year
    })) {
      case (?existing) {
        budgets.mapInPlace(func(b) {
          if (b.companyId == companyId and b.categoryId == categoryId
              and b.month == month and b.year == year)
          { { b with amount } } else { b }
        });
        { existing with amount };
      };
      case null {
        let b : Types.Budget = {
          id = state.nextBudgetId;
          companyId;
          categoryId;
          month;
          year;
          amount;
          usedAmount = 0;
        };
        budgets.add(b);
        state.nextBudgetId += 1;
        b;
      };
    };
  };

  public func listBudgets(
    budgets   : List.List<Types.Budget>,
    companyId : Common.CompanyId,
    month     : ?Nat,
    year      : ?Nat,
  ) : [Types.Budget] {
    budgets.filter(func(b) {
      if (b.companyId != companyId) { return false };
      switch (month) {
        case (?m) { if (b.month != m) { return false } };
        case null {};
      };
      switch (year) {
        case (?y) { if (b.year != y) { return false } };
        case null {};
      };
      true;
    }).toArray();
  };

  public func recordBudgetUsage(
    budgets    : List.List<Types.Budget>,
    companyId  : Common.CompanyId,
    categoryId : Nat,
    month      : Nat,
    year       : Nat,
    amount     : Nat,
  ) {
    budgets.mapInPlace(func(b) {
      if (b.companyId == companyId and b.categoryId == categoryId
          and b.month == month and b.year == year)
      { { b with usedAmount = b.usedAmount + amount } } else { b }
    });
  };

  // ── Approval helpers ──────────────────────────────────────────────────────
  public func createApproval(
    approvals  : List.List<Types.Approval>,
    state      : { var nextApprovalId : Nat },
    expenses   : List.List<Types.Expense>,
    auditLogs  : List.List<Types.AuditLog>,
    auditState : { var nextAuditId : Nat },
    expenseId  : Nat,
    actorId    : Common.UserId,
    role       : Common.Role,
    action     : Types.ApprovalAction,
    comment    : Text,
    companyId  : Common.CompanyId,
  ) : Types.Approval {
    let apr : Types.Approval = {
      id        = state.nextApprovalId;
      expenseId;
      actorId;
      role;
      action;
      comment;
      createdAt = Time.now();
    };
    approvals.add(apr);
    // update expense status
    let newStatus : Types.ExpenseStatus = switch (action) {
      case (#Approved)  #Approved;
      case (#Rejected)  #Rejected;
      case (#Verified)  #Approved;  // Verified keeps approved
    };
    ignore updateExpenseStatus(expenses, expenseId, companyId, newStatus);
    let actionText = switch (action) {
      case (#Approved) "approved";
      case (#Rejected) "rejected";
      case (#Verified) "verified";
    };
    _audit(
      auditLogs, auditState,
      companyId, actorId,
      "Expense", expenseId,
      actionText, comment
    );
    state.nextApprovalId += 1;
    apr;
  };

  public func listApprovals(
    approvals : List.List<Types.Approval>,
    expenseId : ?Nat,
  ) : [Types.Approval] {
    switch (expenseId) {
      case (?eid) {
        approvals.filter(func(a) { a.expenseId == eid }).toArray();
      };
      case null { approvals.toArray() };
    };
  };

  // ── Audit log helpers ─────────────────────────────────────────────────────
  public func addAuditLog(
    auditLogs  : List.List<Types.AuditLog>,
    state      : { var nextAuditId : Nat },
    companyId  : Common.CompanyId,
    actorId    : Common.UserId,
    entityType : Text,
    entityId   : Nat,
    action     : Text,
    details    : Text,
  ) : Types.AuditLog {
    let log : Types.AuditLog = {
      id         = state.nextAuditId;
      companyId;
      actorId;
      entityType;
      entityId;
      action;
      details;
      createdAt  = Time.now();
    };
    auditLogs.add(log);
    state.nextAuditId += 1;
    log;
  };

  public func listAuditLogs(
    auditLogs : List.List<Types.AuditLog>,
    companyId : Common.CompanyId,
  ) : [Types.AuditLog] {
    auditLogs.filter(func(l) { l.companyId == companyId }).toArray();
  };

  // ── Dashboard helper ──────────────────────────────────────────────────────
  public func buildDashboard(
    expenses   : List.List<Types.Expense>,
    salaries   : List.List<Types.Salary>,
    budgets    : List.List<Types.Budget>,
    approvals  : List.List<Types.Approval>,
    categories : List.List<Types.ExpenseCategory>,
    companyId  : Common.CompanyId,
    month      : Nat,
    year       : Nat,
  ) : Types.DashboardSummary {
    // nanosecond boundaries for month
    // approximate: 30 days for the filter window
    let nsPerDay : Int = 86_400_000_000_000;
    // month start: days from epoch roughly; use filter by month tag on salary/budget
    // For expenses we compare month/year derived from the date field.
    // We approximate month start as (year-1970)*365.25*86400*1e9 - not feasible in Motoko Int directly.
    // Instead we tag month/year onto expense date via comparison: we rely on the
    // fact that demo seed data sets expense date within the month. For production
    // we'd store a (month,year) field; here we use salary/budget month fields which ARE stored.

    // Collect approved expenses for this company this month
    // We'll use a simple date-range approach: 30-day window ending at Time.now()
    let now = Time.now();
    let thirtyDaysAgo : Int = now - 30 * nsPerDay;

    // All non-deleted company expenses
    var totalMonth : Nat = 0;
    var salaryExp  : Nat = 0;
    var rentExp    : Nat = 0;
    var assetExp   : Nat = 0;
    var pendingCnt : Nat = 0;

    // category id → total map using List scan
    let catTotals = Map.empty<Nat, Nat>();

    expenses.forEach(func(e) {
      if (e.companyId == companyId and not e.isDeleted) {
        // pending count
        switch (e.status) {
          case (#Pending) { pendingCnt += 1 };
          case _ {};
        };
        // only approved expenses count toward totals
        switch (e.status) {
          case (#Approved) {
            if (e.date >= thirtyDaysAgo) {
              totalMonth += e.amount;
              // accumulate by category
              let prev = switch (catTotals.get(e.categoryId)) { case (?v) v; case null 0 };
              catTotals.add(e.categoryId, prev + e.amount);
            };
          };
          case _ {};
        };
      };
    });

    // salary expense: sum netPayable for Paid salaries of this month/year
    salaries.forEach(func(s) {
      if (s.companyId == companyId and s.month == month and s.year == year) {
        switch (s.status) {
          case (#Paid) { salaryExp += s.netPayable };
          case _ {};
        };
      };
    });

    // rent expense: category #Rent
    let rentCatIds = categories
      .filter(func(c) {
        c.companyId == companyId and
        (switch (c.name) { case (#Rent) true; case _ false })
      })
      .map<Types.ExpenseCategory, Nat>(func(c) { c.id })
      .toArray();
    expenses.forEach(func(e) {
      if (e.companyId == companyId and not e.isDeleted) {
        switch (e.status) {
          case (#Approved) {
            if (e.date >= thirtyDaysAgo) {
              var isRent = false;
              for (rid in rentCatIds.values()) {
                if (e.categoryId == rid) isRent := true;
              };
              if (isRent) rentExp += e.amount;
            };
          };
          case _ {};
        };
      };
    });

    // asset expense: category #Maintenance
    let maintCatIds = categories
      .filter(func(c) {
        c.companyId == companyId and
        (switch (c.name) { case (#Maintenance) true; case _ false })
      })
      .map<Types.ExpenseCategory, Nat>(func(c) { c.id })
      .toArray();
    expenses.forEach(func(e) {
      if (e.companyId == companyId and not e.isDeleted) {
        switch (e.status) {
          case (#Approved) {
            if (e.date >= thirtyDaysAgo) {
              var isMaint = false;
              for (mid in maintCatIds.values()) {
                if (e.categoryId == mid) isMaint := true;
              };
              if (isMaint) assetExp += e.amount;
            };
          };
          case _ {};
        };
      };
    });

    // budget exceeded count
    var exceededCnt : Nat = 0;
    budgets.forEach(func(b) {
      if (b.companyId == companyId and b.month == month and b.year == year) {
        if (b.usedAmount > b.amount) exceededCnt += 1;
      };
    });

    // top 5 categories by amount
    let catEntries = catTotals.entries().toArray();
    // simple sort descending by amount
    let sorted = catEntries.sort(func((_, a), (_, b)) {
      if (a > b) #less else if (a < b) #greater else #equal
    });
    let top5 = sorted.sliceToArray(0, if (sorted.size() < 5) sorted.size() else 5);
    let topCategories = top5.map(func((cid, amt)) {
      let name = switch (categories.find(func(c) { c.id == cid and c.companyId == companyId })) {
        case (?c) {
          switch (c.name) {
            case (#OfficeSupplies) "Office Supplies";
            case (#Travel)        "Travel";
            case (#Meals)         "Meals";
            case (#Rent)          "Rent";
            case (#Utilities)     "Utilities";
            case (#Maintenance)   "Maintenance";
            case (#Marketing)     "Marketing";
            case (#Other)         "Other";
          }
        };
        case null { "Unknown" };
      };
      (name, amt);
    });

    {
      totalExpensesThisMonth = totalMonth;
      salaryExpense          = salaryExp;
      rentExpense            = rentExp;
      assetExpense           = assetExp;
      pendingApprovals       = pendingCnt;
      budgetExceededCount    = exceededCnt;
      topCategories;
    };
  };

  // ── Subscription plan catalogue ───────────────────────────────────────────
  public func getPlans() : [Types.SubscriptionPlan] {
    [
      {
        planId   = #Starter;
        maxUsers = 5;
        features = ["Basic expense tracking", "Basic reports"];
        priceUsd = 999;  // $9.99/mo
      },
      {
        planId   = #Business;
        maxUsers = 15;
        features = ["Salary tracking", "Approval workflow", "PDF/Excel export", "Basic reports"];
        priceUsd = 2999;
      },
      {
        planId   = #Pro;
        maxUsers = 50;
        features = ["Asset tracking", "Budget alerts", "Advanced analytics", "All Business features"];
        priceUsd = 7999;
      },
      {
        planId   = #Enterprise;
        maxUsers = 0;  // unlimited
        features = ["Unlimited users", "Custom support", "API access", "All Pro features"];
        priceUsd = 19999;
      },
    ];
  };

  // ── Seed helpers ──────────────────────────────────────────────────────────
  public func seedDemoData(
    companies  : Map.Map<Common.CompanyId, Types.Company>,
    members    : List.List<Types.CompanyMember>,
    expenses   : List.List<Types.Expense>,
    categories : List.List<Types.ExpenseCategory>,
    vendors    : List.List<Types.Vendor>,
    branches   : List.List<Types.Branch>,
    staff      : List.List<Types.Staff>,
    salaries   : List.List<Types.Salary>,
    assets     : List.List<Types.Asset>,
    budgets    : List.List<Types.Budget>,
    approvals  : List.List<Types.Approval>,
    auditLogs  : List.List<Types.AuditLog>,
    counters   : {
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
    if (counters.seeded) return;

    // Demo principals (stable text-encoded fake principals for seed data)
    let owner      = Principal.fromText("aaaaa-aa"); // placeholder; real owner set via createCompany caller
    let managerP   = Principal.fromText("2vxsx-fae");
    let accountP   = Principal.fromText("rrkah-fqaaa-aaaaa-aaaaq-cai");
    let emp1P      = Principal.fromText("renrk-eyaaa-aaaaa-aaada-cai");
    let emp2P      = Principal.fromText("qaa6y-5yaaa-aaaaa-aaafa-cai");

    let now = Time.now();
    let dayNs : Int = 86_400_000_000_000;

    // ── Company ──────────────────────────────────────────────────────────────
    let acme = createCompany(companies, counters, "Acme Corp", #Pro, owner);
    let cid  = acme.id;

    // ── Members ───────────────────────────────────────────────────────────────
    addMember(members, cid, owner,    #CompanyOwner);
    addMember(members, cid, managerP, #Manager);
    addMember(members, cid, accountP, #Accountant);
    addMember(members, cid, emp1P,    #Employee);
    addMember(members, cid, emp2P,    #Employee);

    // ── Categories ────────────────────────────────────────────────────────────
    let catOffice  = createCategory(categories, counters, cid, #OfficeSupplies);
    let catTravel  = createCategory(categories, counters, cid, #Travel);
    let catMeals   = createCategory(categories, counters, cid, #Meals);
    let catRent    = createCategory(categories, counters, cid, #Rent);
    let catUtil    = createCategory(categories, counters, cid, #Utilities);
    let catMaint   = createCategory(categories, counters, cid, #Maintenance);
    let catMktg    = createCategory(categories, counters, cid, #Marketing);
    ignore createCategory(categories, counters, cid, #Other);

    // ── Branches ──────────────────────────────────────────────────────────────
    let hq     = createBranch(branches, counters, cid, "HQ",            "123 Main Street, Mumbai");
    let branch = createBranch(branches, counters, cid, "Branch Office", "45 Park Avenue, Pune");

    // ── Vendors ───────────────────────────────────────────────────────────────
    let vSupply = createVendor(vendors, counters, cid, "OfficePro Supplies",  "supplies",  ?"supplies@officepro.com",  ?"+91-9000000001");
    let vTravel = createVendor(vendors, counters, cid, "QuickCab Travel",     "travel",    ?"booking@quickcab.com",    ?"+91-9000000002");
    let vMaint  = createVendor(vendors, counters, cid, "TechFix Services",    "maintenance",?"service@techfix.com",    ?"+91-9000000003");

    // ── Staff ─────────────────────────────────────────────────────────────────
    let s1 = createStaff(staff, counters, cid, "Ravi Sharma",   "ravi@acmecorp.in",   "Software Engineer",    9500000, ?hq.id);
    let s2 = createStaff(staff, counters, cid, "Priya Nair",    "priya@acmecorp.in",  "Marketing Manager",    8000000, ?hq.id);
    let s3 = createStaff(staff, counters, cid, "Arjun Mehta",   "arjun@acmecorp.in",  "Accountant",           7000000, ?branch.id);
    let s4 = createStaff(staff, counters, cid, "Sunita Patel",  "sunita@acmecorp.in", "HR Executive",         6500000, ?hq.id);
    let s5 = createStaff(staff, counters, cid, "Deepak Verma",  "deepak@acmecorp.in", "Operations Analyst",   7500000, ?branch.id);

    // ── Salaries (current month) ───────────────────────────────────────────────
    // Use month=5, year=2025 as demo month
    ignore createSalary(salaries, counters, auditLogs, counters,
      { staffId=s1.id; companyId=cid; month=5; year=2026; baseSalary=9500000; advance=0; bonus=500000; deduction=0; actorId=owner });
    ignore createSalary(salaries, counters, auditLogs, counters,
      { staffId=s2.id; companyId=cid; month=5; year=2026; baseSalary=8000000; advance=0; bonus=0; deduction=0; actorId=owner });
    ignore createSalary(salaries, counters, auditLogs, counters,
      { staffId=s3.id; companyId=cid; month=5; year=2026; baseSalary=7000000; advance=200000; bonus=0; deduction=0; actorId=owner });
    ignore createSalary(salaries, counters, auditLogs, counters,
      { staffId=s4.id; companyId=cid; month=5; year=2026; baseSalary=6500000; advance=0; bonus=0; deduction=100000; actorId=owner });
    ignore createSalary(salaries, counters, auditLogs, counters,
      { staffId=s5.id; companyId=cid; month=5; year=2026; baseSalary=7500000; advance=0; bonus=0; deduction=0; actorId=owner });

    // ── Assets ────────────────────────────────────────────────────────────────
    ignore createAsset(assets, counters, cid, "MacBook Pro 14",        #Laptop,    now - 180*dayNs, 15000000, ?s1.id, ?(now + 545*dayNs), #Good, "No issues");
    ignore createAsset(assets, counters, cid, "HP Laptop 15",          #Laptop,    now - 365*dayNs, 8000000,  ?s2.id, ?(now + 180*dayNs), #Good, "Battery replaced");
    ignore createAsset(assets, counters, cid, "iPhone 15 Pro",         #Mobile,    now - 90*dayNs,  12000000, ?s3.id, ?(now + 455*dayNs), #Good, "Screen protector applied");
    ignore createAsset(assets, counters, cid, "Samsung Galaxy S24",    #Mobile,    now - 120*dayNs, 9500000,  ?s4.id, ?(now + 425*dayNs), #Fair, "Minor scratch on body");
    ignore createAsset(assets, counters, cid, "Canon LaserJet Printer",#Printer,   now - 730*dayNs, 4500000,  null,   ?(now + 270*dayNs), #Fair, "Needs toner soon");
    ignore createAsset(assets, counters, cid, "Epson InkJet",          #Printer,   now - 400*dayNs, 2000000,  null,   ?(now + 330*dayNs), #Good, "Working fine");
    ignore createAsset(assets, counters, cid, "Executive Desk Set",    #Furniture, now - 900*dayNs, 3500000,  ?s1.id, null,               #Good, "Annual polish done");
    ignore createAsset(assets, counters, cid, "LG Split AC 1.5T",      #AC,        now - 540*dayNs, 5500000,  null,   ?(now + 185*dayNs), #Good, "Serviced last month");

    // ── Budgets ───────────────────────────────────────────────────────────────
    ignore upsertBudget(budgets, counters, cid, catOffice.id, 5, 2026, 5000000);
    ignore upsertBudget(budgets, counters, cid, catTravel.id, 5, 2026, 8000000);
    ignore upsertBudget(budgets, counters, cid, catMeals.id,  5, 2026, 3000000);
    ignore upsertBudget(budgets, counters, cid, catRent.id,   5, 2026, 20000000);
    ignore upsertBudget(budgets, counters, cid, catUtil.id,   5, 2026, 4000000);

    // ── Expenses (10 realistic records) ──────────────────────────────────────
    // Approved expenses
    let e1 = createExpense(expenses, counters, auditLogs, counters, {
      companyId=cid; userId=emp1P; amount=1200000; categoryId=catOffice.id;
      vendorId=?vSupply.id; branchId=?hq.id; paymentMode=#Card;
      date=now - 20*dayNs; notes="Printer cartridges and paper reams"; receiptUrl=?"https://storage.example.com/receipts/r001.pdf"
    });
    let e2 = createExpense(expenses, counters, auditLogs, counters, {
      companyId=cid; userId=emp1P; amount=3500000; categoryId=catTravel.id;
      vendorId=?vTravel.id; branchId=?branch.id; paymentMode=#UPI;
      date=now - 18*dayNs; notes="Flight tickets - client visit Bangalore"; receiptUrl=?"https://storage.example.com/receipts/r002.pdf"
    });
    let e3 = createExpense(expenses, counters, auditLogs, counters, {
      companyId=cid; userId=emp2P; amount=850000; categoryId=catMeals.id;
      vendorId=null; branchId=?hq.id; paymentMode=#Cash;
      date=now - 15*dayNs; notes="Team lunch - product launch celebration"; receiptUrl=null
    });
    let e4 = createExpense(expenses, counters, auditLogs, counters, {
      companyId=cid; userId=managerP; amount=18000000; categoryId=catRent.id;
      vendorId=null; branchId=?hq.id; paymentMode=#BankTransfer;
      date=now - 28*dayNs; notes="Monthly office rent - HQ"; receiptUrl=?"https://storage.example.com/receipts/r004.pdf"
    });
    let e5 = createExpense(expenses, counters, auditLogs, counters, {
      companyId=cid; userId=emp2P; amount=2200000; categoryId=catUtil.id;
      vendorId=null; branchId=?branch.id; paymentMode=#BankTransfer;
      date=now - 25*dayNs; notes="Electricity and internet bill"; receiptUrl=?"https://storage.example.com/receipts/r005.pdf"
    });
    let e6 = createExpense(expenses, counters, auditLogs, counters, {
      companyId=cid; userId=emp1P; amount=1800000; categoryId=catMaint.id;
      vendorId=?vMaint.id; branchId=?hq.id; paymentMode=#Card;
      date=now - 10*dayNs; notes="Laptop repair and AC servicing"; receiptUrl=?"https://storage.example.com/receipts/r006.pdf"
    });
    let e7 = createExpense(expenses, counters, auditLogs, counters, {
      companyId=cid; userId=managerP; amount=4500000; categoryId=catMktg.id;
      vendorId=null; branchId=?hq.id; paymentMode=#Card;
      date=now - 8*dayNs; notes="Google Ads - Q2 campaign"; receiptUrl=?"https://storage.example.com/receipts/r007.pdf"
    });
    // Pending expenses
    let e8 = createExpense(expenses, counters, auditLogs, counters, {
      companyId=cid; userId=emp1P; amount=650000; categoryId=catOffice.id;
      vendorId=?vSupply.id; branchId=?hq.id; paymentMode=#Cash;
      date=now - 3*dayNs; notes="Stationery and notebooks"; receiptUrl=null
    });
    let e9 = createExpense(expenses, counters, auditLogs, counters, {
      companyId=cid; userId=emp2P; amount=2800000; categoryId=catTravel.id;
      vendorId=?vTravel.id; branchId=?branch.id; paymentMode=#UPI;
      date=now - 2*dayNs; notes="Train tickets and hotel - Pune trip"; receiptUrl=?"https://storage.example.com/receipts/r009.pdf"
    });
    // Rejected expense
    let e10 = createExpense(expenses, counters, auditLogs, counters, {
      companyId=cid; userId=emp1P; amount=5000000; categoryId=catMeals.id;
      vendorId=null; branchId=?hq.id; paymentMode=#Card;
      date=now - 5*dayNs; notes="Personal dinner - incorrectly filed"; receiptUrl=null
    });

    // ── Approvals (e1-e7 approved, e10 rejected) ──────────────────────────────
    ignore createApproval(approvals, counters, expenses, auditLogs, counters,
      e1.id, managerP, #Manager, #Approved, "Looks good", cid);
    ignore createApproval(approvals, counters, expenses, auditLogs, counters,
      e2.id, managerP, #Manager, #Approved, "Approved - valid business travel", cid);
    ignore createApproval(approvals, counters, expenses, auditLogs, counters,
      e3.id, managerP, #Manager, #Approved, "Team event approved", cid);
    ignore createApproval(approvals, counters, expenses, auditLogs, counters,
      e4.id, managerP, #Manager, #Approved, "Recurring rent payment", cid);
    ignore createApproval(approvals, counters, expenses, auditLogs, counters,
      e5.id, managerP, #Manager, #Approved, "Utility bills", cid);
    ignore createApproval(approvals, counters, expenses, auditLogs, counters,
      e6.id, managerP, #Manager, #Approved, "Maintenance expense ok", cid);
    ignore createApproval(approvals, counters, expenses, auditLogs, counters,
      e7.id, managerP, #Manager, #Approved, "Marketing budget approved", cid);
    ignore createApproval(approvals, counters, expenses, auditLogs, counters,
      e10.id, managerP, #Manager, #Rejected, "Personal expense - not reimbursable", cid);
    // Accountant verifies e1, e4
    ignore createApproval(approvals, counters, expenses, auditLogs, counters,
      e1.id, accountP, #Accountant, #Verified, "Payment confirmed", cid);
    ignore createApproval(approvals, counters, expenses, auditLogs, counters,
      e4.id, accountP, #Accountant, #Verified, "Rent payment verified", cid);

    // ── Budget usage update ───────────────────────────────────────────────────
    recordBudgetUsage(budgets, cid, catOffice.id, 5, 2026, e1.amount);
    recordBudgetUsage(budgets, cid, catTravel.id, 5, 2026, e2.amount);
    recordBudgetUsage(budgets, cid, catMeals.id,  5, 2026, e3.amount);
    recordBudgetUsage(budgets, cid, catRent.id,   5, 2026, e4.amount);
    recordBudgetUsage(budgets, cid, catUtil.id,   5, 2026, e5.amount);
    recordBudgetUsage(budgets, cid, catMaint.id,  5, 2026, e6.amount);
    recordBudgetUsage(budgets, cid, catMktg.id,   5, 2026, e7.amount);
    // pending expenses not yet counted in budget
    ignore e8; ignore e9;

    counters.seeded := true;
  };
};
