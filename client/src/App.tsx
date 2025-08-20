import { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BottomNav } from "@/components/bottom-nav";
import { Home } from "@/pages/home";
import { Medications } from "@/pages/medications";
import { History } from "@/pages/history";
import { Settings } from "@/pages/settings";
import NotFound from "@/pages/not-found";

function Router({ onNavigate }: { onNavigate: (path: string) => void }) {
  return (
    <Switch>
      <Route path="/" component={() => <Home onNavigate={onNavigate} />} />
      <Route path="/medications" component={Medications} />
      <Route path="/history" component={History} />
      <Route path="/settings" component={Settings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const [, setLocation] = useState(window.location.pathname);

  const handleNavigate = (path: string) => {
    window.history.pushState({}, "", path);
    setLocation(path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-ios-light-gray">
          <Router onNavigate={handleNavigate} />
          <BottomNav onNavigate={handleNavigate} />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
