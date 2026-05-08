import { ExpenseStatus } from "@/backend";
import { EmptyState } from "@/components/ui/EmptyState";
import { KPICard } from "@/components/ui/KPICard";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  CHART_DATA,
  DEMO_BUDGETS,
  DEMO_EXPENSES,
  DEMO_SALARIES,
  DEMO_STAFF,
  DEMO_VENDORS,
  PAYMENT_MODE_DATA,
} from "@/data/seed";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  LayoutDashboard,
  Plus,
  UserPlus,
} from "lucide-react";
import { motion } from "motion/react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Label,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

// ─── KPI Definitions ─────────────────────────────────────────────────────────

const totalMonthly = DEMO_EXPENSES.reduce(
  (sum, e) => sum + Number(e.amount),
  0,
);
const totalSalary = DEMO_SALARIES.reduce(
  (sum, s) => sum + Number(s.netPayable),
  0,
);
const pendingCount = DEMO_EXPENSES.filter(
  (e) => e.status === ExpenseStatus.Pending,
).length;
const alertBudgets = DEMO_BUDGETS.filter(
  (b) => Number(b.usedAmount) / Number(b.amount) >= 0.8,
).length;

const KPI_DATA = [
  {
    label: "Monthly Expenses",
    value: `₹${(totalMonthly / 100).toLocaleString("en-IN")}`,
    change: "+12.5% vs Oct",
    changeType: "negative" as const,
    sparkline: [820, 940, 1050, 1180, 1340, 1510],
  },
  {
    label: "Pending Approvals",
    value: String(pendingCount),
    change: pendingCount > 5 ? "⚠ Urgent attention needed" : "Review required",
    changeType: (pendingCount > 5 ? "negative" : "neutral") as
      | "negative"
      | "neutral",
    sparkline: [3, 5, 2, 7, 4, pendingCount],
  },
  {
    label: "Total Salary (Nov)",
    value: `₹${(totalSalary / 100).toLocaleString("en-IN")}`,
    change: "+8.1% vs Oct",
    changeType: "negative" as const,
    sparkline: [580, 620, 640, 680, 720, 760],
  },
  {
    label: "Budget Alerts",
    value: String(alertBudgets),
    change:
      alertBudgets > 0 ? `${alertBudgets} categories over 80%` : "All healthy",
    changeType: (alertBudgets > 0 ? "negative" : "positive") as
      | "negative"
      | "positive",
    sparkline: [1, 0, 2, 1, 3, alertBudgets],
  },
];

// ─── Category breakdown for bar chart ────────────────────────────────────────

const CATEGORY_NAMES: Record<number, string> = {
  1: "Cloud Infra",
  2: "Software",
  3: "Hardware",
  4: "Office Supplies",
  5: "Meals",
  6: "Rent",
  7: "Travel",
};

const categoryTotals = DEMO_EXPENSES.reduce(
  (acc: Record<number, number>, e) => {
    const cat = Number(e.categoryId);
    acc[cat] = (acc[cat] ?? 0) + Number(e.amount);
    return acc;
  },
  {},
);

const TOP_CATEGORIES = Object.entries(categoryTotals)
  .map(([catId, amount]) => ({
    name: CATEGORY_NAMES[Number(catId)] ?? `Category ${catId}`,
    amount: Math.round(amount / 100),
  }))
  .sort((a, b) => b.amount - a.amount)
  .slice(0, 5);

// ─── Staff / vendor name maps ────────────────────────────────────────────────

const STAFF_MAP: Record<string, string> = {
  "demo-user-1": "Arjun Mehta",
  "demo-user-2": "Rahul Gupta",
  "demo-user-3": "Priya Sharma",
};

const VENDOR_MAP = Object.fromEntries(
  DEMO_VENDORS.map((v) => [v.id.toString(), v.name]),
);

// ─── Pending expenses ────────────────────────────────────────────────────────

const PENDING_EXPENSES = DEMO_EXPENSES.filter(
  (e) => e.status === ExpenseStatus.Pending,
);

// ─── Custom tooltip for area chart ───────────────────────────────────────────

interface ChartTooltipPayload {
  name: string;
  value: number;
  color: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: ChartTooltipPayload[];
  label?: string;
}

function AreaTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border rounded-lg px-3 py-2.5 shadow-elevated text-xs">
      <p className="font-semibold text-foreground mb-1.5">{label} 2024</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center justify-between gap-6">
          <span className="text-muted-foreground">{p.name}</span>
          <span className="font-mono font-medium" style={{ color: p.color }}>
            ₹{(p.value / 100).toLocaleString("en-IN")}
          </span>
        </div>
      ))}
    </div>
  );
}

function BarTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-popover border border-border rounded-lg px-3 py-2 shadow-elevated text-xs">
      <p className="font-medium text-foreground">{label}</p>
      <p className="font-mono text-primary mt-0.5">
        ₹{payload[0].value.toLocaleString("en-IN")}
      </p>
    </div>
  );
}

// ─── Component ───────────────────────────────────────────────────────────────

export function DashboardPage() {
  const { companyId } = useAuth();

  if (!companyId) {
    return (
      <div className="p-6">
        <EmptyState
          data-ocid="dashboard.empty_state"
          icon={Building2}
          title="No company selected"
          description="Select or create a company to view your expense dashboard."
          action={{
            label: "Set up company",
            onClick: () => {},
          }}
        />
      </div>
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
        data-ocid="dashboard.header"
        title="Dashboard"
        description="TechWave Solutions Pvt. Ltd. — November 2024"
        icon={LayoutDashboard}
        actions={
          <Link to="/expenses/add">
            <Button data-ocid="dashboard.add_expense_button" size="sm">
              <Plus className="w-3.5 h-3.5 mr-1" />
              Add Expense
            </Button>
          </Link>
        }
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {KPI_DATA.map((kpi, i) => (
          <KPICard
            key={kpi.label}
            data={kpi}
            delay={i * 0.1}
            data-ocid={`dashboard.kpi.${i + 1}`}
          />
        ))}
      </div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.42 }}
        className="flex flex-wrap gap-3"
        data-ocid="dashboard.quick_actions"
      >
        <Link to="/expenses/add">
          <Button
            data-ocid="dashboard.quick_add_expense_button"
            className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Expense
          </Button>
        </Link>
        <Link to="/approvals">
          <Button
            data-ocid="dashboard.quick_approvals_button"
            variant="outline"
            className="border-chart-3/40 text-chart-3 hover:bg-chart-3/10"
          >
            <CheckCircle2 className="w-4 h-4 mr-2" />
            View Approvals
            {pendingCount > 0 && (
              <span className="ml-2 bg-chart-3 text-card text-[10px] font-bold rounded-full px-1.5 py-0.5">
                {pendingCount}
              </span>
            )}
          </Button>
        </Link>
        <Link to="/salary/staff">
          <Button
            data-ocid="dashboard.quick_add_staff_button"
            variant="outline"
            className="border-chart-2/40 text-chart-2 hover:bg-chart-2/10"
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add Staff
          </Button>
        </Link>
      </motion.div>

      {/* Budget Alerts */}
      {alertBudgets > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.48 }}
          className="space-y-3"
          data-ocid="dashboard.budget_alerts"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-chart-3" />
            <h3 className="text-sm font-semibold text-foreground">
              Budget Alerts
            </h3>
            <span className="text-xs text-muted-foreground">
              — {alertBudgets} categor{alertBudgets === 1 ? "y" : "ies"} need
              attention
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {DEMO_BUDGETS.filter(
              (b) => Number(b.usedAmount) / Number(b.amount) >= 0.8,
            ).map((b, i) => {
              const pct = Math.round(
                (Number(b.usedAmount) / Number(b.amount)) * 100,
              );
              const exceeded = pct >= 100;
              const catName =
                CATEGORY_NAMES[Number(b.categoryId)] ??
                `Category ${b.categoryId}`;
              return (
                <motion.div
                  key={b.id.toString()}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + i * 0.06 }}
                  data-ocid={`dashboard.budget_alert.${i + 1}`}
                  className={`rounded-lg border p-4 ${
                    exceeded
                      ? "bg-chart-4/8 border-chart-4/30"
                      : "bg-chart-3/8 border-chart-3/30"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium text-foreground">
                      {catName}
                    </span>
                    <StatusBadge status={exceeded ? "exceeded" : "warning"} />
                  </div>
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="text-xs text-muted-foreground">
                      ₹{(Number(b.usedAmount) / 100).toLocaleString("en-IN")} of
                      ₹{(Number(b.amount) / 100).toLocaleString("en-IN")}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        exceeded ? "text-chart-4" : "text-chart-3"
                      }`}
                    >
                      {pct}%
                    </span>
                  </div>
                  <Progress
                    value={Math.min(pct, 100)}
                    className={`h-1.5 ${
                      exceeded ? "[&>div]:bg-chart-4" : "[&>div]:bg-chart-3"
                    }`}
                  />
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Charts Row 1: Area + Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Expense Trend Area Chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.54 }}
          className="lg:col-span-2 bg-card border border-border rounded-lg p-5"
          data-ocid="dashboard.expense_trend_chart"
        >
          <h3 className="font-semibold text-sm mb-1 text-foreground">
            Expense Trends
          </h3>
          <p className="text-xs text-muted-foreground mb-4">
            Last 6 months — total, salaries, tech, rent
          </p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart
              data={CHART_DATA}
              margin={{ top: 5, right: 10, bottom: 5, left: 10 }}
            >
              <defs>
                <linearGradient id="gradTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="oklch(var(--chart-1))"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="100%"
                    stopColor="oklch(var(--chart-1))"
                    stopOpacity={0.02}
                  />
                </linearGradient>
                <linearGradient id="gradSalaries" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="oklch(var(--chart-2))"
                    stopOpacity={0.25}
                  />
                  <stop
                    offset="100%"
                    stopColor="oklch(var(--chart-2))"
                    stopOpacity={0.02}
                  />
                </linearGradient>
                <linearGradient id="gradTech" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="oklch(var(--chart-3))"
                    stopOpacity={0.2}
                  />
                  <stop
                    offset="100%"
                    stopColor="oklch(var(--chart-3))"
                    stopOpacity={0.01}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="oklch(var(--border))"
                opacity={0.5}
              />
              <XAxis
                dataKey="month"
                tick={{
                  fontSize: 11,
                  fill: "oklch(var(--muted-foreground))",
                }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{
                  fontSize: 11,
                  fill: "oklch(var(--muted-foreground))",
                }}
                tickFormatter={(v: number) => `₹${(v / 1000).toFixed(0)}k`}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<AreaTooltip />} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area
                type="monotone"
                dataKey="total"
                stroke="oklch(var(--chart-1))"
                strokeWidth={2}
                fill="url(#gradTotal)"
                dot={false}
                activeDot={{ r: 4 }}
                name="Total"
              />
              <Area
                type="monotone"
                dataKey="salaries"
                stroke="oklch(var(--chart-2))"
                strokeWidth={2}
                fill="url(#gradSalaries)"
                dot={false}
                activeDot={{ r: 4 }}
                name="Salaries"
              />
              <Area
                type="monotone"
                dataKey="tech"
                stroke="oklch(var(--chart-3))"
                strokeWidth={2}
                fill="url(#gradTech)"
                dot={false}
                activeDot={{ r: 4 }}
                name="Tech"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Payment Mode Donut */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.58 }}
          className="bg-card border border-border rounded-lg p-5"
          data-ocid="dashboard.payment_mode_chart"
        >
          <h3 className="font-semibold text-sm mb-1 text-foreground">
            Payment Modes
          </h3>
          <p className="text-xs text-muted-foreground mb-3">
            By percentage share
          </p>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie
                data={PAYMENT_MODE_DATA}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={72}
                paddingAngle={3}
                dataKey="value"
                strokeWidth={0}
              >
                {PAYMENT_MODE_DATA.map((entry, i) => (
                  <Cell
                    key={entry.name}
                    fill={`oklch(var(--chart-${i + 1}))`}
                  />
                ))}
                <Label
                  value="Payments"
                  position="center"
                  style={{
                    fill: "oklch(var(--muted-foreground))",
                    fontSize: 11,
                  }}
                />
              </Pie>
              <Tooltip
                formatter={(v: number) => [`${v}%`, ""]}
                contentStyle={{
                  background: "oklch(var(--popover))",
                  border: "1px solid oklch(var(--border))",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-1">
            {PAYMENT_MODE_DATA.map((d, i) => (
              <div
                key={d.name}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{
                      background: `oklch(var(--chart-${i + 1}))`,
                    }}
                  />
                  <span className="text-muted-foreground">{d.name}</span>
                </div>
                <span className="font-semibold tabular-nums">{d.value}%</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Charts Row 2: Bar + Recent Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Top Spending Categories Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.62 }}
          className="lg:col-span-2 bg-card border border-border rounded-lg p-5"
          data-ocid="dashboard.top_categories_chart"
        >
          <h3 className="font-semibold text-sm mb-1 text-foreground">
            Top Spending Categories
          </h3>
          <p className="text-xs text-muted-foreground mb-4">This month</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart
              data={TOP_CATEGORIES}
              layout="vertical"
              margin={{ top: 0, right: 16, bottom: 0, left: 0 }}
              barCategoryGap="25%"
            >
              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="oklch(var(--border))"
                opacity={0.5}
              />
              <XAxis
                type="number"
                tick={{
                  fontSize: 10,
                  fill: "oklch(var(--muted-foreground))",
                }}
                tickFormatter={(v: number) =>
                  v >= 1000 ? `₹${(v / 1000).toFixed(0)}k` : `₹${v}`
                }
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="name"
                width={80}
                tick={{
                  fontSize: 11,
                  fill: "oklch(var(--muted-foreground))",
                }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<BarTooltip />} />
              <Bar dataKey="amount" radius={[0, 4, 4, 0]} maxBarSize={18}>
                {TOP_CATEGORIES.map((entry, i) => (
                  <Cell
                    key={entry.name}
                    fill={`oklch(var(--chart-${(i % 5) + 1}))`}
                    fillOpacity={0.9}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent Expenses Table */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.66 }}
          className="lg:col-span-3 bg-card border border-border rounded-lg p-5"
          data-ocid="dashboard.recent_expenses"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-sm text-foreground">
                Recent Expenses
              </h3>
              <p className="text-xs text-muted-foreground">Last 5 entries</p>
            </div>
            <Link to="/expenses">
              <Button
                data-ocid="dashboard.view_expenses_button"
                variant="ghost"
                size="sm"
                className="text-xs h-7"
              >
                View all →
              </Button>
            </Link>
          </div>
          <div className="space-y-0">
            {DEMO_EXPENSES.slice(0, 5).map((e, i) => {
              const staffName = STAFF_MAP[String(e.userId)] ?? "Team Member";
              const vendorName =
                VENDOR_MAP[e.vendorId?.toString() ?? ""] ?? "—";
              const catName = CATEGORY_NAMES[Number(e.categoryId)] ?? "Other";
              return (
                <div
                  key={e.id.toString()}
                  data-ocid={`dashboard.expense.item.${i + 1}`}
                  className="flex items-center gap-3 py-2.5 border-b border-border last:border-0 group"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <p className="text-sm font-medium text-foreground truncate">
                        {vendorName}
                      </p>
                      <span className="text-[10px] bg-muted/60 text-muted-foreground px-1.5 py-0.5 rounded-full">
                        {catName}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">{staffName}</p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-sm font-mono font-semibold tabular-nums">
                      ₹{(Number(e.amount) / 100).toLocaleString("en-IN")}
                    </span>
                    <StatusBadge status={e.status} />
                    <Link to="/expenses">
                      <Button
                        data-ocid={`dashboard.expense.view_button.${i + 1}`}
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-smooth"
                      >
                        →
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      {/* Bottom: Pending Approvals */}
      {PENDING_EXPENSES.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-card border border-border rounded-lg p-5"
          data-ocid="dashboard.pending_approvals"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm text-foreground">
                Pending Approvals
              </h3>
              {PENDING_EXPENSES.length > 5 && (
                <span className="bg-chart-4/15 text-chart-4 border border-chart-4/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                  ⚠ Urgent
                </span>
              )}
              <span className="bg-chart-3/15 text-chart-3 border border-chart-3/30 text-[10px] font-semibold px-2 py-0.5 rounded-full">
                {PENDING_EXPENSES.length} pending
              </span>
            </div>
            <Link to="/approvals">
              <Button
                data-ocid="dashboard.view_approvals_button"
                variant="ghost"
                size="sm"
                className="text-xs h-7"
              >
                View all →
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {PENDING_EXPENSES.map((e, i) => (
              <div
                key={e.id.toString()}
                data-ocid={`dashboard.approval.item.${i + 1}`}
                className="flex items-center justify-between p-3 rounded-lg bg-muted/30 border border-border"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">
                    {STAFF_MAP[String(e.userId)] ?? "Team Member"}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {CATEGORY_NAMES[Number(e.categoryId)] ?? "Expense"} —{" "}
                    <span className="font-mono">
                      ₹{(Number(e.amount) / 100).toLocaleString("en-IN")}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <StatusBadge status={e.status} />
                  <Link to="/approvals">
                    <Button
                      data-ocid={`dashboard.approval.review_button.${i + 1}`}
                      size="sm"
                      className="h-7 text-xs"
                    >
                      Review
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
