import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useEffect } from "react";

export function usePollJobStatus(jobId: string, enabled: boolean = true) {
  const query = useQuery({
    queryKey: ["job-status", jobId],
    queryFn: () => api.getJobStatus(jobId),
    enabled: enabled && !!jobId,
    refetchInterval: (data) => {
      // Poll every 5 seconds if job is running
      return data?.status === "running" ? 5000 : false;
    },
    refetchIntervalInBackground: true
  });

  return query;
}
