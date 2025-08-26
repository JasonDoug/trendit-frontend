import { Link } from "wouter";

export default function QuickActions() {
  const actions = [
    {
      href: "/quick-search",
      icon: "fas fa-search",
      title: "Quick Search",
      description: "Search Reddit posts",
      bgColor: "bg-reddit-orange/10",
      iconColor: "text-reddit-orange",
    },
    {
      href: "/collection-jobs",
      icon: "fas fa-plus",
      title: "Create Collection",
      description: "Start data collection",
      bgColor: "bg-reddit-blue/10",
      iconColor: "text-reddit-blue",
    },
    {
      href: "/analytics",
      icon: "fas fa-brain",
      title: "View Analytics",
      description: "Data insights",
      bgColor: "bg-green-500/10",
      iconColor: "text-green-600",
    },
    {
      href: "/data-explorer",
      icon: "fas fa-download",
      title: "Export Data",
      description: "Download results",
      bgColor: "bg-purple-500/10",
      iconColor: "text-purple-600",
    },
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-reddit-dark">Quick Actions</h3>
      </div>
      <div className="p-6 space-y-3">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors"
            data-testid={`quick-action-${action.title.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <div className={`w-10 h-10 ${action.bgColor} rounded-lg flex items-center justify-center`}>
              <i className={`${action.icon} ${action.iconColor}`}></i>
            </div>
            <div>
              <p className="font-medium text-reddit-dark">{action.title}</p>
              <p className="text-sm text-reddit-gray">{action.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
