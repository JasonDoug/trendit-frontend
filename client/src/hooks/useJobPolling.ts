import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';

export function useJobPolling(jobIds: string[], enabled = true) {
  const queryClient = useQueryClient();
  const intervalRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (!enabled || jobIds.length === 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      return;
    }

    const pollJobs = async () => {
      for (const jobId of jobIds) {
        try {
          const status = await api.getJobStatus(jobId);
          queryClient.setQueryData(['jobStatus', jobId], status);
          
          // If job is completed or failed, stop polling for this job
          if (status.status === 'completed' || status.status === 'failed' || status.status === 'cancelled') {
            queryClient.invalidateQueries({ queryKey: ['collectionJobs'] });
          }
        } catch (error) {
          console.error(`Failed to poll status for job ${jobId}:`, error);
        }
      }
    };

    // Poll immediately, then every 5 seconds
    pollJobs();
    intervalRef.current = setInterval(pollJobs, 5000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [jobIds, enabled, queryClient]);

  return null;
}
