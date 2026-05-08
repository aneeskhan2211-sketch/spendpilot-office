import { PlanId } from "@/backend";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PLAN_CONFIGS } from "@/data/seed";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Minus, TrendingUp } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const PRICING_PLANS = [
  {
    planId: PlanId.Starter,
    name: "Starter",
    price: 0,
    priceAnnual: 0,
    maxUsers: 5,
    description: "Perfect for small teams getting started",
    features: [
      "Up to 5 team members",
      "Basic expense tracking",
      "Standard reports",
      "Email support",
      "2GB receipt storage",
    ],
    cta: "Get Started Free",
    highlight: false,
  },
  {
    planId: PlanId.Business,
    name: "Business",
    price: 29,
    priceAnnual: 23,
    maxUsers: 15,
    description: "For growing teams with workflows",
    features: [
      "Up to 15 team members",
      "Expense + salary management",
      "Approval workflows",
      "PDF/Excel export",
      "Priority email support",
      "20GB receipt storage",
    ],
    cta: "Start Free Trial",
    highlight: true,
  },
  {
    planId: PlanId.Pro,
    name: "Pro",
    price: 79,
    priceAnnual: 63,
    maxUsers: 50,
    description: "For larger offices with full control",
    features: [
      "Up to 50 team members",
      "Asset tracking & management",
      "Budget alerts & controls",
      "Advanced analytics",
      "API access",
      "Dedicated support",
      "Unlimited receipt storage",
    ],
    cta: "Start Free Trial",
    highlight: false,
  },
  {
    planId: PlanId.Enterprise,
    name: "Enterprise",
    price: null,
    priceAnnual: null,
    maxUsers: null,
    description: "For large organizations with custom needs",
    features: [
      "Unlimited users",
      "Custom integrations",
      "SLA guarantee (99.9%)",
      "White-label option",
      "On-premise deployment",
      "24/7 dedicated support",
      "Custom contracts",
    ],
    cta: "Contact Sales",
    highlight: false,
  },
];

const COMPARISON_FEATURES = [
  {
    label: "Team members",
    starter: "5",
    business: "15",
    pro: "50",
    enterprise: "Unlimited",
  },
  {
    label: "Expense tracking",
    starter: true,
    business: true,
    pro: true,
    enterprise: true,
  },
  {
    label: "Receipt upload",
    starter: true,
    business: true,
    pro: true,
    enterprise: true,
  },
  {
    label: "Salary management",
    starter: false,
    business: true,
    pro: true,
    enterprise: true,
  },
  {
    label: "Approval workflows",
    starter: false,
    business: true,
    pro: true,
    enterprise: true,
  },
  {
    label: "Asset tracking",
    starter: false,
    business: false,
    pro: true,
    enterprise: true,
  },
  {
    label: "Budget alerts",
    starter: false,
    business: false,
    pro: true,
    enterprise: true,
  },
  {
    label: "Advanced reports",
    starter: false,
    business: true,
    pro: true,
    enterprise: true,
  },
  {
    label: "PDF/Excel export",
    starter: false,
    business: true,
    pro: true,
    enterprise: true,
  },
  {
    label: "API access",
    starter: false,
    business: false,
    pro: true,
    enterprise: true,
  },
  {
    label: "White-label",
    starter: false,
    business: false,
    pro: false,
    enterprise: true,
  },
  {
    label: "Custom SLA",
    starter: false,
    business: false,
    pro: false,
    enterprise: true,
  },
];

const FAQ = [
  {
    q: "Can I switch plans later?",
    a: "Yes, you can upgrade or downgrade at any time. Upgrades take effect immediately and you'll be charged the prorated difference. Downgrades apply at the end of your current billing cycle.",
  },
  {
    q: "How does billing work?",
    a: "Monthly plans are billed at the start of each month. Annual plans are billed upfront for the full year at a 20% discount. All payments are processed securely via Razorpay.",
  },
  {
    q: "Is my company's financial data secure?",
    a: "Absolutely. All data is encrypted at rest (AES-256) and in transit (TLS 1.3). We follow SOC 2 Type II controls and never share your data with third parties. Row-level security ensures your data is completely isolated.",
  },
  {
    q: "What happens when I exceed my user limit?",
    a: "You'll receive an alert when you reach 90% of your user limit. We won't block your team \u2014 you'll have a 7-day grace period to upgrade before new member additions are paused.",
  },
];

type CompVal = string | boolean;

function CompCell({ val }: { val: CompVal }) {
  if (typeof val === "string") {
    return <span className="text-sm font-medium text-foreground">{val}</span>;
  }
  return val ? (
    <Check className="w-4 h-4 text-chart-2 mx-auto" />
  ) : (
    <Minus className="w-4 h-4 text-muted-foreground/40 mx-auto" />
  );
}

export function PricingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <nav className="sticky top-0 z-40 flex items-center justify-between px-6 lg:px-16 h-16 bg-card/90 backdrop-blur-md border-b border-border shadow-subtle">
        <Link to="/">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-subtle">
              <TrendingUp className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-bold text-foreground text-base">
              SpendPilot <span className="text-primary">Office</span>
            </span>
          </div>
        </Link>
        <div className="flex items-center gap-2">
          <Link to="/login">
            <Button data-ocid="pricing.login_button" variant="ghost" size="sm">
              Login
            </Button>
          </Link>
          <Link to="/signup">
            <Button data-ocid="pricing.signup_button" size="sm">
              Get Started
            </Button>
          </Link>
        </div>
      </nav>

      <main className="flex-1 py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <h1 className="text-4xl sm:text-5xl font-display font-bold mb-4">
              Simple, Transparent Pricing
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto mb-8">
              Choose the plan that fits your team. Upgrade or downgrade at any
              time.
            </p>
            <div className="inline-flex items-center gap-3 bg-muted rounded-full p-1">
              <button
                data-ocid="pricing.monthly_toggle"
                type="button"
                onClick={() => setAnnual(false)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-smooth ${
                  !annual
                    ? "bg-card text-foreground shadow-subtle"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Monthly
              </button>
              <button
                data-ocid="pricing.annual_toggle"
                type="button"
                onClick={() => setAnnual(true)}
                className={`px-5 py-2 rounded-full text-sm font-medium transition-smooth flex items-center gap-2 ${
                  annual
                    ? "bg-card text-foreground shadow-subtle"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Annual
                <Badge className="bg-chart-2/20 text-chart-2 border-chart-2/30 text-xs px-2 py-0">
                  20% off
                </Badge>
              </button>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-20">
            {PRICING_PLANS.map((plan, i) => (
              <motion.div
                key={plan.planId}
                data-ocid={`pricing.plan.${i + 1}`}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
                className={`relative bg-card rounded-2xl border flex flex-col p-6 ${
                  plan.highlight
                    ? "border-primary shadow-elevated scale-[1.02]"
                    : "border-border"
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground px-3 py-0.5 text-xs">
                      Most Popular
                    </Badge>
                  </div>
                )}
                <div className="mb-5">
                  <h3 className="font-display font-bold text-lg mb-1">
                    {plan.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-4">
                    {plan.description}
                  </p>
                  <div className="flex items-end gap-1 mb-1">
                    {plan.price === null ? (
                      <span className="text-2xl font-bold font-display">
                        Custom
                      </span>
                    ) : plan.price === 0 ? (
                      <span className="text-2xl font-bold font-display">
                        Free
                      </span>
                    ) : (
                      <>
                        <span className="text-3xl font-bold font-display">
                          $
                          {annual && plan.priceAnnual
                            ? plan.priceAnnual
                            : plan.price}
                        </span>
                        <span className="text-muted-foreground text-sm mb-1">
                          /mo
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {plan.maxUsers
                      ? `Up to ${plan.maxUsers} users`
                      : "Unlimited users"}
                  </p>
                </div>
                <ul className="space-y-2.5 flex-1 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-chart-2 flex-shrink-0 mt-0.5" />
                      <span className="text-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
                <Link to={plan.planId === PlanId.Enterprise ? "/" : "/signup"}>
                  <Button
                    data-ocid={`pricing.plan_cta.${i + 1}`}
                    className="w-full gap-1.5"
                    variant={plan.highlight ? "default" : "outline"}
                  >
                    {plan.cta}
                    {plan.planId !== PlanId.Enterprise && (
                      <ArrowRight className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-20"
          >
            <h2 className="text-2xl font-display font-bold text-center mb-8">
              Full feature comparison
            </h2>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr className="border-b border-border bg-muted/40">
                    <th className="text-left px-5 py-3.5 text-sm font-semibold text-foreground w-2/5">
                      Feature
                    </th>
                    {["Starter", "Business", "Pro", "Enterprise"].map((p) => (
                      <th
                        key={p}
                        className={`px-4 py-3.5 text-sm font-semibold text-center ${p === "Business" ? "text-primary" : "text-foreground"}`}
                      >
                        {p}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_FEATURES.map((row, i) => (
                    <tr
                      key={row.label}
                      className={`border-b border-border ${i % 2 === 0 ? "bg-background" : "bg-muted/20"}`}
                    >
                      <td className="px-5 py-3 text-sm text-muted-foreground">
                        {row.label}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <CompCell val={row.starter} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <CompCell val={row.business} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <CompCell val={row.pro} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        <CompCell val={row.enterprise} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto"
          >
            <h2 className="text-2xl font-display font-bold text-center mb-8">
              Frequently asked questions
            </h2>
            <Accordion type="single" collapsible className="space-y-2">
              {FAQ.map((item, i) => (
                <AccordionItem
                  key={item.q}
                  value={`faq-${i}`}
                  data-ocid={`pricing.faq.${i + 1}`}
                  className="bg-card border border-border rounded-lg px-5 data-[state=open]:border-primary/40"
                >
                  <AccordionTrigger className="text-sm font-medium text-left py-4 hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </main>

      <footer className="bg-card border-t border-border py-6 px-6 text-center text-sm text-muted-foreground mt-16">
        \u00A9 {new Date().getFullYear()} SpendPilot Office. Built with love
        using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noreferrer"
          className="text-primary hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
