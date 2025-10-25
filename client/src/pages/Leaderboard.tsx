import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Trophy, Medal, TrendingUp } from "lucide-react";
import { Link } from "wouter";

interface LeaderboardEntry {
  userId: string;
  email: string | null;
  firstName: string | null;
  lastName: string | null;
  profileImageUrl: string | null;
  portfolioValue: number;
  portfolioChange: number;
  totalAssets: number;
}

export default function Leaderboard() {
  const { user } = useAuth();

  const { data: leaderboard = [], isLoading } = useQuery<LeaderboardEntry[]>({
    queryKey: ["/api/leaderboard"],
    enabled: !!user,
  });

  const getMedalIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="h-6 w-6 text-chart-4" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-muted-foreground" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-chart-1" />;
    return null;
  };

  const getUserDisplayName = (entry: LeaderboardEntry) => {
    if (entry.firstName && entry.lastName) {
      return `${entry.firstName} ${entry.lastName}`;
    }
    if (entry.firstName) return entry.firstName;
    if (entry.email) return entry.email.split('@')[0];
    return "Anonymous Trader";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-5xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-bold font-accent flex items-center gap-2">
              <Trophy className="h-6 w-6 text-primary" />
              Leaderboard
            </h1>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <p className="text-muted-foreground">
          Top talent investors ranked by portfolio value
        </p>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
              <Skeleton key={i} className="h-20" />
            ))}
          </div>
        ) : leaderboard.length === 0 ? (
          <Card className="p-8 text-center">
            <p className="text-muted-foreground">No traders yet. Be the first!</p>
          </Card>
        ) : (
          <div className="space-y-2">
            {leaderboard.map((entry, index) => {
              const rank = index + 1;
              const isCurrentUser = entry.userId === user?.id;
              const isPositive = entry.portfolioChange >= 0;

              return (
                <Card
                  key={entry.userId}
                  className={`p-4 ${isCurrentUser ? "ring-2 ring-primary" : ""}`}
                  data-testid={`card-rank-${rank}`}
                >
                  <div className="flex items-center gap-4">
                    {/* Rank */}
                    <div className="flex items-center justify-center w-12 shrink-0">
                      {getMedalIcon(rank) || (
                        <span className="text-2xl font-bold text-muted-foreground tabular-nums">
                          {rank}
                        </span>
                      )}
                    </div>

                    {/* Avatar & Name */}
                    <Avatar className="h-12 w-12 border-2 border-border">
                      <AvatarImage
                        src={entry.profileImageUrl || undefined}
                        className="object-cover"
                      />
                      <AvatarFallback>
                        {(entry.firstName?.[0] || entry.email?.[0] || "U").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold truncate" data-testid={`text-username-${rank}`}>
                          {getUserDisplayName(entry)}
                        </span>
                        {isCurrentUser && (
                          <Badge variant="secondary" className="text-xs">You</Badge>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {entry.totalAssets} asset{entry.totalAssets !== 1 ? 's' : ''}
                      </div>
                    </div>

                    {/* Portfolio Value & Change */}
                    <div className="text-right">
                      <div className="font-bold font-mono tabular-nums text-lg" data-testid={`text-value-${rank}`}>
                        {entry.portfolioValue.toFixed(2)}
                      </div>
                      <div className={`text-sm font-medium flex items-center gap-1 justify-end ${isPositive ? "text-chart-2" : "text-destructive"}`}>
                        <TrendingUp className={`h-3 w-3 ${!isPositive && "rotate-180"}`} />
                        <span className="tabular-nums">
                          {isPositive ? '+' : ''}{entry.portfolioChange.toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
