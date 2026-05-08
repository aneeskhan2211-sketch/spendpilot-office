import { PlanId } from "@/backend";
import { PageHeader } from "@/components/ui/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { DEMO_COMPANY, PLAN_CONFIGS } from "@/data/seed";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

interface BillingRecord {
  id: string;
  date: string;
  description: string;
  amount: string;
  status: "paid" | "pending" | "failed";
  invoiceId: string;
}

const BILLING_HISTORY: BillingRecord[] = [
  {
    id: "1",
    date: "Nov 1, 2024",
    description: "SpendPilot Pro — Monthly",
    amount: "$149.00",
    status: "paid",
    invoiceId: "INV-2024-1101",
  },
  {
    id: "2",
    date: "Oct 1, 2024",
    description: "SpendPilot Pro — Monthly",
    amount: "$149.00",
    status: "paid",
    invoiceId: "INV-2024-1001",
  },
  {
    id: "3",
    date: "Sep 1, 2024",
    description: "SpendPilot Pro — Monthly",
    amount: "$149.00",
    status: "paid",
    invoiceId: "INV-2024-0901",
  },
  {
    id: "4",
    date: "Aug 1, 2024",
    description: "SpendPilot Business — Monthly",
    amount: "$79.00",
    status: "paid",
    invoiceId: "INV-2024-0801",
  },
  {
    id: "5",
    date: "Jul 1, 2024",
    description: "SpendPilot Business — Monthly",
    amount: "$79.00",
    status: "paid",
    invoiceId: "INV-2024-0701",
  },
];

const STATUS_STYLE: Record<string, string> = {
  paid: "bg-chart-2/15 text-chart-2 border-chart-2/30",
  pending: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  failed: "bg-chart-4/15 text-chart-4 border-chart-4/30",
};

const CURRENT_USER_COUNT = 18;

export function BillingPage() {
  const current = PLAN_CONFIGS.find((p) => p.planId === DEMO_COMPANY.planId);
  const maxUsers = Number(current?.maxUsers ?? 50);
  const usagePercent = Math.round((CURRENT_USER_COUNT / maxUsers) * 100);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 space-y-8"
    >
      <PageHeader
        data-ocid="billing.header"
        title="Subscription & Billing"
        description="Manage your plan, payment method, and billing history"
        icon={CreditCard}
      />

      {/* Current Plan Card */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-card border border-primary/30 rounded-xl p-6 shadow-subtle"
        data-ocid="billing.current_plan_card"
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Zap className="w-4 h-4 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-base">
                    {DEMO_COMPANY.planId} Plan
                  </h3>
                  <Badge className="bg-chart-2/20 text-chart-2 border-chart-2/30 text-xs">
                    Active
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Next billing date:{" "}
                  <span className="font-medium text-foreground">
                    Dec 1, 2024
                  </span>
                </p>
              </div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-display font-bold tabular-nums">
              ${Number(current?.priceUsd)}
              <span className="text-base text-muted-foreground font-normal">
                /mo
              </span>
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Billed monthly via Razorpay
            </p>
          </div>
        </div>

        <Separator className="my-4" />

        {/* User count progress */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Users className="w-3.5 h-3.5" />
              Seat usage
            </span>
            <span className="font-semibold">
              {CURRENT_USER_COUNT} / {maxUsers} users ({usagePercent}%)
            </span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className="h-full bg-primary rounded-full transition-all duration-500"
              style={{ width: `${Math.min(usagePercent, 100)}%` }}
            />
          </div>
        </div>

        {/* Features */}
        <p className="text-xs text-muted-foreground mb-2">Included features:</p>
        <div className="flex flex-wrap gap-2">
          {current?.features.map((f) => (
            <span
              key={f}
              className="inline-flex items-center gap-1.5 text-xs bg-muted/40 px-2.5 py-1 rounded-full"
            >
              <Check className="w-3 h-3 text-chart-2" />
              {f}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Plan Comparison */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Available Plans
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {PLAN_CONFIGS.map((plan, i) => {
            const isCurrent = plan.planId === DEMO_COMPANY.planId;
            return (
              <motion.div
                key={plan.planId}
                data-ocid={`billing.plan.${i + 1}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + i * 0.07 }}
                className={`bg-card rounded-xl border flex flex-col p-5 ${
                  isCurrent
                    ? "border-primary shadow-subtle"
                    : "border-border hover:border-primary/40 transition-smooth"
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-semibold">{plan.name}</h4>
                  {isCurrent && (
                    <Badge
                      variant="outline"
                      className="text-xs border-primary/40 text-primary"
                    >
                      Current
                    </Badge>
                  )}
                </div>
                <p className="text-2xl font-bold mb-1">
                  {plan.planId === PlanId.Enterprise
                    ? "Custom"
                    : `$${Number(plan.priceUsd)}`}
                  {plan.planId !== PlanId.Enterprise && (
                    <span className="text-sm font-normal text-muted-foreground">
                      /mo
                    </span>
                  )}
                </p>
                <p className="text-xs text-muted-foreground mb-4">
                  {plan.planId === PlanId.Enterprise
                    ? "Unlimited users"
                    : `Up to ${Number(plan.maxUsers)} users`}
                </p>
                <ul className="space-y-1.5 mb-5 flex-1">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-1.5 text-xs text-muted-foreground"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-chart-2 flex-shrink-0 mt-0.5" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Button
                  data-ocid={`billing.upgrade_button.${i + 1}`}
                  className="w-full"
                  variant={isCurrent ? "secondary" : "outline"}
                  disabled={isCurrent}
                  size="sm"
                  onClick={() =>
                    toast.success(
                      `Upgrade to ${plan.name} initiated via Razorpay`,
                    )
                  }
                >
                  {isCurrent
                    ? "Current plan"
                    : plan.planId === PlanId.Enterprise
                      ? "Contact Sales"
                      : "Upgrade"}
                  {!isCurrent && plan.planId !== PlanId.Enterprise && (
                    <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
                  )}
                </Button>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Billing History */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Billing History
        </h3>
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Date
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Description
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Invoice ID
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Amount
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="w-10" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {BILLING_HISTORY.map((record, i) => (
                  <TableRow
                    key={record.id}
                    data-ocid={`billing.history.row.${i + 1}`}
                    className="hover:bg-muted/20 transition-colors"
                  >
                    <TableCell className="py-3 text-sm text-muted-foreground">
                      {record.date}
                    </TableCell>
                    <TableCell className="py-3 text-sm font-medium">
                      {record.description}
                    </TableCell>
                    <TableCell className="py-3">
                      <span className="text-xs font-mono text-muted-foreground">
                        {record.invoiceId}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 text-right font-mono font-semibold text-sm">
                      {record.amount}
                    </TableCell>
                    <TableCell className="py-3">
                      <span
                        className={`inline-flex items-center text-xs font-medium px-2 py-0.5 rounded-full border ${STATUS_STYLE[record.status]}`}
                      >
                        {record.status.charAt(0).toUpperCase() +
                          record.status.slice(1)}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 text-right">
                      <Button
                        data-ocid={`billing.download_invoice_button.${i + 1}`}
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        aria-label="Download invoice"
                        onClick={() =>
                          toast.info(`Downloading ${record.invoiceId}...`)
                        }
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>
    </motion.div>
  );
}
