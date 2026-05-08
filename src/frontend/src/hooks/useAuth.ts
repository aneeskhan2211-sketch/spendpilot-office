import { Role } from "@/backend";
import { DEMO_USER } from "@/data/seed";
import { useAppStore } from "@/store/appStore";
import { useEffect } from "react";

export function useAuth() {
  const {
    currentUser,
    setCurrentUser,
    currentCompanyId,
    setCurrentCompanyId,
    logout,
  } = useAppStore();

  // Auto-login with demo user if not authenticated
  useEffect(() => {
    if (!currentUser) {
      setCurrentUser(DEMO_USER);
      setCurrentCompanyId(BigInt(1));
    }
  }, [currentUser, setCurrentUser, setCurrentCompanyId]);

  const isAuthenticated = !!currentUser;
  const role = currentUser?.role ?? Role.Employee;

  const can = {
    approveExpenses: [
      Role.Manager,
      Role.CompanyOwner,
      Role.SuperAdmin,
    ].includes(role),
    viewSalaries: [
      Role.Manager,
      Role.Accountant,
      Role.CompanyOwner,
      Role.SuperAdmin,
    ].includes(role),
    manageBudgets: [
      Role.Accountant,
      Role.CompanyOwner,
      Role.SuperAdmin,
    ].includes(role),
    viewReports: [
      Role.Manager,
      Role.Accountant,
      Role.CompanyOwner,
      Role.SuperAdmin,
    ].includes(role),
    manageUsers: [Role.CompanyOwner, Role.SuperAdmin].includes(role),
    viewSuperAdmin: role === Role.SuperAdmin,
    viewAuditLogs: [
      Role.Accountant,
      Role.CompanyOwner,
      Role.SuperAdmin,
    ].includes(role),
  };

  return {
    user: currentUser,
    isAuthenticated,
    role,
    can,
    companyId: currentCompanyId,
    login: (user: typeof currentUser) => {
      setCurrentUser(user);
      setCurrentCompanyId(BigInt(1));
    },
    logout,
  };
}
