import { Role } from "@/backend";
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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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
import { Plus, UserCog } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: Role;
  joinedDate: string;
  status: string;
}

const INITIAL_USERS: UserRow[] = [
  {
    id: "1",
    name: "Rahul Gupta",
    email: "rahul.gupta@techwave.in",
    role: Role.CompanyOwner,
    joinedDate: "Jan 12, 2024",
    status: "Active",
  },
  {
    id: "2",
    name: "Arjun Mehta",
    email: "arjun.mehta@techwave.in",
    role: Role.Manager,
    joinedDate: "Feb 3, 2024",
    status: "Active",
  },
  {
    id: "3",
    name: "Anita Joshi",
    email: "anita.joshi@techwave.in",
    role: Role.Accountant,
    joinedDate: "Mar 20, 2024",
    status: "Active",
  },
  {
    id: "4",
    name: "Priya Sharma",
    email: "priya.sharma@techwave.in",
    role: Role.Employee,
    joinedDate: "Apr 1, 2024",
    status: "Active",
  },
  {
    id: "5",
    name: "Vikram Singh",
    email: "vikram.singh@techwave.in",
    role: Role.Employee,
    joinedDate: "Apr 15, 2024",
    status: "Active",
  },
  {
    id: "6",
    name: "Deepak Kumar",
    email: "deepak.kumar@techwave.in",
    role: Role.Employee,
    joinedDate: "Jun 10, 2024",
    status: "Inactive",
  },
];

const ROLE_BADGE: Record<Role, string> = {
  [Role.SuperAdmin]: "bg-chart-4/15 text-chart-4 border-chart-4/30",
  [Role.CompanyOwner]: "bg-chart-1/15 text-chart-1 border-chart-1/30",
  [Role.Manager]: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  [Role.Accountant]: "bg-chart-5/15 text-chart-5 border-chart-5/30",
  [Role.Employee]: "bg-muted/50 text-muted-foreground border-border",
};

const ASSIGNABLE_ROLES = [
  { value: Role.CompanyOwner, label: "Owner" },
  { value: Role.Manager, label: "Manager" },
  { value: Role.Accountant, label: "Accountant" },
  { value: Role.Employee, label: "Employee" },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function UsersPage() {
  const [users, setUsers] = useState(INITIAL_USERS);

  // Invite dialog
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>(Role.Employee);

  // Change role dialog
  const [roleDialog, setRoleDialog] = useState<{
    open: boolean;
    user: UserRow | null;
    newRole: Role;
  }>({ open: false, user: null, newRole: Role.Employee });

  // Remove dialog
  const [removeDialog, setRemoveDialog] = useState<{
    open: boolean;
    user: UserRow | null;
  }>({ open: false, user: null });

  const handleInvite = () => {
    if (!inviteEmail.trim()) {
      toast.error("Please enter an email address");
      return;
    }
    toast.success(`Invitation sent to ${inviteEmail}`);
    setInviteOpen(false);
    setInviteEmail("");
    setInviteRole(Role.Employee);
  };

  const handleChangeRole = () => {
    if (!roleDialog.user) return;
    setUsers((prev) =>
      prev.map((u) =>
        u.id === roleDialog.user!.id ? { ...u, role: roleDialog.newRole } : u,
      ),
    );
    toast.success(
      `${roleDialog.user.name}'s role updated to ${roleDialog.newRole}`,
    );
    setRoleDialog({ open: false, user: null, newRole: Role.Employee });
  };

  const handleRemove = () => {
    if (!removeDialog.user) return;
    setUsers((prev) => prev.filter((u) => u.id !== removeDialog.user!.id));
    toast.success(`${removeDialog.user.name} removed from the team`);
    setRemoveDialog({ open: false, user: null });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 space-y-6"
    >
      <PageHeader
        data-ocid="users.header"
        title="Users & Roles"
        description="Manage team members, roles, and access permissions"
        icon={UserCog}
        actions={
          <Button
            data-ocid="users.invite_button"
            size="sm"
            className="gap-1.5"
            onClick={() => setInviteOpen(true)}
          >
            <Plus className="w-3.5 h-3.5" /> Invite User
          </Button>
        }
      />

      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/30 hover:bg-muted/30">
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Name
                </TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Role
                </TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Joined
                </TableHead>
                <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Status
                </TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u, i) => (
                <TableRow
                  key={u.id}
                  data-ocid={`users.table.row.${i + 1}`}
                  className="hover:bg-muted/20 transition-colors"
                >
                  <TableCell className="py-3">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8 flex-shrink-0">
                        <AvatarFallback className="bg-primary/15 text-primary text-xs font-semibold">
                          {getInitials(u.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="font-medium text-sm truncate">{u.name}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {u.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-3">
                    <span
                      className={`text-xs font-medium px-2 py-0.5 rounded-full border ${ROLE_BADGE[u.role]}`}
                    >
                      {u.role}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 text-sm text-muted-foreground">
                    {u.joinedDate}
                  </TableCell>
                  <TableCell className="py-3">
                    <StatusBadge status={u.status.toLowerCase()} />
                  </TableCell>
                  <TableCell className="py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        data-ocid={`users.change_role_button.${i + 1}`}
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() =>
                          setRoleDialog({
                            open: true,
                            user: u,
                            newRole: u.role,
                          })
                        }
                      >
                        Change Role
                      </Button>
                      <Button
                        data-ocid={`users.remove_button.${i + 1}`}
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => setRemoveDialog({ open: true, user: u })}
                      >
                        Remove
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Invite User Dialog */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent data-ocid="users.invite_dialog">
          <DialogHeader>
            <DialogTitle>Invite Team Member</DialogTitle>
            <DialogDescription>
              Send an invitation email. They'll be prompted to create an
              account.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Email Address</Label>
              <Input
                data-ocid="users.invite_email_input"
                type="email"
                placeholder="colleague@company.com"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Role</Label>
              <Select
                value={inviteRole}
                onValueChange={(v) => setInviteRole(v as Role)}
              >
                <SelectTrigger data-ocid="users.invite_role_select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ASSIGNABLE_ROLES.map((r) => (
                    <SelectItem key={r.value} value={r.value}>
                      {r.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              data-ocid="users.invite_cancel_button"
              variant="outline"
              onClick={() => setInviteOpen(false)}
            >
              Cancel
            </Button>
            <Button
              data-ocid="users.invite_submit_button"
              onClick={handleInvite}
            >
              Send Invitation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Role Dialog */}
      <Dialog
        open={roleDialog.open}
        onOpenChange={(open) => setRoleDialog((d) => ({ ...d, open }))}
      >
        <DialogContent data-ocid="users.change_role_dialog">
          <DialogHeader>
            <DialogTitle>Change Role</DialogTitle>
            <DialogDescription>
              Update the role for{" "}
              <span className="font-semibold text-foreground">
                {roleDialog.user?.name}
              </span>
              .
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5 py-2">
            <Label>New Role</Label>
            <Select
              value={roleDialog.newRole}
              onValueChange={(v) =>
                setRoleDialog((d) => ({ ...d, newRole: v as Role }))
              }
            >
              <SelectTrigger data-ocid="users.change_role_select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {ASSIGNABLE_ROLES.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter>
            <Button
              data-ocid="users.change_role_cancel_button"
              variant="outline"
              onClick={() =>
                setRoleDialog({
                  open: false,
                  user: null,
                  newRole: Role.Employee,
                })
              }
            >
              Cancel
            </Button>
            <Button
              data-ocid="users.change_role_confirm_button"
              onClick={handleChangeRole}
            >
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Remove User Dialog */}
      <AlertDialog
        open={removeDialog.open}
        onOpenChange={(open) => setRemoveDialog((d) => ({ ...d, open }))}
      >
        <AlertDialogContent data-ocid="users.remove_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove Team Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to remove{" "}
              <span className="font-semibold text-foreground">
                {removeDialog.user?.name}
              </span>{" "}
              from the team? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="users.remove_cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="users.remove_confirm_button"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleRemove}
            >
              Remove Member
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
