import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Minus, Plus, TrendingUp, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Youtuber } from "@shared/schema";

interface TradeModalProps {
  open: boolean;
  onClose: () => void;
  youtuber: Youtuber;
  type: "buy" | "sell";
  maxShares?: number;
  availableUbits: number;
  onTrade: (shares: number) => void;
  isLoading: boolean;
}

export function TradeModal({
  open,
  onClose,
  youtuber,
  type,
  maxShares = Infinity,
  availableUbits,
  onTrade,
  isLoading,
}: TradeModalProps) {
  const [shares, setShares] = useState(1);

  const totalCost = shares * youtuber.currentPrice;
  const canAfford = type === "buy" ? totalCost <= availableUbits : true;
  const isValid = shares > 0 && shares <= (type === "buy" ? Math.floor(availableUbits / youtuber.currentPrice) : maxShares) && canAfford;

  const handleIncrement = () => {
    const max = type === "buy" ? Math.floor(availableUbits / youtuber.currentPrice) : maxShares;
    if (shares < max) {
      setShares(shares + 1);
    }
  };

  const handleDecrement = () => {
    if (shares > 1) {
      setShares(shares - 1);
    }
  };

  const handleTrade = () => {
    if (isValid) {
      onTrade(shares);
      setShares(1);
    }
  };

  const handleClose = () => {
    setShares(1);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {type === "buy" ? "Buy Shares" : "Sell Shares"}
          </DialogTitle>
          <DialogDescription>
            {type === "buy" ? "Purchase" : "Sell"} shares of {youtuber.name}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-md">
            <Avatar className="h-12 w-12 border-2 border-border">
              <AvatarImage src={youtuber.thumbnailUrl || undefined} alt={youtuber.name} />
              <AvatarFallback>{youtuber.name.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="font-semibold truncate">{youtuber.name}</div>
              <div className="text-sm text-muted-foreground font-mono tabular-nums">
                {youtuber.currentPrice.toFixed(2)} Ubits/share
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="shares">Number of Shares</Label>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleDecrement}
                disabled={shares <= 1}
                data-testid="button-decrement-shares"
              >
                <Minus className="h-4 w-4" />
              </Button>
              <Input
                id="shares"
                type="number"
                value={shares}
                onChange={(e) => {
                  const val = parseInt(e.target.value) || 0;
                  const max = type === "buy" ? Math.floor(availableUbits / youtuber.currentPrice) : maxShares;
                  setShares(Math.max(1, Math.min(val, max)));
                }}
                className="text-center font-mono tabular-nums"
                min={1}
                max={type === "buy" ? Math.floor(availableUbits / youtuber.currentPrice) : maxShares}
                data-testid="input-shares"
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={handleIncrement}
                disabled={shares >= (type === "buy" ? Math.floor(availableUbits / youtuber.currentPrice) : maxShares)}
                data-testid="button-increment-shares"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
            {type === "buy" && (
              <p className="text-xs text-muted-foreground">
                Max: {Math.floor(availableUbits / youtuber.currentPrice)} shares
              </p>
            )}
            {type === "sell" && (
              <p className="text-xs text-muted-foreground">
                You own: {maxShares} shares
              </p>
            )}
          </div>

          <div className="p-4 bg-primary/5 rounded-md space-y-2 border border-primary/20">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Total {type === "buy" ? "Cost" : "Value"}:</span>
              <span className="font-bold font-mono tabular-nums" data-testid="text-total-cost">
                {totalCost.toFixed(2)} Ubits
              </span>
            </div>
            {type === "buy" && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Remaining Ubits:</span>
                <span className="font-semibold font-mono tabular-nums">
                  {(availableUbits - totalCost).toFixed(2)}
                </span>
              </div>
            )}
          </div>

          {!canAfford && type === "buy" && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Insufficient Ubits. You need {totalCost.toFixed(2)} Ubits but only have {availableUbits.toFixed(2)}.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={handleClose} disabled={isLoading} data-testid="button-cancel-trade">
            Cancel
          </Button>
          <Button
            onClick={handleTrade}
            disabled={!isValid || isLoading}
            className={type === "buy" ? "bg-chart-2 hover:bg-chart-2" : "bg-destructive hover:bg-destructive"}
            data-testid="button-confirm-trade"
          >
            <TrendingUp className="mr-2 h-4 w-4" />
            {isLoading ? "Processing..." : `${type === "buy" ? "Buy" : "Sell"} ${shares} Share${shares !== 1 ? 's' : ''}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
