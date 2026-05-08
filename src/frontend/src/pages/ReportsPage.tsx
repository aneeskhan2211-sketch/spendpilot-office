import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { CHART_DATA } from "@/data/seed";
import {
  BarChart3,
  Download,
  FileText,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Tooltip as RechartTooltip,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

// ─── Types ───────────────────────────────────────────
type DateRange = "this_month" | "last_month" | "last_3" | "last_6";

// ─── Static Demo Data ────────────────────────────────
const CATEGORY_DATA = [
  { name: "Cloud & SaaS", amount: 415075, count: 4, categoryId: 1 },
  { name: "Rent & Utilities", amount: 324500, count: 1, categoryId: 6 },
  { name: "Hardware", amount: 249900, count: 2, categoryId: 3 },
  { name: "Travel", amount: 156000, count: 3, categoryId: 7 },
  { name: "Software Subs", amount: 98500, count: 6, categoryId: 2 },
  { name: "Meals", amount: 65200, count: 8, categoryId: 5 },
  { name: "Supplies", amount: 11245, count: 2, categoryId: 4 },
];

const CATEGORY_TABLE = CATEGORY_DATA.map((c) => ({
  ...c,
  avg: Math.round(c.amount / c.count),
}));

const EMPLOYEE_DATA = [
  {
    id: 1,
    name: "Priya Sharma",
    designation: "Senior Developer",
    total: 415075,
    pending: 1,
    approved: 3,
    avg: 103769,
  },
  {
    id: 2,
    name: "Rahul Gupta",
    designation: "Product Manager",
    total: 324500,
    pending: 0,
    approved: 2,
    avg: 162250,
  },
  {
    id: 3,
    name: "Sneha Patel",
    designation: "UX Designer",
    total: 249900,
    pending: 2,
    approved: 1,
    avg: 83300,
  },
  {
    id: 4,
    name: "Vikram Singh",
    designation: "DevOps Engineer",
    total: 156000,
    pending: 1,
    approved: 2,
    avg: 52000,
  },
  {
    id: 5,
    name: "Anita Joshi",
    designation: "Accountant",
    total: 65200,
    pending: 0,
    approved: 3,
    avg: 21733,
  },
];

const VENDOR_TABLE = [
  {
    id: 1,
    name: "Amazon Business",
    category: "Supplies",
    total: 415075,
    count: 12,
    lastDate: "Nov 14, 2024",
  },
  {
    id: 2,
    name: "Airtel Business",
    category: "Utilities",
    total: 324500,
    count: 6,
    lastDate: "Nov 01, 2024",
  },
  {
    id: 3,
    name: "Dell Technologies",
    category: "Hardware",
    total: 249900,
    count: 3,
    lastDate: "Nov 08, 2024",
  },
  {
    id: 4,
    name: "MakeMyTrip Corporate",
    category: "Travel",
    total: 156000,
    count: 5,
    lastDate: "Nov 12, 2024",
  },
  {
    id: 5,
    name: "Zomato Business",
    category: "Meals",
    total: 65200,
    count: 9,
    lastDate: "Nov 15, 2024",
  },
];

const DATE_RANGE_LABELS: Record<DateRange, string> = {
  this_month: "This Month",
  last_month: "Last Month",
  last_3: "Last 3 Months",
  last_6: "Last 6 Months",
};

const CHART_COLORS = [
  "oklch(var(--chart-1))",
  "oklch(var(--chart-2))",
  "oklch(var(--chart-5))",
  "oklch(var(--chart-3))",
  "oklch(var(--chart-4))",
];

const fmt = (v: number) =>
  `₹${(v / 100).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

// ─── KPI Cards ───────────────────────────────────────
const THIS_MONTH = CHART_DATA[CHART_DATA.length - 1];
const PREV_MONTH = CHART_DATA[CHART_DATA.length - 2];
const pctChange = Math.round(
  ((THIS_MONTH.total - PREV_MONTH.total) / PREV_MONTH.total) * 100,
);

const KPI_CARDS = [
  {
    label: "This Month Total",
    value: fmt(THIS_MONTH.total),
    sub: `${pctChange > 0 ? "+" : ""}${pctChange}% vs last month`,
    up: pctChange > 0,
    ocid: "reports.kpi_total",
  },
  {
    label: "Vs Last Month",
    value: fmt(PREV_MONTH.total),
    sub: "October 2024",
    up: false,
    ocid: "reports.kpi_prev",
  },
  {
    label: "Largest Category",
    value: "Cloud & SaaS",
    sub: fmt(415075),
    up: true,
    ocid: "reports.kpi_largest",
  },
];

// ─── Tooltip style ───────────────────────────────────
const TOOLTIP_STYLE = {
  background: "oklch(var(--popover))",
  border: "1px solid oklch(var(--border))",
  borderRadius: 8,
  fontSize: 12,
  color: "oklch(var(--popover-foreground))",
};

const TICK_STYLE = {
  fontSize: 11,
  fill: "oklch(var(--muted-foreground))",
};

// ─── Component ───────────────────────────────────────
export function ReportsPage() {
  return (
    <TooltipProvider>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-6 space-y-6"
      >
        {/* Header */}
        <PageHeader
          data-ocid="reports.header"
          title="Reports & Analytics"
          description="Comprehensive expense analytics across categories, employees, and vendors"
          icon={BarChart3}
          actions={
            <div className="flex items-center gap-2">
              {/* Date Range */}
              <Select defaultValue="this_month">
                <SelectTrigger
                  data-ocid="reports.date_range_select"
                  className="h-8 w-40 text-xs"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(DATE_RANGE_LABELS) as DateRange[]).map(
                    (key) => (
                      <SelectItem key={key} value={key} className="text-xs">
                        {DATE_RANGE_LABELS[key]}
                      </SelectItem>
                    ),
                  )}
                </SelectContent>
              </Select>

              {/* Export PDF */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button
                      data-ocid="reports.export_pdf_button"
                      variant="outline"
                      size="sm"
                      className="gap-1.5 opacity-50 cursor-not-allowed"
                      disabled
                    >
                      <FileText className="w-3.5 h-3.5" />
                      Export PDF
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>Coming soon</TooltipContent>
              </Tooltip>

              {/* Export Excel */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <span>
                    <Button
                      data-ocid="reports.export_excel_button"
                      variant="outline"
                      size="sm"
                      className="gap-1.5 opacity-50 cursor-not-allowed"
                      disabled
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export Excel
                    </Button>
                  </span>
                </TooltipTrigger>
                <TooltipContent>Coming soon</TooltipContent>
              </Tooltip>
            </div>
          }
        />

        {/* Tabs */}
        <Tabs defaultValue="overview">
          <TabsList className="h-9">
            <TabsTrigger
              data-ocid="reports.tab.overview"
              value="overview"
              className="text-xs"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              data-ocid="reports.tab.category"
              value="category"
              className="text-xs"
            >
              By Category
            </TabsTrigger>
            <TabsTrigger
              data-ocid="reports.tab.employee"
              value="employee"
              className="text-xs"
            >
              By Employee
            </TabsTrigger>
            <TabsTrigger
              data-ocid="reports.tab.vendor"
              value="vendor"
              className="text-xs"
            >
              By Vendor
            </TabsTrigger>
          </TabsList>

          {/* ── Overview ── */}
          <TabsContent value="overview" className="mt-6 space-y-6">
            {/* KPI Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {KPI_CARDS.map((kpi, i) => (
                <motion.div
                  key={kpi.ocid}
                  data-ocid={kpi.ocid}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.08 }}
                >
                  <Card className="border-border">
                    <CardContent className="pt-5">
                      <p className="text-xs text-muted-foreground">
                        {kpi.label}
                      </p>
                      <p className="text-xl font-display font-bold mt-1">
                        {kpi.value}
                      </p>
                      <p
                        className={`text-xs mt-1 flex items-center gap-1 ${
                          kpi.up ? "text-chart-4" : "text-muted-foreground"
                        }`}
                      >
                        {i === 0 &&
                          (pctChange > 0 ? (
                            <TrendingUp className="w-3 h-3" />
                          ) : (
                            <TrendingDown className="w-3 h-3" />
                          ))}
                        {kpi.sub}
                      </p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>

            {/* Monthly Trend BarChart */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">
                    Monthly Expense Breakdown — Last 6 Months
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart
                      data={CHART_DATA}
                      margin={{ top: 5, right: 10, bottom: 5, left: 10 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="oklch(var(--border))"
                      />
                      <XAxis dataKey="month" tick={TICK_STYLE} />
                      <YAxis
                        tick={TICK_STYLE}
                        tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                      />
                      <RechartTooltip
                        contentStyle={TOOLTIP_STYLE}
                        formatter={(v: number) => [
                          `₹${(v / 100).toLocaleString("en-IN")}`,
                        ]}
                      />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                      <Bar
                        dataKey="salaries"
                        fill="oklch(var(--chart-2))"
                        name="Salaries"
                        stackId="a"
                        radius={[0, 0, 0, 0]}
                      />
                      <Bar
                        dataKey="tech"
                        fill="oklch(var(--chart-1))"
                        name="Tech"
                        stackId="a"
                        radius={[0, 0, 0, 0]}
                      />
                      <Bar
                        dataKey="rent"
                        fill="oklch(var(--chart-5))"
                        name="Rent"
                        stackId="a"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* ── By Category ── */}
          <TabsContent value="category" className="mt-6 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">
                    Top Categories by Spend — November 2024
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={CATEGORY_DATA}
                      layout="vertical"
                      margin={{ top: 0, right: 60, bottom: 0, left: 90 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="oklch(var(--border))"
                        horizontal={false}
                      />
                      <XAxis
                        type="number"
                        tick={TICK_STYLE}
                        tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                      />
                      <YAxis
                        type="category"
                        dataKey="name"
                        tick={TICK_STYLE}
                        width={88}
                      />
                      <RechartTooltip
                        contentStyle={TOOLTIP_STYLE}
                        formatter={(v: number) => [fmt(v), "Total"]}
                      />
                      <Bar
                        dataKey="amount"
                        radius={[0, 4, 4, 0]}
                        maxBarSize={24}
                      >
                        {CATEGORY_DATA.map((c, idx) => (
                          <Cell
                            key={c.name}
                            fill={CHART_COLORS[idx % CHART_COLORS.length]}
                          />
                        ))}
                        <LabelList
                          dataKey="amount"
                          position="right"
                          formatter={fmt}
                          style={{
                            fontSize: 10,
                            fill: "oklch(var(--muted-foreground))",
                          }}
                        />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Category Table */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">
                    Category Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-6">Category</TableHead>
                        <TableHead className="text-right">
                          Total Spend
                        </TableHead>
                        <TableHead className="text-right">
                          Transactions
                        </TableHead>
                        <TableHead className="text-right pr-6">
                          Avg / Transaction
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {CATEGORY_TABLE.map((row, i) => (
                        <TableRow
                          key={row.categoryId}
                          data-ocid={`reports.category_row.${i + 1}`}
                        >
                          <TableCell className="pl-6 font-medium text-sm">
                            {row.name}
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm">
                            {fmt(row.amount)}
                          </TableCell>
                          <TableCell className="text-right text-sm">
                            <Badge variant="secondary">{row.count}</Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm pr-6 text-muted-foreground">
                            {fmt(row.avg)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* ── By Employee ── */}
          <TabsContent value="employee" className="mt-6 space-y-6">
            {/* Employee Bar Chart */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">
                    Employee Expense Distribution — November 2024
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart
                      data={EMPLOYEE_DATA}
                      margin={{ top: 5, right: 10, bottom: 5, left: 10 }}
                    >
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="oklch(var(--border))"
                      />
                      <XAxis
                        dataKey="name"
                        tick={{ ...TICK_STYLE, fontSize: 10 }}
                      />
                      <YAxis
                        tick={TICK_STYLE}
                        tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                      />
                      <RechartTooltip
                        contentStyle={TOOLTIP_STYLE}
                        formatter={(v: number) => [fmt(v), "Total"]}
                      />
                      <Bar
                        dataKey="total"
                        fill="oklch(var(--chart-1))"
                        radius={[4, 4, 0, 0]}
                        maxBarSize={40}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>

            {/* Employee Table */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Card className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">
                    Employee Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-6">Employee</TableHead>
                        <TableHead className="text-right">Total</TableHead>
                        <TableHead className="text-right">Pending</TableHead>
                        <TableHead className="text-right">Approved</TableHead>
                        <TableHead className="text-right pr-6">
                          Avg Expense
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {EMPLOYEE_DATA.map((emp, i) => (
                        <TableRow
                          key={emp.id}
                          data-ocid={`reports.employee_row.${i + 1}`}
                        >
                          <TableCell className="pl-6">
                            <p className="font-medium text-sm">{emp.name}</p>
                            <p className="text-xs text-muted-foreground">
                              {emp.designation}
                            </p>
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm">
                            {fmt(emp.total)}
                          </TableCell>
                          <TableCell className="text-right">
                            {emp.pending > 0 ? (
                              <Badge
                                variant="outline"
                                className="text-chart-3 border-chart-3/30"
                              >
                                {emp.pending}
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-xs">
                                —
                              </span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <Badge
                              variant="outline"
                              className="text-chart-2 border-chart-2/30"
                            >
                              {emp.approved}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm pr-6 text-muted-foreground">
                            {fmt(emp.avg)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* ── By Vendor ── */}
          <TabsContent value="vendor" className="mt-6">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="border-border">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-semibold">
                    Vendor Spend Summary — November 2024
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-6">Vendor</TableHead>
                        <TableHead>Category</TableHead>
                        <TableHead className="text-right">
                          Total Spend
                        </TableHead>
                        <TableHead className="text-right">
                          Transactions
                        </TableHead>
                        <TableHead className="text-right pr-6">
                          Last Transaction
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {VENDOR_TABLE.map((v, i) => (
                        <TableRow
                          key={v.id}
                          data-ocid={`reports.vendor_row.${i + 1}`}
                        >
                          <TableCell className="pl-6 font-medium text-sm">
                            {v.name}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-xs">
                              {v.category}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm">
                            {fmt(v.total)}
                          </TableCell>
                          <TableCell className="text-right text-sm">
                            {v.count}
                          </TableCell>
                          <TableCell className="text-right text-xs text-muted-foreground pr-6">
                            {v.lastDate}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </TooltipProvider>
  );
}
