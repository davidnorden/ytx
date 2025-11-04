import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Loader2, Check, Sparkles, TrendingUp, Award, Zap, LogOut, Home as HomeIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Link } from "wouter";
import type { User } from "@shared/schema";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

function CheckoutForm({ clientSecret }: { clientSecret: string }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: `${window.location.origin}/subscription?success=true`,
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button
        type="submit"
        disabled={!stripe || isProcessing}
        className="w-full"
        size="lg"
        data-testid="button-confirm-payment"
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            Subscribe Now
          </>
        )}
      </Button>
    </form>
  );
}

export default function Subscription() {
  const { toast } = useToast();
  const [showCheckout, setShowCheckout] = useState(false);

  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/user"],
  });

  const createSubscriptionMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch("/api/create-subscription", {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to create subscription");
      }
      return response.json();
    },
    onSuccess: (data) => {
      if (data.status === "active") {
        toast({
          title: "Already Subscribed",
          description: "You already have an active subscription!",
        });
        queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      } else {
        setShowCheckout(true);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Subscription Error",
        description: error.message || "Failed to create subscription",
        variant: "destructive",
      });
    },
  });

  const isSubscribed = user?.subscriptionStatus === "active" || user?.subscriptionStatus === "trialing";
  const subscriptionEndDate = user?.subscriptionEndDate ? new Date(user.subscriptionEndDate) : null;

  const handleStartSubscription = () => {
    createSubscriptionMutation.mutate();
  };

  const options = {
    clientSecret: createSubscriptionMutation.data?.clientSecret,
    appearance: {
      theme: "night" as const,
      variables: {
        colorPrimary: "#ef4444",
        colorBackground: "#0a0a0a",
        colorText: "#ffffff",
        colorDanger: "#ec4899",
        fontFamily: "Inter, system-ui, sans-serif",
        borderRadius: "8px",
      },
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card/50">
        <div className="container max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/" data-testid="link-home">
                <Button variant="ghost" size="icon">
                  <HomeIcon className="h-5 w-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
                  YTX Premium
                </h1>
                <p className="text-sm text-muted-foreground">Subscription Management</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Signed in as</p>
                <p className="font-medium">{user?.email}</p>
              </div>
              <a href="/api/auth/logout" data-testid="button-logout">
                <Button variant="ghost" size="icon">
                  <LogOut className="h-5 w-5" />
                </Button>
              </a>
            </div>
          </div>
        </div>
      </header>

      <div className="container max-w-5xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent">
            YTX Premium
          </h1>
          <p className="text-muted-foreground">
            Supercharge your trading with monthly Ubit bonuses
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Premium Benefits
              </CardTitle>
              <CardDescription>What you get every month</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-green-500/10 p-2">
                  <Check className="h-4 w-4 text-green-500" />
                </div>
                <div>
                  <p className="font-semibold">100,000 Ubits Monthly</p>
                  <p className="text-sm text-muted-foreground">
                    Worth $1,000 USD equivalent in trading capital
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-full bg-green-500/10 p-2">
                  <Check className="h-4 w-4 text-green-500" />
                </div>
                <div>
                  <p className="font-semibold">Exclusive Access</p>
                  <p className="text-sm text-muted-foreground">
                    Early access to new IPOs and features
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-full bg-green-500/10 p-2">
                  <Check className="h-4 w-4 text-green-500" />
                </div>
                <div>
                  <p className="font-semibold">Premium Badge</p>
                  <p className="text-sm text-muted-foreground">
                    Stand out on the leaderboard
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="rounded-full bg-green-500/10 p-2">
                  <Check className="h-4 w-4 text-green-500" />
                </div>
                <div>
                  <p className="font-semibold">Support Development</p>
                  <p className="text-sm text-muted-foreground">
                    Help us build the best trading platform
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-red-500/10 to-pink-500/10 border-2 border-primary">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Subscription Plan</CardTitle>
                <Badge variant="default" className="bg-primary">
                  <Zap className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center py-6">
                <div className="flex items-baseline justify-center gap-2">
                  <span className="text-5xl font-bold">$10</span>
                  <span className="text-muted-foreground">/month</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Cancel anytime, no commitments
                </p>
              </div>

              {isSubscribed ? (
                <div className="space-y-4">
                  <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Award className="h-5 w-5 text-green-500" />
                      <span className="font-semibold text-green-500">Active Subscription</span>
                    </div>
                    <p className="text-sm text-muted-foreground" data-testid="text-subscription-status">
                      Your subscription is active and you receive 100,000 Ubits monthly.
                    </p>
                    {subscriptionEndDate && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Next billing: {subscriptionEndDate.toLocaleDateString()}
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="bg-card/50 rounded-lg p-4">
                      <TrendingUp className="h-5 w-5 text-primary mx-auto mb-2" />
                      <p className="text-2xl font-bold">100K</p>
                      <p className="text-xs text-muted-foreground">Ubits/Month</p>
                    </div>
                    <div className="bg-card/50 rounded-lg p-4">
                      <Sparkles className="h-5 w-5 text-primary mx-auto mb-2" />
                      <p className="text-2xl font-bold">Active</p>
                      <p className="text-xs text-muted-foreground">Status</p>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {!showCheckout ? (
                    <Button
                      onClick={handleStartSubscription}
                      disabled={createSubscriptionMutation.isPending}
                      className="w-full"
                      size="lg"
                      data-testid="button-start-subscription"
                    >
                      {createSubscriptionMutation.isPending ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Setting up...
                        </>
                      ) : (
                        <>
                          <Sparkles className="mr-2 h-4 w-4" />
                          Start Premium
                        </>
                      )}
                    </Button>
                  ) : null}

                  <p className="text-xs text-center text-muted-foreground">
                    Secure payment processing by Stripe
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {showCheckout && !isSubscribed && createSubscriptionMutation.data?.clientSecret && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Complete Your Subscription</CardTitle>
              <CardDescription>Enter your payment details to activate YTX Premium</CardDescription>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise} options={options}>
                <CheckoutForm clientSecret={createSubscriptionMutation.data.clientSecret} />
              </Elements>
            </CardContent>
          </Card>
        )}

        <Separator className="my-8" />

        <div className="text-center text-sm text-muted-foreground">
          <p>Questions about YTX Premium?</p>
          <p className="mt-2">
            Your subscription helps us maintain and improve the platform, bringing you more
            features, better performance, and an amazing trading experience.
          </p>
        </div>
      </div>
    </div>
  );
}
