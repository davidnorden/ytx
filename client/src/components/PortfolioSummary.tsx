import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, TrendingDown, Coins, Award } from "lucide-react";
import type { User } from "@shared/schema";
import { AnimatedCounter, AnimatedPercentage } from "./AnimatedCounter";

interface PortfolioSummaryProps {
  user: User;
  portfolioValue: number;
  portfolioChange: number;
  totalAssets: number;
}

export function PortfolioSummary({ user, portfolioValue, portfolioChange, totalAssets }: PortfolioSummaryProps) {
  const isPositive = portfolioChange >= 0;
  const changeColor = isPositive ? "text-chart-2" : "text-destructive";
  const TrendIcon = isPositive ? TrendingUp : TrendingDown;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-primary/0 opacity-50" />
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2 relative">
          <CardTitle className="text-sm font-medium">Total Portfolio Value</CardTitle>
          <Coins className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="relative">
          <AnimatedCounter 
            value={portfolioValue}
            decimals={2}
            className="text-2xl font-bold font-mono tabular-nums block"
            testId="text-portfolio-value"
          />
          <p className={`text-xs font-medium flex items-center gap-1 mt-1 ${changeColor}`} data-testid="text-portfolio-change">
            <TrendIcon className="h-3 w-3" />
            <AnimatedPercentage value={portfolioChange} />
            <span className="ml-0.5">today</span>
          </p>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-chart-2/5 to-chart-2/0 opacity-50" />
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2 relative">
          <CardTitle className="text-sm font-medium">Available Ubits</CardTitle>
          <Award className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="relative">
          <AnimatedCounter 
            value={user.ubits}
            decimals={0}
            className="text-2xl font-bold font-mono tabular-nums block"
            testId="text-available-ubits"
          />
          <p className="text-xs text-muted-foreground mt-1">
            Ready to trade
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold tabular-nums" data-testid="text-total-assets">
            {totalAssets}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            YouTubers owned
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Login Streak</CardTitle>
          <Award className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold tabular-nums" data-testid="text-login-streak">
            {user.dailyBonusStreak}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Days in a row
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
