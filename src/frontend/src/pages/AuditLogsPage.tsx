import type { AuditLog } from "@/backend";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
import { DEMO_AUDIT_LOGS } from "@/data/seed";
import type { Principal } from "@icp-sdk/core/principal";

const mkActor = (id: string) => id as unknown as Principal;
import { ClipboardList, Filter, Search, X } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";

const ACTION_CONFIG: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  EXPENSE_APPROVED: {
    label: "Approved",
    color: "text-chart-2",
    bg: "bg-chart-2/10",
  },
  EXPENSE_CREATED: {
    label: "Created",
    color: "text-chart-1",
    bg: "bg-chart-1/10",
  },
  EXPENSE_REJECTED: {
    label: "Rejected",
    color: "text-chart-4",
    bg: "bg-chart-4/10",
  },
  EXPENSE_DELETED: {
    label: "Deleted",
    color: "text-chart-3",
    bg: "bg-chart-3/10",
  },
  SALARY_PAID: {
    label: "Paid",
    color: "text-chart-2",
    bg: "bg-chart-2/10",
  },
  BUDGET_EXCEEDED: {
    label: "Alert",
    color: "text-chart-4",
    bg: "bg-chart-4/10",
  },
  ASSET_ASSIGNED: {
    label: "Updated",
    color: "text-muted-foreground",
    bg: "bg-muted/40",
  },
};

const ACTOR_MAP: Record<string, string> = {
  "demo-user-1": "Arjun Mehta",
  "demo-user-manager": "Arjun Mehta",
  "demo-user-accountant": "Anita Joshi",
  system: "System",
};

const ALL_ACTIONS = [
  { value: "all", label: "All Actions" },
  { value: "EXPENSE_APPROVED", label: "Approved" },
  { value: "EXPENSE_CREATED", label: "Created" },
  { value: "EXPENSE_REJECTED", label: "Rejected" },
  { value: "SALARY_PAID", label: "Salary Paid" },
  { value: "BUDGET_EXCEEDED", label: "Budget Alert" },
  { value: "ASSET_ASSIGNED", label: "Asset" },
];

const EXTENDED_LOGS: AuditLog[] = [
  ...DEMO_AUDIT_LOGS,
  {
    id: BigInt(6),
    action: "EXPENSE_REJECTED",
    actorId: mkActor("demo-user-manager"),
    entityType: "Expense",
    entityId: BigInt(7),
    details: "Travel expense ₹15,600 rejected — exceeds monthly travel cap",
    companyId: BigInt(1),
    createdAt: BigInt(Date.now() - 1 * 86400000),
  },
  {
    id: BigInt(7),
    action: "EXPENSE_CREATED",
    actorId: mkActor("demo-user-1"),
    entityType: "Expense",
    entityId: BigInt(6),
    details: "Office rent ₹32,450 submitted for BKC branch",
    companyId: BigInt(1),
    createdAt: BigInt(Date.now() - 6 * 86400000),
  },
  {
    id: BigInt(8),
    action: "SALARY_PAID",
    actorId: mkActor("demo-user-accountant"),
    entityType: "Salary",
    entityId: BigInt(2),
    details: "Salary paid to Rahul Gupta for Nov 2024 — ₹1,47,000",
    companyId: BigInt(1),
    createdAt: BigInt(Date.now() - 5 * 86400000),
  },
];

export function AuditLogsPage() {
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [actorFilter, setActorFilter] = useState("all");

  const allActors = useMemo(() => {
    const unique = new Set(
      EXTENDED_LOGS.map(
        (l) => ACTOR_MAP[String(l.actorId)] ?? String(l.actorId),
      ),
    );
    return ["all", ...Array.from(unique)];
  }, []);

  const filtered = useMemo(() => {
    return EXTENDED_LOGS.filter((l) => {
      const actorName = ACTOR_MAP[String(l.actorId)] ?? String(l.actorId);
      const matchesSearch =
        !search ||
        l.details.toLowerCase().includes(search.toLowerCase()) ||
        l.action.toLowerCase().includes(search.toLowerCase()) ||
        actorName.toLowerCase().includes(search.toLowerCase());
      const matchesAction = actionFilter === "all" || l.action === actionFilter;
      const matchesActor = actorFilter === "all" || actorName === actorFilter;
      return matchesSearch && matchesAction && matchesActor;
    });
  }, [search, actionFilter, actorFilter]);

  const hasFilters = search || actionFilter !== "all" || actorFilter !== "all";

  const clearFilters = () => {
    setSearch("");
    setActionFilter("all");
    setActorFilter("all");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 space-y-6"
    >
      <PageHeader
        data-ocid="audit_logs.header"
        title="Audit Logs"
        description="Immutable record of all financial and administrative actions"
        icon={ClipboardList}
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            data-ocid="audit_logs.search_input"
            placeholder="Search logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={actionFilter} onValueChange={setActionFilter}>
          <SelectTrigger
            data-ocid="audit_logs.action_filter_select"
            className="w-full sm:w-44"
          >
            <Filter className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
            <SelectValue placeholder="Action type" />
          </SelectTrigger>
          <SelectContent>
            {ALL_ACTIONS.map((a) => (
              <SelectItem key={a.value} value={a.value}>
                {a.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={actorFilter} onValueChange={setActorFilter}>
          <SelectTrigger
            data-ocid="audit_logs.actor_filter_select"
            className="w-full sm:w-40"
          >
            <SelectValue placeholder="Actor" />
          </SelectTrigger>
          <SelectContent>
            {allActors.map((a) => (
              <SelectItem key={a} value={a}>
                {a === "all" ? "All Actors" : a}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {hasFilters && (
          <Button
            data-ocid="audit_logs.clear_filters_button"
            variant="ghost"
            size="sm"
            onClick={clearFilters}
            className="gap-1.5"
          >
            <X className="w-3.5 h-3.5" />
            Clear
          </Button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          data-ocid="audit_logs.empty_state"
          icon={ClipboardList}
          title="No matching logs"
          description="Try adjusting your filters or search query."
        />
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground w-36">
                    Timestamp
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Actor
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Action Type
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Entity
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Details
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((l, i) => {
                  const cfg = ACTION_CONFIG[l.action] ?? {
                    label: l.action,
                    color: "text-muted-foreground",
                    bg: "bg-muted/40",
                  };
                  const actorName =
                    ACTOR_MAP[String(l.actorId)] ?? String(l.actorId);
                  return (
                    <TableRow
                      key={l.id.toString()}
                      data-ocid={`audit_logs.table.row.${i + 1}`}
                      className="hover:bg-muted/20 transition-colors"
                    >
                      <TableCell className="py-3">
                        <span className="text-xs text-muted-foreground font-mono whitespace-nowrap">
                          {new Date(
                            Number(l.createdAt) / 1_000_000,
                          ).toLocaleString("en-IN", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </span>
                      </TableCell>
                      <TableCell className="py-3">
                        <span className="text-sm font-medium">{actorName}</span>
                      </TableCell>
                      <TableCell className="py-3">
                        <span
                          className={`inline-flex items-center text-xs font-semibold px-2 py-0.5 rounded-full font-mono ${cfg.color} ${cfg.bg}`}
                        >
                          {l.action}
                        </span>
                      </TableCell>
                      <TableCell className="py-3">
                        <span className="text-xs text-muted-foreground">
                          {l.entityType}{" "}
                          <span className="font-mono">
                            #{l.entityId.toString()}
                          </span>
                        </span>
                      </TableCell>
                      <TableCell className="py-3">
                        <span className="text-sm text-muted-foreground">
                          {l.details}
                        </span>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </div>
      )}
    </motion.div>
  );
}
