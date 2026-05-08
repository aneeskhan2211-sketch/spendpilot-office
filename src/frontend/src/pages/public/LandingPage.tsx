import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  LayoutDashboard,
  PieChart,
  Receipt,
  Shield,
  Star,
  TrendingUp,
  Users,
  Wallet,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

const FEATURES = [
  {
    icon: Receipt,
    title: "Expense Tracking",
    desc: "Capture every expense with receipts, categories, and vendor details. No more lost bills.",
  },
  {
    icon: CheckCircle2,
    title: "Approval Workflows",
    desc: "Multi-level approval chains from employee submission to accountant verification.",
  },
  {
    icon: Users,
    title: "Salary Management",
    desc: "Process monthly payroll, track advances, bonuses, and generate salary receipts.",
  },
  {
    icon: LayoutDashboard,
    title: "Asset Tracking",
    desc: "Monitor laptops, mobiles, furniture and equipment with warranty and maintenance alerts.",
  },
  {
    icon: PieChart,
    title: "Budget Control",
    desc: "Set category budgets, get warned at 80% usage, and never overspend again.",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    desc: "Branch-wise, vendor-wise, and employee-wise reports exportable to PDF and Excel.",
  },
];

const TESTIMONIALS = [
  {
    name: "Dr. Meera Nair",
    title: "Operations Head, Apollo Smile Clinic",
    initials: "MN",
    accent: "bg-chart-1",
    quote:
      "We used spreadsheets for 4 years. SpendPilot cut our month-end reconciliation from 3 days to 2 hours. Absolute game-changer for a busy clinic.",
    stars: 5,
  },
  {
    name: "Rohan Kapoor",
    title: "Founder, Brandcraft Digital Agency",
    initials: "RK",
    accent: "bg-chart-2",
    quote:
      "Approval workflows saved us from so many rogue purchases. My team submits, I approve on mobile — done. Expense drama is gone from my life.",
    stars: 5,
  },
  {
    name: "Sunita Reddy",
    title: "Principal, Oakridge International School",
    initials: "SR",
    accent: "bg-chart-3",
    quote:
      "Managing 80+ staff salaries and department expenses across 3 campuses is now effortless. The budget alert system alone is worth every rupee.",
    stars: 5,
  },
];

const STATS = [
  { value: "2,400+", label: "Companies trusted" },
  { value: "\u20B9180Cr+", label: "Expenses managed" },
  { value: "98.7%", label: "Uptime SLA" },
  { value: "4.9/5", label: "Customer rating" },
];

const CHART_MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
const CHART_BARS = [42, 58, 65, 74, 88, 100];
const CATEGORY_BARS = [
  { label: "Salaries", pct: 52, color: "bg-chart-1" },
  { label: "Tech", pct: 28, color: "bg-chart-2" },
  { label: "Rent", pct: 14, color: "bg-chart-3" },
  { label: "Other", pct: 6, color: "bg-chart-4" },
];

export function LandingPage() {
  const [activeFeature, setActiveFeature] = useState(0);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Navbar */}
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
        <div className="hidden md:flex items-center gap-1">
          <a
            href="#features"
            className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Features
          </a>
          <Link to="/pricing">
            <button
              type="button"
              className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Pricing
            </button>
          </Link>
          <Link to="/login">
            <Button data-ocid="landing.login_button" variant="ghost" size="sm">
              Login
            </Button>
          </Link>
        </div>
        <Link to="/signup">
          <Button
            data-ocid="landing.signup_button"
            size="sm"
            className="gap-1.5"
          >
            Get Started <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative flex flex-col items-center justify-center px-6 py-24 lg:py-32 text-center overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-3xl" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className="relative max-w-3xl"
        >
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5 text-xs font-medium text-primary mb-6">
            <Zap className="w-3.5 h-3.5" />
            Purpose-built for growing Indian offices
          </div>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-display font-bold text-foreground leading-[1.05] mb-6">
            Office Expenses,
            <span className="block text-primary">Finally Under Control</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            SpendPilot Office gives every role — employee, manager, accountant,
            owner — exactly the tools they need to track, approve, and report
            every rupee your office spends.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/signup">
              <Button
                data-ocid="landing.hero_cta"
                size="lg"
                className="gap-2 px-8 text-base h-12"
              >
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/login">
              <Button
                data-ocid="landing.demo_button"
                variant="outline"
                size="lg"
                className="gap-2 px-8 text-base h-12"
              >
                View Demo
              </Button>
            </Link>
          </div>
        </motion.div>

        {/* Dashboard mockup */}
        <motion.div
          initial={{ opacity: 0, y: 48, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.2, ease: "easeOut" }}
          className="relative mt-16 w-full max-w-5xl"
        >
          <div className="rounded-2xl border border-border overflow-hidden shadow-elevated bg-card">
            <div className="flex items-center gap-2 px-4 py-3 bg-muted/40 border-b border-border">
              <div className="w-3 h-3 rounded-full bg-destructive/60" />
              <div className="w-3 h-3 rounded-full bg-chart-3/60" />
              <div className="w-3 h-3 rounded-full bg-chart-2/60" />
              <div className="flex-1 mx-4 bg-muted rounded-md h-5" />
            </div>
            <div className="p-6 grid grid-cols-4 gap-4">
              {[
                {
                  label: "Total Expenses",
                  val: "\u20B915.1L",
                  change: "+12%",
                  icon: Wallet,
                  color: "text-chart-1",
                },
                {
                  label: "Pending Approvals",
                  val: "7",
                  change: "needs action",
                  icon: CheckCircle2,
                  color: "text-chart-3",
                },
                {
                  label: "Salary Paid",
                  val: "\u20B96.35L",
                  change: "3 pending",
                  icon: Users,
                  color: "text-chart-2",
                },
                {
                  label: "Budget Used",
                  val: "84%",
                  change: "\u26A0 Near limit",
                  icon: PieChart,
                  color: "text-destructive",
                },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="bg-background rounded-xl border border-border p-4"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs text-muted-foreground">
                      {kpi.label}
                    </span>
                    <kpi.icon className={`w-4 h-4 ${kpi.color}`} />
                  </div>
                  <div className="text-xl font-bold font-display">
                    {kpi.val}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    {kpi.change}
                  </div>
                </div>
              ))}
              <div className="col-span-3 bg-background rounded-xl border border-border p-4">
                <div className="text-xs font-medium text-muted-foreground mb-3">
                  Expense Trend — Last 6 Months
                </div>
                <div className="flex items-end gap-2 h-24">
                  {CHART_BARS.map((h) => (
                    <div
                      key={`bar-${h}`}
                      className="flex-1 rounded-t-sm bg-primary/30"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-2">
                  {CHART_MONTHS.map((m) => (
                    <span key={m} className="text-xs text-muted-foreground">
                      {m}
                    </span>
                  ))}
                </div>
              </div>
              <div className="bg-background rounded-xl border border-border p-4">
                <div className="text-xs font-medium text-muted-foreground mb-3">
                  By Category
                </div>
                <div className="space-y-2">
                  {CATEGORY_BARS.map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-muted-foreground">
                          {item.label}
                        </span>
                        <span className="font-medium">{item.pct}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full ${item.color} rounded-full`}
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-3/4 h-16 bg-primary/10 blur-2xl rounded-full pointer-events-none" />
        </motion.div>
      </section>

      {/* Stats bar */}
      <section className="border-y border-border bg-muted/30 py-10 px-6">
        <div className="max-w-4xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-8 text-center">
          {STATS.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
            >
              <div className="text-3xl font-display font-bold text-foreground">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground mt-1">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6 bg-background">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
              Everything your office finance team needs
            </h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Built for clinics, agencies, schools, real-estate offices, and
              every growing business in between.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.button
                  key={f.title}
                  type="button"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.07, duration: 0.35 }}
                  whileHover={{ y: -3 }}
                  onClick={() => setActiveFeature(i)}
                  className={`text-left bg-card rounded-xl border p-6 transition-smooth cursor-pointer ${
                    activeFeature === i
                      ? "border-primary shadow-elevated"
                      : "border-border hover:border-primary/40"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center mb-4 transition-smooth ${
                      activeFeature === i ? "bg-primary" : "bg-primary/10"
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 transition-smooth ${
                        activeFeature === i
                          ? "text-primary-foreground"
                          : "text-primary"
                      }`}
                    />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">
                    {f.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {f.desc}
                  </p>
                </motion.button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 bg-muted/30 border-t border-border">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
              Trusted by offices across India
            </h2>
            <p className="text-muted-foreground text-lg">
              From 5-person startups to 500-seat enterprises.
            </p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t, i) => (
              <motion.div
                key={t.name}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-card rounded-xl border border-border p-6 flex flex-col gap-4"
              >
                <div className="flex gap-1">
                  {Array.from({ length: t.stars }).map((_, si) => (
                    <Star
                      key={`star-${t.name}-${si}`}
                      className="w-4 h-4 fill-chart-3 text-chart-3"
                    />
                  ))}
                </div>
                <p className="text-sm text-foreground leading-relaxed flex-1">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full ${t.accent} flex items-center justify-center text-xs font-bold text-background flex-shrink-0`}
                  >
                    {t.initials}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-foreground">
                      {t.name}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {t.title}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 bg-background border-t border-border">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center"
        >
          <div className="inline-flex w-14 h-14 rounded-2xl bg-primary/10 items-center justify-center mb-6">
            <CreditCard className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
            Start managing expenses smarter
          </h2>
          <p className="text-muted-foreground text-lg mb-8">
            Set up in under 5 minutes. No credit card required for the free
            plan.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/signup">
              <Button
                data-ocid="landing.bottom_cta"
                size="lg"
                className="gap-2 px-8"
              >
                Get Started Free <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/pricing">
              <Button
                data-ocid="landing.view_pricing"
                variant="outline"
                size="lg"
                className="gap-2 px-8"
              >
                View Pricing <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border pt-12 pb-8 px-6">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 sm:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
                  <TrendingUp className="w-3.5 h-3.5 text-primary-foreground" />
                </div>
                <span className="font-display font-bold text-sm">
                  SpendPilot <span className="text-primary">Office</span>
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Enterprise-grade office expense management for every growing
                team.
              </p>
            </div>
            {[
              {
                title: "Product",
                links: ["Features", "Pricing", "Changelog", "Roadmap"],
              },
              {
                title: "Company",
                links: ["About", "Blog", "Careers", "Press"],
              },
              {
                title: "Support",
                links: ["Help Center", "Contact", "Privacy", "Terms"],
              },
            ].map((col) => (
              <div key={col.title}>
                <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-3">
                  {col.title}
                </h4>
                <ul className="space-y-2">
                  {col.links.map((link) => (
                    <li key={link}>
                      <button
                        type="button"
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {link}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
            <span>
              \u00A9 {new Date().getFullYear()} SpendPilot Office. All rights
              reserved.
            </span>
            <span>
              Built with love using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
