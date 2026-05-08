import { ExpenseStatus, PaymentMode } from "@/backend";
import type { Expense } from "@/backend";
import { DataTable } from "@/components/ui/DataTable";
import { FilterBar } from "@/components/ui/FilterBar";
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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DEMO_BRANCHES,
  DEMO_EXPENSES,
  DEMO_STAFF,
  DEMO_VENDORS,
} from "@/data/seed";
import { Link } from "@tanstack/react-router";
import {
  Building2,
  Calendar,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Download,
  FileText,
  Plus,
  Receipt,
  Tag,
  Trash2,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const PAGE_SIZE = 10;

const CATEGORY_MAP: Record<string, string> = {
  "1": "Cloud / SaaS",
  "2": "Software",
  "3": "Hardware",
  "4": "Office Supplies",
  "5": "Meals",
  "6": "Rent",
  "7": "Travel",
};

const VENDOR_MAP = Object.fromEntries(
  DEMO_VENDORS.map((v) => [v.id.toString(), v.name]),
);
const BRANCH_MAP = Object.fromEntries(
  DEMO_BRANCHES.map((b) => [b.id.toString(), b.name]),
);
const STAFF_MAP = Object.fromEntries(
  DEMO_STAFF.map((s) => [s.id.toString(), s.name]),
);

function formatAmount(amount: bigint) {
  return `\u20b9${(Number(amount) / 100).toLocaleString("en-IN", { minimumFractionDigits: 2 })}`;
}

function formatDate(ts: bigint) {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-md bg-muted/50 flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-4 h-4 text-muted-foreground" />
      </div>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium text-foreground">{value}</p>
      </div>
    </div>
  );
}

export function ExpensesPage() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Expense | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Expense | null>(null);
  const [expenses, setExpenses] = useState(DEMO_EXPENSES);

  const filtered = expenses.filter((e) => {
    if (e.isDeleted) return false;
    if (search) {
      const q = search.toLowerCase();
      const vendorName = VENDOR_MAP[e.vendorId?.toString() ?? ""] ?? "";
      if (
        !e.notes.toLowerCase().includes(q) &&
        !vendorName.toLowerCase().includes(q) &&
        !(CATEGORY_MAP[e.categoryId.toString()] ?? "").toLowerCase().includes(q)
      )
        return false;
    }
    if (
      filters.status &&
      filters.status !== "all" &&
      e.status !== filters.status
    )
      return false;
    if (
      filters.mode &&
      filters.mode !== "all" &&
      e.paymentMode !== filters.mode
    )
      return false;
    if (
      filters.category &&
      filters.category !== "all" &&
      e.categoryId.toString() !== filters.category
    )
      return false;
    if (
      filters.vendor &&
      filters.vendor !== "all" &&
      e.vendorId?.toString() !== filters.vendor
    )
      return false;
    if (
      filters.branch &&
      filters.branch !== "all" &&
      e.branchId?.toString() !== filters.branch
    )
      return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleDelete = () => {
    if (!deleteTarget) return;
    setExpenses((prev) =>
      prev.map((e) =>
        e.id === deleteTarget.id ? { ...e, isDeleted: true } : e,
      ),
    );
    toast.success("Expense deleted");
    setDeleteTarget(null);
    if (selected?.id === deleteTarget.id) setSelected(null);
  };

  const columns = [
    {
      key: "date",
      header: "Date",
      accessor: (e: Expense) => (
        <span className="text-sm tabular-nums text-muted-foreground">
          {formatDate(e.date)}
        </span>
      ),
      sortable: true,
    },
    {
      key: "notes",
      header: "Description",
      accessor: (e: Expense) => (
        <button
          type="button"
          className="text-sm font-medium text-foreground hover:text-primary transition-colors text-left truncate max-w-[180px] block"
          onClick={() => setSelected(e)}
        >
          {e.notes}
        </button>
      ),
    },
    {
      key: "vendor",
      header: "Vendor",
      accessor: (e: Expense) => (
        <span className="text-sm text-muted-foreground">
          {e.vendorId
            ? (VENDOR_MAP[e.vendorId.toString()] ?? "\u2014")
            : "\u2014"}
        </span>
      ),
    },
    {
      key: "cat",
      header: "Category",
      accessor: (e: Expense) => (
        <Badge variant="secondary" className="text-xs font-normal">
          {CATEGORY_MAP[e.categoryId.toString()] ?? "Other"}
        </Badge>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      align: "right" as const,
      accessor: (e: Expense) => (
        <span className="font-semibold tabular-nums">
          {formatAmount(e.amount)}
        </span>
      ),
    },
    {
      key: "mode",
      header: "Mode",
      accessor: (e: Expense) => (
        <span className="text-muted-foreground text-xs px-2 py-0.5 rounded-full bg-muted/40 border border-border">
          {e.paymentMode}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      accessor: (e: Expense) => <StatusBadge status={e.status} />,
    },
  ];

  return (
    <TooltipProvider>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-6 space-y-5"
      >
        <PageHeader
          data-ocid="expenses.header"
          title="Expenses"
          description={`${filtered.length} expenses \u00b7 ${expenses.filter((e) => !e.isDeleted && e.status === ExpenseStatus.Pending).length} pending approval`}
          icon={Receipt}
          actions={
            <div className="flex gap-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button
                      data-ocid="expenses.export_excel_button"
                      variant="outline"
                      size="sm"
                      className="gap-1.5 opacity-60 cursor-not-allowed"
                      disabled
                    >
                      <FileText className="w-3.5 h-3.5" /> Excel
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>Coming soon</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button
                      data-ocid="expenses.export_pdf_button"
                      variant="outline"
                      size="sm"
                      className="gap-1.5 opacity-60 cursor-not-allowed"
                      disabled
                    >
                      <Download className="w-3.5 h-3.5" /> PDF
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>Coming soon</TooltipContent>
              </Tooltip>
              <Link to="/expenses/add">
                <Button
                  data-ocid="expenses.add_button"
                  size="sm"
                  className="gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Expense
                </Button>
              </Link>
            </div>
          }
        />

        <FilterBar
          data-ocid="expenses.filter"
          searchPlaceholder="Search by description, vendor, category..."
          searchValue={search}
          onSearchChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          filters={[
            {
              key: "status",
              placeholder: "All Status",
              options: Object.values(ExpenseStatus).map((s) => ({
                value: s,
                label: s,
              })),
            },
            {
              key: "category",
              placeholder: "All Categories",
              options: Object.entries(CATEGORY_MAP).map(([id, name]) => ({
                value: id,
                label: name,
              })),
            },
            {
              key: "vendor",
              placeholder: "All Vendors",
              options: DEMO_VENDORS.map((v) => ({
                value: v.id.toString(),
                label: v.name,
              })),
            },
            {
              key: "branch",
              placeholder: "All Branches",
              options: DEMO_BRANCHES.map((b) => ({
                value: b.id.toString(),
                label: b.name,
              })),
            },
            {
              key: "mode",
              placeholder: "All Modes",
              options: Object.values(PaymentMode).map((m) => ({
                value: m,
                label: m,
              })),
            },
          ]}
          filterValues={filters}
          onFilterChange={(k, v) => {
            setFilters((prev) => ({ ...prev, [k]: v }));
            setPage(1);
          }}
          onReset={() => {
            setSearch("");
            setFilters({});
            setPage(1);
          }}
        />

        <DataTable
          data-ocid="expenses.table"
          columns={columns}
          data={paginated}
          rowKey={(e) => e.id.toString()}
          rowActions={[
            { label: "View Details", onClick: (e) => setSelected(e) },
            { label: "Edit", onClick: () => toast.info("Edit coming soon") },
            {
              label: "Delete",
              onClick: (e) => setDeleteTarget(e),
              variant: "destructive",
            },
          ]}
          emptyMessage="No expenses found matching your filters"
        />

        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-1">
            <p className="text-sm text-muted-foreground">
              Showing {(safePage - 1) * PAGE_SIZE + 1}\u2013
              {Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
              {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <Button
                data-ocid="expenses.pagination_prev"
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Button
                  key={p}
                  variant={p === safePage ? "default" : "outline"}
                  size="sm"
                  className="h-8 w-8 p-0"
                  onClick={() => setPage(p)}
                >
                  {p}
                </Button>
              ))}
              <Button
                data-ocid="expenses.pagination_next"
                variant="outline"
                size="sm"
                className="h-8 w-8 p-0"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}

        <Sheet
          open={!!selected}
          onOpenChange={(open) => !open && setSelected(null)}
        >
          <SheetContent
            data-ocid="expenses.detail_sheet"
            className="w-full sm:max-w-[480px] overflow-y-auto"
          >
            {selected && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={selected.id.toString()}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.2 }}
                  className="flex flex-col gap-6 pt-2"
                >
                  <SheetHeader>
                    <div className="flex items-start justify-between gap-2">
                      <SheetTitle className="text-base leading-snug">
                        {selected.notes}
                      </SheetTitle>
                      <StatusBadge status={selected.status} />
                    </div>
                    <p className="text-2xl font-bold font-display text-primary">
                      {formatAmount(selected.amount)}
                    </p>
                  </SheetHeader>

                  <Separator />

                  <div className="grid grid-cols-1 gap-4">
                    <DetailRow
                      icon={Calendar}
                      label="Date"
                      value={formatDate(selected.date)}
                    />
                    <DetailRow
                      icon={Tag}
                      label="Category"
                      value={
                        CATEGORY_MAP[selected.categoryId.toString()] ?? "Other"
                      }
                    />
                    <DetailRow
                      icon={CreditCard}
                      label="Payment Mode"
                      value={selected.paymentMode}
                    />
                    {selected.vendorId && (
                      <DetailRow
                        icon={Building2}
                        label="Vendor"
                        value={
                          VENDOR_MAP[selected.vendorId.toString()] ?? "Unknown"
                        }
                      />
                    )}
                    {selected.branchId && (
                      <DetailRow
                        icon={Building2}
                        label="Branch"
                        value={
                          BRANCH_MAP[selected.branchId.toString()] ?? "Unknown"
                        }
                      />
                    )}
                    <DetailRow
                      icon={User}
                      label="Submitted by"
                      value={STAFF_MAP["1"] ?? "Team Member"}
                    />
                  </div>

                  {selected.receiptUrl && (
                    <>
                      <Separator />
                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Receipt
                        </p>
                        <a
                          href={selected.receiptUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-primary hover:underline"
                        >
                          <Receipt className="w-4 h-4" /> View Receipt
                        </a>
                      </div>
                    </>
                  )}

                  <Separator />

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Approval Chain
                    </p>
                    <div className="space-y-2">
                      {[
                        { role: "Employee", action: "Submitted", done: true },
                        {
                          role: "Manager",
                          action:
                            selected.status === ExpenseStatus.Approved
                              ? "Approved"
                              : selected.status === ExpenseStatus.Rejected
                                ? "Rejected"
                                : "Pending review",
                          done: selected.status !== ExpenseStatus.Pending,
                        },
                        {
                          role: "Accountant",
                          action: "Payment verification",
                          done: selected.status === ExpenseStatus.Approved,
                        },
                      ].map((step, i) => (
                        <div // biome-ignore lint/suspicious/noArrayIndexKey: stable ordered approval steps
                          key={i}
                          className="flex items-center gap-3"
                        >
                          <div
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              step.done
                                ? "bg-chart-2"
                                : "bg-muted-foreground/30"
                            }`}
                          />
                          <div className="flex-1">
                            <p className="text-xs font-medium">{step.role}</p>
                            <p className="text-xs text-muted-foreground">
                              {step.action}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  <Button
                    data-ocid="expenses.detail_delete_button"
                    variant="destructive"
                    size="sm"
                    className="gap-1.5 self-start"
                    onClick={() => {
                      setDeleteTarget(selected);
                      setSelected(null);
                    }}
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete Expense
                  </Button>
                </motion.div>
              </AnimatePresence>
            )}
          </SheetContent>
        </Sheet>

        <AlertDialog
          open={!!deleteTarget}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
        >
          <AlertDialogContent data-ocid="expenses.delete_dialog">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Expense?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete{" "}
                <strong className="text-foreground">
                  \u201c{deleteTarget?.notes}\u201d
                </strong>
                . This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-ocid="expenses.delete_dialog.cancel_button">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                data-ocid="expenses.delete_dialog.confirm_button"
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                onClick={handleDelete}
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </motion.div>
    </TooltipProvider>
  );
}
