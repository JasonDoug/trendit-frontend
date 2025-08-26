import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, TrendingDown, BarChart3, Database, Zap, Clock } from "lucide-react";
import { useDashboardStats } from "@/hooks/use-api";
import { Skeleton } from "@/components/ui/skeleton";

export function StatsCards() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-8 w-24 mb-2" />
              <Skeleton className="h-6 w-16 mb-4" />
              <Skeleton className="h-4 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center text-gray-500">
              <p>Unable to load stats</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const cards = [
    {
      title: "Total Posts Collected",
      value: stats.postsCollected.toLocaleString(),
      icon: Database,
      color: "blue",
      trend: "+12%",
      trendUp: true,
    },
    {
      title: "Active Collections", 
      value: stats.activeJobs.toString(),
      icon: BarChart3,
      color: "green",
      trend: "3 running",
      trendUp: null,
    },
    {
      title: "API Calls Today",
      value: stats.totalApiCalls.toLocaleString(),
      icon: Zap,
      color: "purple", 
      trend: `/ 10,000`,
      trendUp: null,
    },
    {
      title: "Avg Response Time",
      value: stats.avgResponseTime,
      icon: Clock,
      color: "orange",
      trend: "-5%",
      trendUp: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {cards.map((card, index) => (
        <Card key={index} data-testid={`stat-card-${index}`}>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className={`w-8 h-8 bg-${card.color}-100 rounded-lg flex items-center justify-center`}>
                  <card.icon className={`w-5 h-5 text-${card.color}-600`} />
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">{card.title}</dt>
                  <dd className="flex items-baseline">
                    <div className="text-2xl font-semibold text-gray-900">{card.value}</div>
                    {card.trendUp !== null && (
                      <div className={`ml-2 flex items-baseline text-sm font-semibold ${
                        card.trendUp ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {card.trendUp ? (
                          <TrendingUp className="self-center flex-shrink-0 h-5 w-5 text-green-500" />
                        ) : (
                          <TrendingDown className="self-center flex-shrink-0 h-5 w-5 text-red-500" />
                        )}
                        <span className="sr-only">{card.trendUp ? 'Increased' : 'Decreased'} by</span>
                        {card.trend}
                      </div>
                    )}
                    {card.trendUp === null && (
                      <div className="ml-2 flex items-baseline text-sm font-semibold text-gray-500">
                        <span>{card.trend}</span>
                      </div>
                    )}
                  </dd>
                </dl>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
