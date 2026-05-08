// Re-export salary-related hooks from the central service layer
export {
  useSalaries,
  useMarkSalaryPaid,
  useCreateSalary,
  useStaff,
  useCreateStaff,
  useSetStaffStatus,
} from "./expenseService";
