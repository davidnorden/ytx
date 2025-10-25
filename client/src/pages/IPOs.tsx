import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Calendar, TrendingUp, Users, Percent, Clock } from "lucide-react";

type Ipo = {
  id: string;
  youtuberId: string;
  status: string;
  launchDate: string;
  endDate: string;
  initialPrice: number;
  sharesOffered: number;
  sharesSold: number;
  earlyInvestorBonus: number;
  youtuber: {
    id: string;
    name: string;
    thumbnailUrl: string;
    category: string;
    subscriberCount: number;
    currentPrice: number;
  };
};

export default function IPOs() {
  const { toast } = useToast();
  const [selectedIpo, setSelectedIpo] = useState<Ipo | null>(null);
  const [shares, setShares] = useState("");

  const { data: ipos, isLoading } = useQuery<Ipo[]>({
    queryKey: ["/api/ipos"],
  });

  const participateMutation = useMutation({
    mutationFn: async ({ ipoId, shares }: { ipoId: string; shares: number }) => {
      return await apiRequest("POST", `/api/ipos/${ipoId}/participate`, { shares });
    },
    onSuccess: (data) => {
      toast({
        title: "IPO Participation Successful!",
        description: `You purchased ${data.shares} shares + ${data.bonusShares} bonus shares for ${data.amountPaid.toLocaleString()} Ubits`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/ipos"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolio"] });
      setSelectedIpo(null);
      setShares("");
    },
    onError: (error: Error) => {
      toast({
        title: "Participation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleParticipate = () => {
    if (!selectedIpo || !shares) return;
    const sharesNum = parseInt(shares);
    if (isNaN(sharesNum) || sharesNum <= 0) {
      toast({
        title: "Invalid Input",
        description: "Please enter a valid number of shares",
        variant: "destructive",
      });
      return;
    }
    participateMutation.mutate({ ipoId: selectedIpo.id, shares: sharesNum });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "upcoming":
        return <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/20">Upcoming</Badge>;
      case "active":
        return <Badge variant="outline" className="bg-green-500/10 text-success border-green-500/20">Active</Badge>;
      case "completed":
        return <Badge variant="outline" className="bg-muted text-muted-foreground">Completed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const calculateBonusShares = (shares: number, bonus: number) => {
    return Math.floor(shares * bonus);
  };

  if (isLoading) {
    return (
      <div className="container max-w-7xl mx-auto p-6 space-y-6">
        <div>
          <Skeleton className="h-12 w-64 mb-2" />
          <Skeleton className="h-6 w-96" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map(i => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-8 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const activeIpos = ipos?.filter(ipo => ipo.status === "active") || [];
  const upcomingIpos = ipos?.filter(ipo => ipo.status === "upcoming") || [];
  const completedIpos = ipos?.filter(ipo => ipo.status === "completed") || [];

  return (
    <div className="container max-w-7xl mx-auto p-6 space-y-8">
      <div>
        <h1 className="text-4xl font-bold font-heading mb-2">Initial Public Offerings</h1>
        <p className="text-muted-foreground text-lg">Invest in new creators going public with early investor bonuses</p>
      </div>

      {activeIpos.length > 0 && (
        <section>
          <h2 className="text-2xl font-heading font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-success" />
            Active IPOs
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activeIpos.map(ipo => (
              <Card key={ipo.id} className="hover-elevate cursor-pointer" onClick={() => setSelectedIpo(ipo)} data-testid={`card-ipo-${ipo.id}`}>
                <CardHeader className="space-y-1 pb-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-muted" />
                      <div>
                        <CardTitle className="text-lg leading-tight">{ipo.youtuber.name}</CardTitle>
                        <CardDescription className="text-sm">{ipo.youtuber.category}</CardDescription>
                      </div>
                    </div>
                    {getStatusBadge(ipo.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <div className="text-muted-foreground mb-1 flex items-center gap-1">
                        <TrendingUp className="w-3 h-3" />
                        IPO Price
                      </div>
                      <div className="font-mono font-semibold text-base">{ipo.initialPrice.toLocaleString()} Ū</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground mb-1 flex items-center gap-1">
                        <Percent className="w-3 h-3" />
                        Bonus
                      </div>
                      <div className="font-semibold text-success text-base">+{(ipo.earlyInvestorBonus * 100).toFixed(0)}%</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Available</span>
                      <span className="font-mono font-medium">{(ipo.sharesOffered - ipo.sharesSold).toLocaleString()} / {ipo.sharesOffered.toLocaleString()}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full bg-success transition-all"
                        style={{ width: `${(ipo.sharesSold / ipo.sharesOffered) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Clock className="w-4 h-4" />
                    <span>Ends {new Date(ipo.endDate).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {upcomingIpos.length > 0 && (
        <section>
          <h2 className="text-2xl font-heading font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-6 h-6" />
            Upcoming IPOs
          </h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingIpos.map(ipo => (
              <Card key={ipo.id} className="opacity-75" data-testid={`card-ipo-${ipo.id}`}>
                <CardHeader className="space-y-1 pb-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-muted" />
                      <div>
                        <CardTitle className="text-lg leading-tight">{ipo.youtuber.name}</CardTitle>
                        <CardDescription className="text-sm">{ipo.youtuber.category}</CardDescription>
                      </div>
                    </div>
                    {getStatusBadge(ipo.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Calendar className="w-4 h-4" />
                    <span>Launches {new Date(ipo.launchDate).toLocaleDateString()}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {ipo.sharesOffered.toLocaleString()} shares at {ipo.initialPrice.toLocaleString()} Ū each
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {completedIpos.length > 0 && (
        <section>
          <h2 className="text-2xl font-heading font-semibold mb-4">Completed IPOs</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {completedIpos.map(ipo => (
              <Card key={ipo.id} className="opacity-60" data-testid={`card-ipo-${ipo.id}`}>
                <CardHeader className="space-y-1 pb-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-muted" />
                      <div>
                        <CardTitle className="text-lg leading-tight">{ipo.youtuber.name}</CardTitle>
                        <CardDescription className="text-sm">{ipo.youtuber.category}</CardDescription>
                      </div>
                    </div>
                    {getStatusBadge(ipo.status)}
                  </div>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  Fully subscribed - {ipo.sharesSold.toLocaleString()} shares sold
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {selectedIpo && (
        <Dialog open={!!selectedIpo} onOpenChange={() => setSelectedIpo(null)}>
          <DialogContent data-testid="dialog-ipo-participate">
            <DialogHeader>
              <DialogTitle className="text-2xl font-heading">Participate in IPO</DialogTitle>
              <DialogDescription>
                {selectedIpo.youtuber.name} - Early Investor Bonus: +{(selectedIpo.earlyInvestorBonus * 100).toFixed(0)}%
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <div className="text-muted-foreground">IPO Price</div>
                  <div className="font-mono font-semibold text-lg">{selectedIpo.initialPrice.toLocaleString()} Ū</div>
                </div>
                <div className="space-y-1">
                  <div className="text-muted-foreground">Available Shares</div>
                  <div className="font-mono font-semibold text-lg">{(selectedIpo.sharesOffered - selectedIpo.sharesSold).toLocaleString()}</div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="shares">Number of Shares</Label>
                <Input
                  id="shares"
                  type="number"
                  placeholder="Enter shares to purchase"
                  value={shares}
                  onChange={(e) => setShares(e.target.value)}
                  data-testid="input-ipo-shares"
                />
              </div>

              {shares && parseInt(shares) > 0 && (
                <div className="rounded-md bg-muted p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shares Purchased</span>
                    <span className="font-mono">{parseInt(shares).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-success">
                    <span>Bonus Shares (+{(selectedIpo.earlyInvestorBonus * 100).toFixed(0)}%)</span>
                    <span className="font-mono">+{calculateBonusShares(parseInt(shares), selectedIpo.earlyInvestorBonus).toLocaleString()}</span>
                  </div>
                  <div className="border-t border-border pt-2 flex justify-between font-semibold">
                    <span>Total Shares</span>
                    <span className="font-mono">{(parseInt(shares) + calculateBonusShares(parseInt(shares), selectedIpo.earlyInvestorBonus)).toLocaleString()}</span>
                  </div>
                  <div className="border-t border-border pt-2 flex justify-between font-semibold text-base">
                    <span>Total Cost</span>
                    <span className="font-mono">{(parseInt(shares) * selectedIpo.initialPrice).toLocaleString()} Ū</span>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedIpo(null)} data-testid="button-cancel-ipo">
                Cancel
              </Button>
              <Button
                onClick={handleParticipate}
                disabled={!shares || parseInt(shares) <= 0 || participateMutation.isPending}
                data-testid="button-execute-ipo"
              >
                {participateMutation.isPending ? "Processing..." : "Participate"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
