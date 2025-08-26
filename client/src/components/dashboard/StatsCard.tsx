import { Card, CardContent } from "@/components/ui/card";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: string;
  iconBgColor: string;
  iconColor: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
}

export function StatsCard({
  title,
  value,
  icon,
  iconBgColor,
  iconColor,
  change,
  changeType = "neutral"
}: StatsCardProps) {
  const changeColors = {
    positive: "text-green-600",
    negative: "text-red-600",
    neutral: "text-gray-600"
  };

  return (
    <Card data-testid={`stats-card-${title.toLowerCase().replace(/\s+/g, '-')}`}>
      <CardContent className="p-6">
        <div className="flex items-center">
          <div className={`p-3 rounded-full ${iconBgColor}`}>
            <i className={`${icon} text-xl ${iconColor}`} />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-2xl font-semibold text-gray-900" data-testid={`stats-value-${title.toLowerCase().replace(/\s+/g, '-')}`}>
              {value}
            </p>
          </div>
        </div>
        {change && (
          <div className="mt-4 flex items-center">
            <span className={`text-sm ${changeColors[changeType]}`}>
              {changeType === "positive" && "↗ "}
              {changeType === "negative" && "↘ "}
              {change}
            </span>
            <span className="text-sm text-gray-500 ml-1">vs yesterday</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
