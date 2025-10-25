import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { TrendingUp, TrendingDown, ArrowRight } from "lucide-react";
import type { Youtuber } from "@shared/schema";
import { Link } from "wouter";

interface YouTuberCardProps {
  youtuber: Youtuber;
}

export function YouTuberCard({ youtuber }: YouTuberCardProps) {
  const isPositive = youtuber.priceChange24h >= 0;
  const priceChangeColor = isPositive ? "text-chart-2" : "text-destructive";
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  // Generate sparkline path from price history (last 7 points)
  const sparklineData = youtuber.priceHistory.slice(-7);
  const sparklinePath = generateSparkline(sparklineData.map(p => p.price));

  return (
    <Card className="hover-elevate overflow-hidden">
      <div className="p-4">
        <div className="flex items-start gap-4 mb-4">
          <Avatar className="h-16 w-16 border-2 border-border">
            <AvatarImage src={youtuber.thumbnailUrl || undefined} alt={youtuber.name} className="object-cover" />
            <AvatarFallback className="text-lg font-semibold">
              {youtuber.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="font-semibold text-base truncate" data-testid={`text-youtuber-name-${youtuber.id}`}>
                {youtuber.name}
              </h3>
              {youtuber.verified && (
                <Badge variant="secondary" className="text-xs shrink-0">Verified</Badge>
              )}
            </div>
            <Badge variant="outline" className="text-xs" data-testid={`badge-category-${youtuber.id}`}>
              {youtuber.category}
            </Badge>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex items-baseline gap-2 mb-1">
              <span className="text-2xl font-bold font-mono tabular-nums" data-testid={`text-price-${youtuber.id}`}>
                {youtuber.currentPrice.toFixed(2)}
              </span>
              <span className="text-sm text-muted-foreground">Ubits</span>
            </div>
            <div className={`flex items-center gap-1 text-sm font-medium ${priceChangeColor}`} data-testid={`text-change-${youtuber.id}`}>
              <TrendIcon className="h-4 w-4" />
              <span className="tabular-nums">
                {isPositive ? '+' : ''}{youtuber.priceChange24h.toFixed(2)}%
              </span>
              <span className="text-muted-foreground font-normal">24h</span>
            </div>
          </div>

          {sparklineData.length > 1 && (
            <div className="h-12 w-full">
              <svg viewBox="0 0 100 40" className="w-full h-full" preserveAspectRatio="none">
                <path
                  d={sparklinePath}
                  fill="none"
                  stroke={isPositive ? "hsl(var(--chart-2))" : "hsl(var(--destructive))"}
                  strokeWidth="2"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <div className="text-muted-foreground">Subscribers</div>
              <div className="font-semibold tabular-nums">{formatNumber(youtuber.subscriberCount)}</div>
            </div>
            <div>
              <div className="text-muted-foreground">Avg Views</div>
              <div className="font-semibold tabular-nums">{formatNumber(youtuber.averageViews)}</div>
            </div>
          </div>

          <Link href={`/youtuber/${youtuber.id}`}>
            <Button variant="outline" className="w-full" data-testid={`button-view-${youtuber.id}`}>
              View Details
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>
    </Card>
  );
}

function generateSparkline(prices: number[]): string {
  if (prices.length < 2) return "";
  
  const max = Math.max(...prices);
  const min = Math.min(...prices);
  const range = max - min || 1;
  
  const points = prices.map((price, i) => {
    const x = (i / (prices.length - 1)) * 100;
    const y = 35 - ((price - min) / range) * 30;
    return `${x},${y}`;
  });
  
  return `M ${points.join(" L ")}`;
}

function formatNumber(num: number): string {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
}
