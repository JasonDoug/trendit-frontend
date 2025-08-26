import Header from "@/components/layout/header";
import StatsCard from "@/components/dashboard/stats-card";
import QuickActions from "@/components/dashboard/quick-actions";
import RecentJobs from "@/components/dashboard/recent-jobs";
import { useApiStats } from "@/hooks/use-api-stats";

export default function Dashboard() {
  const { data: stats, isLoading } = useApiStats();

  return (
    <div>
      <Header 
        title="Dashboard" 
        subtitle="Overview of your Reddit data analytics"
      />
      
      <main className="p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard
            title="Total API Calls"
            value={isLoading ? "..." : stats?.api_calls_today?.toLocaleString() || "0"}
            icon="fas fa-database"
            iconColor="bg-blue-100 text-blue-600"
            change={{ value: "12%", trend: "up" }}
          />
          <StatsCard
            title="Active Jobs"
            value={isLoading ? "..." : stats?.active_jobs || "0"}
            icon="fas fa-tasks"
            iconColor="bg-green-100 text-green-600"
            change={{ value: "3 running", trend: "up" }}
          />
          <StatsCard
            title="Posts Collected"
            value={isLoading ? "..." : `${Math.floor((stats?.total_posts || 0) / 1000)}K`}
            icon="fas fa-comments"
            iconColor="bg-orange-100 text-orange-600"
            change={{ value: "8.3K", trend: "up" }}
          />
          <StatsCard
            title="Storage Used"
            value={isLoading ? "..." : `${stats?.storage_used || 0} GB`}
            icon="fas fa-hdd"
            iconColor="bg-purple-100 text-purple-600"
          />
        </div>

        {/* Quick Actions & Recent Jobs */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <QuickActions />
          <RecentJobs />
        </div>
      </main>
    </div>
  );
}
