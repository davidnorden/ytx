import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Award, Trophy, Star, Sparkles, Lock } from "lucide-react";
import { Link } from "wouter";
import type { Achievement, UserAchievement } from "@shared/schema";

interface AchievementWithUnlock extends Achievement {
  unlockedAt?: string;
  progress?: number;
}

export default function Achievements() {
  const { user } = useAuth();

  const { data: achievements = [], isLoading } = useQuery<AchievementWithUnlock[]>({
    queryKey: ["/api/achievements"],
    enabled: !!user,
  });

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "legendary": return "text-chart-4 bg-chart-4/10 border-chart-4";
      case "epic": return "text-chart-3 bg-chart-3/10 border-chart-3";
      case "rare": return "text-chart-5 bg-chart-5/10 border-chart-5";
      default: return "text-muted-foreground bg-muted border-border";
    }
  };

  const getRarityIcon = (rarity: string) => {
    switch (rarity) {
      case "legendary": return <Sparkles className="h-8 w-8" />;
      case "epic": return <Star className="h-8 w-8" />;
      case "rare": return <Trophy className="h-8 w-8" />;
      default: return <Award className="h-8 w-8" />;
    }
  };

  const getIconComponent = (iconName: string) => {
    // Map icon names from schema to Lucide components
    const icons: Record<string, any> = {
      Trophy, Award, Star, Sparkles,
    };
    return icons[iconName] || Award;
  };

  const unlockedAchievements = achievements.filter(a => a.unlockedAt);
  const lockedAchievements = achievements.filter(a => !a.unlockedAt);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex-1">
              <h1 className="text-2xl font-bold font-accent flex items-center gap-2">
                <Award className="h-6 w-6 text-primary" />
                Achievements
              </h1>
            </div>
            <Badge variant="secondary" className="text-base px-3 py-1" data-testid="badge-achievement-count">
              {unlockedAchievements.length} / {achievements.length}
            </Badge>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        ) : (
          <>
            {/* Unlocked Achievements */}
            {unlockedAchievements.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-accent">Unlocked</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {unlockedAchievements.map((achievement) => {
                    const IconComponent = getIconComponent(achievement.icon);
                    return (
                      <Card
                        key={achievement.id}
                        className={`border-2 ${getRarityColor(achievement.rarity)}`}
                        data-testid={`card-achievement-${achievement.id}`}
                      >
                        <CardContent className="p-6 text-center space-y-4">
                          <div className={`h-20 w-20 rounded-full ${getRarityColor(achievement.rarity)} flex items-center justify-center mx-auto relative`}>
                            <IconComponent className="h-10 w-10" />
                            <div className="absolute -top-1 -right-1 bg-chart-2 rounded-full p-1">
                              <Award className="h-4 w-4 text-white" />
                            </div>
                          </div>
                          
                          <div>
                            <h3 className="font-bold text-lg mb-1">{achievement.name}</h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {achievement.description}
                            </p>
                            <Badge variant="outline" className={getRarityColor(achievement.rarity)}>
                              {achievement.rarity}
                            </Badge>
                          </div>

                          <div className="text-xs text-muted-foreground">
                            Unlocked {new Date(achievement.unlockedAt!).toLocaleDateString()}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Locked Achievements */}
            {lockedAchievements.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold font-accent">Locked</h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {lockedAchievements.map((achievement) => {
                    const IconComponent = getIconComponent(achievement.icon);
                    const progress = achievement.progress || 0;
                    
                    return (
                      <Card
                        key={achievement.id}
                        className="opacity-60 border-dashed"
                        data-testid={`card-locked-achievement-${achievement.id}`}
                      >
                        <CardContent className="p-6 text-center space-y-4">
                          <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center mx-auto relative">
                            <Lock className="h-6 w-6 text-muted-foreground absolute" />
                            <IconComponent className="h-10 w-10 text-muted-foreground opacity-30" />
                          </div>
                          
                          <div>
                            <h3 className="font-bold text-lg mb-1">{achievement.name}</h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {achievement.description}
                            </p>
                            <Badge variant="outline" className="opacity-50">
                              {achievement.rarity}
                            </Badge>
                          </div>

                          {progress > 0 && (
                            <div className="space-y-1">
                              <Progress value={(progress / achievement.requirement) * 100} />
                              <div className="text-xs text-muted-foreground">
                                {progress} / {achievement.requirement}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}

            {achievements.length === 0 && (
              <Card className="p-8 text-center">
                <Award className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No achievements available yet</p>
              </Card>
            )}
          </>
        )}
      </main>
    </div>
  );
}
