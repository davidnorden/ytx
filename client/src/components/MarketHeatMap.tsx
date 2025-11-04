import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { TrendingUp, TrendingDown, Flame, Zap } from "lucide-react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Link } from "wouter";
import type { Youtuber } from "@shared/schema";

interface HeatMapYoutuber extends Youtuber {
  priceChange24h: number;
}

export function MarketHeatMap() {
  const { data: youtubers = [], isLoading } = useQuery<HeatMapYoutuber[]>({
    queryKey: ["/api/youtubers"],
    refetchInterval: 10000,
  });

  // Calculate market cap for sizing
  const getMarketCapSize = (marketCap: number) => {
    if (marketCap > 5000000000) return "large"; // 5B+ Ubits
    if (marketCap > 1000000000) return "medium"; // 1B-5B Ubits
    return "small"; // <1B Ubits
  };

  // Calculate market cap for sizing
  const calculateMarketCap = (youtuber: HeatMapYoutuber) => {
    const totalShares = 10000000; // 10M shares per YouTuber
    return youtuber.currentPrice * totalShares;
  };

  // Determine base state (rising/falling) and hot status separately
  const getCardState = (youtuber: HeatMapYoutuber) => {
    const percentChange = youtuber.priceChange24h * 100;
    
    if (percentChange > 0) return "rising"; // Green
    if (percentChange < 0) return "falling"; // Red
    return "neutral"; // Gray
  };

  const isHot = (youtuber: HeatMapYoutuber) => {
    const percentChange = youtuber.priceChange24h * 100;
    return Math.abs(percentChange) > 5; // Hot = high volatility
  };

  const getCardColors = (state: string) => {
    switch (state) {
      case "rising":
        return {
          border: "border-neon-green/60",
          bg: "bg-neon-green/5",
          glow: "shadow-[0_0_15px_rgba(34,197,94,0.2)]",
          text: "text-neon-green",
        };
      case "falling":
        return {
          border: "border-hot-pink/60",
          bg: "bg-hot-pink/5",
          glow: "shadow-[0_0_15px_rgba(236,72,153,0.2)]",
          text: "text-hot-pink",
        };
      default:
        return {
          border: "border-border",
          bg: "bg-card/50",
          glow: "",
          text: "text-muted-foreground",
        };
    }
  };

  const getSizeClass = (size: string) => {
    switch (size) {
      case "large":
        return { 
          grid: "col-span-2 row-span-2", 
          height: "h-64",
          gradient: "bg-gradient-to-br from-orange-600/30 via-red-600/25 to-red-900/20"
        };
      case "medium":
        return { 
          grid: "col-span-2", 
          height: "h-40",
          gradient: "bg-gradient-to-br from-orange-700/25 via-red-700/20 to-red-900/15"
        };
      default:
        return { 
          grid: "col-span-1", 
          height: "h-32",
          gradient: "bg-gradient-to-br from-red-800/20 via-red-900/15 to-red-950/10"
        };
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        <h2 className="text-2xl font-bold font-accent">Market Heat Map</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {[...Array(24)].map((_, i) => (
            <div
              key={i}
              className="h-32 bg-card/50 border border-border rounded-md animate-pulse"
            />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold font-accent">Market Heat Map</h2>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5" data-testid="legend-rising">
            <div className="w-3 h-3 rounded-sm bg-neon-green/20 border border-neon-green/60" />
            <span className="text-muted-foreground">Rising</span>
          </div>
          <div className="flex items-center gap-1.5" data-testid="legend-falling">
            <div className="w-3 h-3 rounded-sm bg-hot-pink/20 border border-hot-pink/60" />
            <span className="text-muted-foreground">Falling</span>
          </div>
          <div className="flex items-center gap-1.5" data-testid="legend-hot">
            <Flame className="h-3 w-3 text-yellow-500" />
            <span className="text-muted-foreground">Hot (&gt;5%)</span>
          </div>
        </div>
      </div>

      {/* Bloomberg-style Heat Map Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 auto-rows-fr">
        {youtubers.map((youtuber) => {
          const state = getCardState(youtuber);
          const colors = getCardColors(state);
          const marketCap = calculateMarketCap(youtuber);
          const sizeType = getMarketCapSize(marketCap);
          const sizeClasses = getSizeClass(sizeType);
          const percentChange = youtuber.priceChange24h * 100;
          const stockIsHot = isHot(youtuber);
          const isPositive = percentChange >= 0;

          return (
            <Link key={youtuber.id} href={`/youtuber/${youtuber.id}`}>
              <motion.div
                className={`relative ${sizeClasses.height} ${sizeClasses.grid} ${colors.border} border rounded-md p-3 cursor-pointer overflow-hidden group`}
                data-testid={`heatmap-card-${youtuber.id}`}
                whileHover={{ scale: 1.02 }}
                transition={{
                  scale: {
                    duration: 0.2,
                  },
                }}
              >
                {/* Base gradient background - brighter for larger cards */}
                <div className={`absolute inset-0 ${sizeClasses.gradient}`} />
                
                {/* Subtle overlay for depth */}
                <div className="absolute inset-0 bg-gradient-to-br from-transparent via-transparent to-background/30" />
                
                {/* Hover brightening effect */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Content */}
                <div className="relative z-10 h-full flex flex-col justify-between">
                  {/* Header with avatar and indicators */}
                  <div className="flex items-start gap-2">
                    <Avatar className="h-10 w-10 shrink-0 border border-border">
                      <AvatarImage src={youtuber.thumbnailUrl || undefined} alt={youtuber.name} className="object-cover" />
                      <AvatarFallback className="text-xs font-semibold bg-gradient-to-br from-primary/20 to-primary/10">
                        {youtuber.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm truncate leading-tight">
                        {youtuber.name}
                      </h3>
                      <p className="text-[10px] text-muted-foreground truncate">
                        {youtuber.category}
                      </p>
                    </div>
                    
                    {/* Indicator badges */}
                    <div className="flex gap-1 shrink-0">
                      {stockIsHot && (
                        <Flame className="h-3.5 w-3.5 text-yellow-500" />
                      )}
                      {Math.abs(percentChange) > 3 && !stockIsHot && (
                        <Zap className="h-3.5 w-3.5 text-primary" />
                      )}
                    </div>
                  </div>

                  {/* Price and change */}
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-1.5">
                      <span className="text-lg font-bold font-mono tabular-nums">
                        {youtuber.currentPrice.toFixed(2)}
                      </span>
                      <span className="text-xs text-muted-foreground">Ʉ</span>
                    </div>

                    <div className="flex items-center gap-1">
                      {isPositive ? (
                        <TrendingUp className={`h-3 w-3 ${colors.text}`} />
                      ) : (
                        <TrendingDown className={`h-3 w-3 ${colors.text}`} />
                      )}
                      <span className={`text-xs font-bold font-mono tabular-nums ${colors.text}`}>
                        {isPositive ? "+" : ""}
                        {percentChange.toFixed(2)}%
                      </span>
                    </div>

                    {/* Market cap indicator */}
                    <div className="text-[10px] text-muted-foreground font-mono tabular-nums">
                      {(youtuber.subscriberCount / 1000000).toFixed(1)}M subs
                    </div>
                  </div>
                </div>

                {/* Pulse animation overlay for hot stocks */}
                {stockIsHot && (
                  <motion.div
                    className="absolute inset-0 border-2 border-yellow-500/40 rounded-md pointer-events-none"
                    animate={{
                      opacity: [0.2, 0.5, 0.2],
                    }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                )}
              </motion.div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
