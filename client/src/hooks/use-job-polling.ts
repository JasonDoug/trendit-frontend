import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function useJobPolling(jobId: string | null, enabled: boolean = true) {
  return useQuery({
    queryKey: ['job-status', jobId],
    queryFn: () => jobId ? api.getJobStatus(jobId) : null,
    enabled: enabled && !!jobId,
    refetchInterval: (data) => {
      // Only poll if job is running
      if (data?.status === 'running') {
        return 5000; // 5 seconds
      }
      return false; // Stop polling for completed/failed jobs
    },
    refetchIntervalInBackground: false,
  });
}
