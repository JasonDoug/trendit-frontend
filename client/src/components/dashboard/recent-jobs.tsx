import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Link } from "wouter";

export default function RecentJobs() {
  const { data: jobs, isLoading } = useQuery({
    queryKey: ["recent-jobs"],
    queryFn: () => api.getCollectionJobs(),
    refetchInterval: 5000, // Refresh every 5 seconds for real-time updates
  });

  const recentJobs = Array.isArray(jobs) ? jobs.slice(0, 3) : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-500";
      case "running": return "bg-blue-500 animate-pulse";
      case "pending": return "bg-gray-400";
      case "failed": return "bg-red-500";
      default: return "bg-gray-400";
    }
  };

  return (
    <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-reddit-dark">Recent Collection Jobs</h3>
      </div>
      <div className="p-6">
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-gray-300 rounded-full"></div>
                  <div className="space-y-1">
                    <div className="h-4 bg-gray-300 rounded w-32"></div>
                    <div className="h-3 bg-gray-300 rounded w-24"></div>
                  </div>
                </div>
                <div className="text-right space-y-1">
                  <div className="h-4 bg-gray-300 rounded w-16"></div>
                  <div className="h-3 bg-gray-300 rounded w-12"></div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {recentJobs.length === 0 ? (
              <div className="text-center py-8 text-reddit-gray">
                <i className="fas fa-tasks text-3xl mb-2"></i>
                <p>No collection jobs found</p>
                <Link href="/collection-jobs" className="text-reddit-orange hover:underline mt-2 inline-block">
                  Create your first job
                </Link>
              </div>
            ) : (
              recentJobs.map((job) => (
                <div key={job.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg" data-testid={`recent-job-${job.job_id}`}>
                  <div className="flex items-center space-x-3">
                    <div className={`w-2 h-2 ${getStatusColor(job.status)} rounded-full`}></div>
                    <div>
                      <p className="font-medium text-reddit-dark">{job.subreddits.join(", ")}</p>
                      <p className="text-sm text-reddit-gray">
                        {job.status === "completed" 
                          ? `Completed ${new Date(job.completed_at || job.created_at).toLocaleTimeString()}`
                          : job.status === "running"
                          ? `Running • ${job.progress}% complete`
                          : `${job.status}`
                        }
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-reddit-dark">{job.collected_posts} posts</p>
                    {job.status === "running" && (
                      <div className="w-16 bg-gray-200 rounded-full h-1.5 mt-1">
                        <div className="bg-blue-500 h-1.5 rounded-full transition-all duration-300" style={{ width: `${job.progress}%` }}></div>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            
            <Link 
              href="/job-monitor" 
              className="w-full mt-4 py-2 text-reddit-orange hover:bg-reddit-orange/5 rounded-lg transition-colors text-center block"
              data-testid="view-all-jobs"
            >
              View All Jobs
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
