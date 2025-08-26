import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../lib/api";
import type { PostQueryForm, CollectionJobForm } from "../types/api";

export function useQuickSearch() {
  return useMutation({
    mutationFn: (params: PostQueryForm) => api.quickSearch(params),
  });
}

export function useAdvancedSearch() {
  return useMutation({
    mutationFn: (data: any) => api.advancedSearch(data),
  });
}

export function useCreateCollectionJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: CollectionJobForm) => api.createCollectionJob(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collectionJobs'] });
    },
  });
}

export function useCollectionJobs(page = 1, limit = 20) {
  return useQuery({
    queryKey: ['collectionJobs', page, limit],
    queryFn: () => api.getCollectionJobs(page, limit),
  });
}

export function useJobStatus(jobId: string, enabled = true) {
  return useQuery({
    queryKey: ['jobStatus', jobId],
    queryFn: () => api.getJobStatus(jobId),
    enabled,
    refetchInterval: 5000, // Poll every 5 seconds
  });
}

export function useCancelJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => api.cancelJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collectionJobs'] });
    },
  });
}

export function useDeleteJob() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) => api.deleteJob(jobId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['collectionJobs'] });
    },
  });
}

export function useStoredPosts(filters: any) {
  return useQuery({
    queryKey: ['storedPosts', filters],
    queryFn: () => api.queryStoredPosts(filters),
  });
}

export function useAnalytics(jobId?: string) {
  return useQuery({
    queryKey: ['analytics', jobId],
    queryFn: () => api.getAnalytics(jobId),
  });
}

export function useAnalyzeSentiment() {
  return useMutation({
    mutationFn: (text: string) => api.analyzeSentiment(text),
  });
}

export function useAnalyzeBatchSentiment() {
  return useMutation({
    mutationFn: (texts: string[]) => api.analyzeBatchSentiment(texts),
  });
}

export function useExportData() {
  return useMutation({
    mutationFn: ({ format, filters }: { format: string; filters: any }) =>
      api.exportData(format, filters),
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ['dashboardStats'],
    queryFn: () => api.getDashboardStats(),
    refetchInterval: 30000, // Refresh every 30 seconds
  });
}
