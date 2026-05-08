import { ApprovalAction, ExpenseStatus } from "@/backend";
import { cn } from "@/lib/utils";

type StatusValue = string;

interface StatusBadgeProps {
  status: StatusValue;
  className?: string;
}

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  [ExpenseStatus.Approved]: {
    label: "Approved",
    className: "bg-chart-2/15 text-chart-2 border-chart-2/30",
  },
  [ExpenseStatus.Pending]: {
    label: "Pending",
    className: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  },
  [ExpenseStatus.Rejected]: {
    label: "Rejected",
    className: "bg-chart-4/15 text-chart-4 border-chart-4/30",
  },
  Paid: {
    label: "Paid",
    className: "bg-chart-2/15 text-chart-2 border-chart-2/30",
  },
  Unpaid: {
    label: "Unpaid",
    className: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  },
  Active: {
    label: "Active",
    className: "bg-chart-2/15 text-chart-2 border-chart-2/30",
  },
  Inactive: {
    label: "Inactive",
    className: "bg-muted/50 text-muted-foreground border-border",
  },
  [ApprovalAction.Verified]: {
    label: "Verified",
    className: "bg-chart-1/15 text-chart-1 border-chart-1/30",
  },
  active: {
    label: "Active",
    className: "bg-chart-2/15 text-chart-2 border-chart-2/30",
  },
  inactive: {
    label: "Inactive",
    className: "bg-muted/50 text-muted-foreground border-border",
  },
  exceeded: {
    label: "Exceeded",
    className: "bg-chart-4/15 text-chart-4 border-chart-4/30",
  },
  warning: {
    label: "Warning",
    className: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  },
  healthy: {
    label: "Healthy",
    className: "bg-chart-2/15 text-chart-2 border-chart-2/30",
  },
};

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? {
    label: status,
    className: "bg-muted/50 text-muted-foreground border-border",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border",
        config.className,
        className,
      )}
    >
      {config.label}
    </span>
  );
}
