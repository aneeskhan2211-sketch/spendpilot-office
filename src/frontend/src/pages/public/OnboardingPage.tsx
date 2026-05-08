import { PlanId } from "@/backend";
import { Badge } from "@/components/ui/badge";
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
import { useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  Mail,
  MapPin,
  Users,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";

const INDUSTRIES = [
  "Technology",
  "Healthcare / Clinic",
  "Education / School",
  "Real Estate",
  "Retail",
  "Manufacturing",
  "Finance / Accounting",
  "Marketing Agency",
  "Logistics",
  "Other",
];

const PLAN_OPTIONS = [
  {
    planId: PlanId.Starter,
    name: "Starter",
    price: "Free",
    desc: "Up to 5 users \u00B7 Basic expense tracking",
    highlight: false,
  },
  {
    planId: PlanId.Business,
    name: "Business",
    price: "$29/mo",
    desc: "Up to 15 users \u00B7 Salary + approvals",
    highlight: true,
  },
  {
    planId: PlanId.Pro,
    name: "Pro",
    price: "$79/mo",
    desc: "Up to 50 users \u00B7 Assets + budgets",
    highlight: false,
  },
  {
    planId: PlanId.Enterprise,
    name: "Enterprise",
    price: "Custom",
    desc: "Unlimited users \u00B7 Custom SLA",
    highlight: false,
  },
];

const STEPS = [
  { label: "Company Info", icon: Building2 },
  { label: "Invite Team", icon: Users },
  { label: "Choose Plan", icon: Zap },
];

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
};

export function OnboardingPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<PlanId>(PlanId.Business);
  const [companyName, setCompanyName] = useState(
    "TechWave Solutions Pvt. Ltd.",
  );
  const [industry, setIndustry] = useState("Technology");
  const [inviteEmails, setInviteEmails] = useState("");

  const goNext = async () => {
    if (step < STEPS.length - 1) {
      setDirection(1);
      setStep(step + 1);
    } else {
      setLoading(true);
      await new Promise((r) => setTimeout(r, 1200));
      toast.success(`${companyName} workspace is ready! \uD83C\uDF89`);
      navigate({ to: "/dashboard" });
    }
  };

  const goBack = () => {
    if (step > 0) {
      setDirection(-1);
      setStep(step - 1);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-background">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg"
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-foreground">
            SpendPilot <span className="text-primary">Office</span>
          </span>
        </div>

        {/* Step progress */}
        <div className="flex items-center mb-8">
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={s.label}
                className="flex items-center"
                style={{ flex: i < STEPS.length - 1 ? "1" : undefined }}
              >
                <div className="flex flex-col items-center gap-1.5">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-smooth ${
                      i < step
                        ? "bg-chart-2 text-background"
                        : i === step
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {i < step ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Icon className="w-4 h-4" />
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-medium hidden sm:block ${i === step ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {s.label}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`flex-1 h-px mx-3 mb-4 transition-smooth ${i < step ? "bg-chart-2" : "bg-border"}`}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Step card */}
        <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-elevated">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={step}
              custom={direction}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ type: "tween", duration: 0.28, ease: "easeInOut" }}
              className="p-6 space-y-5"
            >
              {/* Step 0 \u2014 Company Info */}
              {step === 0 && (
                <>
                  <div>
                    <h2 className="text-xl font-display font-bold mb-1">
                      Set up your company
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      This becomes the workspace for your entire team.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="companyName">Company Name</Label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        data-ocid="onboarding.company_name_input"
                        id="companyName"
                        className="pl-9"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Acme Corp Pvt. Ltd."
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Industry</Label>
                    <Select value={industry} onValueChange={setIndustry}>
                      <SelectTrigger data-ocid="onboarding.industry_select">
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
                  <div className="space-y-1.5">
                    <Label htmlFor="hq">Headquarters Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input
                        data-ocid="onboarding.hq_input"
                        id="hq"
                        className="pl-9"
                        defaultValue="Bandra Kurla Complex, Mumbai"
                        placeholder="City, State"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Step 1 \u2014 Invite Team */}
              {step === 1 && (
                <>
                  <div>
                    <h2 className="text-xl font-display font-bold mb-1">
                      Invite your team
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Add colleagues now or skip and invite from Settings later.
                    </p>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="inviteEmails">Team email addresses</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                      <textarea
                        data-ocid="onboarding.invite_input"
                        id="inviteEmails"
                        value={inviteEmails}
                        onChange={(e) => setInviteEmails(e.target.value)}
                        placeholder="manager@company.com, accountant@company.com"
                        rows={3}
                        className="w-full pl-9 pr-3 pt-2.5 pb-2.5 text-sm bg-input border border-input rounded-md resize-none focus:outline-none focus:ring-1 focus:ring-ring text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Comma or newline separated. They&rsquo;ll receive an
                      invite link.
                    </p>
                  </div>
                  <div className="bg-muted/40 rounded-lg p-3 border border-border">
                    <p className="text-xs text-muted-foreground">
                      <strong className="text-foreground">Tip:</strong> You can
                      assign roles (Manager, Accountant, Employee) after they
                      accept the invite.
                    </p>
                  </div>
                </>
              )}

              {/* Step 2 \u2014 Choose Plan */}
              {step === 2 && (
                <>
                  <div>
                    <h2 className="text-xl font-display font-bold mb-1">
                      Choose your plan
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      You can change this at any time from billing settings.
                    </p>
                  </div>
                  <div className="space-y-2">
                    {PLAN_OPTIONS.map((plan) => (
                      <button
                        key={plan.planId}
                        data-ocid={`onboarding.plan.${plan.name.toLowerCase()}`}
                        type="button"
                        onClick={() => setSelectedPlan(plan.planId)}
                        className={`w-full text-left flex items-center justify-between p-3.5 rounded-xl border transition-smooth ${
                          selectedPlan === plan.planId
                            ? "border-primary bg-primary/5"
                            : "border-border hover:border-primary/40"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-smooth ${
                              selectedPlan === plan.planId
                                ? "border-primary bg-primary"
                                : "border-muted-foreground/40"
                            }`}
                          >
                            {selectedPlan === plan.planId && (
                              <Check className="w-3 h-3 text-primary-foreground" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-foreground">
                                {plan.name}
                              </span>
                              {plan.highlight && (
                                <Badge className="text-[10px] px-1.5 py-0 bg-primary/10 text-primary border-primary/20">
                                  Popular
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground truncate">
                              {plan.desc}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-bold text-foreground flex-shrink-0 ml-3">
                          {plan.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Footer nav */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-muted/20">
            {step > 0 ? (
              <Button
                data-ocid="onboarding.back_button"
                variant="ghost"
                size="sm"
                onClick={goBack}
                type="button"
                className="gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back
              </Button>
            ) : (
              <div />
            )}

            <div className="flex gap-1.5">
              {STEPS.map((s, i) => (
                <div
                  key={s.label}
                  className={`h-1.5 rounded-full transition-smooth ${
                    i === step
                      ? "bg-primary w-4"
                      : i < step
                        ? "bg-chart-2 w-1.5"
                        : "bg-muted-foreground/30 w-1.5"
                  }`}
                />
              ))}
            </div>

            <Button
              data-ocid="onboarding.next_button"
              size="sm"
              onClick={goNext}
              disabled={loading}
              type="button"
              className="gap-1.5"
            >
              {loading ? (
                <span data-ocid="onboarding.loading_state">Setting up...</span>
              ) : step === STEPS.length - 1 ? (
                <>
                  Launch <Zap className="w-3.5 h-3.5" />
                </>
              ) : (
                <>
                  Continue <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </Button>
          </div>
        </div>

        {step === 1 && (
          <div className="text-center mt-4">
            <button
              data-ocid="onboarding.skip_invite_button"
              type="button"
              onClick={goNext}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Skip for now \u2014 invite later
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
