import { StaffStatus } from "@/backend";
import type { Staff } from "@/backend";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DEMO_BRANCHES, DEMO_STAFF } from "@/data/seed";
import { useCreateStaff, useSetStaffStatus } from "@/services/salaryService";
import type { CompanyId } from "@/types";
import { Edit2, Plus, Search, UserCheck, UserMinus, Users } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

const DEMO_COMPANY_ID: CompanyId = BigInt(1);

const BRANCH_MAP = Object.fromEntries(
  DEMO_BRANCHES.map((b) => [b.id.toString(), b.name]),
);

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

type StatusFilter = "All" | "Active" | "Inactive";

interface StaffForm {
  name: string;
  email: string;
  designation: string;
  baseSalary: string;
  branchId: string;
}

const EMPTY_FORM: StaffForm = {
  name: "",
  email: "",
  designation: "",
  baseSalary: "",
  branchId: "",
};

interface EditForm {
  designation: string;
  baseSalary: string;
  branchId: string;
  status: "Active" | "Inactive";
}

export function StaffPage() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  // Local optimistic staff list
  const [localStaff, setLocalStaff] = useState<Staff[]>(DEMO_STAFF as Staff[]);
  const [showAdd, setShowAdd] = useState(false);
  const [editTarget, setEditTarget] = useState<Staff | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<Staff | null>(null);
  const [addForm, setAddForm] = useState<StaffForm>(EMPTY_FORM);
  const [editForm, setEditForm] = useState<EditForm>({
    designation: "",
    baseSalary: "",
    branchId: "",
    status: "Active",
  });

  const createStaff = useCreateStaff();
  const setStaffStatus = useSetStaffStatus();

  // Filtered list
  const filtered = useMemo(() => {
    return localStaff.filter((s) => {
      const matchSearch =
        !search ||
        s.name.toLowerCase().includes(search.toLowerCase()) ||
        s.email.toLowerCase().includes(search.toLowerCase()) ||
        s.designation.toLowerCase().includes(search.toLowerCase());
      const matchStatus =
        statusFilter === "All" ||
        (statusFilter === "Active" && s.status === StaffStatus.Active) ||
        (statusFilter === "Inactive" && s.status === StaffStatus.Inactive);
      return matchSearch && matchStatus;
    });
  }, [localStaff, search, statusFilter]);

  const activeCount = localStaff.filter(
    (s) => s.status === StaffStatus.Active,
  ).length;
  const inactiveCount = localStaff.length - activeCount;

  function openEdit(s: Staff) {
    setEditTarget(s);
    setEditForm({
      designation: s.designation,
      baseSalary: (Number(s.baseSalary) / 100).toString(),
      branchId: s.branchId?.toString() ?? "",
      status: s.status === StaffStatus.Active ? "Active" : "Inactive",
    });
  }

  function handleAddSubmit(e: React.FormEvent) {
    e.preventDefault();
    const salaryPaise = BigInt(Math.round(Number(addForm.baseSalary) * 100));
    const newStaff: Staff = {
      id: BigInt(Date.now()),
      name: addForm.name,
      email: addForm.email,
      designation: addForm.designation,
      baseSalary: salaryPaise,
      companyId: DEMO_COMPANY_ID,
      branchId: addForm.branchId ? BigInt(addForm.branchId) : undefined,
      status: StaffStatus.Active,
    } as Staff;
    setLocalStaff((prev) => [newStaff, ...prev]);
    createStaff.mutate(
      {
        companyId: DEMO_COMPANY_ID,
        name: addForm.name,
        email: addForm.email,
        designation: addForm.designation,
        baseSalary: salaryPaise,
        branchId: addForm.branchId ? BigInt(addForm.branchId) : null,
      },
      {
        onSuccess: () => toast.success(`${addForm.name} added successfully`),
        onError: (err) => toast.error(err.message ?? "Failed to add staff"),
      },
    );
    setShowAdd(false);
    setAddForm(EMPTY_FORM);
  }

  function handleEditSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    const salaryPaise = BigInt(Math.round(Number(editForm.baseSalary) * 100));
    setLocalStaff((prev) =>
      prev.map((s) =>
        s.id === editTarget.id
          ? {
              ...s,
              designation: editForm.designation,
              baseSalary: salaryPaise,
              branchId: editForm.branchId
                ? BigInt(editForm.branchId)
                : undefined,
              status:
                editForm.status === "Active"
                  ? StaffStatus.Active
                  : StaffStatus.Inactive,
            }
          : s,
      ),
    );
    if (
      editTarget.status !==
      (editForm.status === "Active" ? StaffStatus.Active : StaffStatus.Inactive)
    ) {
      setStaffStatus.mutate(
        {
          id: editTarget.id,
          companyId: DEMO_COMPANY_ID,
          status:
            editForm.status === "Active"
              ? StaffStatus.Active
              : StaffStatus.Inactive,
        },
        {
          onSuccess: () => toast.success("Staff updated successfully"),
          onError: (err) => toast.error(err.message ?? "Update failed"),
        },
      );
    } else {
      toast.success("Staff updated successfully");
    }
    setEditTarget(null);
  }

  function handleDeactivateConfirm() {
    if (!deactivateTarget) return;
    setLocalStaff((prev) =>
      prev.map((s) =>
        s.id === deactivateTarget.id
          ? { ...s, status: StaffStatus.Inactive }
          : s,
      ),
    );
    setStaffStatus.mutate(
      {
        id: deactivateTarget.id,
        companyId: DEMO_COMPANY_ID,
        status: StaffStatus.Inactive,
      },
      {
        onSuccess: () =>
          toast.success(`${deactivateTarget.name} has been deactivated`),
        onError: (err) => toast.error(err.message ?? "Failed to update status"),
      },
    );
    setDeactivateTarget(null);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6"
    >
      <PageHeader
        data-ocid="staff.header"
        title="Staff Management"
        description={`${localStaff.length} total employees · ${activeCount} active · ${inactiveCount} inactive`}
        icon={Users}
        actions={
          <Button
            data-ocid="staff.add_button"
            size="sm"
            className="gap-1.5"
            onClick={() => setShowAdd(true)}
          >
            <Plus className="w-3.5 h-3.5" /> Add Staff
          </Button>
        }
      />

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="flex flex-col sm:flex-row gap-3"
      >
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            data-ocid="staff.search_input"
            placeholder="Search staff..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-8 text-sm"
          />
        </div>
        <div
          data-ocid="staff.status_filter"
          className="flex items-center rounded-lg border border-border bg-card p-0.5 gap-0.5"
        >
          {(["All", "Active", "Inactive"] as StatusFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              data-ocid={`staff.filter.${f.toLowerCase()}`}
              onClick={() => setStatusFilter(f)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all duration-150 ${
                statusFilter === f
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {f}
              {f === "Active" && (
                <Badge
                  variant="secondary"
                  className="ml-1.5 h-4 px-1 text-[10px]"
                >
                  {activeCount}
                </Badge>
              )}
              {f === "Inactive" && inactiveCount > 0 && (
                <Badge
                  variant="secondary"
                  className="ml-1.5 h-4 px-1 text-[10px]"
                >
                  {inactiveCount}
                </Badge>
              )}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden">
        {filtered.length === 0 && localStaff.length === 0 ? (
          <EmptyState
            data-ocid="staff.empty_state"
            icon={Users}
            title="No staff members yet"
            description="Add your first staff member to get started with payroll and expense management."
            action={{
              label: "Add your first staff member",
              onClick: () => setShowAdd(true),
            }}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            data-ocid="staff.empty_state"
            icon={Search}
            title="No results found"
            description="Try adjusting your search or filter criteria."
          />
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/20 hover:bg-muted/20">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground h-10">
                    Employee
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Designation
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Branch
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Base Salary
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <AnimatePresence>
                  {filtered.map((s, idx) => (
                    <motion.tr
                      key={s.id.toString()}
                      data-ocid={`staff.table.row.${idx + 1}`}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 12 }}
                      transition={{ duration: 0.22, delay: idx * 0.05 }}
                      className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                    >
                      <TableCell className="py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="bg-primary/15 text-primary text-xs font-semibold">
                              {getInitials(s.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="font-medium text-sm text-foreground truncate">
                              {s.name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {s.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-3 text-sm text-muted-foreground">
                        {s.designation}
                      </TableCell>
                      <TableCell className="py-3 text-sm text-muted-foreground">
                        {s.branchId
                          ? (BRANCH_MAP[s.branchId.toString()] ?? "—")
                          : "—"}
                      </TableCell>
                      <TableCell className="py-3 text-sm text-right tabular-nums font-medium">
                        ₹{(Number(s.baseSalary) / 100).toLocaleString("en-IN")}
                      </TableCell>
                      <TableCell className="py-3">
                        <StatusBadge status={s.status} />
                      </TableCell>
                      <TableCell className="py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            data-ocid={`staff.edit_button.${idx + 1}`}
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0"
                            onClick={() => openEdit(s)}
                            aria-label="Edit staff"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Button>
                          {s.status === StaffStatus.Active && (
                            <Button
                              data-ocid={`staff.deactivate_button.${idx + 1}`}
                              size="sm"
                              variant="ghost"
                              className="h-7 w-7 p-0 text-chart-4 hover:text-chart-4 hover:bg-chart-4/10"
                              onClick={() => setDeactivateTarget(s)}
                              aria-label="Deactivate staff"
                            >
                              <UserMinus className="w-3.5 h-3.5" />
                            </Button>
                          )}
                          {s.status === StaffStatus.Inactive && (
                            <Button
                              data-ocid={`staff.activate_button.${idx + 1}`}
                              size="sm"
                              variant="ghost"
                              className="h-7 w-7 p-0 text-chart-2 hover:text-chart-2 hover:bg-chart-2/10"
                              onClick={() => {
                                setLocalStaff((prev) =>
                                  prev.map((m) =>
                                    m.id === s.id
                                      ? { ...m, status: StaffStatus.Active }
                                      : m,
                                  ),
                                );
                                setStaffStatus.mutate(
                                  {
                                    id: s.id,
                                    companyId: DEMO_COMPANY_ID,
                                    status: StaffStatus.Active,
                                  },
                                  {
                                    onSuccess: () =>
                                      toast.success(
                                        `${s.name} has been reactivated`,
                                      ),
                                    onError: (err) =>
                                      toast.error(
                                        err.message ??
                                          "Failed to update status",
                                      ),
                                  },
                                );
                              }}
                              aria-label="Reactivate staff"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Add Staff Dialog */}
      <Dialog open={showAdd} onOpenChange={setShowAdd}>
        <DialogContent data-ocid="staff.add_dialog" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Add Staff Member</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="add-name">Full Name</Label>
                <Input
                  data-ocid="staff.add.name_input"
                  id="add-name"
                  placeholder="Priya Sharma"
                  value={addForm.name}
                  onChange={(e) =>
                    setAddForm((f) => ({ ...f, name: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="add-email">Email Address</Label>
                <Input
                  data-ocid="staff.add.email_input"
                  id="add-email"
                  type="email"
                  placeholder="priya@company.in"
                  value={addForm.email}
                  onChange={(e) =>
                    setAddForm((f) => ({ ...f, email: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="add-designation">Designation</Label>
                <Input
                  data-ocid="staff.add.designation_input"
                  id="add-designation"
                  placeholder="Senior Developer"
                  value={addForm.designation}
                  onChange={(e) =>
                    setAddForm((f) => ({ ...f, designation: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="add-salary">Base Salary (₹/mo)</Label>
                <Input
                  data-ocid="staff.add.salary_input"
                  id="add-salary"
                  type="number"
                  min="0"
                  placeholder="75000"
                  value={addForm.baseSalary}
                  onChange={(e) =>
                    setAddForm((f) => ({ ...f, baseSalary: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="add-branch">Branch</Label>
                <Select
                  value={addForm.branchId}
                  onValueChange={(v) =>
                    setAddForm((f) => ({ ...f, branchId: v }))
                  }
                >
                  <SelectTrigger
                    data-ocid="staff.add.branch_select"
                    id="add-branch"
                  >
                    <SelectValue placeholder="Select branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEMO_BRANCHES.map((b) => (
                      <SelectItem key={b.id.toString()} value={b.id.toString()}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                data-ocid="staff.add.cancel_button"
                type="button"
                variant="outline"
                onClick={() => {
                  setShowAdd(false);
                  setAddForm(EMPTY_FORM);
                }}
              >
                Cancel
              </Button>
              <Button
                data-ocid="staff.add.submit_button"
                type="submit"
                disabled={createStaff.isPending}
              >
                Add Staff
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Staff Dialog */}
      <Dialog
        open={!!editTarget}
        onOpenChange={(o) => !o && setEditTarget(null)}
      >
        <DialogContent data-ocid="staff.edit_dialog" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">
              Edit — {editTarget?.name}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="edit-designation">Designation</Label>
                <Input
                  data-ocid="staff.edit.designation_input"
                  id="edit-designation"
                  value={editForm.designation}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, designation: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-salary">Base Salary (₹/mo)</Label>
                <Input
                  data-ocid="staff.edit.salary_input"
                  id="edit-salary"
                  type="number"
                  min="0"
                  value={editForm.baseSalary}
                  onChange={(e) =>
                    setEditForm((f) => ({ ...f, baseSalary: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="edit-branch">Branch</Label>
                <Select
                  value={editForm.branchId}
                  onValueChange={(v) =>
                    setEditForm((f) => ({ ...f, branchId: v }))
                  }
                >
                  <SelectTrigger
                    data-ocid="staff.edit.branch_select"
                    id="edit-branch"
                  >
                    <SelectValue placeholder="No branch" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEMO_BRANCHES.map((b) => (
                      <SelectItem key={b.id.toString()} value={b.id.toString()}>
                        {b.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2 space-y-1.5">
                <Label htmlFor="edit-status">Status</Label>
                <Select
                  value={editForm.status}
                  onValueChange={(v) =>
                    setEditForm((f) => ({
                      ...f,
                      status: v as "Active" | "Inactive",
                    }))
                  }
                >
                  <SelectTrigger
                    data-ocid="staff.edit.status_select"
                    id="edit-status"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="Inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                data-ocid="staff.edit.cancel_button"
                type="button"
                variant="outline"
                onClick={() => setEditTarget(null)}
              >
                Cancel
              </Button>
              <Button
                data-ocid="staff.edit.save_button"
                type="submit"
                disabled={setStaffStatus.isPending}
              >
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Deactivate Confirmation */}
      <AlertDialog
        open={!!deactivateTarget}
        onOpenChange={(o) => !o && setDeactivateTarget(null)}
      >
        <AlertDialogContent data-ocid="staff.deactivate_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Deactivate Staff Member?</AlertDialogTitle>
            <AlertDialogDescription>
              {deactivateTarget?.name} will be marked as Inactive and removed
              from active payroll. You can reactivate them at any time.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="staff.deactivate.cancel_button"
              onClick={() => setDeactivateTarget(null)}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="staff.deactivate.confirm_button"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDeactivateConfirm}
            >
              Deactivate
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
