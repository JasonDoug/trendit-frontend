import { Link, useLocation } from "wouter";

export default function Sidebar() {
  const [location] = useLocation();
  
  const navItems = [
    { path: "/dashboard", icon: "fas fa-home", label: "Dashboard" },
    { path: "/quick-search", icon: "fas fa-search", label: "Quick Search" },
    { path: "/collection-jobs", icon: "fas fa-database", label: "Collection Jobs" },
    { path: "/job-monitor", icon: "fas fa-tasks", label: "Job Monitor" },
    { path: "/data-explorer", icon: "fas fa-table", label: "Data Explorer" },
    { path: "/analytics", icon: "fas fa-chart-bar", label: "Analytics" },
  ];

  const isActive = (path: string) => location === path || (path === "/dashboard" && location === "/");

  return (
    <aside className="w-64 bg-white shadow-lg fixed h-full z-10">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-reddit-orange rounded-lg flex items-center justify-center">
            <i className="fas fa-chart-line text-white text-sm"></i>
          </div>
          <h1 className="text-xl font-bold text-reddit-dark">Trendit</h1>
        </div>
        <p className="text-sm text-reddit-gray mt-1">Reddit Data Analytics</p>
      </div>
      
      <nav className="p-4 space-y-2">
        {navItems.map((item) => (
          <Link
            key={item.path}
            href={item.path}
            className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
              isActive(item.path)
                ? "bg-reddit-orange text-white"
                : "text-reddit-gray hover:bg-gray-50 hover:text-reddit-dark"
            }`}
            data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <i className={`${item.icon} w-5`}></i>
            <span>{item.label}</span>
          </Link>
        ))}
      </nav>
      
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-reddit-orange rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">U</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-reddit-dark truncate">User Account</p>
            <p className="text-xs text-reddit-gray">Free Plan</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
