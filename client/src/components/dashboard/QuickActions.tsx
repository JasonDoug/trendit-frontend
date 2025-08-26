import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";

export function QuickActions() {
  const [, setLocation] = useLocation();

  const actions = [
    {
      title: "Quick Search",
      description: "Search Reddit posts",
      icon: "fas fa-search",
      color: "bg-reddit text-white hover:bg-reddit-dark",
      onClick: () => setLocation("/search")
    },
    {
      title: "New Collection Job",
      description: "Start data collection",
      icon: "fas fa-plus",
      color: "bg-blue-600 text-white hover:bg-blue-700",
      onClick: () => setLocation("/jobs")
    },
    {
      title: "Analyze Sentiment",
      description: "AI text analysis",
      icon: "fas fa-brain",
      color: "bg-green-600 text-white hover:bg-green-700",
      onClick: () => setLocation("/sentiment")
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {actions.map((action) => (
            <Button
              key={action.title}
              variant="ghost"
              className={`w-full flex items-center justify-start space-x-3 p-4 h-auto ${action.color}`}
              onClick={action.onClick}
              data-testid={`quick-action-${action.title.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <i className={`${action.icon} mr-2`} />
              <div className="text-left">
                <p className="font-medium">{action.title}</p>
                <p className="text-sm opacity-75">{action.description}</p>
              </div>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
