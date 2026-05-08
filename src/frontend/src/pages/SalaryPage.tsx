import { SalaryStatus } from "@/backend";
import type { Salary } from "@/backend";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { DEMO_SALARIES, DEMO_STAFF } from "@/data/seed";
import { useMarkSalaryPaid } from "@/services/salaryService";
import type { CompanyId } from "@/types";
import {
  Banknote,
  CheckCircle2,
  FileText,
  TrendingUp,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const DEMO_COMPANY_ID: CompanyId = BigInt(1);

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

const STAFF_MAP = Object.fromEntries(
  DEMO_STAFF.map((s) => [s.id.toString(), s]),
);

function fmt(paise: bigint) {
  return `₹${(Number(paise) / 100).toLocaleString("en-IN")}`;
}

function SummaryCard({
  label,
  value,
  sub,
  icon: Icon,
  accent,
  index,
}: {
  label: string;
  value: string;
  sub?: string;
  icon: React.ElementType;
  accent?: string;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.08 }}
      className="bg-card border border-border rounded-xl p-5 flex items-start gap-4"
    >
      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
        <Icon className={`w-5 h-5 ${accent ?? "text-primary"}`} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
          {label}
        </p>
        <p className="text-2xl font-display font-bold text-foreground">
          {value}
        </p>
        {sub && <p className="text-xs text-muted-foreground mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

export function SalaryPage() {
  const [month, setMonth] = useState(11); // default to Nov 2024 where demo data lives
  const [year, setYear] = useState(2024);
  // Optimistic local state for paid salaries
  const [paidSet, setPaidSet] = useState<Set<string>>(new Set());
  const markPaidMutation = useMarkSalaryPaid();

  const visible = DEMO_SALARIES.filter(
    (s) => Number(s.month) === month && Number(s.year) === year,
  );

  const isEffectivelyPaid = (s: Salary) =>
    s.status === SalaryStatus.Paid || paidSet.has(s.id.toString());

  const totalPayroll = visible.reduce(
    (sum, s) => sum + Number(s.netPayable),
    0,
  );
  const paidCount = visible.filter(isEffectivelyPaid).length;
  const unpaidCount = visible.length - paidCount;
  const unpaidTotal = visible
    .filter((s) => !isEffectivelyPaid(s))
    .reduce((sum, s) => sum + Number(s.netPayable), 0);

  const years = [2024, 2025, 2026];

  function handleMarkPaid(s: Salary) {
    if (isEffectivelyPaid(s)) return;
    // Optimistic update
    setPaidSet((prev) => new Set(prev).add(s.id.toString()));
    markPaidMutation.mutate(
      { id: s.id, companyId: DEMO_COMPANY_ID },
      {
        onSuccess: () =>
          toast.success(
            `Salary marked as paid for ${
              STAFF_MAP[s.staffId.toString()]?.name ?? "staff member"
            }`,
          ),
        onError: (err) => {
          setPaidSet((prev) => {
            const next = new Set(prev);
            next.delete(s.id.toString());
            return next;
          });
          toast.error(err.message ?? "Failed to mark salary as paid");
        },
      },
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="p-6 space-y-6"
    >
      {/* Header */}
      <PageHeader
        data-ocid="salary.header"
        title="Salary Management"
        description="Monthly payroll overview and payment tracking"
        icon={Banknote}
        actions={
          <div className="flex items-center gap-2">
            <Select
              value={month.toString()}
              onValueChange={(v) => setMonth(Number(v))}
            >
              <SelectTrigger
                data-ocid="salary.month_select"
                className="w-36 h-8 text-sm"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MONTHS.map((m, i) => (
                  <SelectItem key={m} value={(i + 1).toString()}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={year.toString()}
              onValueChange={(v) => setYear(Number(v))}
            >
              <SelectTrigger
                data-ocid="salary.year_select"
                className="w-24 h-8 text-sm"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {years.map((y) => (
                  <SelectItem key={y} value={y.toString()}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SummaryCard
          index={0}
          icon={TrendingUp}
          label="Total Monthly Payroll"
          value={fmt(BigInt(Math.round(totalPayroll)))}
          sub={`${visible.length} staff members`}
        />
        <SummaryCard
          index={1}
          icon={Users}
          label="Total Staff"
          value={visible.length.toString()}
          sub={`${paidCount} paid · ${unpaidCount} pending`}
          accent="text-chart-2"
        />
        <SummaryCard
          index={2}
          icon={CheckCircle2}
          label="Unpaid Salaries"
          value={unpaidCount.toString()}
          sub={
            unpaidCount > 0
              ? `${fmt(BigInt(Math.round(unpaidTotal)))} outstanding`
              : "All paid!"
          }
          accent={unpaidCount > 0 ? "text-chart-4" : "text-chart-2"}
        />
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border overflow-hidden">
        <div className="bg-muted/30 px-5 py-3 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-foreground">
              {MONTHS[month - 1]} {year}
            </span>
            <Badge variant="secondary" className="text-xs">
              {visible.length} records
            </Badge>
          </div>
        </div>

        <div className="overflow-x-auto">
          {visible.length === 0 ? (
            <EmptyState
              data-ocid="salary.empty_state"
              icon={Banknote}
              title="No salary records"
              description={`No salary records found for ${MONTHS[month - 1]} ${year}.`}
            />
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/20 hover:bg-muted/20">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground h-10">
                    Staff Member
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Designation
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Base Salary
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Advance
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Bonus
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Deduction
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Net Payable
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
                  {visible.map((s, idx) => {
                    const staff = STAFF_MAP[s.staffId.toString()];
                    const paid = isEffectivelyPaid(s);
                    return (
                      <motion.tr
                        key={s.id.toString()}
                        data-ocid={`salary.table.row.${idx + 1}`}
                        initial={{ opacity: 0, x: -12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.25, delay: idx * 0.06 }}
                        className="border-b border-border/50 last:border-0 hover:bg-muted/20 transition-colors"
                      >
                        <TableCell className="py-3">
                          <p className="font-medium text-sm text-foreground">
                            {staff?.name ?? "—"}
                          </p>
                        </TableCell>
                        <TableCell className="py-3 text-sm text-muted-foreground">
                          {staff?.designation ?? "—"}
                        </TableCell>
                        <TableCell className="py-3 text-sm text-right tabular-nums">
                          {fmt(s.baseSalary)}
                        </TableCell>
                        <TableCell className="py-3 text-sm text-right tabular-nums text-muted-foreground">
                          {s.advance > 0n ? (
                            <span className="text-chart-3">
                              -{fmt(s.advance)}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="py-3 text-sm text-right tabular-nums">
                          {s.bonus > 0n ? (
                            <span className="text-chart-2">
                              +{fmt(s.bonus)}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="py-3 text-sm text-right tabular-nums">
                          {s.deduction > 0n ? (
                            <span className="text-chart-4">
                              -{fmt(s.deduction)}
                            </span>
                          ) : (
                            "—"
                          )}
                        </TableCell>
                        <TableCell className="py-3 text-right">
                          <span className="font-semibold text-sm tabular-nums">
                            {fmt(s.netPayable)}
                          </span>
                        </TableCell>
                        <TableCell className="py-3">
                          <StatusBadge
                            status={
                              paid ? SalaryStatus.Paid : SalaryStatus.Unpaid
                            }
                          />
                        </TableCell>
                        <TableCell className="py-3">
                          <div className="flex items-center justify-end gap-1.5">
                            {!paid && (
                              <Button
                                data-ocid={`salary.mark_paid_button.${idx + 1}`}
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs gap-1.5 text-chart-2 border-chart-2/40 hover:bg-chart-2/10 hover:text-chart-2"
                                onClick={() => handleMarkPaid(s)}
                                disabled={markPaidMutation.isPending}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Mark Paid
                              </Button>
                            )}
                            <TooltipProvider delayDuration={100}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="inline-flex">
                                    <Button
                                      data-ocid={`salary.receipt_button.${idx + 1}`}
                                      size="sm"
                                      variant="ghost"
                                      className="h-7 w-7 p-0"
                                      disabled
                                      aria-label="Generate receipt"
                                    >
                                      <FileText className="w-3.5 h-3.5" />
                                    </Button>
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent side="top">
                                  <p className="text-xs">Coming soon</p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </TableCell>
                      </motion.tr>
                    );
                  })}
                </AnimatePresence>
              </TableBody>
            </Table>
          )}
        </div>
      </div>
    </motion.div>
  );
}
