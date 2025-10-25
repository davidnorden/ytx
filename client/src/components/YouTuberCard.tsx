import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { TrendingUp, TrendingDown, ArrowRight, Flame, Zap } from "lucide-react";
import type { Youtuber } from "@shared/schema";
import { Link } from "wouter";

interface YouTuberCardProps {
  youtuber: Youtuber;
}

// Category color themes
const CATEGORY_COLORS = {
  Gaming: { bg: "from-purple-500/10 to-pink-500/10", badge: "bg-purple-500/20 text-purple-300 border-purple-500/30" },
  Tech: { bg: "from-blue-500/10 to-cyan-500/10", badge: "bg-blue-500/20 text-blue-300 border-blue-500/30" },
  Education: { bg: "from-green-500/10 to-emerald-500/10", badge: "bg-green-500/20 text-green-300 border-green-500/30" },
  Entertainment: { bg: "from-yellow-500/10 to-orange-500/10", badge: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30" },
  Science: { bg: "from-cyan-500/10 to-blue-500/10", badge: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30" },
  Sports: { bg: "from-red-500/10 to-orange-500/10", badge: "bg-red-500/20 text-red-300 border-red-500/30" },
  Film: { bg: "from-indigo-500/10 to-purple-500/10", badge: "bg-indigo-500/20 text-indigo-300 border-indigo-500/30" },
  Comedy: { bg: "from-pink-500/10 to-rose-500/10", badge: "bg-pink-500/20 text-pink-300 border-pink-500/30" },
  Beauty: { bg: "from-rose-500/10 to-pink-500/10", badge: "bg-rose-500/20 text-rose-300 border-rose-500/30" },
  Food: { bg: "from-orange-500/10 to-amber-500/10", badge: "bg-orange-500/20 text-orange-300 border-orange-500/30" },
  Music: { bg: "from-violet-500/10 to-purple-500/10", badge: "bg-violet-500/20 text-violet-300 border-violet-500/30" },
  Finance: { bg: "from-emerald-500/10 to-green-500/10", badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30" },
  default: { bg: "from-slate-500/10 to-gray-500/10", badge: "bg-slate-500/20 text-slate-300 border-slate-500/30" },
};

export function YouTuberCard({ youtuber }: YouTuberCardProps) {
  const isPositive = youtuber.priceChange24h >= 0;
  const priceChangeColor = isPositive ? "text-chart-2" : "text-destructive";
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  // Generate sparkline path from price history (last 7 points)
  const sparklineData = youtuber.priceHistory.slice(-7);
  const sparklinePath = generateSparkline(sparklineData.map(p => p.price));

  // Get category colors
  const categoryTheme = CATEGORY_COLORS[youtuber.category as keyof typeof CATEGORY_COLORS] || CATEGORY_COLORS.default;

  // Determine if "hot" (high positive change)
  const isHot = youtuber.priceChange24h > 5;
  const isTrending = Math.abs(youtuber.priceChange24h) > 3;

  return (
    <Card className="hover-elevate overflow-hidden group relative">
      {/* Gradient background overlay */}
      <div className={`absolute inset-0 bg-gradient-to-br ${categoryTheme.bg} opacity-50 group-hover:opacity-70 transition-opacity`} />
      
      <div className="p-4 relative">
        <div className="flex items-start gap-4 mb-4">
          <div className="relative">
            <Avatar className="h-16 w-16 border-2 border-border ring-2 ring-background">
              <AvatarImage src={youtuber.thumbnailUrl || undefined} alt={youtuber.name} className="object-cover" />
              <AvatarFallback className="text-lg font-semibold bg-gradient-to-br from-primary/20 to-primary/10">
                {youtuber.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {isHot && (
              <div className="absolute -top-1 -right-1 h-6 w-6 bg-destructive rounded-full flex items-center justify-center animate-pulse">
                <Flame className="h-4 w-4 text-destructive-foreground" />
              </div>
            )}
          </div>
          
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <h3 className="font-semibold text-base truncate flex items-center gap-1.5" data-testid={`text-youtuber-name-${youtuber.id}`}>
                {youtuber.name}
                {isTrending && <Zap className="h-3.5 w-3.5 text-yellow-500 fill-yellow-500 shrink-0" />}
              </h3>
              {youtuber.verified && (
                <Badge variant="secondary" className="text-xs shrink-0 bg-primary/20 text-primary border-primary/30">
                  ✓ Verified
                </Badge>
              )}
            </div>
            <Badge variant="outline" className={`text-xs border ${categoryTheme.badge}`} data-testid={`badge-category-${youtuber.id}`}>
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

          {youtuber.latestVideoThumbnail && (
            <a
              href={`https://youtube.com/watch?v=${youtuber.latestVideoId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block relative rounded-lg overflow-hidden border border-border/50 hover-elevate group/video"
              data-testid={`link-latest-video-${youtuber.id}`}
            >
              <img 
                src={youtuber.latestVideoThumbnail} 
                alt={youtuber.latestVideoTitle || "Latest video"}
                className="w-full aspect-video object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover/video:opacity-100 transition-opacity flex items-end p-2">
                <p className="text-white text-xs font-medium line-clamp-2">
                  {youtuber.latestVideoTitle}
                </p>
              </div>
              <div className="absolute top-2 right-2 bg-black/90 text-white px-2 py-1 rounded text-xs font-medium">
                Latest Video
              </div>
            </a>
          )}

          {sparklineData.length > 1 && (
            <div className="h-12 w-full relative rounded-lg overflow-hidden bg-background/50 backdrop-blur-sm border border-border/50">
              <svg viewBox="0 0 100 40" className="w-full h-full" preserveAspectRatio="none">
                {/* Gradient fill under the line */}
                <defs>
                  <linearGradient id={`gradient-${youtuber.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor={isPositive ? "hsl(var(--chart-2))" : "hsl(var(--destructive))"} stopOpacity="0.3" />
                    <stop offset="100%" stopColor={isPositive ? "hsl(var(--chart-2))" : "hsl(var(--destructive))"} stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d={sparklinePath + " L 100,40 L 0,40 Z"}
                  fill={`url(#gradient-${youtuber.id})`}
                />
                <path
                  d={sparklinePath}
                  fill="none"
                  stroke={isPositive ? "hsl(var(--chart-2))" : "hsl(var(--destructive))"}
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                  className="drop-shadow-lg"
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
