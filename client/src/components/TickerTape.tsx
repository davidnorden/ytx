import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown } from "lucide-react";
import type { Youtuber } from "@shared/schema";

export function TickerTape() {
  const { data: topMovers } = useQuery<Youtuber[]>({
    queryKey: ["/api/market/top-movers"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  if (!topMovers || topMovers.length === 0) return null;

  // Duplicate the array to create seamless infinite scroll
  const tickerItems = [...topMovers, ...topMovers, ...topMovers];

  return (
    <div 
      className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-t border-border overflow-hidden"
      data-testid="ticker-tape"
    >
      <div className="ticker-container">
        <div className="ticker-scroll">
          {tickerItems.map((youtuber, index) => {
            const isPositive = youtuber.priceChange24h >= 0;
            const changePercent = (youtuber.priceChange24h * 100).toFixed(2);
            
            return (
              <div
                key={`${youtuber.id}-${index}`}
                className="ticker-item inline-flex items-center gap-2 px-6 py-2 whitespace-nowrap"
                data-testid={`ticker-item-${youtuber.id}`}
              >
                <span className="font-semibold text-foreground">
                  {youtuber.name}
                </span>
                <span className="text-muted-foreground font-mono">
                  {Math.round(youtuber.currentPrice).toLocaleString()}ų
                </span>
                <div
                  className={`flex items-center gap-1 ${
                    isPositive ? "text-green-500" : "text-red-500"
                  }`}
                >
                  {isPositive ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  <span className="font-mono font-semibold">
                    {isPositive ? "+" : ""}{changePercent}%
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
