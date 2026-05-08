import { ApprovalAction, ExpenseStatus, Role } from "@/backend";
import type { Approval, Expense } from "@/backend";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { DEMO_APPROVALS, DEMO_EXPENSES } from "@/data/seed";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/lib/utils";
import { useApproveExpense } from "@/services/approvalService";
import {
  CheckCircle2,
  CircleDot,
  ClipboardCheck,
  Clock,
  MessageSquare,
  ShieldCheck,
  UserCheck,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

// ─── Static maps ────────────────────────────────────────────────────────────

const STAFF_MAP: Record<string, string> = {
  "demo-user-1": "Arjun Mehta",
  "demo-user-2": "Rahul Gupta",
  "demo-user-3": "Priya Sharma",
};

const CATEGORY_MAP: Record<string, string> = {
  "1": "Cloud / SaaS",
  "2": "Software",
  "3": "Hardware",
  "4": "Office Supplies",
  "5": "Meals",
  "6": "Rent",
  "7": "Travel",
};

const VENDOR_MAP: Record<string, string> = {
  "1": "Amazon Business",
  "2": "Airtel Business",
  "3": "Zomato Business",
  "4": "Dell Technologies",
  "5": "MakeMyTrip Corporate",
};

function formatAmount(amount: bigint): string {
  return `\u20b9${(Number(amount) / 100).toLocaleString("en-IN", { minimumFractionDigits: 0 })}`;
}

function formatDate(ts: bigint): string {
  return new Date(Number(ts)).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

// ─── Approval timeline ──────────────────────────────────────────────────────

interface TimelineStep {
  label: string;
  actor?: string;
  date?: string;
  comment?: string;
  status: "done" | "active" | "pending" | "rejected";
  Icon: React.ElementType;
}

function ApprovalTimeline({
  expense,
  approvals,
}: {
  expense: Expense;
  approvals: Approval[];
}) {
  const expApprovals = approvals.filter((a) => a.expenseId === expense.id);
  const managerApproval = expApprovals.find((a) => a.role === Role.Manager);
  const accountantApproval = expApprovals.find(
    (a) => a.role === Role.Accountant,
  );

  const steps: TimelineStep[] = [
    {
      label: "Submitted",
      actor: STAFF_MAP[String(expense.userId)] ?? "Team Member",
      date: formatDate(expense.createdAt),
      status: "done",
      Icon: CircleDot,
    },
    {
      label: "Manager Review",
      actor: managerApproval ? "Arjun Mehta (Manager)" : undefined,
      date: managerApproval ? formatDate(managerApproval.createdAt) : undefined,
      comment: managerApproval?.comment ?? undefined,
      status: managerApproval
        ? managerApproval.action === ApprovalAction.Rejected
          ? "rejected"
          : "done"
        : expense.status === ExpenseStatus.Pending
          ? "active"
          : "pending",
      Icon: UserCheck,
    },
    {
      label: "Accountant Verification",
      actor: accountantApproval ? "Anita Joshi (Accountant)" : undefined,
      date: accountantApproval
        ? formatDate(accountantApproval.createdAt)
        : undefined,
      comment: accountantApproval?.comment ?? undefined,
      status: accountantApproval
        ? "done"
        : managerApproval?.action === ApprovalAction.Approved
          ? "active"
          : "pending",
      Icon: ShieldCheck,
    },
  ];

  return (
    <div className="relative pl-6 space-y-0">
      {steps.map((step, idx) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static steps array with stable order
        <div key={idx} className="relative flex gap-3 pb-5 last:pb-0">
          {idx < steps.length - 1 && (
            <span
              className={cn(
                "absolute left-[10px] top-7 bottom-0 w-px",
                step.status === "done" ? "bg-chart-2/50" : "bg-border",
              )}
            />
          )}
          <div
            className={cn(
              "relative z-10 flex items-center justify-center w-5 h-5 rounded-full shrink-0 mt-0.5",
              step.status === "done" && "bg-chart-2 text-white",
              step.status === "active" &&
                "bg-primary text-primary-foreground ring-2 ring-primary/30",
              step.status === "rejected" && "bg-chart-4 text-white",
              step.status === "pending" &&
                "bg-muted border-2 border-border text-muted-foreground",
            )}
          >
            <step.Icon className="w-2.5 h-2.5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className={cn(
                  "text-sm font-medium",
                  step.status === "pending"
                    ? "text-muted-foreground"
                    : "text-foreground",
                )}
              >
                {step.label}
              </span>
              {step.status === "rejected" && (
                <span className="text-xs bg-chart-4/15 text-chart-4 border border-chart-4/30 rounded-full px-2 py-0.5">
                  Rejected
                </span>
              )}
              {step.status === "active" && (
                <span className="text-xs bg-primary/10 text-primary border border-primary/20 rounded-full px-2 py-0.5 animate-pulse">
                  Awaiting
                </span>
              )}
            </div>
            {step.actor && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {step.actor}
                {step.date ? ` \u00b7 ${step.date}` : ""}
              </p>
            )}
            {step.comment && (
              <div className="mt-1.5 flex items-start gap-1.5">
                <MessageSquare className="w-3 h-3 text-muted-foreground mt-0.5 shrink-0" />
                <p className="text-xs text-muted-foreground italic">
                  \u201c{step.comment}\u201d
                </p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Expense card ────────────────────────────────────────────────────────────

interface ExpenseCardProps {
  expense: Expense;
  approvals: Approval[];
  index: number;
  canApprove: boolean;
  canVerify: boolean;
  onApprove: (e: Expense) => void;
  onReject: (e: Expense) => void;
  onVerify: (e: Expense) => void;
}

function ExpenseCard({
  expense,
  approvals,
  index,
  canApprove,
  canVerify,
  onApprove,
  onReject,
  onVerify,
}: ExpenseCardProps) {
  const [expanded, setExpanded] = useState(false);
  const expApprovals = approvals.filter((a) => a.expenseId === expense.id);
  const managerApproval = expApprovals.find((a) => a.role === Role.Manager);
  const accountantApproval = expApprovals.find(
    (a) => a.role === Role.Accountant,
  );
  const isVerified = !!accountantApproval;
  const isApprovedByManager =
    managerApproval?.action === ApprovalAction.Approved;
  const rejectionReason = expApprovals.find(
    (a) => a.action === ApprovalAction.Rejected,
  )?.comment;

  const displayStatus = isVerified ? ApprovalAction.Verified : expense.status;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      data-ocid={`approvals.item.${index + 1}`}
      className="bg-card border border-border rounded-xl overflow-hidden hover:border-border/80 transition-colors"
    >
      <div className="p-4 flex flex-col sm:flex-row sm:items-start gap-3">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <span className="text-sm font-semibold text-primary">
              {(STAFF_MAP[String(expense.userId)] ?? "T").charAt(0)}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground truncate">
              {STAFF_MAP[String(expense.userId)] ?? "Team Member"}
            </p>
            <p className="text-xs text-muted-foreground">
              {CATEGORY_MAP[expense.categoryId.toString()] ?? "Other"} \u00b7{" "}
              {VENDOR_MAP[expense.vendorId?.toString() ?? ""] ?? "\u2014"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <p className="text-base font-mono font-bold text-foreground">
              {formatAmount(expense.amount)}
            </p>
            <p className="text-xs text-muted-foreground">
              {expense.paymentMode} \u00b7 {formatDate(expense.date)}
            </p>
          </div>
          <StatusBadge status={displayStatus} />
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {canApprove && expense.status === ExpenseStatus.Pending && (
            <>
              <Button
                type="button"
                data-ocid={`approvals.approve_button.${index + 1}`}
                size="sm"
                className="h-8 text-xs gap-1.5"
                onClick={() => onApprove(expense)}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Approve
              </Button>
              <Button
                type="button"
                data-ocid={`approvals.reject_button.${index + 1}`}
                size="sm"
                variant="outline"
                className="h-8 text-xs gap-1.5 border-chart-4/40 text-chart-4 hover:bg-chart-4/10"
                onClick={() => onReject(expense)}
              >
                <XCircle className="w-3.5 h-3.5" />
                Reject
              </Button>
            </>
          )}
          {canVerify && isApprovedByManager && !isVerified && (
            <Button
              type="button"
              data-ocid={`approvals.verify_button.${index + 1}`}
              size="sm"
              variant="outline"
              className="h-8 text-xs gap-1.5 border-chart-1/40 text-chart-1 hover:bg-chart-1/10"
              onClick={() => onVerify(expense)}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              Verify
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-8 text-xs text-muted-foreground"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? "Collapse timeline" : "Expand timeline"}
          >
            {expanded ? "Hide" : "Timeline"}
          </Button>
        </div>
      </div>

      {expense.notes && (
        <div className="px-4 pb-3 flex items-start gap-1.5">
          <MessageSquare className="w-3.5 h-3.5 text-muted-foreground mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground">{expense.notes}</p>
        </div>
      )}

      {expense.status === ExpenseStatus.Rejected && rejectionReason && (
        <div className="px-4 pb-3">
          <div className="inline-flex items-center gap-1.5 bg-chart-4/10 border border-chart-4/20 rounded-lg px-3 py-1.5">
            <XCircle className="w-3.5 h-3.5 text-chart-4 shrink-0" />
            <p className="text-xs text-chart-4">
              <span className="font-medium">Reason:</span> {rejectionReason}
            </p>
          </div>
        </div>
      )}

      {expense.status === ExpenseStatus.Approved && managerApproval && (
        <div className="px-4 pb-3">
          <div className="inline-flex items-center gap-1.5 bg-chart-2/10 border border-chart-2/20 rounded-lg px-3 py-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-chart-2 shrink-0" />
            <p className="text-xs text-chart-2">
              Approved by Arjun Mehta \u00b7{" "}
              {formatDate(managerApproval.createdAt)}
              {managerApproval.comment
                ? ` \u2014 \u201c${managerApproval.comment}\u201d`
                : ""}
            </p>
          </div>
        </div>
      )}

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-2 border-t border-border bg-muted/20">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                Approval Chain
              </p>
              <ApprovalTimeline expense={expense} approvals={approvals} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Action dialog ───────────────────────────────────────────────────────────

type ActionType = "approve" | "reject" | "verify";

interface ActionDialogProps {
  open: boolean;
  actionType: ActionType | null;
  expense: Expense | null;
  onClose: () => void;
  onConfirm: (comment: string) => void;
  isPending: boolean;
}

const ACTION_CONFIG = {
  approve: {
    title: "Approve Expense",
    description: "Add an optional comment before approving this expense.",
    label: "Comment (optional)",
    placeholder: "e.g. Approved for Q4 tech budget",
    required: false,
    confirmLabel: "Approve",
    confirmClass: "bg-chart-2 hover:bg-chart-2/90 text-white",
  },
  reject: {
    title: "Reject Expense",
    description:
      "Provide a reason for rejecting this expense. This will be visible to the submitter.",
    label: "Rejection Reason (required)",
    placeholder: "e.g. Exceeds travel budget limit",
    required: true,
    confirmLabel: "Reject",
    confirmClass: "bg-chart-4 hover:bg-chart-4/90 text-white",
  },
  verify: {
    title: "Verify Payment",
    description: "Confirm that payment has been verified and processed.",
    label: "Verification Note (optional)",
    placeholder: "e.g. Payment verified against bank statement",
    required: false,
    confirmLabel: "Mark Verified",
    confirmClass: "bg-chart-1 hover:bg-chart-1/90 text-white",
  },
} as const;

function ActionDialog({
  open,
  actionType,
  expense,
  onClose,
  onConfirm,
  isPending,
}: ActionDialogProps) {
  const [comment, setComment] = useState("");
  const cfg = actionType ? ACTION_CONFIG[actionType] : null;
  const canSubmit = !cfg?.required || comment.trim().length > 0;

  function handleConfirm() {
    if (!canSubmit) return;
    onConfirm(comment.trim());
    setComment("");
  }

  function handleClose() {
    setComment("");
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent data-ocid="approvals.dialog" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{cfg?.title}</DialogTitle>
          <DialogDescription>{cfg?.description}</DialogDescription>
        </DialogHeader>

        {expense && (
          <div className="bg-muted/40 rounded-lg p-3 space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Employee</span>
              <span className="font-medium">
                {STAFF_MAP[String(expense.userId)] ?? "Team Member"}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-mono font-bold">
                {formatAmount(expense.amount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Category</span>
              <span>
                {CATEGORY_MAP[expense.categoryId.toString()] ?? "Other"}
              </span>
            </div>
            {expense.notes && (
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground shrink-0">Notes</span>
                <span className="text-right truncate">{expense.notes}</span>
              </div>
            )}
          </div>
        )}

        <div className="space-y-1.5">
          <Label htmlFor="action-comment">{cfg?.label}</Label>
          <Textarea
            id="action-comment"
            data-ocid="approvals.comment_input"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={cfg?.placeholder}
            rows={3}
            className="resize-none"
          />
          {cfg?.required && comment.trim().length === 0 && (
            <p
              data-ocid="approvals.comment_input.field_error"
              className="text-xs text-chart-4"
            >
              A reason is required to reject this expense.
            </p>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={handleClose}
            data-ocid="approvals.cancel_button"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!canSubmit || isPending}
            onClick={handleConfirm}
            data-ocid="approvals.confirm_button"
            className={cfg?.confirmClass}
          >
            {isPending ? "Processing\u2026" : cfg?.confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export function ApprovalsPage() {
  const { role, user } = useAuth();
  const approveExpense = useApproveExpense();

  const [expenses, setExpenses] = useState<Expense[]>(DEMO_EXPENSES);
  const [approvals, setApprovals] = useState<Approval[]>(DEMO_APPROVALS);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionType, setActionType] = useState<ActionType | null>(null);
  const [targetExpense, setTargetExpense] = useState<Expense | null>(null);

  const isEmployee = role === Role.Employee;
  const isAccountant = role === Role.Accountant;
  const canApprove = [
    Role.Manager,
    Role.CompanyOwner,
    Role.SuperAdmin,
  ].includes(role);
  const canVerify = [
    Role.Accountant,
    Role.CompanyOwner,
    Role.SuperAdmin,
  ].includes(role);

  const visibleExpenses = isEmployee
    ? expenses.filter((e) => String(e.userId) === (user?.id ?? ""))
    : expenses;

  const pendingExpenses = visibleExpenses.filter(
    (e) => e.status === ExpenseStatus.Pending,
  );
  const approvedExpenses = visibleExpenses.filter(
    (e) => e.status === ExpenseStatus.Approved,
  );
  const rejectedExpenses = visibleExpenses.filter(
    (e) => e.status === ExpenseStatus.Rejected,
  );

  function openDialog(type: ActionType, expense: Expense) {
    setActionType(type);
    setTargetExpense(expense);
    setDialogOpen(true);
  }

  function closeDialog() {
    setDialogOpen(false);
    setTargetExpense(null);
    setActionType(null);
  }

  function handleConfirm(comment: string) {
    if (!targetExpense || !actionType) return;

    const action =
      actionType === "approve"
        ? ApprovalAction.Approved
        : actionType === "reject"
          ? ApprovalAction.Rejected
          : ApprovalAction.Verified;

    const newApproval: Approval = {
      id: BigInt(approvals.length + 100),
      expenseId: targetExpense.id,
      actorId: targetExpense.userId,
      role,
      action,
      comment,
      createdAt: BigInt(Date.now()),
    };

    setApprovals((prev) => [...prev, newApproval]);

    if (actionType !== "verify") {
      const newStatus =
        actionType === "approve"
          ? ExpenseStatus.Approved
          : ExpenseStatus.Rejected;
      setExpenses((prev) =>
        prev.map((e) =>
          e.id === targetExpense.id ? { ...e, status: newStatus } : e,
        ),
      );
    }

    approveExpense.mutate(
      {
        expenseId: targetExpense.id,
        companyId: targetExpense.companyId,
        action,
        comment,
      },
      {
        onError: () => {
          setApprovals((prev) => prev.filter((a) => a.id !== newApproval.id));
          setExpenses(DEMO_EXPENSES);
          toast.error("Action failed \u2014 please try again");
        },
      },
    );

    const labels: Record<ActionType, string> = {
      approve: "Expense approved successfully",
      reject: "Expense rejected",
      verify: "Payment marked as verified",
    };
    toast.success(labels[actionType]);
    closeDialog();
  }

  function TabBadge({ count }: { count: number }) {
    if (count === 0) return null;
    return (
      <Badge
        variant="secondary"
        className="ml-1.5 h-5 min-w-5 text-xs px-1.5 rounded-full"
      >
        {count}
      </Badge>
    );
  }

  function ExpenseList({
    items,
    emptyTitle,
    emptyDesc,
  }: {
    items: Expense[];
    emptyTitle: string;
    emptyDesc: string;
  }) {
    if (items.length === 0) {
      return (
        <EmptyState
          icon={ClipboardCheck}
          title={emptyTitle}
          description={emptyDesc}
          data-ocid="approvals.empty_state"
          className="rounded-xl border border-border bg-card"
        />
      );
    }
    return (
      <div className="space-y-3">
        {items.map((expense, idx) => (
          <ExpenseCard
            key={expense.id.toString()}
            expense={expense}
            approvals={approvals}
            index={idx}
            canApprove={canApprove}
            canVerify={canVerify}
            onApprove={(e) => openDialog("approve", e)}
            onReject={(e) => openDialog("reject", e)}
            onVerify={(e) => openDialog("verify", e)}
          />
        ))}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="p-6 max-w-5xl mx-auto space-y-6"
    >
      <PageHeader
        data-ocid="approvals.header"
        title="Approval Workflow"
        description={
          isEmployee
            ? "Track your submitted expenses and their approval status"
            : `${pendingExpenses.length} pending approval${
                pendingExpenses.length !== 1 ? "s" : ""
              } awaiting action`
        }
        icon={CheckCircle2}
        actions={
          !isEmployee && pendingExpenses.length > 0 ? (
            <Badge
              data-ocid="approvals.pending_count_badge"
              className="bg-chart-3/15 text-chart-3 border border-chart-3/30 text-sm"
            >
              <Clock className="w-3.5 h-3.5 mr-1" />
              {pendingExpenses.length} Pending
            </Badge>
          ) : undefined
        }
      />

      {isEmployee && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary/5 border border-primary/20 rounded-lg px-4 py-3 text-sm text-muted-foreground"
        >
          <span className="font-medium text-foreground">Read-only view:</span>{" "}
          You can see the approval status of your submitted expenses below.
        </motion.div>
      )}

      {isAccountant && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-chart-1/5 border border-chart-1/20 rounded-lg px-4 py-3 text-sm text-muted-foreground"
        >
          <span className="font-medium text-foreground">Accountant view:</span>{" "}
          You can verify payments on manager-approved expenses.
        </motion.div>
      )}

      <Tabs defaultValue="pending" data-ocid="approvals.tabs">
        <TabsList className="h-10 bg-muted/50 rounded-xl p-1 gap-0.5">
          <TabsTrigger
            value="pending"
            data-ocid="approvals.tab.pending"
            className="rounded-lg text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm"
          >
            <Clock className="w-3.5 h-3.5 mr-1.5" />
            Pending
            <TabBadge count={pendingExpenses.length} />
          </TabsTrigger>
          <TabsTrigger
            value="approved"
            data-ocid="approvals.tab.approved"
            className="rounded-lg text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm"
          >
            <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
            Approved
            <TabBadge count={approvedExpenses.length} />
          </TabsTrigger>
          <TabsTrigger
            value="rejected"
            data-ocid="approvals.tab.rejected"
            className="rounded-lg text-sm data-[state=active]:bg-background data-[state=active]:shadow-sm"
          >
            <XCircle className="w-3.5 h-3.5 mr-1.5" />
            Rejected
            <TabBadge count={rejectedExpenses.length} />
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          <ExpenseList
            items={pendingExpenses}
            emptyTitle="No pending approvals \u2014 all caught up!"
            emptyDesc="All expenses have been reviewed. Check back when new submissions arrive."
          />
        </TabsContent>

        <TabsContent value="approved" className="mt-4">
          <ExpenseList
            items={approvedExpenses}
            emptyTitle="No approved expenses yet"
            emptyDesc="Approved expenses will appear here once managers have reviewed them."
          />
        </TabsContent>

        <TabsContent value="rejected" className="mt-4">
          <ExpenseList
            items={rejectedExpenses}
            emptyTitle="No rejected expenses"
            emptyDesc="Rejected expenses with their rejection reasons will appear here."
          />
        </TabsContent>
      </Tabs>

      <ActionDialog
        open={dialogOpen}
        actionType={actionType}
        expense={targetExpense}
        onClose={closeDialog}
        onConfirm={handleConfirm}
        isPending={approveExpense.isPending}
      />
    </motion.div>
  );
}
