import { cn } from "@/lib/utils";
import type { KPIData } from "@/types";
import { Minus, TrendingDown, TrendingUp } from "lucide-react";
import { motion } from "motion/react";

interface KPICardProps {
  data: KPIData;
  className?: string;
  delay?: number;
  "data-ocid"?: string;
}

export function KPICard({
  data,
  className,
  delay = 0,
  "data-ocid": ocid,
}: KPICardProps) {
  const { label, value, change, changeType, sparkline } = data;

  const TrendIcon =
    changeType === "positive"
      ? TrendingUp
      : changeType === "negative"
        ? TrendingDown
        : Minus;

  const trendColor =
    changeType === "positive"
      ? "text-chart-2"
      : changeType === "negative"
        ? "text-chart-4"
        : "text-muted-foreground";

  // Mini sparkline SVG
  const renderSparkline = () => {
    if (!sparkline || sparkline.length < 2) return null;
    const max = Math.max(...sparkline);
    const min = Math.min(...sparkline);
    const range = max - min || 1;
    const w = 80;
    const h = 28;
    const points = sparkline
      .map((v, i) => {
        const x = (i / (sparkline.length - 1)) * w;
        const y = h - ((v - min) / range) * h;
        return `${x},${y}`;
      })
      .join(" ");

    return (
      <svg
        width={w}
        height={h}
        className="opacity-60"
        role="img"
        aria-label="Sparkline"
      >
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={trendColor}
        />
      </svg>
    );
  };

  return (
    <motion.div
      data-ocid={ocid}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.4, 0, 0.2, 1] }}
      className={cn(
        "bg-card rounded-lg border border-border p-5 flex flex-col gap-3 hover:border-primary/30 transition-smooth",
        className,
      )}
    >
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        {label}
      </p>
      <div className="flex items-end justify-between gap-2">
        <p className="text-2xl font-display font-bold text-foreground tabular-nums">
          {value}
        </p>
        {renderSparkline()}
      </div>
      {change && (
        <div
          className={cn(
            "flex items-center gap-1 text-xs font-medium",
            trendColor,
          )}
        >
          <TrendIcon className="w-3.5 h-3.5" />
          <span>{change}</span>
        </div>
      )}
    </motion.div>
  );
}
