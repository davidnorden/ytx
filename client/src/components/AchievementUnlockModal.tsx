import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { Award, Sparkles, Trophy, Star } from "lucide-react";
import type { Achievement } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";

interface AchievementImagery {
  strategy: string;
  images: {
    url: string;
    channelName?: string;
    videoTitle?: string;
  }[];
  heroImage?: {
    url: string;
    channelName?: string;
    videoTitle?: string;
  };
}

interface AchievementUnlockModalProps {
  achievement: Achievement | null;
  isOpen: boolean;
  onClose: () => void;
}

const rarityConfig = {
  common: {
    emoji: "🥉",
    bg: "bg-gradient-to-br from-amber-500/20 to-orange-500/20",
    border: "border-amber-500/50",
    glow: "shadow-[0_0_30px_rgba(245,158,11,0.3)]",
    accent: "text-amber-500",
    badgeBg: "bg-muted",
    icon: Star,
  },
  rare: {
    emoji: "🥈",
    bg: "bg-gradient-to-br from-blue-500/20 to-cyan-500/20",
    border: "border-blue-500/50",
    glow: "shadow-[0_0_30px_rgba(59,130,246,0.4)]",
    accent: "text-blue-500",
    badgeBg: "bg-[hsl(var(--chart-5))]",
    icon: Sparkles,
  },
  epic: {
    emoji: "💜",
    bg: "bg-gradient-to-br from-purple-500/20 to-pink-500/20",
    border: "border-purple-500/50",
    glow: "shadow-[0_0_40px_rgba(168,85,247,0.5)]",
    accent: "text-purple-500",
    badgeBg: "bg-[hsl(var(--chart-3))]",
    icon: Award,
  },
  legendary: {
    emoji: "🏆",
    bg: "bg-gradient-to-br from-yellow-500/20 via-red-500/20 to-pink-500/20",
    border: "border-yellow-500/50",
    glow: "shadow-[0_0_50px_rgba(234,179,8,0.6)]",
    accent: "text-yellow-500",
    badgeBg: "bg-[hsl(var(--chart-4))]",
    icon: Trophy,
  },
};

export function AchievementUnlockModal({ achievement, isOpen, onClose }: AchievementUnlockModalProps) {
  if (!achievement) return null;

  const config = rarityConfig[achievement.rarity as keyof typeof rarityConfig] || rarityConfig.common;
  const IconComponent = config.icon;

  // Fetch achievement imagery based on visual strategy
  const { data: imagery } = useQuery<AchievementImagery>({
    queryKey: [`/api/achievements/${achievement.id}/imagery`],
    enabled: isOpen && !!achievement,
  });

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className={`max-w-2xl p-0 overflow-hidden border-2 ${config.border} ${config.glow}`}
        data-testid="achievement-unlock-modal"
      >
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="relative"
            >
              {/* YouTube Imagery Background */}
              {imagery?.heroImage && (
                <div className="absolute inset-0 overflow-hidden">
                  <img 
                    src={imagery.heroImage.url} 
                    alt={imagery.heroImage.videoTitle || "Background"}
                    className="w-full h-full object-cover blur-[1px] scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/85 to-background/90" />
                </div>
              )}

              {/* Collage Background (category/specific/dynamic strategies) */}
              {imagery && imagery.images.length > 0 && !imagery.heroImage && (
                <div className="absolute inset-0 overflow-hidden">
                  <div className="grid grid-cols-3 grid-rows-2 w-full h-full opacity-35 blur-[2px]">
                    {imagery.images.slice(0, 6).map((img, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: idx * 0.1 }}
                        className="relative overflow-hidden"
                      >
                        <img 
                          src={img.url} 
                          alt={img.channelName || "YouTube thumbnail"}
                          className="w-full h-full object-cover"
                        />
                      </motion.div>
                    ))}
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/80 to-background/90" />
                </div>
              )}
              
              {/* Background Pattern (fallback if no imagery) */}
              <div className={`absolute inset-0 ${config.bg} ${imagery ? 'opacity-30' : 'opacity-50'}`} />
              
              {/* Animated Stars Background */}
              <div className="absolute inset-0 overflow-hidden pointer-events-none">
                {[...Array(20)].map((_, i) => (
                  <motion.div
                    key={i}
                    className={`absolute ${config.accent} opacity-30`}
                    initial={{ 
                      x: Math.random() * 100 + "%", 
                      y: Math.random() * 100 + "%",
                      scale: 0 
                    }}
                    animate={{ 
                      scale: [0, 1, 0],
                      rotate: [0, 180, 360]
                    }}
                    transition={{ 
                      duration: 2,
                      delay: i * 0.1,
                      repeat: Infinity,
                      repeatDelay: 1
                    }}
                  >
                    <Sparkles className="w-4 h-4" />
                  </motion.div>
                ))}
              </div>

              {/* Content */}
              <div className="relative p-12 text-center space-y-6">
                {/* Top Badge */}
                <motion.div
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="flex justify-center"
                >
                  <Badge className={`${config.badgeBg} text-white px-4 py-1 text-sm font-semibold`}>
                    {achievement.rarity.toUpperCase()}
                  </Badge>
                </motion.div>

                {/* Giant Emoji/Icon */}
                <motion.div
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 200, 
                    damping: 15,
                    delay: 0.3 
                  }}
                  className="relative"
                >
                  <div className="relative inline-block">
                    {/* Pulsing Glow Ring */}
                    <motion.div
                      className={`absolute inset-0 rounded-full ${config.bg} blur-2xl`}
                      animate={{ 
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 0.8, 0.5]
                      }}
                      transition={{ 
                        duration: 2,
                        repeat: Infinity,
                      }}
                    />
                    
                    {/* Icon Circle */}
                    <div className={`relative bg-card border-4 ${config.border} rounded-full p-8 ${config.glow}`}>
                      <div className="flex items-center justify-center">
                        <span className="text-8xl">{config.emoji}</span>
                      </div>
                      
                      {/* Orbiting Icon */}
                      <motion.div
                        className={`absolute top-0 right-0 ${config.accent} bg-background rounded-full p-2 border-2 ${config.border}`}
                        animate={{ rotate: 360 }}
                        transition={{ 
                          duration: 3,
                          repeat: Infinity,
                          ease: "linear"
                        }}
                      >
                        <IconComponent className="w-6 h-6" />
                      </motion.div>
                    </div>
                  </div>
                </motion.div>

                {/* Achievement Title */}
                <motion.div
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4 }}
                  className="space-y-2"
                >
                  <h2 className="text-sm uppercase tracking-widest text-muted-foreground font-semibold">
                    Achievement Unlocked!
                  </h2>
                  <h1 className="text-4xl font-bold" data-testid="modal-achievement-name">
                    {achievement.name}
                  </h1>
                </motion.div>

                {/* Description */}
                <motion.p
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.5 }}
                  className="text-lg text-muted-foreground max-w-md mx-auto"
                  data-testid="modal-achievement-description"
                >
                  {achievement.description}
                </motion.p>

                {/* Reward */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 300,
                    delay: 0.6 
                  }}
                  className="pt-4"
                >
                  <div className={`inline-block bg-card border-2 ${config.border} rounded-2xl px-8 py-4 ${config.glow}`}>
                    <div className="flex items-center gap-3">
                      <motion.div
                        animate={{ rotate: [0, 10, -10, 0] }}
                        transition={{ 
                          duration: 0.5,
                          repeat: Infinity,
                          repeatDelay: 2
                        }}
                      >
                        <span className="text-3xl">💰</span>
                      </motion.div>
                      <div className="text-left">
                        <div className="text-xs text-muted-foreground uppercase tracking-wide">
                          Reward
                        </div>
                        <div className={`text-3xl font-bold ${config.accent}`} data-testid="modal-achievement-reward">
                          +{achievement.ubitReward.toLocaleString()} ⓤ
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Auto-close hint */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="text-xs text-muted-foreground pt-4"
                >
                  Click anywhere to continue
                </motion.p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
