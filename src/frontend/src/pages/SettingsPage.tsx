import { Role } from "@/backend";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { DEMO_COMPANY } from "@/data/seed";
import { useAuth } from "@/hooks/useAuth";
import { Bell, Building2, ImageOff, Lock, Settings, User } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const INDUSTRIES = [
  "Technology & Software",
  "Healthcare & Clinics",
  "Real Estate",
  "Education",
  "Retail & E-commerce",
  "Logistics & Supply Chain",
  "Finance & Accounting",
  "Hospitality",
  "Other",
];

const TIMEZONES = [
  { value: "Asia/Kolkata", label: "IST — Asia/Kolkata" },
  { value: "Asia/Dubai", label: "GST — Asia/Dubai" },
  { value: "Asia/Singapore", label: "SGT — Asia/Singapore" },
  { value: "Europe/London", label: "GMT — Europe/London" },
  { value: "America/New_York", label: "EST — America/New_York" },
];

const CURRENCIES = [
  { value: "INR", label: "INR (₹) — Indian Rupee" },
  { value: "USD", label: "USD ($) — US Dollar" },
  { value: "EUR", label: "EUR (€) — Euro" },
  { value: "GBP", label: "GBP (£) — British Pound" },
  { value: "AED", label: "AED — UAE Dirham" },
];

const NOTIFICATION_PREFS = [
  {
    key: "budget_alerts",
    label: "Budget exceeded alerts",
    desc: "Notify when a category budget is exceeded",
    default: true,
  },
  {
    key: "approval_reminders",
    label: "Approval reminders",
    desc: "Daily digest of expenses pending approval",
    default: true,
  },
  {
    key: "salary_due",
    label: "Salary due alerts",
    desc: "Remind before salary payment deadlines",
    default: false,
  },
  {
    key: "new_expense",
    label: "New expense submissions",
    desc: "Alert when employees submit new expenses",
    default: false,
  },
  {
    key: "audit_summary",
    label: "Weekly audit summary",
    desc: "Weekly digest of all financial actions",
    default: true,
  },
];

const ROLE_BADGE: Record<string, string> = {
  [Role.SuperAdmin]: "bg-chart-4/15 text-chart-4",
  [Role.CompanyOwner]: "bg-chart-1/15 text-chart-1",
  [Role.Manager]: "bg-chart-3/15 text-chart-3",
  [Role.Accountant]: "bg-chart-5/15 text-chart-5",
  [Role.Employee]: "bg-muted/50 text-muted-foreground",
};

export function SettingsPage() {
  const { user, role } = useAuth();

  const [companyName, setCompanyName] = useState(DEMO_COMPANY.name);
  const [industry, setIndustry] = useState("Technology & Software");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [currency, setCurrency] = useState("INR");
  const [notifPrefs, setNotifPrefs] = useState<Record<string, boolean>>(
    Object.fromEntries(NOTIFICATION_PREFS.map((n) => [n.key, n.default])),
  );

  const [displayName, setDisplayName] = useState(user?.name ?? "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleSaveCompany = () => {
    if (!companyName.trim()) {
      toast.error("Company name is required");
      return;
    }
    toast.success("Company settings saved successfully");
  };

  const handleSaveProfile = () => {
    toast.success("Profile updated successfully");
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return;
    }
    toast.success("Password changed successfully");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="p-6 space-y-6"
    >
      <PageHeader
        data-ocid="settings.header"
        title="Settings"
        description="Manage company preferences and your profile"
        icon={Settings}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* LEFT COLUMN */}
        <div className="space-y-6">
          {/* Company Settings */}
          <section className="bg-card border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Building2 className="w-4 h-4 text-primary" />
              <h3 className="font-semibold">Company Settings</h3>
            </div>
            <Separator />

            <div className="space-y-1.5">
              <Label htmlFor="company-name">Company Name</Label>
              <Input
                id="company-name"
                data-ocid="settings.company_name_input"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Industry</Label>
              <Select value={industry} onValueChange={setIndustry}>
                <SelectTrigger data-ocid="settings.industry_select">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {INDUSTRIES.map((ind) => (
                    <SelectItem key={ind} value={ind}>
                      {ind}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Timezone</Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger data-ocid="settings.timezone_select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TIMEZONES.map((tz) => (
                      <SelectItem key={tz.value} value={tz.value}>
                        {tz.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger data-ocid="settings.currency_select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CURRENCIES.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Company Logo Upload (Coming Soon) */}
            <div className="space-y-1.5">
              <Label>Company Logo</Label>
              <div className="flex items-center gap-3 p-3 rounded-lg border border-dashed border-border bg-muted/20 opacity-60">
                <div className="w-10 h-10 rounded-lg bg-muted/50 flex items-center justify-center">
                  <ImageOff className="w-5 h-5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-muted-foreground">
                    Logo upload
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Coming soon — PNG or SVG, max 2MB
                  </p>
                </div>
                <Button
                  data-ocid="settings.logo_upload_button"
                  variant="outline"
                  size="sm"
                  disabled
                >
                  Coming soon
                </Button>
              </div>
            </div>

            <Button
              data-ocid="settings.save_company_button"
              size="sm"
              onClick={handleSaveCompany}
            >
              Save company settings
            </Button>
          </section>

          {/* Notification Preferences */}
          <section className="bg-card border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Bell className="w-4 h-4 text-primary" />
              <h3 className="font-semibold">Notification Preferences</h3>
            </div>
            <Separator />
            <p className="text-xs text-muted-foreground">
              Email notification controls. Changes are saved automatically.
            </p>
            <div className="space-y-4">
              {NOTIFICATION_PREFS.map((pref) => (
                <div
                  key={pref.key}
                  className="flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{pref.label}</p>
                    <p className="text-xs text-muted-foreground">{pref.desc}</p>
                  </div>
                  <Switch
                    data-ocid={`settings.notification.${pref.key}_switch`}
                    checked={notifPrefs[pref.key] ?? false}
                    onCheckedChange={(checked) =>
                      setNotifPrefs((prev) => ({
                        ...prev,
                        [pref.key]: checked,
                      }))
                    }
                  />
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-6">
          {/* Profile Section */}
          <section className="bg-card border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <User className="w-4 h-4 text-primary" />
              <h3 className="font-semibold">Profile</h3>
            </div>
            <Separator />

            {/* Role badge */}
            <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/20">
              <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center font-semibold text-primary text-sm">
                {user?.name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2) ?? "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold truncate">
                  {user?.name ?? "User"}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {user?.email ?? ""}
                </p>
              </div>
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full ${ROLE_BADGE[role] ?? "bg-muted/50 text-muted-foreground"}`}
              >
                {role}
              </span>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="display-name">Display Name</Label>
              <Input
                id="display-name"
                data-ocid="settings.display_name_input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Email</Label>
              <Input
                data-ocid="settings.email_input"
                type="email"
                value={user?.email ?? ""}
                disabled
                className="bg-muted/30"
              />
              <p className="text-xs text-muted-foreground">
                Email address cannot be changed here.
              </p>
            </div>

            <Button
              data-ocid="settings.save_profile_button"
              size="sm"
              onClick={handleSaveProfile}
            >
              Save profile
            </Button>
          </section>

          {/* Change Password */}
          <section className="bg-card border border-border rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-primary" />
              <h3 className="font-semibold">Change Password</h3>
            </div>
            <Separator />

            <div className="space-y-1.5">
              <Label htmlFor="current-password">Current Password</Label>
              <Input
                id="current-password"
                data-ocid="settings.current_password_input"
                type="password"
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                data-ocid="settings.new_password_input"
                type="password"
                placeholder="Min. 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input
                id="confirm-password"
                data-ocid="settings.confirm_password_input"
                type="password"
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            <Button
              data-ocid="settings.change_password_button"
              variant="outline"
              size="sm"
              onClick={handleChangePassword}
            >
              Update password
            </Button>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
