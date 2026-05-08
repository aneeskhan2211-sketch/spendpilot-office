import { Role } from "@/backend";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAppStore } from "@/store/appStore";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Check,
  Chrome,
  Eye,
  EyeOff,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const TRUST_POINTS = [
  "No credit card required for free plan",
  "Setup in under 5 minutes",
  "Cancel or downgrade anytime",
];

export function SignupPage() {
  const navigate = useNavigate();
  const setCurrentUser = useAppStore((s) => s.setCurrentUser);
  const setCurrentCompanyId = useAppStore((s) => s.setCurrentCompanyId);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSignup = async () => {
    if (!agreed) {
      toast.error("Please agree to the terms to continue.");
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 900));
    const name = [firstName, lastName].filter(Boolean).join(" ") || "New User";
    setCurrentUser({
      id: "new-user-1",
      name,
      email: email || "user@company.com",
      role: Role.CompanyOwner,
      companyId: BigInt(1),
    });
    setCurrentCompanyId(BigInt(1));
    toast.success("Account created! Let\u2019s set up your company.");
    navigate({ to: "/onboarding" });
  };

  const handleGoogleSignup = async () => {
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    setCurrentUser({
      id: "google-user-1",
      name: "Arjun Mehta",
      email: "arjun.mehta@gmail.com",
      role: Role.CompanyOwner,
      companyId: BigInt(1),
    });
    setCurrentCompanyId(BigInt(1));
    toast.success("Signed in with Google!");
    navigate({ to: "/onboarding" });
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
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="text-2xl font-display font-bold text-foreground mb-6 leading-tight">
            Join 2,400+ offices that manage expenses smarter.
          </h2>
          <ul className="space-y-3">
            {TRUST_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-chart-2/20 flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-chart-2" />
                </div>
                <span className="text-sm text-muted-foreground">{point}</span>
              </li>
            ))}
          </ul>
          <div className="mt-10 flex items-center gap-3">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <span className="text-xs text-muted-foreground">
              Your data is encrypted at rest and in transit. SOC 2 compliant.
            </span>
          </div>
        </motion.div>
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
              Create your account
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Start managing expenses the smart way \u2014 free forever.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 shadow-elevated space-y-4">
            <Button
              data-ocid="signup.google_button"
              variant="outline"
              className="w-full gap-2"
              type="button"
              onClick={handleGoogleSignup}
              disabled={loading}
            >
              <Chrome className="w-4 h-4" /> Continue with Google
            </Button>

            <div className="flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">
                or create with email
              </span>
              <Separator className="flex-1" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  data-ocid="signup.first_name_input"
                  id="firstName"
                  placeholder="Arjun"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  data-ocid="signup.last_name_input"
                  id="lastName"
                  placeholder="Mehta"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signupEmail">Work Email</Label>
              <Input
                data-ocid="signup.email_input"
                id="signupEmail"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="signupPassword">Password</Label>
              <div className="relative">
                <Input
                  data-ocid="signup.password_input"
                  id="signupPassword"
                  type={showPass ? "text" : "password"}
                  placeholder="Min. 8 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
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

            <div className="flex items-start gap-2.5">
              <Checkbox
                data-ocid="signup.terms_checkbox"
                id="terms"
                checked={agreed}
                onCheckedChange={(v) => setAgreed(!!v)}
              />
              <Label
                htmlFor="terms"
                className="text-xs text-muted-foreground leading-relaxed cursor-pointer"
              >
                I agree to the{" "}
                <button type="button" className="text-primary hover:underline">
                  Terms of Service
                </button>{" "}
                and{" "}
                <button type="button" className="text-primary hover:underline">
                  Privacy Policy
                </button>
              </Label>
            </div>

            <Button
              data-ocid="signup.submit_button"
              className="w-full"
              type="button"
              onClick={handleSignup}
              disabled={loading}
            >
              {loading ? (
                <span data-ocid="signup.loading_state">
                  Creating account...
                </span>
              ) : (
                "Create free account"
              )}
            </Button>
          </div>

          <p className="text-center text-sm text-muted-foreground mt-5">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary hover:underline font-medium"
            >
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
