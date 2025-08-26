interface StatsCardProps {
  title: string;
  value: string | number;
  icon: string;
  iconColor: string;
  change?: {
    value: string;
    trend: "up" | "down";
  };
}

export default function StatsCard({ title, value, icon, iconColor, change }: StatsCardProps) {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200" data-testid={`stats-card-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-reddit-gray text-sm">{title}</p>
          <p className="text-2xl font-bold text-reddit-dark">{value}</p>
        </div>
        <div className={`w-12 h-12 ${iconColor} rounded-lg flex items-center justify-center`}>
          <i className={icon}></i>
        </div>
      </div>
      {change && (
        <div className="mt-4 flex items-center">
          <span className={`text-sm ${change.trend === "up" ? "text-green-600" : "text-red-600"}`}>
            {change.trend === "up" ? "↗" : "↘"} {change.value}
          </span>
          <span className="text-reddit-gray text-sm ml-1">vs yesterday</span>
        </div>
      )}
    </div>
  );
}
