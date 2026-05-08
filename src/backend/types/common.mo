import Time "mo:core/Time";

module {
  // Shared primitive type aliases
  public type UserId = Principal;
  public type CompanyId = Nat;
  public type Timestamp = Time.Time;

  // Subscription plan tiers
  public type PlanId = {
    #Starter;
    #Business;
    #Pro;
    #Enterprise;
  };

  // User roles scoped per company
  public type Role = {
    #SuperAdmin;
    #CompanyOwner;
    #Manager;
    #Accountant;
    #Employee;
  };

  // Generic operation result
  public type Result<T> = {
    #ok : T;
    #err : Text;
  };
};
