import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCheck,
  CheckCircle2,
  Info,
  Settings2,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

type NotificationType = "warning" | "info" | "success" | "system";
type NotificationCategory = "approval" | "system" | "budget" | "general";

interface Notification {
  id: number;
  type: NotificationType;
  category: NotificationCategory;
  title: string;
  body: string;
  time: string;
  read: boolean;
}

const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 1,
    type: "warning",
    category: "budget",
    title: "Budget Exceeded",
    body: "Office Supplies budget exceeded by ₹2,445 for November 2024. Consider reviewing discretionary spending.",
    time: "2h ago",
    read: false,
  },
  {
    id: 2,
    type: "info",
    category: "approval",
    title: "Expense Pending Approval",
    body: "MacBook Pro M3 expense of ₹24,990 submitted by Priya Sharma is awaiting your review.",
    time: "5h ago",
    read: false,
  },
  {
    id: 3,
    type: "info",
    category: "approval",
    title: "Travel Expense Rejected",
    body: "Mumbai to Delhi flight ticket (₹15,600) submitted by Vikram Singh was rejected by the manager.",
    time: "7h ago",
    read: false,
  },
  {
    id: 4,
    type: "success",
    category: "general",
    title: "Salary Processed",
    body: "November salaries for 3 staff members have been marked as paid. Total disbursement: ₹3,05,000.",
    time: "1d ago",
    read: false,
  },
  {
    id: 5,
    type: "info",
    category: "general",
    title: "New Vendor Added",
    body: "Dell Technologies was added as a verified hardware vendor.",
    time: "2d ago",
    read: true,
  },
  {
    id: 6,
    type: "success",
    category: "approval",
    title: "Expense Approved",
    body: "AWS cloud infrastructure invoice of ₹41,508 was approved by Finance.",
    time: "3d ago",
    read: true,
  },
  {
    id: 7,
    type: "system",
    category: "system",
    title: "Subscription Renewal Upcoming",
    body: "Your Pro plan renews on Dec 1, 2024. Ensure payment details are up to date.",
    time: "4d ago",
    read: true,
  },
  {
    id: 8,
    type: "warning",
    category: "budget",
    title: "Rent Budget Warning",
    body: "Office Rent budget is at 93% utilization for November. Only ₹25,500 remaining.",
    time: "5d ago",
    read: true,
  },
];

const TYPE_CONFIG: Record<
  NotificationType,
  { icon: typeof Bell; activeClasses: string; dotClass: string }
> = {
  warning: {
    icon: AlertTriangle,
    activeClasses: "bg-chart-3/10 border-chart-3/25",
    dotClass: "bg-chart-3",
  },
  info: {
    icon: Info,
    activeClasses: "bg-primary/8 border-primary/20",
    dotClass: "bg-primary",
  },
  success: {
    icon: CheckCircle2,
    activeClasses: "bg-chart-2/10 border-chart-2/25",
    dotClass: "bg-chart-2",
  },
  system: {
    icon: Settings2,
    activeClasses: "bg-chart-5/10 border-chart-5/25",
    dotClass: "bg-chart-5",
  },
};

const TABS = [
  { key: "all", label: "All" },
  { key: "unread", label: "Unread" },
  { key: "approval", label: "Approvals" },
  { key: "system", label: "System" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

export function NotificationsPage() {
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [activeTab, setActiveTab] = useState<TabKey>("all");

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  const markRead = (id: number) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    );
  };

  const filtered = notifications.filter((n) => {
    if (activeTab === "unread") return !n.read;
    if (activeTab === "approval") return n.category === "approval";
    if (activeTab === "system") return n.category === "system";
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 space-y-5"
    >
      <PageHeader
        data-ocid="notifications.header"
        title="Notifications"
        description="Stay up to date with your company activity"
        icon={Bell}
        actions={
          <Button
            data-ocid="notifications.mark_all_read_button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={markAllRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck className="w-3.5 h-3.5" />
            Mark all read
          </Button>
        }
      />

      {/* Tabs */}
      <div className="flex gap-1 bg-muted/30 rounded-lg p-1 w-fit">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            data-ocid={`notifications.${tab.key}_tab`}
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              "px-3 py-1.5 rounded-md text-sm font-medium transition-smooth",
              activeTab === tab.key
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {tab.label}
            {tab.key === "unread" && unreadCount > 0 && (
              <span className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                {unreadCount}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Notification List */}
      {filtered.length === 0 ? (
        <motion.div
          data-ocid="notifications.empty_state"
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-20 text-center"
        >
          <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center mb-4">
            <BellOff className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground mb-1">
            No notifications yet
          </h3>
          <p className="text-sm text-muted-foreground max-w-xs">
            When there's activity in your company, you'll see notifications
            here.
          </p>
        </motion.div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((n, i) => {
            const cfg = TYPE_CONFIG[n.type];
            const NotifIcon = cfg.icon;
            return (
              <motion.div
                key={n.id}
                data-ocid={`notifications.item.${i + 1}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className={cn(
                  "flex items-start gap-4 p-4 rounded-xl border transition-smooth cursor-pointer",
                  n.read
                    ? "bg-card border-border opacity-60 hover:opacity-80"
                    : cn(cfg.activeClasses, "hover:brightness-105"),
                )}
                onClick={() => !n.read && markRead(n.id)}
              >
                {/* Icon */}
                <div
                  className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5",
                    n.read ? "bg-muted/50" : cfg.activeClasses,
                  )}
                >
                  <NotifIcon
                    className={cn(
                      "w-4 h-4",
                      n.read ? "text-muted-foreground" : cfg.dotClass,
                    )}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-semibold truncate">{n.title}</p>
                    {!n.read && (
                      <span
                        className={cn(
                          "w-1.5 h-1.5 rounded-full flex-shrink-0",
                          cfg.dotClass,
                        )}
                      />
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {n.body}
                  </p>
                </div>

                <span className="text-xs text-muted-foreground flex-shrink-0 mt-0.5">
                  {n.time}
                </span>
              </motion.div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
