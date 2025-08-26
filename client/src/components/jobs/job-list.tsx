import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

export default function JobList() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: jobs, isLoading } = useQuery({
    queryKey: ["collection-jobs"],
    queryFn: () => api.getCollectionJobs(),
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  const cancelJobMutation = useMutation({
    mutationFn: (jobId: string) => api.cancelCollectionJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["collection-jobs"] });
      toast({
        title: "Job cancelled",
        description: "The collection job has been cancelled successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Failed to cancel job",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-gray-100 text-gray-800";
      case "running": return "bg-blue-100 text-blue-800";
      case "completed": return "bg-green-100 text-green-800";
      case "failed": return "bg-red-100 text-red-800";
      case "cancelled": return "bg-orange-100 text-orange-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-1/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/3"></div>
                </div>
                <div className="w-16 h-8 bg-gray-300 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h4 className="text-lg font-semibold text-reddit-dark">Collection Jobs</h4>
        <p className="text-reddit-gray mt-1">Monitor and manage your background data collection jobs</p>
      </div>
      
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Job ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Subreddits</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Progress</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Collected</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Created</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-reddit-gray uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {jobs?.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-12 text-center">
                  <div className="text-reddit-gray">
                    <i className="fas fa-tasks text-3xl mb-2"></i>
                    <p>No collection jobs found</p>
                    <p className="text-sm mt-1">Create your first collection job to get started</p>
                  </div>
                </td>
              </tr>
            ) : (
              jobs?.map((job) => (
                <tr key={job.id} className="hover:bg-gray-50" data-testid={`job-row-${job.job_id}`}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-mono text-reddit-dark">{job.job_id}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-reddit-dark">{job.subreddits.join(", ")}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(job.status)}`}>
                      {job.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {job.status === "running" ? (
                      <div className="flex items-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div className="bg-blue-500 h-2 rounded-full transition-all duration-300" style={{ width: `${job.progress}%` }}></div>
                        </div>
                        <span className="text-sm text-reddit-gray">{job.progress}%</span>
                      </div>
                    ) : (
                      <span className="text-sm text-reddit-gray">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-reddit-dark">{job.collected_posts} posts</div>
                    <div className="text-xs text-reddit-gray">{job.collected_comments} comments</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-reddit-gray">
                    {new Date(job.created_at).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm" data-testid={`button-view-${job.job_id}`}>
                        <i className="fas fa-eye"></i>
                      </Button>
                      {job.status === "running" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => cancelJobMutation.mutate(job.job_id)}
                          disabled={cancelJobMutation.isPending}
                          data-testid={`button-cancel-${job.job_id}`}
                        >
                          <i className="fas fa-stop text-red-600"></i>
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
