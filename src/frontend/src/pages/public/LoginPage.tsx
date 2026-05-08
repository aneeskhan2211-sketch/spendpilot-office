import { Role } from "@/backend";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAppStore } from "@/store/appStore";
import type { AuthUser } from "@/types";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  BadgeCheck,
  Chrome,
  Eye,
  EyeOff,
  Mail,
  Phone,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const DEMO_ROLES: Array<{
  label: string;
  role: Role;
  name: string;
  email: string;
  color: string;
}> = [
  {
    label: "Employee",
    role: Role.Employee,
    name: "Sneha Patel",
    email: "sneha.patel@techwave.in",
    color: "bg-chart-2",
  },
  {
    label: "Manager",
    role: Role.Manager,
    name: "Arjun Mehta",
    email: "arjun.mehta@techwave.in",
    color: "bg-chart-1",
  },
  {
    label: "Accountant",
    role: Role.Accountant,
    name: "Anita Joshi",
    email: "anita.joshi@techwave.in",
    color: "bg-chart-3",
  },
  {
    label: "Owner",
    role: Role.CompanyOwner,
    name: "Rahul Gupta",
    email: "rahul.gupta@techwave.in",
    color: "bg-chart-5",
  },
  {
    label: "Super Admin",
    role: Role.SuperAdmin,
    name: "Platform Admin",
    email: "admin@spendpilot.com",
    color: "bg-destructive",
  },
];

export function LoginPage() {
  const navigate = useNavigate();
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);
  const setCurrentCompanyId = useAppStore((s) => s.setCurrentCompanyId);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [roleLoading, setRoleLoading] = useState<string | null>(null);
  const [email, setEmail] = useState("arjun.mehta@techwave.in");
  const [password, setPassword] = useState("demo1234");
  const [phone, setPhone] = useState("");
  const [otpSent, setOtpSent] = useState(false);

  const doLogin = (user: AuthUser) => {
    setCurrentUser(user);
    setCurrentCompanyId(BigInt(1));
    toast.success(`Welcome back, ${user.name.split(" ")[0]}!`);
    navigate({ to: "/dashboard" });
  };

  const handleEmailLogin = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 800));
    doLogin({
      id: "demo-user-1",
      name: "Arjun Mehta",
      email,
      role: Role.Manager,
      companyId: BigInt(1),
    });
  };

  const handleRoleLogin = async (demo: (typeof DEMO_ROLES)[0]) => {
    setRoleLoading(demo.label);
    await new Promise((r) => setTimeout(r, 600));
    doLogin({
      id: `demo-${demo.label.toLowerCase().replace(" ", "-")}`,
      name: demo.name,
      email: demo.email,
      role: demo.role,
      companyId: BigInt(1),
    });
  };

  const handleSendOtp = () => {
    setOtpSent(true);
    toast.success("OTP sent to your phone!");
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel */}
      <div className="hidden lg:flex w-[420px] flex-shrink-0 bg-muted/30 border-r border-border flex-col justify-between p-12">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <TrendingUp className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-display font-bold">
            SpendPilot <span className="text-primary">Office</span>
          </span>
        </div>
        <div>
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <blockquote className="text-xl font-display font-semibold text-foreground leading-relaxed mb-4">
              &ldquo;We cut our month-end reconciliation from 3 days to 2 hours
              with SpendPilot.&rdquo;
            </blockquote>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-chart-1 flex items-center justify-center text-xs font-bold text-background">
                MN
              </div>
              <div>
                <div className="text-sm font-semibold">Dr. Meera Nair</div>
                <div className="text-xs text-muted-foreground">
                  Operations Head, Apollo Smile Clinic
                </div>
              </div>
            </div>
          </motion.div>
        </div>
        <div className="text-xs text-muted-foreground">
          \u00A9 {new Date().getFullYear()} SpendPilot Office
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden text-center mb-8">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center mx-auto mb-3">
              <TrendingUp className="w-5 h-5 text-primary-foreground" />
            </div>
          </div>

          <div className="mb-7">
            <h1 className="text-2xl font-display font-bold">
              Sign in to your account
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Welcome back &mdash; let&rsquo;s get your finances in order.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 shadow-elevated">
            <Tabs defaultValue="email">
              <TabsList className="w-full mb-6">
                <TabsTrigger
                  data-ocid="login.tab.email"
                  value="email"
                  className="flex-1 gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" /> Email
                </TabsTrigger>
                <TabsTrigger
                  data-ocid="login.tab.phone"
                  value="phone"
                  className="flex-1 gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" /> Phone OTP
                </TabsTrigger>
              </TabsList>

              <TabsContent value="email" className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    data-ocid="login.email_input"
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="password">Password</Label>
                    <button
                      type="button"
                      className="text-xs text-primary hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <Input
                      data-ocid="login.password_input"
                      id="password"
                      type={showPass ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022"
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      aria-label={showPass ? "Hide password" : "Show password"}
                    >
                      {showPass ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                <Button
                  data-ocid="login.submit_button"
                  className="w-full"
                  onClick={handleEmailLogin}
                  disabled={loading}
                  type="button"
                >
                  {loading ? (
                    <span data-ocid="login.loading_state">Signing in...</span>
                  ) : (
                    "Sign in"
                  )}
                </Button>
              </TabsContent>

              <TabsContent value="phone" className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Phone Number</Label>
                  <Input
                    data-ocid="login.phone_input"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                  />
                </div>
                {!otpSent ? (
                  <Button
                    data-ocid="login.send_otp_button"
                    className="w-full"
                    onClick={handleSendOtp}
                    type="button"
                  >
                    Send OTP
                  </Button>
                ) : (
                  <>
                    <div className="space-y-1.5">
                      <Label>Enter OTP</Label>
                      <Input
                        data-ocid="login.otp_input"
                        placeholder="6-digit OTP"
                        maxLength={6}
                        className="tracking-widest text-center text-lg"
                      />
                    </div>
                    <Button
                      data-ocid="login.verify_otp_button"
                      className="w-full"
                      onClick={handleEmailLogin}
                      type="button"
                    >
                      Verify &amp; Sign in
                    </Button>
                  </>
                )}
              </TabsContent>
            </Tabs>

            <div className="flex items-center gap-3 my-5">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">or</span>
              <Separator className="flex-1" />
            </div>

            <Button
              data-ocid="login.google_button"
              variant="outline"
              className="w-full gap-2"
              type="button"
              onClick={handleEmailLogin}
            >
              <Chrome className="w-4 h-4" /> Continue with Google
            </Button>
          </div>

          {/* Demo role selector */}
          <div className="mt-5 bg-card border border-border/60 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <BadgeCheck className="w-4 h-4 text-primary" />
              <span className="text-xs font-semibold text-foreground">
                Quick demo access
              </span>
              <span className="text-xs text-muted-foreground">
                \u2014 click any role to log in instantly
              </span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {DEMO_ROLES.map((demo) => (
                <button
                  key={demo.label}
                  data-ocid={`login.demo_role.${demo.label.toLowerCase().replace(" ", "_")}`}
                  type="button"
                  onClick={() => handleRoleLogin(demo)}
                  disabled={roleLoading !== null}
                  className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg border border-border hover:border-primary/40 hover:bg-primary/5 transition-smooth disabled:opacity-50 group"
                >
                  <div
                    className={`w-8 h-8 rounded-full ${demo.color} flex items-center justify-center text-[10px] font-bold text-background`}
                  >
                    {roleLoading === demo.label ? "..." : demo.name.charAt(0)}
                  </div>
                  <span className="text-[10px] text-muted-foreground group-hover:text-foreground transition-colors leading-tight text-center">
                    {demo.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-5">
            Don&rsquo;t have an account?{" "}
            <Link
              to="/signup"
              className="text-primary hover:underline font-medium"
            >
              Sign up free
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
