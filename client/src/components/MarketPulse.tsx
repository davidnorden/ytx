import { useQuery } from "@tanstack/react-query";
import { Activity } from "lucide-react";
import { motion } from "framer-motion";
import type { Transaction, Youtuber } from "@shared/schema";

type ActivityTransaction = Transaction & { youtuber: Youtuber };

export function MarketPulse() {
  const { data: recentActivity } = useQuery<ActivityTransaction[]>({
    queryKey: ["/api/activity/recent"],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  const activityCount = recentActivity?.length || 0;
  const isActive = activityCount > 0;

  return (
    <div className="flex items-center gap-2" data-testid="market-pulse">
      <div className="relative">
        <Activity className="h-4 w-4 text-muted-foreground" />
        {isActive && (
          <motion.div
            className="absolute -top-1 -right-1 h-2 w-2 bg-chart-2 rounded-full"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [1, 0.8, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        )}
      </div>
      <span className="text-xs text-muted-foreground hidden sm:inline">
        {isActive ? "Live Market Activity" : "Market Quiet"}
      </span>
    </div>
  );
}

interface LiveIndicatorProps {
  show?: boolean;
  label?: string;
}

export function LiveIndicator({ show = true, label = "LIVE" }: LiveIndicatorProps) {
  if (!show) return null;

  return (
    <div className="flex items-center gap-1.5" data-testid="live-indicator">
      <motion.div
        className="h-2 w-2 bg-destructive rounded-full"
        animate={{
          opacity: [1, 0.3, 1],
        }}
        transition={{
          duration: 1.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <span className="text-xs font-semibold text-destructive tracking-wide">{label}</span>
    </div>
  );
}
