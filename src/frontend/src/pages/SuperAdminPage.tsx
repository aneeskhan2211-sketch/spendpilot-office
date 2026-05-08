import type { Company } from "@/backend";
import { PlanId } from "@/backend";
import { KPICard } from "@/components/ui/KPICard";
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
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import type { Principal } from "@icp-sdk/core/principal";
import {
  Ban,
  Building2,
  CheckCircle2,
  Shield,
  TrendingUp,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const p = (s: string) => s as unknown as Principal;

interface SuperCompany extends Company {
  ownerEmail: string;
  userCount: number;
}

const DEMO_COMPANIES: SuperCompany[] = [
  {
    id: BigInt(1),
    name: "TechWave Solutions Pvt. Ltd.",
    planId: PlanId.Pro,
    active: true,
    ownerId: p("u1"),
    createdAt: BigInt(Date.now() - 120 * 86400000),
    ownerEmail: "rahul@techwave.in",
    userCount: 18,
  },
  {
    id: BigInt(2),
    name: "Greenfield Healthcare",
    planId: PlanId.Business,
    active: true,
    ownerId: p("u2"),
    createdAt: BigInt(Date.now() - 60 * 86400000),
    ownerEmail: "admin@greenfield.health",
    userCount: 11,
  },
  {
    id: BigInt(3),
    name: "Rajasthan Realty Group",
    planId: PlanId.Starter,
    active: false,
    ownerId: p("u3"),
    createdAt: BigInt(Date.now() - 200 * 86400000),
    ownerEmail: "info@rajrealty.com",
    userCount: 4,
  },
  {
    id: BigInt(4),
    name: "MedVista Clinics",
    planId: PlanId.Enterprise,
    active: true,
    ownerId: p("u4"),
    createdAt: BigInt(Date.now() - 30 * 86400000),
    ownerEmail: "cto@medvista.in",
    userCount: 46,
  },
  {
    id: BigInt(5),
    name: "SkyBridge Logistics",
    planId: PlanId.Business,
    active: true,
    ownerId: p("u5"),
    createdAt: BigInt(Date.now() - 45 * 86400000),
    ownerEmail: "ops@skybridge.co",
    userCount: 9,
  },
];

const PLAN_PRICES: Record<string, number> = {
  [PlanId.Starter]: 29,
  [PlanId.Business]: 79,
  [PlanId.Pro]: 149,
  [PlanId.Enterprise]: 499,
};

const PLAN_MAX_USERS: Record<string, number> = {
  [PlanId.Starter]: 5,
  [PlanId.Business]: 15,
  [PlanId.Pro]: 50,
  [PlanId.Enterprise]: 0,
};

const PLAN_FEATURES: Record<string, string[]> = {
  [PlanId.Starter]: [
    "5 team members",
    "Basic expense tracking",
    "Standard reports",
    "Email support",
  ],
  [PlanId.Business]: [
    "15 team members",
    "Salary management",
    "Approval workflows",
    "PDF/Excel export",
    "Priority support",
  ],
  [PlanId.Pro]: [
    "50 team members",
    "Asset tracking",
    "Budget alerts",
    "Advanced analytics",
    "API access",
    "Dedicated support",
  ],
  [PlanId.Enterprise]: [
    "Unlimited users",
    "Custom integrations",
    "SLA guarantee",
    "White-label option",
    "On-premise option",
    "24/7 support",
  ],
};

const PLAN_BADGE: Record<string, string> = {
  [PlanId.Starter]: "bg-muted/50 text-muted-foreground",
  [PlanId.Business]: "bg-chart-2/15 text-chart-2",
  [PlanId.Pro]: "bg-primary/10 text-primary",
  [PlanId.Enterprise]: "bg-chart-3/15 text-chart-3",
};

const activeCompanies = DEMO_COMPANIES.filter((c) => c.active);
const totalMRR = activeCompanies.reduce(
  (sum, c) => sum + (PLAN_PRICES[c.planId] ?? 0),
  0,
);
const totalUsers = DEMO_COMPANIES.reduce((sum, c) => sum + c.userCount, 0);

const STATS_KPIS = [
  {
    label: "Total Companies",
    value: String(DEMO_COMPANIES.length),
    change: "+2 this quarter",
    changeType: "positive" as const,
    sparkline: [2, 3, 3, 4, 4, 5],
  },
  {
    label: "Active Subscriptions",
    value: String(activeCompanies.length),
    change: "+1 this month",
    changeType: "positive" as const,
    sparkline: [2, 2, 3, 3, 4, 4],
  },
  {
    label: "Monthly Recurring Revenue",
    value: `$${totalMRR.toLocaleString()}/mo`,
    change: "+22% MoM",
    changeType: "positive" as const,
    sparkline: [390, 498, 576, 605, 684, totalMRR],
  },
  {
    label: "Total Active Users",
    value: String(totalUsers),
    change: "+12 this month",
    changeType: "positive" as const,
    sparkline: [28, 33, 38, 42, 48, totalUsers],
  },
];

type DisableDialog = { open: boolean; company: SuperCompany | null };

export function SuperAdminPage() {
  const [companies, setCompanies] = useState(DEMO_COMPANIES);
  const [disableDialog, setDisableDialog] = useState<DisableDialog>({
    open: false,
    company: null,
  });
  const [disableReason, setDisableReason] = useState("");

  const openDisable = (company: SuperCompany) => {
    setDisableReason("");
    setDisableDialog({ open: true, company });
  };

  const confirmDisable = () => {
    if (!disableDialog.company) return;
    setCompanies((prev) =>
      prev.map((c) =>
        c.id === disableDialog.company!.id ? { ...c, active: false } : c,
      ),
    );
    toast.error(`${disableDialog.company.name} has been disabled`);
    setDisableDialog({ open: false, company: null });
  };

  const enableCompany = (company: SuperCompany) => {
    setCompanies((prev) =>
      prev.map((c) => (c.id === company.id ? { ...c, active: true } : c)),
    );
    toast.success(`${company.name} has been re-enabled`);
  };

  const planBreakdown = Object.values(PlanId).map((pid) => ({
    planId: pid,
    activeCount: companies.filter((c) => c.active && c.planId === pid).length,
    price: PLAN_PRICES[pid] ?? 0,
    maxUsers: PLAN_MAX_USERS[pid] ?? 0,
    features: PLAN_FEATURES[pid] ?? [],
  }));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 space-y-8"
    >
      <PageHeader
        data-ocid="super_admin.header"
        title="Super Admin Panel"
        description="Platform-wide SaaS metrics and company management"
        icon={Shield}
      />

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {STATS_KPIS.map((k, i) => (
          <KPICard
            key={k.label}
            data={k}
            delay={i * 0.08}
            data-ocid={`super_admin.kpi.${i + 1}`}
          />
        ))}
      </div>

      {/* Companies Table */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Client Companies
          </h3>
        </div>
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Company
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Plan
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Users
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Owner Email
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Created
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="w-28" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map((c, i) => (
                  <TableRow
                    key={c.id.toString()}
                    data-ocid={`super_admin.companies_table.row.${i + 1}`}
                    className="hover:bg-muted/20 transition-colors"
                  >
                    <TableCell className="py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-3.5 h-3.5 text-primary" />
                        </div>
                        <span className="font-medium text-sm">{c.name}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      <span
                        className={`text-xs font-medium px-2 py-0.5 rounded-full ${PLAN_BADGE[c.planId]}`}
                      >
                        {c.planId}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 text-right tabular-nums text-sm">
                      {c.userCount}
                    </TableCell>
                    <TableCell className="py-3 text-sm text-muted-foreground">
                      {c.ownerEmail}
                    </TableCell>
                    <TableCell className="py-3 text-sm text-muted-foreground">
                      {new Date(Number(c.createdAt)).toLocaleDateString(
                        "en-IN",
                        { day: "numeric", month: "short", year: "numeric" },
                      )}
                    </TableCell>
                    <TableCell className="py-3">
                      <StatusBadge status={c.active ? "active" : "inactive"} />
                    </TableCell>
                    <TableCell className="py-3 text-right">
                      {c.active ? (
                        <Button
                          data-ocid={`super_admin.disable_button.${i + 1}`}
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs text-destructive border-destructive/30 hover:bg-destructive/10"
                          onClick={() => openDisable(c)}
                        >
                          <Ban className="w-3 h-3 mr-1" />
                          Disable
                        </Button>
                      ) : (
                        <Button
                          data-ocid={`super_admin.enable_button.${i + 1}`}
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs text-chart-2 border-chart-2/30 hover:bg-chart-2/10"
                          onClick={() => enableCompany(c)}
                        >
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Enable
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>

      {/* Subscription Plans Table */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-primary" />
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
            Subscription Plans
          </h3>
        </div>
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Plan
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Price/mo
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Max Users
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground text-right">
                    Active Companies
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Features
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {planBreakdown.map((plan, i) => (
                  <TableRow
                    key={plan.planId}
                    data-ocid={`super_admin.plans_table.row.${i + 1}`}
                    className="hover:bg-muted/20 transition-colors"
                  >
                    <TableCell className="py-3">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${PLAN_BADGE[plan.planId]}`}
                      >
                        {plan.planId}
                      </span>
                    </TableCell>
                    <TableCell className="py-3 text-right font-mono font-medium">
                      {plan.planId === PlanId.Enterprise
                        ? "Custom"
                        : `$${plan.price}`}
                    </TableCell>
                    <TableCell className="py-3 text-right">
                      {plan.planId === PlanId.Enterprise ? "∞" : plan.maxUsers}
                    </TableCell>
                    <TableCell className="py-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <Users className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="font-semibold">
                          {plan.activeCount}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="flex flex-wrap gap-1">
                        {plan.features.slice(0, 3).map((f) => (
                          <span
                            key={f}
                            className="text-xs bg-muted/40 px-1.5 py-0.5 rounded text-muted-foreground"
                          >
                            {f}
                          </span>
                        ))}
                        {plan.features.length > 3 && (
                          <span className="text-xs text-muted-foreground">
                            +{plan.features.length - 3} more
                          </span>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      </section>

      {/* Disable Dialog */}
      <AlertDialog
        open={disableDialog.open}
        onOpenChange={(open) => setDisableDialog((d) => ({ ...d, open }))}
      >
        <AlertDialogContent data-ocid="super_admin.disable_dialog">
          <AlertDialogHeader>
            <AlertDialogTitle>Disable Company</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to disable{" "}
              <span className="font-semibold text-foreground">
                {disableDialog.company?.name}
              </span>
              . All users will lose access immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="space-y-2 py-2">
            <Label className="text-sm">Reason for disabling (optional)</Label>
            <Textarea
              data-ocid="super_admin.disable_reason_input"
              placeholder="e.g. Subscription expired, Terms violation..."
              value={disableReason}
              onChange={(e) => setDisableReason(e.target.value)}
              className="min-h-[80px] resize-none"
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel data-ocid="super_admin.disable_cancel_button">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="super_admin.disable_confirm_button"
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={confirmDisable}
            >
              Disable Company
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
