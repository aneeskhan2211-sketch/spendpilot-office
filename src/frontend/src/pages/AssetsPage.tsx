import { AssetCategory, AssetCondition } from "@/backend";
import type { Asset } from "@/backend";
import { FilterBar } from "@/components/ui/FilterBar";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { DEMO_ASSETS, DEMO_STAFF } from "@/data/seed";
import {
  AlertTriangle,
  Camera,
  HardDrive,
  IndianRupee,
  Laptop,
  Package,
  Plus,
  Printer,
  Shield,
  ShieldAlert,
  Smartphone,
  Sofa,
  User,
  Wifi,
  Wind,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

// ─── helpers ────────────────────────────────────────────────────────────────

const fmtRupee = (paise: bigint) =>
  `₹${(Number(paise) / 100).toLocaleString("en-IN")}`;

const tsToDate = (ts: bigint) => new Date(Number(ts) / 1_000_000);

const STAFF_MAP = Object.fromEntries(
  DEMO_STAFF.map((s) => [s.id.toString(), s]),
);

type CategoryIconMap = Record<
  string,
  React.ComponentType<{ className?: string }>
>;

const CATEGORY_ICONS: CategoryIconMap = {
  [AssetCategory.Laptop]: Laptop,
  [AssetCategory.Mobile]: Smartphone,
  [AssetCategory.Printer]: Printer,
  [AssetCategory.Router]: Wifi,
  [AssetCategory.Furniture]: Sofa,
  [AssetCategory.AC]: Wind,
  [AssetCategory.CCTV]: Camera,
  [AssetCategory.Other]: Package,
};

const CATEGORY_BG: Record<string, string> = {
  [AssetCategory.Laptop]: "bg-chart-1/15 text-chart-1",
  [AssetCategory.Mobile]: "bg-chart-5/15 text-chart-5",
  [AssetCategory.Printer]: "bg-chart-3/15 text-chart-3",
  [AssetCategory.Router]: "bg-chart-2/15 text-chart-2",
  [AssetCategory.Furniture]: "bg-accent/15 text-accent-foreground",
  [AssetCategory.AC]: "bg-secondary/80 text-secondary-foreground",
  [AssetCategory.CCTV]: "bg-chart-4/15 text-chart-4",
  [AssetCategory.Other]: "bg-muted text-muted-foreground",
};

const CONDITION_CONFIG: Record<string, { label: string; variant: string }> = {
  [AssetCondition.Good]: {
    label: "Good",
    variant: "bg-chart-2/15 text-chart-2 border-chart-2/30",
  },
  [AssetCondition.Fair]: {
    label: "Fair",
    variant: "bg-chart-3/15 text-chart-3 border-chart-3/30",
  },
  [AssetCondition.Poor]: {
    label: "Poor",
    variant: "bg-chart-4/15 text-chart-4 border-chart-4/30 opacity-80",
  },
  [AssetCondition.Damaged]: {
    label: "Damaged",
    variant: "bg-destructive/15 text-destructive border-destructive/30",
  },
};

function warrantyStatus(
  ts?: bigint,
): "expired" | "expiring" | "valid" | "none" {
  if (!ts) return "none";
  const diff = tsToDate(ts).getTime() - Date.now();
  if (diff < 0) return "expired";
  if (diff < 30 * 86400000) return "expiring";
  return "valid";
}

// ─── sub-components ────────────────────────────────────────────────────────

function ConditionBadge({ condition }: { condition: AssetCondition }) {
  const cfg = CONDITION_CONFIG[condition] ?? {
    label: condition,
    variant: "bg-muted text-muted-foreground border-border",
  };
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium border ${
        cfg.variant
      }`}
    >
      {cfg.label}
    </span>
  );
}

// WarrantyBadge removed — unused after refactor

// ─── Asset Card ─────────────────────────────────────────────────────────────

interface AssetCardProps {
  asset: Asset;
  index: number;
  onSelect: (a: Asset) => void;
}

function AssetCard({ asset, index, onSelect }: AssetCardProps) {
  const Icon = CATEGORY_ICONS[asset.category] ?? Package;
  const bgCls = CATEGORY_BG[asset.category] ?? "bg-muted text-muted-foreground";
  const staff = asset.assignedToStaffId
    ? STAFF_MAP[asset.assignedToStaffId.toString()]
    : null;
  const wStatus = warrantyStatus(asset.warrantyExpiry);

  return (
    <motion.button
      type="button"
      data-ocid={`assets.item.${index + 1}`}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.3,
        delay: index * 0.06,
        ease: [0.4, 0, 0.2, 1],
      }}
      onClick={() => onSelect(asset)}
      className="text-left w-full bg-card border border-border rounded-xl p-5 hover:border-primary/30 hover:shadow-elevated transition-smooth group"
    >
      {/* icon + name */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${bgCls}`}
        >
          <Icon className="w-5 h-5" />
        </div>
        <ConditionBadge condition={asset.condition} />
      </div>

      <p className="font-semibold text-foreground text-sm leading-tight mb-1 group-hover:text-primary transition-colors line-clamp-2">
        {asset.name}
      </p>
      <p className="text-xs text-muted-foreground mb-4">{asset.category}</p>

      {/* cost */}
      <div className="flex items-center gap-1.5 mb-3">
        <IndianRupee className="w-3.5 h-3.5 text-muted-foreground" />
        <span className="text-sm font-medium tabular-nums">
          {fmtRupee(asset.purchaseCost)}
        </span>
      </div>

      {/* assigned */}
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
        <User className="w-3.5 h-3.5 flex-shrink-0" />
        <span className="truncate">{staff ? staff.name : "Unassigned"}</span>
      </div>

      {/* warranty */}
      <div className="pt-3 border-t border-border">
        {wStatus === "expired" && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-chart-4 bg-chart-4/10 px-2 py-0.5 rounded-full">
            <ShieldAlert className="w-3 h-3" /> Warranty Expired
          </span>
        )}
        {wStatus === "expiring" && (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-chart-3 bg-chart-3/10 px-2 py-0.5 rounded-full">
            <AlertTriangle className="w-3 h-3" /> Expires Soon
          </span>
        )}
        {wStatus === "valid" && asset.warrantyExpiry && (
          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
            <Shield className="w-3 h-3" />
            Until {tsToDate(asset.warrantyExpiry).toLocaleDateString("en-IN")}
          </span>
        )}
        {wStatus === "none" && (
          <span className="text-xs text-muted-foreground">
            No warranty info
          </span>
        )}
      </div>
    </motion.button>
  );
}

// ─── Asset Detail Sheet ──────────────────────────────────────────────────────

function AssetDetailSheet({
  asset,
  open,
  onClose,
}: {
  asset: Asset | null;
  open: boolean;
  onClose: () => void;
}) {
  if (!asset) return null;
  const Icon = CATEGORY_ICONS[asset.category] ?? Package;
  const bgCls = CATEGORY_BG[asset.category] ?? "bg-muted text-muted-foreground";
  const staff = asset.assignedToStaffId
    ? STAFF_MAP[asset.assignedToStaffId.toString()]
    : null;
  const wStatus = warrantyStatus(asset.warrantyExpiry);

  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent
        data-ocid="assets.detail.sheet"
        className="w-full sm:max-w-lg overflow-y-auto"
      >
        <SheetHeader className="mb-6">
          <div className="flex items-center gap-4">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center ${bgCls}`}
            >
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <SheetTitle className="text-lg font-bold leading-tight">
                {asset.name}
              </SheetTitle>
              <p className="text-sm text-muted-foreground mt-0.5">
                {asset.category}
              </p>
            </div>
          </div>
        </SheetHeader>

        {/* Warranty status banner */}
        {wStatus === "expired" && (
          <div className="mb-4 flex items-center gap-2 bg-chart-4/10 border border-chart-4/20 text-chart-4 rounded-lg px-4 py-3 text-sm">
            <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            <span>
              Warranty expired on{" "}
              {tsToDate(asset.warrantyExpiry!).toLocaleDateString("en-IN")}
            </span>
          </div>
        )}
        {wStatus === "expiring" && (
          <div className="mb-4 flex items-center gap-2 bg-chart-3/10 border border-chart-3/20 text-chart-3 rounded-lg px-4 py-3 text-sm">
            <AlertTriangle className="w-4 h-4 flex-shrink-0" />
            <span>
              Warranty expires on{" "}
              {tsToDate(asset.warrantyExpiry!).toLocaleDateString("en-IN")}
            </span>
          </div>
        )}

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          {(
            [
              ["Purchase Cost", fmtRupee(asset.purchaseCost)],
              [
                "Purchase Date",
                tsToDate(asset.purchaseDate).toLocaleDateString("en-IN"),
              ],
              [
                "Condition",
                <ConditionBadge key="c" condition={asset.condition} />,
              ],
              [
                "Warranty",
                asset.warrantyExpiry
                  ? tsToDate(asset.warrantyExpiry).toLocaleDateString("en-IN")
                  : "—",
              ],
            ] as [string, React.ReactNode][]
          ).map(([label, value]) => (
            <div key={label} className="bg-muted/30 rounded-lg p-3">
              <p className="text-xs text-muted-foreground mb-1">{label}</p>
              <p className="text-sm font-medium">{value}</p>
            </div>
          ))}
        </div>

        {/* Assigned employee */}
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            Assigned Employee
          </p>
          {staff ? (
            <div className="flex items-center gap-3 bg-muted/30 rounded-lg p-4">
              <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-sm">{staff.name}</p>
                <p className="text-xs text-muted-foreground">
                  {staff.designation}
                </p>
              </div>
              <StatusBadge status={staff.status} className="ml-auto" />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic">
              Not assigned to any employee
            </p>
          )}
        </div>

        {/* Maintenance notes */}
        {asset.maintenanceNotes && (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
              Maintenance Notes
            </p>
            <div className="bg-muted/30 rounded-lg p-4">
              <div className="flex items-start gap-2">
                <Wrench className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <p className="text-sm text-foreground/90 leading-relaxed">
                  {asset.maintenanceNotes}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-2">
          <Button
            data-ocid="assets.detail.edit_button"
            className="flex-1"
            onClick={() => {
              toast.info("Edit functionality coming soon");
              onClose();
            }}
          >
            Edit Asset
          </Button>
          <Button
            data-ocid="assets.detail.close_button"
            variant="outline"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ─── Add Asset Dialog ────────────────────────────────────────────────────────

function AddAssetDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    name: "",
    category: "",
    purchaseDate: "",
    purchaseCost: "",
    assignedTo: "",
    warrantyExpiry: "",
    condition: "",
    notes: "",
  });

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.category || !form.purchaseCost || !form.condition) {
      toast.error("Please fill all required fields");
      return;
    }
    toast.success(`Asset "${form.name}" added successfully`);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent
        data-ocid="assets.add.dialog"
        className="sm:max-w-lg max-h-[90vh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-primary" />
            Add New Asset
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="asset-name">
              Asset Name <span className="text-chart-4">*</span>
            </Label>
            <Input
              data-ocid="assets.add.name.input"
              id="asset-name"
              placeholder="e.g. MacBook Pro M3"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>
                Category <span className="text-chart-4">*</span>
              </Label>
              <Select
                value={form.category}
                onValueChange={(v) => set("category", v)}
              >
                <SelectTrigger data-ocid="assets.add.category.select">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(AssetCategory).map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>
                Condition <span className="text-chart-4">*</span>
              </Label>
              <Select
                value={form.condition}
                onValueChange={(v) => set("condition", v)}
              >
                <SelectTrigger data-ocid="assets.add.condition.select">
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  {Object.values(AssetCondition).map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="purchase-date">Purchase Date</Label>
              <Input
                data-ocid="assets.add.purchase_date.input"
                id="purchase-date"
                type="date"
                value={form.purchaseDate}
                onChange={(e) => set("purchaseDate", e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="purchase-cost">
                Purchase Cost (₹) <span className="text-chart-4">*</span>
              </Label>
              <Input
                data-ocid="assets.add.purchase_cost.input"
                id="purchase-cost"
                type="number"
                placeholder="45000"
                value={form.purchaseCost}
                onChange={(e) => set("purchaseCost", e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Assigned Employee</Label>
              <Select
                value={form.assignedTo}
                onValueChange={(v) => set("assignedTo", v)}
              >
                <SelectTrigger data-ocid="assets.add.assigned_to.select">
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Unassigned</SelectItem>
                  {DEMO_STAFF.map((s) => (
                    <SelectItem key={s.id.toString()} value={s.id.toString()}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="warranty-expiry">Warranty Expiry</Label>
              <Input
                data-ocid="assets.add.warranty_expiry.input"
                id="warranty-expiry"
                type="date"
                value={form.warrantyExpiry}
                onChange={(e) => set("warrantyExpiry", e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="asset-notes">Maintenance Notes</Label>
            <Textarea
              data-ocid="assets.add.notes.textarea"
              id="asset-notes"
              placeholder="Any notes about this asset..."
              rows={3}
              value={form.notes}
              onChange={(e) => set("notes", e.target.value)}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              data-ocid="assets.add.submit_button"
              type="submit"
              className="flex-1"
            >
              Add Asset
            </Button>
            <Button
              data-ocid="assets.add.cancel_button"
              type="button"
              variant="outline"
              onClick={onClose}
            >
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ─── Summary Cards ────────────────────────────────────────────────────────────

function SummaryCard({
  label,
  value,
  icon: Icon,
  className,
  delay,
  "data-ocid": ocid,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  className?: string;
  delay?: number;
  "data-ocid"?: string;
}) {
  return (
    <motion.div
      data-ocid={ocid}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: delay ?? 0, ease: [0.4, 0, 0.2, 1] }}
      className={`bg-card border border-border rounded-xl p-5 flex flex-col gap-3 hover:border-primary/30 transition-smooth ${
        className ?? ""
      }`}
    >
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <Icon className="w-4 h-4 text-primary" />
        </div>
      </div>
      <p className="text-2xl font-display font-bold tabular-nums">{value}</p>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export function AssetsPage() {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  // Derived stats
  const totalValue = DEMO_ASSETS.reduce(
    (sum, a) => sum + Number(a.purchaseCost),
    0,
  );
  const expiringWarranties = DEMO_ASSETS.filter(
    (a) => warrantyStatus(a.warrantyExpiry) === "expiring",
  ).length;
  const expiredWarranties = DEMO_ASSETS.filter(
    (a) => warrantyStatus(a.warrantyExpiry) === "expired",
  ).length;
  const underRepair = DEMO_ASSETS.filter(
    (a) =>
      a.condition === AssetCondition.Poor ||
      a.condition === AssetCondition.Damaged,
  ).length;

  // Filter logic
  const filtered = useMemo(() => {
    return DEMO_ASSETS.filter((a) => {
      const q = search.toLowerCase();
      if (
        q &&
        !a.name.toLowerCase().includes(q) &&
        !a.category.toLowerCase().includes(q)
      )
        return false;
      if (
        filters.category &&
        filters.category !== "all" &&
        a.category !== filters.category
      )
        return false;
      if (
        filters.condition &&
        filters.condition !== "all" &&
        a.condition !== filters.condition
      )
        return false;
      if (filters.assignedTo && filters.assignedTo !== "all") {
        const staffId = a.assignedToStaffId?.toString();
        if (filters.assignedTo === "unassigned" && staffId) return false;
        if (
          filters.assignedTo !== "unassigned" &&
          staffId !== filters.assignedTo
        )
          return false;
      }
      return true;
    });
  }, [search, filters]);

  const handleSelectAsset = (a: Asset) => {
    setSelectedAsset(a);
    setDetailOpen(true);
  };

  // Warning banner assets
  const soonExpiring = DEMO_ASSETS.filter(
    (a) => warrantyStatus(a.warrantyExpiry) === "expiring",
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 space-y-6"
    >
      <PageHeader
        data-ocid="assets.header"
        title="Office Assets"
        description={`${DEMO_ASSETS.length} assets tracked • ${Object.keys(AssetCategory).length} categories`}
        icon={HardDrive}
        actions={
          <Button
            data-ocid="assets.add_button"
            size="sm"
            className="gap-1.5"
            onClick={() => setAddOpen(true)}
          >
            <Plus className="w-3.5 h-3.5" /> Add Asset
          </Button>
        }
      />

      {/* Warranty expiry warning banner */}
      <AnimatePresence>
        {soonExpiring.length > 0 && (
          <motion.div
            data-ocid="assets.warranty_alert"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-start gap-3 bg-chart-3/10 border border-chart-3/25 rounded-xl px-4 py-3.5"
          >
            <AlertTriangle className="w-4 h-4 text-chart-3 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-semibold text-chart-3">
                {soonExpiring.length} asset
                {soonExpiring.length > 1 ? "s have" : " has"} warranties
                expiring within 30 days
              </p>
              <p className="text-xs text-chart-3/80 mt-0.5">
                {soonExpiring.map((a) => a.name).join(", ")}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary KPI cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          data-ocid="assets.kpi.total_assets"
          label="Total Assets"
          value={DEMO_ASSETS.length.toString()}
          icon={HardDrive}
          delay={0}
        />
        <SummaryCard
          data-ocid="assets.kpi.total_value"
          label="Total Value"
          value={fmtRupee(BigInt(totalValue))}
          icon={IndianRupee}
          delay={0.07}
        />
        <SummaryCard
          data-ocid="assets.kpi.expiring_warranties"
          label="Expiring Warranties"
          value={`${expiringWarranties + expiredWarranties}`}
          icon={ShieldAlert}
          delay={0.14}
        />
        <SummaryCard
          data-ocid="assets.kpi.under_repair"
          label="Needs Attention"
          value={underRepair.toString()}
          icon={Wrench}
          delay={0.21}
        />
      </div>

      {/* Filters */}
      <FilterBar
        data-ocid="assets.filters"
        searchPlaceholder="Search assets..."
        searchValue={search}
        onSearchChange={setSearch}
        filters={[
          {
            key: "category",
            placeholder: "All Categories",
            options: Object.values(AssetCategory).map((c) => ({
              value: c,
              label: c,
            })),
          },
          {
            key: "condition",
            placeholder: "All Conditions",
            options: Object.values(AssetCondition).map((c) => ({
              value: c,
              label: c,
            })),
          },
          {
            key: "assignedTo",
            placeholder: "All Employees",
            options: [
              { value: "unassigned", label: "Unassigned" },
              ...DEMO_STAFF.map((s) => ({
                value: s.id.toString(),
                label: s.name,
              })),
            ],
          },
        ]}
        filterValues={filters}
        onFilterChange={(k, v) => setFilters((p) => ({ ...p, [k]: v }))}
        onReset={() => {
          setSearch("");
          setFilters({});
        }}
      />

      {/* Results count */}
      {(search || Object.values(filters).some((v) => v && v !== "all")) && (
        <p className="text-sm text-muted-foreground">
          Showing {filtered.length} of {DEMO_ASSETS.length} assets
        </p>
      )}

      {/* Asset grid */}
      {filtered.length === 0 ? (
        <motion.div
          data-ocid="assets.empty_state"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <Package className="w-8 h-8 text-muted-foreground" />
          </div>
          <p className="text-foreground font-semibold mb-1">No assets found</p>
          <p className="text-sm text-muted-foreground mb-4">
            Try adjusting your search or filters
          </p>
          <Button
            data-ocid="assets.empty_state.add_button"
            size="sm"
            variant="outline"
            onClick={() => setAddOpen(true)}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" /> Add First Asset
          </Button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((asset, idx) => (
            <AssetCard
              key={asset.id.toString()}
              asset={asset}
              index={idx}
              onSelect={handleSelectAsset}
            />
          ))}
        </div>
      )}

      {/* Category legend */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="bg-card border border-border rounded-xl p-5"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-4">
          Category Breakdown
        </p>
        <div className="flex flex-wrap gap-3">
          {Object.values(AssetCategory).map((cat) => {
            const Icon = CATEGORY_ICONS[cat] ?? Package;
            const count = DEMO_ASSETS.filter((a) => a.category === cat).length;
            if (count === 0) return null;
            const bg = CATEGORY_BG[cat] ?? "bg-muted text-muted-foreground";
            return (
              <button
                key={cat}
                type="button"
                data-ocid={`assets.category.${cat.toLowerCase()}`}
                onClick={() =>
                  setFilters((p) => ({
                    ...p,
                    category: p.category === cat ? "all" : cat,
                  }))
                }
                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition-smooth ${
                  filters.category === cat
                    ? "border-primary text-primary bg-primary/10"
                    : "border-border hover:border-primary/30"
                } ${bg}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat}
                <Badge
                  variant="secondary"
                  className="ml-0.5 text-xs h-4 px-1.5"
                >
                  {count}
                </Badge>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Dialogs */}
      <AssetDetailSheet
        asset={selectedAsset}
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
      />
      <AddAssetDialog open={addOpen} onClose={() => setAddOpen(false)} />
    </motion.div>
  );
}
