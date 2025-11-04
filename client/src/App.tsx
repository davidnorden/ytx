import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Home from "@/pages/Home";
import Marketplace from "@/pages/Marketplace";
import YouTuberDetail from "@/pages/YouTuberDetail";
import Leaderboard from "@/pages/Leaderboard";
import Achievements from "@/pages/Achievements";
import IPOs from "@/pages/IPOs";
import Admin from "@/pages/Admin";
import Subscription from "@/pages/Subscription";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/portfolio" component={Home} />
          <Route path="/marketplace" component={Marketplace} />
          <Route path="/youtuber/:id" component={YouTuberDetail} />
          <Route path="/leaderboard" component={Leaderboard} />
          <Route path="/achievements" component={Achievements} />
          <Route path="/ipos" component={IPOs} />
          <Route path="/subscription" component={Subscription} />
          <Route path="/admin" component={Admin} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
