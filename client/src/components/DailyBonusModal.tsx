import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Gift, Flame } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";

interface DailyBonusModalProps {
  open: boolean;
  onClose: () => void;
  streak: number;
}

export function DailyBonusModal({ open, onClose, streak }: DailyBonusModalProps) {
  const [claimed, setClaimed] = useState(false);
  const [bonusAmount, setBonusAmount] = useState(0);
  const { toast } = useToast();

  const claimMutation = useMutation({
    mutationFn: async () => {
      const result = await apiRequest<{ 
        bonusAmount: number; 
        newStreak: number;
        achievements?: { newAchievements: string[]; ubitsEarned: number };
      }>("POST", "/api/daily-bonus/claim");
      return result;
    },
    onSuccess: (data) => {
      setBonusAmount(data.bonusAmount);
      setClaimed(true);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/achievements"] });
      
      // Confetti celebration
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF0000', '#00FF88', '#00D9FF'],
      });

      toast({
        title: "Daily Bonus Claimed!",
        description: `You received ${data.bonusAmount} Ubits! Current streak: ${data.newStreak} days`,
      });

      // Show achievement unlock notifications
      if (data?.achievements?.newAchievements && data.achievements.newAchievements.length > 0) {
        const { newAchievements, ubitsEarned } = data.achievements;
        
        // Extra confetti for achievements
        setTimeout(() => {
          confetti({
            particleCount: 100,
            spread: 120,
            origin: { y: 0.6 },
            colors: ['#FFD700', '#FF6B9D', '#00FF88', '#C77DFF'],
          });
        }, 500);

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
        }, 1200);
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to claim daily bonus",
        variant: "destructive",
      });
    },
  });

  const handleClaim = () => {
    claimMutation.mutate();
  };

  const handleClose = () => {
    setClaimed(false);
    setBonusAmount(0);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <Gift className="h-6 w-6 text-primary" />
            Daily Bonus Available!
          </DialogTitle>
          <DialogDescription>
            Claim your daily Ubits and keep your streak alive!
          </DialogDescription>
        </DialogHeader>

        <div className="py-6">
          {!claimed ? (
            <div className="text-center space-y-4">
              <div className="flex items-center justify-center gap-2 text-primary">
                <Flame className="h-8 w-8" />
                <span className="text-4xl font-bold tabular-nums">{streak}</span>
                <span className="text-lg">day streak</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Earn 100-500 Ubits based on your streak!
              </p>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="text-5xl font-bold text-chart-2 font-mono tabular-nums" data-testid="text-bonus-amount">
                +{bonusAmount}
              </div>
              <p className="text-lg font-semibold">Ubits Claimed!</p>
              <p className="text-sm text-muted-foreground">
                Come back tomorrow to continue your streak
              </p>
            </div>
          )}
        </div>

        <DialogFooter>
          {!claimed ? (
            <Button
              onClick={handleClaim}
              disabled={claimMutation.isPending}
              className="w-full"
              data-testid="button-claim-bonus"
            >
              {claimMutation.isPending ? "Claiming..." : "Claim Bonus"}
            </Button>
          ) : (
            <Button onClick={handleClose} className="w-full" data-testid="button-close-bonus">
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
