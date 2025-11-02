import { useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Shield, RefreshCw, Award, Database, Users, TrendingUp } from "lucide-react";
import { useLocation } from "wouter";
import type { Achievement } from "@shared/schema";

interface SystemStats {
  totalUsers: number;
  totalYoutubers: number;
  totalTransactions: number;
  totalAchievements: number;
}

export default function Admin() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  // Redirect non-admin users (including unauthenticated users)
  useEffect(() => {
    if (user !== undefined && !user?.isAdmin) {
      setLocation("/");
    }
  }, [user, setLocation]);

  // Don't render admin content for non-admin users
  if (!user?.isAdmin) {
    return null;
  }

  // Fetch achievements (only for admin users)
  const { data: achievements, isLoading: achievementsLoading } = useQuery<Achievement[]>({
    queryKey: ["/api/achievements"],
    enabled: !!user?.isAdmin,
  });

  // Fetch system stats (only for admin users)
  const { data: stats, isLoading: statsLoading } = useQuery<SystemStats>({
    queryKey: ["/api/admin/stats"],
    enabled: !!user?.isAdmin,
  });

  // Price recalculation mutation
  const recalculatePrices = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/admin/update-prices");
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Price recalculation completed successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/youtubers"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to recalculate prices",
        variant: "destructive",
      });
    },
  });

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "common":
        return "bg-muted text-muted-foreground";
      case "rare":
        return "bg-[hsl(var(--chart-5))] text-white dark:text-white";
      case "epic":
        return "bg-[hsl(var(--chart-3))] text-white dark:text-white";
      case "legendary":
        return "bg-[hsl(var(--chart-4))] text-white dark:text-white";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getRarityRewardRange = (rarity: string) => {
    switch (rarity) {
      case "common":
        return "500-1,000";
      case "rare":
        return "2,000-3,500";
      case "epic":
        return "5,000-9,000";
      case "legendary":
        return "10,000-50,000";
      default:
        return "0";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-6 max-w-7xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <Shield className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">System management and configuration</p>
          </div>
        </div>

        {/* System Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-users">
                {statsLoading ? "..." : stats?.totalUsers.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">YouTubers Listed</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-youtubers">
                {statsLoading ? "..." : stats?.totalYoutubers.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Trades</CardTitle>
              <Database className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-transactions">
                {statsLoading ? "..." : stats?.totalTransactions.toLocaleString()}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Achievements</CardTitle>
              <Award className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="stat-total-achievements">
                {statsLoading ? "..." : stats?.totalAchievements.toLocaleString()}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* System Utilities */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>System Utilities</CardTitle>
            <CardDescription>Administrative tools and maintenance functions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Recalculate All Prices</h3>
                <p className="text-sm text-muted-foreground">
                  Fetch latest YouTube data and update all YouTuber stock prices
                </p>
              </div>
              <Button
                onClick={() => recalculatePrices.mutate()}
                disabled={recalculatePrices.isPending}
                data-testid="button-recalculate-prices"
              >
                {recalculatePrices.isPending ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Calculating...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Recalculate Prices
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Badge Preview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Badge & Rarity Preview</CardTitle>
            <CardDescription>
              Visual preview of achievement rarity tiers and their styling
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {["common", "rare", "epic", "legendary"].map((rarity) => (
                <div key={rarity} className="space-y-3" data-testid={`preview-container-${rarity}`}>
                  <div className="text-center">
                    <h3 className="font-semibold text-lg mb-2 capitalize" data-testid={`preview-title-${rarity}`}>
                      {rarity}
                    </h3>
                    <Badge
                      className={`${getRarityColor(rarity)} mb-3`}
                      data-testid={`badge-preview-${rarity}`}
                    >
                      {rarity.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="bg-card/50 rounded-lg p-4 space-y-2">
                    <div className="text-sm text-muted-foreground" data-testid={`preview-label-${rarity}`}>
                      Reward Range:
                    </div>
                    <div 
                      className="text-lg font-bold text-primary" 
                      data-testid={`preview-reward-${rarity}`}
                    >
                      {getRarityRewardRange(rarity)} ⓤ
                    </div>
                    <div 
                      className="text-xs text-muted-foreground mt-2" 
                      data-testid={`preview-description-${rarity}`}
                    >
                      {rarity === "common" && "Entry-level achievements"}
                      {rarity === "rare" && "Notable milestones"}
                      {rarity === "epic" && "Major accomplishments"}
                      {rarity === "legendary" && "Exceptional feats"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Achievements & Rewards */}
        <Card>
          <CardHeader>
            <CardTitle>Achievements & Rewards</CardTitle>
            <CardDescription>
              All available achievements and their reward tiers
            </CardDescription>
          </CardHeader>
          <CardContent>
            {achievementsLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading achievements...</div>
            ) : (
              <div className="space-y-6">
                {["common", "rare", "epic", "legendary"].map((rarity) => {
                  const rarityAchievements = achievements?.filter(
                    (a) => a.rarity === rarity
                  );
                  if (!rarityAchievements?.length) return null;

                  return (
                    <div key={rarity}>
                      <div className="flex items-center gap-3 mb-3">
                        <Badge className={getRarityColor(rarity)}>
                          {rarity.toUpperCase()}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          Reward Range: {getRarityRewardRange(rarity)} ubits
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {rarityAchievements.map((achievement) => (
                          <Card key={achievement.id} className="bg-card/50">
                            <CardContent className="pt-4">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex-1">
                                  <h4 className="font-medium mb-1" data-testid={`achievement-name-${achievement.id}`}>
                                    {achievement.name}
                                  </h4>
                                  <p className="text-sm text-muted-foreground">
                                    {achievement.description}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <div className="text-sm font-medium text-primary" data-testid={`achievement-reward-${achievement.id}`}>
                                    {achievement.ubitReward > 0
                                      ? `${achievement.ubitReward.toLocaleString()} ⓤ`
                                      : "Not Set"}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
