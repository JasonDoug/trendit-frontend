import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useCollectionJobs } from "@/hooks/useApiQuery";
import { useLocation } from "wouter";
import type { CollectionJob } from "@/types/api";

export function RecentJobs() {
  const [, setLocation] = useLocation();
  const { data: jobsData, isLoading, error } = useCollectionJobs(1, 5);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Jobs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded mb-2" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Jobs</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <i className="fas fa-exclamation-circle text-red-500 text-2xl mb-2" />
            <p className="text-gray-600">Failed to load recent jobs</p>
            <p className="text-sm text-gray-500">Please check your connection and try again</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const jobs = jobsData?.jobs || [];

  if (jobs.length === 0) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Jobs</CardTitle>
            <Button 
              variant="link" 
              onClick={() => setLocation("/jobs")}
              data-testid="view-all-jobs"
            >
              View all
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <i className="fas fa-database text-gray-400 text-2xl mb-2" />
            <p className="text-gray-600">No collection jobs found</p>
            <Button 
              variant="outline" 
              className="mt-3"
              onClick={() => setLocation("/jobs")}
              data-testid="create-first-job"
            >
              Create your first job
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800";
      case "running": return "bg-yellow-100 text-yellow-800";
      case "failed": return "bg-red-100 text-red-800";
      case "cancelled": return "bg-gray-100 text-gray-800";
      default: return "bg-blue-100 text-blue-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed": return "w-2 h-2 bg-green-400 rounded-full";
      case "running": return "w-2 h-2 bg-yellow-400 rounded-full animate-pulse";
      case "failed": return "w-2 h-2 bg-red-400 rounded-full";
      case "cancelled": return "w-2 h-2 bg-gray-400 rounded-full";
      default: return "w-2 h-2 bg-blue-400 rounded-full";
    }
  };

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Recent Jobs</CardTitle>
          <Button 
            variant="link" 
            onClick={() => setLocation("/jobs")}
            data-testid="view-all-jobs"
          >
            View all
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {jobs.map((job: CollectionJob) => (
            <div 
              key={job.job_id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              data-testid={`recent-job-${job.job_id}`}
            >
              <div className="flex items-center space-x-4">
                <div className={getStatusIcon(job.status)} />
                <div>
                  <p className="font-medium text-gray-900">
                    {job.subreddits.map(sub => `r/${sub}`).join(", ")}
                  </p>
                  <p className="text-sm text-gray-600">
                    {job.status === "completed" && `Completed ${new Date(job.completed_at!).toLocaleString()}`}
                    {job.status === "running" && `Running for ${Math.floor((Date.now() - new Date(job.started_at!).getTime()) / 60000)} minutes`}
                    {job.status === "pending" && "Pending in queue"}
                    {job.status === "failed" && "Failed"}
                    {job.status === "cancelled" && "Cancelled"}
                  </p>
                </div>
              </div>
              
              <div className="text-right">
                {job.status === "running" ? (
                  <div className="min-w-0">
                    <div className="w-20 bg-gray-200 rounded-full h-2 mb-1">
                      <div 
                        className="bg-yellow-400 h-2 rounded-full transition-all duration-500" 
                        style={{ width: `${job.progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-600">{job.progress}% complete</p>
                  </div>
                ) : (
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {job.collected_posts.toLocaleString()} posts
                    </p>
                    <p className="text-xs text-gray-600">
                      {job.collected_comments.toLocaleString()} comments
                    </p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
