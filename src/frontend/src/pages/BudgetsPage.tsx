import { PageHeader } from "@/components/ui/PageHeader";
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
import { DEMO_BUDGETS } from "@/data/seed";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Pencil,
  PieChart,
  Plus,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

// ─── Constants ───────────────────────────────────────
const CATEGORY_NAMES: Record<string, string> = {
  "1": "Cloud & SaaS",
  "2": "Software Subscriptions",
  "3": "Hardware & Equipment",
  "4": "Office Supplies",
  "5": "Meals & Entertainment",
  "6": "Rent & Utilities",
};

const CATEGORY_ICONS: Record<string, string> = {
  "1": "☁️",
  "2": "📦",
  "3": "💻",
  "4": "✏️",
  "5": "🍽️",
  "6": "🏢",
};

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const CATEGORY_OPTIONS = Object.entries(CATEGORY_NAMES).map(([id, name]) => ({
  id,
  name,
}));

type Budget = (typeof DEMO_BUDGETS)[number];

function formatInr(paisa: number) {
  return `₹${(paisa / 100).toLocaleString("en-IN", {
    maximumFractionDigits: 0,
  })}`;
}

// ─── Budget Card ─────────────────────────────────────
function BudgetCard({
  budget,
  index,
  onEdit,
}: {
  budget: Budget;
  index: number;
  onEdit: (b: Budget) => void;
}) {
  const used = Number(budget.usedAmount);
  const total = Number(budget.amount);
  const pct = total > 0 ? Math.round((used / total) * 100) : 0;
  const displayPct = Math.min(pct, 100);
  const isExceeded = used > total;
  const isWarning = !isExceeded && pct >= 80;
  const remaining = total - used;

  return (
    <motion.div
      data-ocid={`budgets.item.${index + 1}`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
      className="bg-card border border-border rounded-xl p-5 flex flex-col gap-3 hover:border-primary/30 transition-smooth"
    >
      {/* Top row */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <span className="text-xl">
            {CATEGORY_ICONS[budget.categoryId.toString()] ?? "📁"}
          </span>
          <div>
            <h4 className="font-semibold text-sm leading-tight">
              {CATEGORY_NAMES[budget.categoryId.toString()] ?? "Other"}
            </h4>
            <p className="text-xs text-muted-foreground mt-0.5">
              Budget: {formatInr(total)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {isExceeded && (
            <Badge
              variant="outline"
              className="text-chart-4 border-chart-4/30 bg-chart-4/10 text-xs px-1.5 py-0"
            >
              Over
            </Badge>
          )}
          {isWarning && (
            <Badge
              variant="outline"
              className="text-chart-3 border-chart-3/30 bg-chart-3/10 text-xs px-1.5 py-0"
            >
              Warning
            </Badge>
          )}
          <Button
            data-ocid={`budgets.edit_button.${index + 1}`}
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-muted-foreground hover:text-foreground"
            onClick={() => onEdit(budget)}
            aria-label="Edit budget"
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Progress bar */}
      <div>
        <div className="flex justify-between text-xs mb-1.5">
          <span className="text-muted-foreground">{formatInr(used)} used</span>
          <span
            className={cn(
              "font-bold",
              isExceeded
                ? "text-chart-4"
                : isWarning
                  ? "text-chart-3"
                  : "text-chart-2",
            )}
          >
            {pct}%
          </span>
        </div>
        <div className="h-2.5 bg-muted rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${displayPct}%` }}
            transition={{
              duration: 0.7,
              delay: index * 0.07 + 0.2,
              ease: "easeOut",
            }}
            className={cn(
              "h-full rounded-full",
              isExceeded
                ? "bg-chart-4"
                : isWarning
                  ? "bg-chart-3"
                  : "bg-chart-2",
            )}
          />
        </div>
      </div>

      {/* Bottom row */}
      <div className="flex justify-between text-xs">
        {isExceeded ? (
          <span className="text-chart-4 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Over by {formatInr(Math.abs(remaining))}
          </span>
        ) : (
          <span className="text-muted-foreground">
            {formatInr(remaining)} remaining
          </span>
        )}
        <span className="text-muted-foreground">
          {Number(budget.month) === 11 ? "Nov" : ""} {Number(budget.year)}
        </span>
      </div>
    </motion.div>
  );
}

// ─── Add / Edit Dialog ───────────────────────────────
function BudgetDialog({
  open,
  onClose,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  initial: Budget | null;
}) {
  const isEdit = initial !== null;
  const [categoryId, setCategoryId] = useState<string>(
    initial ? initial.categoryId.toString() : "",
  );
  const [amount, setAmount] = useState<string>(
    initial ? String(Number(initial.amount) / 100) : "",
  );

  function handleSave() {
    if (!categoryId || !amount || Number(amount) <= 0) {
      toast.error("Please fill in all fields");
      return;
    }
    toast.success(
      isEdit
        ? `Budget updated for ${CATEGORY_NAMES[categoryId]}`
        : `Budget set for ${CATEGORY_NAMES[categoryId]}`,
    );
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent data-ocid="budgets.dialog" className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Budget" : "Set Budget"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label htmlFor="budget-category" className="text-sm">
              Category
            </Label>
            <Select
              value={categoryId}
              onValueChange={setCategoryId}
              disabled={isEdit}
            >
              <SelectTrigger
                id="budget-category"
                data-ocid="budgets.category_select"
              >
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORY_OPTIONS.map((opt) => (
                  <SelectItem key={opt.id} value={opt.id}>
                    {CATEGORY_ICONS[opt.id]} {opt.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="budget-amount" className="text-sm">
              Monthly Budget (₹)
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
                ₹
              </span>
              <Input
                id="budget-amount"
                data-ocid="budgets.amount_input"
                type="number"
                min={0}
                step={1000}
                className="pl-7"
                placeholder="e.g. 50000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
            {amount && Number(amount) > 0 && (
              <p className="text-xs text-muted-foreground">
                = {formatInr(Number(amount) * 100)} per month
              </p>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            data-ocid="budgets.cancel_button"
            variant="outline"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            data-ocid="budgets.submit_button"
            type="button"
            onClick={handleSave}
          >
            {isEdit ? "Save changes" : "Set budget"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ───────────────────────────────────────
export function BudgetsPage() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Budget | null>(null);
  const [viewMonth, setViewMonth] = useState(11); // November (1-indexed)
  const [viewYear] = useState(2024);

  const exceededCount = DEMO_BUDGETS.filter(
    (b) => Number(b.usedAmount) > Number(b.amount),
  ).length;

  function openAdd() {
    setEditTarget(null);
    setDialogOpen(true);
  }

  function openEdit(b: Budget) {
    setEditTarget(b);
    setDialogOpen(true);
  }

  function prevMonth() {
    setViewMonth((m) => (m === 1 ? 12 : m - 1));
  }

  function nextMonth() {
    setViewMonth((m) => (m === 12 ? 1 : m + 1));
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-6 space-y-6"
      >
        {/* Header */}
        <PageHeader
          data-ocid="budgets.header"
          title="Budget Control"
          description="Monthly budget allocation and real-time usage tracking"
          icon={PieChart}
          actions={
            <Button
              data-ocid="budgets.add_budget_button"
              size="sm"
              className="gap-1.5"
              onClick={openAdd}
            >
              <Plus className="w-3.5 h-3.5" /> Add Budget
            </Button>
          }
        />

        {/* Over-budget warning banner */}
        {exceededCount > 0 && (
          <motion.div
            data-ocid="budgets.warning_banner"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 bg-chart-4/10 border border-chart-4/30 text-chart-4 rounded-lg px-4 py-3"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <p className="text-sm font-medium">
              {exceededCount}{" "}
              {exceededCount === 1 ? "category is" : "categories are"} over
              budget this month. Review and adjust your allocations.
            </p>
          </motion.div>
        )}

        {/* Month selector */}
        <div className="flex items-center gap-2">
          <Button
            data-ocid="budgets.prev_month_button"
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={prevMonth}
            aria-label="Previous month"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <div
            data-ocid="budgets.month_label"
            className="text-sm font-semibold px-3 py-1 bg-muted rounded-md min-w-[130px] text-center"
          >
            {MONTHS[viewMonth - 1]} {viewYear}
          </div>
          <Button
            data-ocid="budgets.next_month_button"
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={nextMonth}
            aria-label="Next month"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
          <span className="text-xs text-muted-foreground ml-2">
            Showing demo data for November 2024
          </span>
        </div>

        {/* Stats summary row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              label: "Total Allocated",
              value: `₹${(
                DEMO_BUDGETS.reduce((s, b) => s + Number(b.amount), 0) / 100
              ).toLocaleString("en-IN")}`,
            },
            {
              label: "Total Used",
              value: `₹${(
                DEMO_BUDGETS.reduce((s, b) => s + Number(b.usedAmount), 0) / 100
              ).toLocaleString("en-IN")}`,
            },
            {
              label: "Categories",
              value: `${DEMO_BUDGETS.length} tracked`,
            },
            {
              label: "Over Budget",
              value: `${exceededCount} exceeded`,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-muted/40 border border-border rounded-lg px-4 py-3"
            >
              <p className="text-xs text-muted-foreground">{stat.label}</p>
              <p className="text-sm font-semibold mt-0.5">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Budget cards grid */}
        <div
          data-ocid="budgets.list"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {DEMO_BUDGETS.map((b, i) => (
            <BudgetCard
              key={b.id.toString()}
              budget={b}
              index={i}
              onEdit={openEdit}
            />
          ))}
        </div>
      </motion.div>

      {/* Dialog */}
      <BudgetDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        initial={editTarget}
      />
    </>
  );
}
