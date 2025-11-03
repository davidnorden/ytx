import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, Trophy, Rocket } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import type { Transaction, Youtuber, User } from "@shared/schema";

type ActivityTransaction = Transaction & {
  youtuber: Youtuber;
  user: User;
};

export function ActivityFeed() {
  const { data: recentActivity, isLoading } = useQuery<ActivityTransaction[]>({
    queryKey: ["/api/activity/recent"],
    refetchInterval: 10000, // Refresh every 10 seconds
  });

  if (isLoading) {
    return (
      <Card className="p-4">
        <h3 className="text-lg font-semibold mb-4">Live Activity</h3>
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse">
              <div className="h-16 bg-muted rounded" />
            </div>
          ))}
        </div>
      </Card>
    );
  }

  if (!recentActivity || recentActivity.length === 0) {
    return (
      <Card className="p-4">
        <h3 className="text-lg font-semibold mb-4">Live Activity</h3>
        <p className="text-sm text-muted-foreground">
          No recent activity yet. Be the first to trade!
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-4" data-testid="activity-feed">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Live Activity</h3>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span className="text-xs text-muted-foreground">Live</span>
        </div>
      </div>

      <ScrollArea className="h-[400px]">
        <div className="space-y-3">
          {recentActivity.map((activity) => {
            const isBuy = activity.type === "buy";
            const isWhale = activity.totalAmount >= 100000; // Whale alert threshold
            const userName = activity.user.firstName || "Anonymous";
            
            return (
              <div
                key={activity.id}
                className={`p-3 rounded-lg border transition-colors hover-elevate ${
                  isWhale ? "border-yellow-500/50 bg-yellow-500/5" : "border-border"
                }`}
                data-testid={`activity-${activity.id}`}
              >
                {isWhale && (
                  <div className="flex items-center gap-1 mb-1">
                    <Trophy className="w-3 h-3 text-yellow-500" />
                    <span className="text-xs font-semibold text-yellow-500">
                      WHALE ALERT
                    </span>
                  </div>
                )}
                
                <div className="flex items-start gap-2">
                  <div
                    className={`p-1.5 rounded ${
                      isBuy ? "bg-green-500/20" : "bg-red-500/20"
                    }`}
                  >
                    {isBuy ? (
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-500" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm">
                      <span className="font-semibold">{userName}</span>
                      {" "}
                      <span className={isBuy ? "text-green-500" : "text-red-500"}>
                        {isBuy ? "bought" : "sold"}
                      </span>
                      {" "}
                      <span className="font-semibold">
                        {activity.shares.toLocaleString()} shares
                      </span>
                      {" "}of{" "}
                      <span className="font-semibold">
                        {activity.youtuber.name}
                      </span>
                    </p>
                    
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-mono text-muted-foreground">
                        {Math.round(activity.totalAmount).toLocaleString()}ų
                      </span>
                      <span className="text-xs text-muted-foreground">•</span>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(activity.createdAt!), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </Card>
  );
}
