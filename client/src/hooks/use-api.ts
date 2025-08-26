import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { PostQueryForm, AdvancedSearchForm, CollectionJobForm, ExportRequest } from '@/lib/types';

export function useQuickSearch() {
  return useMutation({
    mutationFn: (params: PostQueryForm) => api.quickSearch(params),
    onError: (error) => {
      console.error('Quick search failed:', error);
    },
  });
}

export function useAdvancedSearch() {
  return useMutation({
    mutationFn: (params: AdvancedSearchForm) => api.advancedSearch(params),
    onError: (error) => {
      console.error('Advanced search failed:', error);
    },
  });
}

export function useCreateCollectionJob() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (params: CollectionJobForm) => api.createCollectionJob(params),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collection-jobs'] });
    },
    onError: (error) => {
      console.error('Failed to create collection job:', error);
    },
  });
}

export function useCollectionJobs(page: number = 1, limit: number = 20) {
  return useQuery({
    queryKey: ['collection-jobs', page, limit],
    queryFn: () => api.getCollectionJobs(page, limit),
    refetchInterval: 5000, // Poll every 5 seconds
  });
}

export function useCollectionJob(jobId: string | null) {
  return useQuery({
    queryKey: ['collection-job', jobId],
    queryFn: () => jobId ? api.getCollectionJob(jobId) : null,
    enabled: !!jobId,
  });
}

export function useJobActions() {
  const queryClient = useQueryClient();
  
  const cancelJob = useMutation({
    mutationFn: (jobId: string) => api.cancelJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collection-jobs'] });
    },
  });

  const deleteJob = useMutation({
    mutationFn: (jobId: string) => api.deleteJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collection-jobs'] });
    },
  });

  return { cancelJob, deleteJob };
}

export function useStoredPosts(filters: any, page: number = 1) {
  return useQuery({
    queryKey: ['stored-posts', filters, page],
    queryFn: () => api.queryStoredPosts(filters, page),
    enabled: Object.keys(filters).length > 0,
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => api.getDataSummary(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}

export function useAnalytics(jobId?: string) {
  return useQuery({
    queryKey: ['analytics', jobId],
    queryFn: () => api.getAnalytics(jobId),
  });
}

export function useSentimentAnalysis() {
  return useMutation({
    mutationFn: (text: string) => api.analyzeSentiment(text),
    onError: (error) => {
      console.error('Sentiment analysis failed:', error);
    },
  });
}

export function useBatchSentimentAnalysis() {
  return useMutation({
    mutationFn: (texts: string[]) => api.analyzeBatchSentiment(texts),
    onError: (error) => {
      console.error('Batch sentiment analysis failed:', error);
    },
  });
}

export function useExportData() {
  return useMutation({
    mutationFn: (params: ExportRequest) => api.exportData(params),
    onError: (error) => {
      console.error('Export failed:', error);
    },
  });
}

export function useApiHealth() {
  return useQuery({
    queryKey: ['api-health'],
    queryFn: () => api.getHealth(),
    refetchInterval: 60000, // Check health every minute
  });
}
