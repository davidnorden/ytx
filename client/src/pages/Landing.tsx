import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Award, Users, Zap } from "lucide-react";
import heroImage from "@assets/generated_images/YouTuber_trading_platform_hero_image_895ff826.png";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative h-[80vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${heroImage})`,
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/40" />
        </div>
        
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 text-foreground font-accent">
            Trade Your Favorite{" "}
            <span className="text-primary">Creators</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 text-foreground max-w-2xl mx-auto">
            Build your portfolio of YouTube's rising stars and compete with talent investors worldwide
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              className="text-lg px-8 py-6 bg-primary hover:bg-primary"
              onClick={() => window.location.href = "/api/login"}
              data-testid="button-start-trading"
            >
              <TrendingUp className="mr-2 h-5 w-5" />
              Start Trading with 10,000 Ubits
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-8 py-6 backdrop-blur-sm bg-background/30"
              onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>
          <p className="mt-6 text-sm text-foreground/80">
            🎉 Join 50,000+ talent investors
          </p>
        </div>
      </div>

      {/* Features Section */}
      <div id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4 font-accent">How It Works</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              A fantasy stock market where YouTubers are your assets
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="hover-elevate">
              <CardContent className="p-6 text-center">
                <div className="h-12 w-12 rounded-md bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Dynamic Pricing</h3>
                <p className="text-sm text-muted-foreground">
                  Share prices reflect real channel performance: subscribers, views, and engagement
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-6 text-center">
                <div className="h-12 w-12 rounded-md bg-chart-2/10 text-chart-2 flex items-center justify-center mx-auto mb-4">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Build Your Portfolio</h3>
                <p className="text-sm text-muted-foreground">
                  Invest in creators you believe in and watch your portfolio grow
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-6 text-center">
                <div className="h-12 w-12 rounded-md bg-chart-4/10 text-chart-4 flex items-center justify-center mx-auto mb-4">
                  <Award className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Earn Achievements</h3>
                <p className="text-sm text-muted-foreground">
                  Unlock badges like "Diamond Hands" and "Early Bird" for trading success
                </p>
              </CardContent>
            </Card>

            <Card className="hover-elevate">
              <CardContent className="p-6 text-center">
                <div className="h-12 w-12 rounded-md bg-chart-5/10 text-chart-5 flex items-center justify-center mx-auto mb-4">
                  <Zap className="h-6 w-6" />
                </div>
                <h3 className="font-semibold text-lg mb-2">Daily Bonuses</h3>
                <p className="text-sm text-muted-foreground">
                  Claim free Ubits every day and build your trading streak
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-24 px-6 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-12 font-accent">Join the Trading Community</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
            <div>
              <div className="text-4xl font-bold text-primary mb-2 font-mono tabular-nums">50K+</div>
              <div className="text-muted-foreground">Active Traders</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-chart-2 mb-2 font-mono tabular-nums">200+</div>
              <div className="text-muted-foreground">YouTubers Listed</div>
            </div>
            <div className="col-span-2 md:col-span-1">
              <div className="text-4xl font-bold text-chart-4 mb-2 font-mono tabular-nums">10M+</div>
              <div className="text-muted-foreground">Trades Executed</div>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6 font-accent">
            Ready to Start Trading?
          </h2>
          <p className="text-xl text-muted-foreground mb-8">
            Get 10,000 Ubits instantly and build your creator portfolio today
          </p>
          <Button
            size="lg"
            className="text-lg px-8 py-6"
            onClick={() => window.location.href = "/api/login"}
            data-testid="button-cta-login"
          >
            <TrendingUp className="mr-2 h-5 w-5" />
            Sign Up Free
          </Button>
        </div>
      </div>
    </div>
  );
}
