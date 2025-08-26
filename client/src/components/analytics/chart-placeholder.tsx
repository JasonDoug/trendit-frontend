interface ChartPlaceholderProps {
  title: string;
  description: string;
  icon: string;
  gradient: string;
}

export default function ChartPlaceholder({ title, description, icon, gradient }: ChartPlaceholderProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h4 className="text-lg font-semibold text-reddit-dark mb-4">{title}</h4>
      <div className={`h-64 ${gradient} rounded-lg flex items-center justify-center border-2 border-dashed border-gray-200`}>
        <div className="text-center text-gray-600">
          <i className={`${icon} text-4xl mb-2`}></i>
          <p className="text-sm font-medium">Chart Visualization</p>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </div>
    </div>
  );
}
