import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { useCollectionJobs, useCancelJob, useDeleteJob } from "@/hooks/useApiQuery";
import { useJobPolling } from "@/hooks/useJobPolling";
import { Header } from "@/components/layout/Header";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import type { CollectionJob } from "@/types/api";

export default function JobMonitor() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: jobsData, isLoading, error } = useCollectionJobs(page, 20);
  const cancelJobMutation = useCancelJob();
  const deleteJobMutation = useDeleteJob();

  // Get running job IDs for polling
  const runningJobIds = jobsData?.jobs?.filter(job => job.status === "running").map(job => job.job_id) || [];
  useJobPolling(runningJobIds, autoRefresh);

  const filteredJobs = jobsData?.jobs?.filter(job => {
    const matchesStatus = statusFilter === "all" || job.status === statusFilter;
    const matchesSearch = !searchQuery || 
      job.subreddits.some(sub => sub.toLowerCase().includes(searchQuery.toLowerCase())) ||
      job.job_id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  }) || [];

  const handleCancelJob = async (jobId: string) => {
    try {
      await cancelJobMutation.mutateAsync(jobId);
      toast({
        title: "Job Cancelled",
        description: "The collection job has been cancelled successfully.",
      });
    } catch (error) {
      toast({
        title: "Failed to Cancel Job",
        description: "There was an error cancelling the job. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm("Are you sure you want to delete this job? This action cannot be undone.")) {
      return;
    }

    try {
      await deleteJobMutation.mutateAsync(jobId);
      toast({
        title: "Job Deleted",
        description: "The collection job has been deleted successfully.",
      });
    } catch (error) {
      toast({
        title: "Failed to Delete Job",
        description: "There was an error deleting the job. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800";
      case "running": return "bg-yellow-100 text-yellow-800";
      case "failed": return "bg-red-100 text-red-800";
      case "cancelled": return "bg-gray-100 text-gray-800";
      default: return "bg-blue-100 text-blue-800";
    }
  };

  const getProgressColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-500";
      case "running": return "bg-yellow-500";
      case "failed": return "bg-red-500";
      default: return "bg-blue-500";
    }
  };

  if (error) {
    return (
      <div className="flex-1">
        <Header title="Job Monitor" subtitle="Monitor and manage your background data collection jobs" />
        <div className="p-6">
          <div className="text-center py-12">
            <i className="fas fa-exclamation-circle text-red-500 text-4xl mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load jobs</h3>
            <p className="text-gray-600">Please check your connection and try again</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1">
      <Header title="Job Monitor" subtitle="Monitor and manage your background data collection jobs" />
      
      <main className="p-6">
        {/* Filter Bar */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center space-x-4">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-48" data-testid="select-status-filter">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="running">Running</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="failed">Failed</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
                
                <Input
                  type="text"
                  placeholder="Search jobs..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64"
                  data-testid="input-search"
                />
              </div>
              
              <div className="flex items-center space-x-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="auto-refresh"
                    checked={autoRefresh}
                    onCheckedChange={setAutoRefresh}
                    data-testid="checkbox-auto-refresh"
                  />
                  <label htmlFor="auto-refresh" className="text-sm text-gray-700">
                    Auto-refresh
                  </label>
                </div>
                <Button 
                  onClick={() => setLocation("/jobs/create")}
                  className="bg-reddit hover:bg-reddit-dark"
                  data-testid="button-new-job"
                >
                  <i className="fas fa-plus mr-2" />
                  New Job
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Jobs List */}
        <Card>
          <CardHeader>
            <CardTitle>Collection Jobs</CardTitle>
            <p className="text-gray-500">Monitor and manage your background data collection jobs</p>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-20 bg-gray-200 rounded" />
                  </div>
                ))}
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="text-center py-12">
                <i className="fas fa-database text-gray-400 text-4xl mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
                <p className="text-gray-600 mb-4">
                  {statusFilter === "all" 
                    ? "You haven't created any collection jobs yet."
                    : `No jobs found with status: ${statusFilter}`
                  }
                </p>
                <Button 
                  onClick={() => setLocation("/jobs/create")}
                  className="bg-reddit hover:bg-reddit-dark"
                >
                  Create your first job
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Job ID
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Subreddits
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Progress
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Collected
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredJobs.map((job: CollectionJob) => (
                      <tr key={job.job_id} className="hover:bg-gray-50" data-testid={`job-row-${job.job_id}`}>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm font-mono text-gray-900">{job.job_id}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900">
                            {job.subreddits.map(sub => `r/${sub}`).join(", ")}
                          </div>
                          <div className="text-xs text-gray-500">
                            Limit: {job.post_limit.toLocaleString()} posts
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge className={getStatusColor(job.status)}>
                            {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                              <div 
                                className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(job.status)}`}
                                style={{ width: `${job.progress}%` }}
                              />
                            </div>
                            <span className="text-sm text-gray-600">{job.progress}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-900">
                            {job.collected_posts.toLocaleString()} posts
                          </div>
                          <div className="text-xs text-gray-500">
                            {job.collected_comments.toLocaleString()} comments
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(job.created_at).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-blue-600 hover:text-blue-800"
                              data-testid={`button-view-${job.job_id}`}
                            >
                              View
                            </Button>
                            {job.status === "running" && (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-yellow-600 hover:text-yellow-800"
                                onClick={() => handleCancelJob(job.job_id)}
                                disabled={cancelJobMutation.isPending}
                                data-testid={`button-cancel-${job.job_id}`}
                              >
                                {cancelJobMutation.isPending ? "..." : "Cancel"}
                              </Button>
                            )}
                            {(job.status === "completed" || job.status === "failed" || job.status === "cancelled") && (
                              <>
                                {job.status === "completed" && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-green-600 hover:text-green-800"
                                    onClick={() => setLocation("/export")}
                                    data-testid={`button-export-${job.job_id}`}
                                  >
                                    Export
                                  </Button>
                                )}
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-red-600 hover:text-red-800"
                                  onClick={() => handleDeleteJob(job.job_id)}
                                  disabled={deleteJobMutation.isPending}
                                  data-testid={`button-delete-${job.job_id}`}
                                >
                                  {deleteJobMutation.isPending ? "..." : "Delete"}
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Pagination */}
            {filteredJobs.length > 0 && jobsData && (
              <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
                <div className="text-sm text-gray-700">
                  Showing {(page - 1) * 20 + 1} to {Math.min(page * 20, jobsData.total)} of {jobsData.total} jobs
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    data-testid="button-prev-page"
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-reddit text-white"
                  >
                    {page}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(page + 1)}
                    disabled={page * 20 >= jobsData.total}
                    data-testid="button-next-page"
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
