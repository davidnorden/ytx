import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useParams, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { TradeModal } from "@/components/TradeModal";
import { ArrowLeft, TrendingUp, TrendingDown, Users, Eye, Heart, Upload } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import confetti from "canvas-confetti";
import type { Youtuber, PortfolioHolding } from "@shared/schema";

export default function YouTuberDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [tradeModalOpen, setTradeModalOpen] = useState(false);
  const [tradeType, setTradeType] = useState<"buy" | "sell">("buy");

  const { data: youtuber, isLoading } = useQuery<Youtuber>({
    queryKey: ["/api/youtubers", id],
    enabled: !!id && !!user,
  });

  const { data: holding } = useQuery<PortfolioHolding | null>({
    queryKey: ["/api/portfolio", id],
    enabled: !!id && !!user,
  });

  const tradeMutation = useMutation({
    mutationFn: async ({ type, shares }: { type: "buy" | "sell"; shares: number }) => {
      return await apiRequest("POST", `/api/youtubers/${id}/trade`, { type, shares });
    },
    onSuccess: (data: any, variables) => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
      
      setTradeModalOpen(false);
      
      if (variables.type === "buy") {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
          colors: ['#00FF88'],
        });
      }

      toast({
        title: `${variables.type === "buy" ? "Purchase" : "Sale"} Successful!`,
        description: `You ${variables.type === "buy" ? "bought" : "sold"} ${variables.shares} share${variables.shares !== 1 ? 's' : ''} of ${youtuber?.name}`,
      });

      // Show achievement unlock notifications
      if (data?.achievements?.newAchievements?.length > 0) {
        const { newAchievements, ubitsEarned } = data.achievements;
        
        // Celebration confetti for achievements
        confetti({
          particleCount: 100,
          spread: 120,
          origin: { y: 0.6 },
          colors: ['#FFD700', '#FF6B9D', '#00FF88', '#C77DFF'],
        });

        // Fetch achievement details and show detailed toasts
        setTimeout(async () => {
          try {
            const achievementsData: any[] = await apiRequest("GET", "/api/achievements");
            const achievementMap = new Map(achievementsData.map((a: any) => [a.id, a]));
            
            newAchievements.forEach((achievementId: string, index: number) => {
              setTimeout(() => {
                const achievement: any = achievementMap.get(achievementId);
                const rarityColors: Record<string, string> = {
                  common: '🥉',
                  rare: '🥈', 
                  epic: '💜',
                  legendary: '🏆'
                };
                
                if (achievement) {
                  toast({
                    title: `${rarityColors[achievement.rarity as string] || '🎉'} ${achievement.name as string}`,
                    description: `${achievement.description as string} • +${achievement.ubitReward as number} Ubits`,
                    duration: 6000,
                  });
                } else {
                  toast({
                    title: "🎉 Achievement Unlocked!",
                    description: `You unlocked a new achievement! +${Math.floor(ubitsEarned / newAchievements.length)} Ubits`,
                    duration: 5000,
                  });
                }
              }, index * 600);
            });
          } catch (error) {
            // Fallback to generic message if fetch fails
            toast({
              title: "🎉 Achievement Unlocked!",
              description: `You unlocked ${newAchievements.length} achievement${newAchievements.length !== 1 ? 's' : ''}! +${ubitsEarned} Ubits total`,
              duration: 5000,
            });
          }
        }, 800);
      }
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Trade Failed",
        description: error.message || "Unable to complete trade",
        variant: "destructive",
      });
    },
  });

  const handleTrade = (shares: number) => {
    tradeMutation.mutate({ type: tradeType, shares });
  };

  if (isLoading || !youtuber) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <Skeleton className="h-8 w-48" />
          </div>
        </header>
        <main className="max-w-7xl mx-auto px-6 py-8">
          <Skeleton className="h-96 w-full" />
        </main>
      </div>
    );
  }

  const isPositive = youtuber.priceChange24h >= 0;
  const priceChangeColor = isPositive ? "text-chart-2" : "text-destructive";
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  // Generate full chart from price history
  const chartData = youtuber.priceHistory.slice(-30);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <Link href="/marketplace">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* YouTuber Header */}
        <div className="flex flex-col md:flex-row gap-6 items-start">
          <Avatar className="h-32 w-32 border-4 border-border shadow-lg">
            <AvatarImage src={youtuber.thumbnailUrl || undefined} alt={youtuber.name} className="object-cover" />
            <AvatarFallback className="text-3xl font-bold">
              {youtuber.name.substring(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-4">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold font-accent" data-testid="text-youtuber-name">
                  {youtuber.name}
                </h1>
                {youtuber.verified && (
                  <Badge className="bg-primary">Verified</Badge>
                )}
              </div>
              <Badge variant="outline" className="text-sm">{youtuber.category}</Badge>
            </div>

            <div className="flex flex-wrap gap-6">
              <div>
                <div className="text-4xl font-bold font-mono tabular-nums" data-testid="text-current-price">
                  {youtuber.currentPrice.toFixed(2)} Ubits
                </div>
                <div className={`flex items-center gap-2 text-lg font-semibold ${priceChangeColor}`} data-testid="text-price-change">
                  <TrendIcon className="h-5 w-5" />
                  {isPositive ? '+' : ''}{youtuber.priceChange24h.toFixed(2)}% (24h)
                </div>
              </div>

              {holding && (
                <div className="pl-6 border-l">
                  <div className="text-sm text-muted-foreground">You own</div>
                  <div className="text-2xl font-bold tabular-nums" data-testid="text-shares-owned">
                    {holding.shares} shares
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Worth {(holding.shares * youtuber.currentPrice).toFixed(2)} Ubits
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                size="lg"
                onClick={() => {
                  setTradeType("buy");
                  setTradeModalOpen(true);
                }}
                className="bg-chart-2 hover:bg-chart-2"
                data-testid="button-buy"
              >
                <TrendingUp className="mr-2 h-5 w-5" />
                Buy Shares
              </Button>
              {holding && holding.shares > 0 && (
                <Button
                  size="lg"
                  variant="destructive"
                  onClick={() => {
                    setTradeType("sell");
                    setTradeModalOpen(true);
                  }}
                  data-testid="button-sell"
                >
                  <TrendingDown className="mr-2 h-5 w-5" />
                  Sell Shares
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Subscribers</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                {(youtuber.subscriberCount / 1000000).toFixed(2)}M
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Avg Views</CardTitle>
              <Eye className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                {(youtuber.averageViews / 1000).toFixed(0)}K
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Engagement</CardTitle>
              <Heart className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                {(youtuber.engagementRatio * 100).toFixed(1)}%
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Upload Consistency</CardTitle>
              <Upload className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold tabular-nums">
                {(youtuber.uploadConsistency * 100).toFixed(0)}%
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Price Chart */}
        {chartData.length > 1 && (
          <Card>
            <CardHeader>
              <CardTitle>Price History (30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <svg viewBox="0 0 800 200" className="w-full h-full" preserveAspectRatio="none">
                  <path
                    d={generateChartPath(chartData.map(p => p.price))}
                    fill="none"
                    stroke={isPositive ? "hsl(var(--chart-2))" : "hsl(var(--destructive))"}
                    strokeWidth="2"
                  />
                  <path
                    d={generateAreaPath(chartData.map(p => p.price))}
                    fill={isPositive ? "hsl(var(--chart-2) / 0.1)" : "hsl(var(--destructive) / 0.1)"}
                  />
                </svg>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Trade Modal */}
      {user && (
        <TradeModal
          open={tradeModalOpen}
          onClose={() => setTradeModalOpen(false)}
          youtuber={youtuber}
          type={tradeType}
          maxShares={holding?.shares || 0}
          availableUbits={user.ubits}
          onTrade={handleTrade}
          isLoading={tradeMutation.isPending}
        />
      )}
    </div>
  );
}

function generateChartPath(prices: number[]): string {
  if (prices.length < 2) return "";
  
  const max = Math.max(...prices);
  const min = Math.min(...prices);
  const range = max - min || 1;
  
  const points = prices.map((price, i) => {
    const x = (i / (prices.length - 1)) * 800;
    const y = 180 - ((price - min) / range) * 160;
    return `${x},${y}`;
  });
  
  return `M ${points.join(" L ")}`;
}

function generateAreaPath(prices: number[]): string {
  if (prices.length < 2) return "";
  
  const max = Math.max(...prices);
  const min = Math.min(...prices);
  const range = max - min || 1;
  
  const points = prices.map((price, i) => {
    const x = (i / (prices.length - 1)) * 800;
    const y = 180 - ((price - min) / range) * 160;
    return `${x},${y}`;
  });
  
  return `M 0,200 L ${points.join(" L ")} L 800,200 Z`;
}
