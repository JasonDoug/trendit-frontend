import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Eye, Pause, Square, Trash2, Play, Plus } from "lucide-react";
import { useCollectionJobs, useJobActions } from "@/hooks/use-api";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export function JobMonitor() {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);

  const { data, isLoading } = useCollectionJobs(1, 20);
  const { cancelJob, deleteJob } = useJobActions();
  const { toast } = useToast();

  const handleCancelJob = (jobId: string) => {
    cancelJob.mutate(jobId, {
      onSuccess: () => {
        toast({
          title: "Job Cancelled",
          description: "The collection job has been cancelled successfully.",
        });
      },
      onError: (error) => {
        toast({
          title: "Cancel Failed",
          description: error.message,
          variant: "destructive",
        });
      },
    });
  };

  const handleDeleteJob = (jobId: string) => {
    if (window.confirm("Are you sure you want to delete this job? This action cannot be undone.")) {
      deleteJob.mutate(jobId, {
        onSuccess: () => {
          toast({
            title: "Job Deleted",
            description: "The collection job and all its data have been deleted.",
          });
        },
        onError: (error) => {
          toast({
            title: "Delete Failed",
            description: error.message,
            variant: "destructive",
          });
        },
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: { variant: "secondary" as const, color: "bg-gray-100 text-gray-800" },
      running: { variant: "secondary" as const, color: "bg-blue-100 text-blue-800" },
      completed: { variant: "default" as const, color: "bg-green-100 text-green-800" },
      failed: { variant: "destructive" as const, color: "bg-red-100 text-red-800" },
      cancelled: { variant: "outline" as const, color: "bg-orange-100 text-orange-800" },
    };

    const config = variants[status as keyof typeof variants] || variants.pending;

    return (
      <Badge className={config.color}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  const filteredJobs = data?.jobs?.filter(job => {
    const matchesStatus = statusFilter === "all" || job.status === statusFilter;
    const matchesSearch = !searchQuery || 
      job.subreddits.some(sub => sub.toLowerCase().includes(searchQuery.toLowerCase())) ||
      job.job_id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  }) || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <Skeleton className="h-8 w-32" />
              <Skeleton className="h-10 w-24" />
            </div>
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded">
                  <div className="flex items-center space-x-4">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-32" />
                  </div>
                  <div className="flex space-x-2">
                    <Skeleton className="h-8 w-16" />
                    <Skeleton className="h-8 w-16" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <SelectValue placeholder="All Status" />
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
                placeholder="Search jobs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
                data-testid="input-job-search"
              />
            </div>
            
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="autoRefresh"
                  checked={autoRefresh}
                  onCheckedChange={(checked) => setAutoRefresh(!!checked)}
                  data-testid="checkbox-auto-refresh"
                />
                <label htmlFor="autoRefresh" className="text-sm text-gray-700">Auto-refresh</label>
              </div>
              <Link href="/collections">
                <Button data-testid="button-new-job">
                  <Plus className="w-4 h-4 mr-2" />
                  New Job
                </Button>
              </Link>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Jobs Table */}
      <Card>
        <CardHeader>
          <CardTitle>Collection Jobs</CardTitle>
          <p className="text-sm text-gray-500">Monitor and manage your background data collection jobs</p>
        </CardHeader>
        
        <CardContent>
          {!filteredJobs.length ? (
            <div className="text-center py-8 text-gray-500">
              <p>No collection jobs found</p>
              <p className="text-sm">Try adjusting your filters or create a new job</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Job ID</TableHead>
                    <TableHead>Subreddits</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Collected</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredJobs.map((job) => (
                    <TableRow key={job.job_id} className="hover:bg-gray-50" data-testid={`job-row-${job.job_id}`}>
                      <TableCell className="font-mono text-sm">{job.job_id}</TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{job.subreddits.slice(0, 2).join(', ')}</div>
                          {job.subreddits.length > 2 && (
                            <div className="text-xs text-gray-500">+{job.subreddits.length - 2} more</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(job.status)}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className="w-16 bg-gray-200 rounded-full h-1.5">
                            <div 
                              className={`h-1.5 rounded-full transition-all duration-500 ${
                                job.status === 'running' ? 'bg-blue-500' :
                                job.status === 'completed' ? 'bg-green-500' :
                                job.status === 'failed' ? 'bg-red-500' :
                                'bg-gray-400'
                              }`}
                              style={{ width: `${job.progress}%` }}
                            />
                          </div>
                          <span className="text-sm text-gray-600">{job.progress}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="text-sm font-medium">{job.collected_posts} posts</div>
                          <div className="text-xs text-gray-500">{job.collected_comments} comments</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-gray-500">
                        {new Date(job.created_at).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-1">
                          <Button variant="ghost" size="sm" data-testid={`button-view-${job.job_id}`}>
                            <Eye className="w-4 h-4" />
                          </Button>
                          {job.status === 'running' && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleCancelJob(job.job_id)}
                              disabled={cancelJob.isPending}
                              data-testid={`button-cancel-${job.job_id}`}
                            >
                              <Square className="w-4 h-4" />
                            </Button>
                          )}
                          {job.status === 'completed' && (
                            <Button variant="ghost" size="sm" data-testid={`button-export-${job.job_id}`}>
                              <Play className="w-4 h-4" />
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleDeleteJob(job.job_id)}
                            disabled={deleteJob.isPending}
                            data-testid={`button-delete-${job.job_id}`}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Pagination */}
          {data && data.total > 20 && (
            <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-700">
                Showing 1 to {Math.min(20, filteredJobs.length)} of {data.total} jobs
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" disabled>Previous</Button>
                <Badge variant="outline">1</Badge>
                <Button variant="outline" size="sm">2</Button>
                <Button variant="outline" size="sm">3</Button>
                <Button variant="outline" size="sm">Next</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
