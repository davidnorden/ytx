import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { TrendingUp, Flame, Zap } from "lucide-react";
import type { Youtuber } from "@shared/schema";

type TopMover = Youtuber & {
  priceChange24h: number;
};

export function ThumbnailTicker() {
  const { data: topMovers = [] } = useQuery<TopMover[]>({
    queryKey: ["/api/market/top-movers"],
    refetchInterval: 10000,
  });

  // Filter for trending stocks (significant price movement)
  // priceChange24h is a decimal ratio, so convert to percentage for comparison
  const trendingStocks = topMovers.filter(
    (mover) => Math.abs(mover.priceChange24h * 100) > 3
  );

  // Duplicate the array for seamless looping
  const duplicatedStocks = [...trendingStocks, ...trendingStocks];

  if (trendingStocks.length === 0) {
    return null;
  }

  return (
    <div className="w-full bg-card/50 border-t border-b border-border overflow-hidden backdrop-blur-sm">
      <div className="relative h-24 flex items-center">
        <motion.div
          className="flex gap-4 py-3"
          animate={{
            x: [0, -100 * trendingStocks.length],
          }}
          transition={{
            x: {
              repeat: Infinity,
              repeatType: "loop",
              duration: trendingStocks.length * 3,
              ease: "linear",
            },
          }}
        >
          {duplicatedStocks.map((stock, index) => {
            // Convert decimal ratio to percentage
            const percentChange = stock.priceChange24h * 100;
            const isPositive = percentChange > 0;
            const isHot = percentChange > 5;
            const isTrending = Math.abs(percentChange) > 3;

            return (
              <div
                key={`${stock.id}-${index}`}
                className="flex-shrink-0 w-20 flex flex-col items-center gap-1.5"
                data-testid={`thumbnail-ticker-item-${stock.id}`}
              >
                <div className="relative">
                  <div
                    className={`w-16 h-16 rounded-full overflow-hidden border-2 ${
                      isPositive
                        ? "border-neon-green/50"
                        : "border-hot-pink/50"
                    }`}
                  >
                    {stock.thumbnailUrl ? (
                      <img
                        src={stock.thumbnailUrl}
                        alt={stock.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full bg-muted flex items-center justify-center text-xs font-bold">
                        {stock.name.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  
                  {/* Indicator Badge */}
                  <div className="absolute -top-1 -right-1">
                    {isHot && (
                      <div className="bg-orange-500 rounded-full p-1" title="Hot Stock">
                        <Flame className="h-3 w-3 text-white" />
                      </div>
                    )}
                    {!isHot && isTrending && (
                      <div className="bg-yellow-500 rounded-full p-1" title="Trending">
                        <Zap className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </div>

                  {/* Price Change Badge */}
                  <div
                    className={`absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full text-[10px] font-bold font-mono ${
                      isPositive
                        ? "bg-neon-green/90 text-background"
                        : "bg-hot-pink/90 text-white"
                    }`}
                  >
                    {isPositive ? "+" : ""}
                    {percentChange.toFixed(1)}%
                  </div>
                </div>

                {/* YouTuber Name */}
                <div className="text-[10px] text-center text-muted-foreground font-medium max-w-[80px] truncate">
                  {stock.name}
                </div>
              </div>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}
