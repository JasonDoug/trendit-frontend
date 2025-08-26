import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export function useApiStats() {
  return useQuery({
    queryKey: ["api-stats"],
    queryFn: () => api.getDashboardStats(),
    refetchInterval: 30000, // Refetch every 30 seconds
  });
}
