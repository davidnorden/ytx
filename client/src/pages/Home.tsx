import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { PortfolioSummary } from "@/components/PortfolioSummary";
import { DailyBonusModal } from "@/components/DailyBonusModal";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { TrendingUp, TrendingDown, LogOut, Trophy, Search, RefreshCw, AlertTriangle } from "lucide-react";
import { Link } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { User, Youtuber, PortfolioHolding, Transaction } from "@shared/schema";

interface HoldingWithYoutuber extends PortfolioHolding {
  youtuber: Youtuber;
}

export default function Home() {
  const { user, isLoading: authLoading } = useAuth();
  const [showDailyBonus, setShowDailyBonus] = useState(false);
  const { toast } = useToast();

  const { data: holdings = [], isLoading: holdingsLoading } = useQuery<HoldingWithYoutuber[]>({
    queryKey: ["/api/portfolio"],
    enabled: !!user,
  });

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<(Transaction & { youtuber: Youtuber })[]>({
    queryKey: ["/api/transactions"],
    enabled: !!user,
  });

  const resetAccountMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest<{ message: string }>("POST", "/api/user/reset");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/youtubers"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
      
      toast({
        title: "Account Reset Successful",
        description: "Your account has been reset to starting values. All YouTuber prices have been recalculated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Reset Failed",
        description: error.message || "Failed to reset account. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Check if daily bonus is available
  useEffect(() => {
    if (user) {
      const lastBonus = user.lastDailyBonus ? new Date(user.lastDailyBonus) : null;
      const now = new Date();
      const canClaim = !lastBonus || (now.getTime() - lastBonus.getTime()) >= 24 * 60 * 60 * 1000;
      
      if (canClaim) {
        setShowDailyBonus(true);
      }
    }
  }, [user]);

  const calculatePortfolioValue = () => {
    const holdingsValue = holdings.reduce((sum, h) => sum + (h.shares * h.youtuber.currentPrice), 0);
    return (user?.ubits || 0) + holdingsValue;
  };

  const calculatePortfolioChange = () => {
    if (holdings.length === 0) return 0;
    const totalChange = holdings.reduce((sum, h) => {
      const changePercent = h.youtuber.priceChange24h;
      return sum + changePercent;
    }, 0);
    return totalChange / holdings.length;
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          <Skeleton className="h-32 w-full" />
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const portfolioValue = calculatePortfolioValue();
  const portfolioChange = calculatePortfolioChange();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <Link href="/">
                <h1 className="text-2xl font-bold font-accent cursor-pointer hover-elevate px-2 py-1 rounded-md" data-testid="text-logo">
                  <span className="text-primary">YTX</span>
                </h1>
              </Link>
              <nav className="hidden md:flex items-center gap-4">
                <Link href="/">
                  <Button variant="ghost" data-testid="link-portfolio">Portfolio</Button>
                </Link>
                <Link href="/marketplace">
                  <Button variant="ghost" data-testid="link-marketplace">Marketplace</Button>
                </Link>
                <Link href="/ipos">
                  <Button variant="ghost" data-testid="link-ipos">IPOs</Button>
                </Link>
                <Link href="/leaderboard">
                  <Button variant="ghost" data-testid="link-leaderboard">Leaderboard</Button>
                </Link>
                <Link href="/achievements">
                  <Button variant="ghost" data-testid="link-achievements">Achievements</Button>
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-2 bg-primary/10 rounded-md border border-primary/20">
                <Trophy className="h-4 w-4 text-primary" />
                <span className="font-semibold font-mono tabular-nums text-sm" data-testid="text-header-ubits">
                  {user?.ubits.toLocaleString()} Ubits
                </span>
              </div>
              
              <Avatar className="h-9 w-9 border-2 border-border">
                <AvatarImage src={user?.profileImageUrl || undefined} className="object-cover" />
                <AvatarFallback>
                  {user?.firstName?.[0] || user?.email?.[0] || "U"}
                </AvatarFallback>
              </Avatar>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => window.location.href = "/api/logout"}
                data-testid="button-logout"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">
        {/* Portfolio Summary */}
        {user && (
          <PortfolioSummary
            user={user}
            portfolioValue={portfolioValue}
            portfolioChange={portfolioChange}
            totalAssets={holdings.length}
          />
        )}

        {/* Quick Actions */}
        <div className="flex gap-4">
          <Link href="/marketplace" className="flex-1">
            <Button className="w-full" data-testid="button-browse-youtubers">
              <Search className="mr-2 h-4 w-4" />
              Browse YouTubers
            </Button>
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          {/* Holdings */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold font-accent">My Holdings</h2>
            {holdingsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-24" />
                ))}
              </div>
            ) : holdings.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground mb-4">You don't own any shares yet</p>
                <Link href="/marketplace">
                  <Button data-testid="button-empty-state-marketplace">
                    Browse Marketplace
                  </Button>
                </Link>
              </Card>
            ) : (
              <div className="space-y-3">
                {holdings.map((holding) => (
                  <Link key={holding.id} href={`/youtuber/${holding.youtuberId}`}>
                    <Card className="p-4 hover-elevate cursor-pointer" data-testid={`card-holding-${holding.youtuberId}`}>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-12 w-12 border-2 border-border">
                          <AvatarImage src={holding.youtuber.thumbnailUrl || undefined} />
                          <AvatarFallback>{holding.youtuber.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold truncate">{holding.youtuber.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {holding.shares} shares @ {holding.youtuber.currentPrice.toFixed(2)} Ubits
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold font-mono tabular-nums">
                            {(holding.shares * holding.youtuber.currentPrice).toFixed(2)}
                          </div>
                          <div className={`text-sm flex items-center gap-1 justify-end ${holding.youtuber.priceChange24h >= 0 ? "text-chart-2" : "text-destructive"}`}>
                            {holding.youtuber.priceChange24h >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                            {holding.youtuber.priceChange24h >= 0 ? "+" : ""}{holding.youtuber.priceChange24h.toFixed(2)}%
                          </div>
                        </div>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Transactions */}
          <div className="space-y-4">
            <h2 className="text-2xl font-bold font-accent">Recent Transactions</h2>
            {transactionsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-20" />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <Card className="p-8 text-center">
                <p className="text-muted-foreground">No transactions yet</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {transactions.slice(0, 10).map((tx) => (
                  <Card key={tx.id} className="p-4" data-testid={`card-transaction-${tx.id}`}>
                    <div className="flex items-center gap-3">
                      <Badge variant={tx.type === "buy" ? "default" : "secondary"} className="shrink-0">
                        {tx.type.toUpperCase()}
                      </Badge>
                      <div className="flex-1 min-w-0">
                        <div className="font-semibold truncate text-sm">{tx.youtuber.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {tx.shares} shares @ {tx.pricePerShare.toFixed(2)} Ubits
                        </div>
                      </div>
                      <div className="text-right">
                        <div className={`font-bold font-mono tabular-nums text-sm ${tx.type === "buy" ? "text-destructive" : "text-chart-2"}`}>
                          {tx.type === "buy" ? "-" : "+"}{tx.totalAmount.toFixed(2)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {new Date(tx.createdAt!).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Account Settings - Danger Zone */}
        <div className="space-y-4 mt-12 pt-8 border-t">
          <h2 className="text-2xl font-bold font-accent text-destructive">Danger Zone</h2>
          <Card className="border-destructive/50 bg-destructive/5">
            <div className="p-6 space-y-4">
              <div className="flex items-start gap-4">
                <AlertTriangle className="h-6 w-6 text-destructive shrink-0 mt-1" />
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-2">Reset Account</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Reset your account to starting values (1,000,000 Ubits). This will clear all your holdings, transactions, and achievements. 
                    All YouTuber stock prices will be recalculated with the latest algorithm.
                  </p>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="destructive" 
                        disabled={resetAccountMutation.isPending}
                        data-testid="button-reset-account"
                      >
                        {resetAccountMutation.isPending ? (
                          <>
                            <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                            Resetting...
                          </>
                        ) : (
                          <>
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Reset Account
                          </>
                        )}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription asChild>
                          <div>
                            <p className="mb-2">This action will permanently delete all your:</p>
                            <ul className="list-disc list-inside space-y-1 mb-3">
                              <li>Portfolio holdings</li>
                              <li>Transaction history</li>
                              <li>Unlocked achievements</li>
                              <li>IPO participations</li>
                            </ul>
                            <p className="font-semibold">
                              Your account will be reset to 1,000,000 Ubits and all YouTuber prices will be recalculated.
                            </p>
                          </div>
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel data-testid="button-cancel-reset">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => resetAccountMutation.mutate()}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          data-testid="button-confirm-reset"
                        >
                          Yes, Reset My Account
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </main>

      {/* Daily Bonus Modal */}
      {user && (
        <DailyBonusModal
          open={showDailyBonus}
          onClose={() => setShowDailyBonus(false)}
          streak={user.dailyBonusStreak}
        />
      )}
    </div>
  );
}
