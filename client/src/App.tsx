import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Route, Router } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import Sidebar from "@/components/layout/sidebar";
import Dashboard from "@/pages/dashboard";
import QuickSearch from "@/pages/quick-search";
import Analytics from "@/pages/analytics";
import CollectionJobs from "@/pages/collection-jobs";
import JobMonitor from "@/pages/job-monitor";
import DataExplorer from "@/pages/data-explorer";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="flex h-screen bg-surface">
        <Sidebar />
        <div className="flex-1 ml-64 overflow-auto">
          <Router>
            <Route path="/" component={Dashboard} />
            <Route path="/dashboard" component={Dashboard} />
            <Route path="/quick-search" component={QuickSearch} />
            <Route path="/analytics" component={Analytics} />
            <Route path="/collection-jobs" component={CollectionJobs} />
            <Route path="/job-monitor" component={JobMonitor} />
            <Route path="/data-explorer" component={DataExplorer} />
            <Route component={NotFound} />
          </Router>
        </div>
      </div>
      <Toaster />
    </QueryClientProvider>
  );
}
