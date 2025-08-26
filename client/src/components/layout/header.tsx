interface HeaderProps {
  title: string;
  subtitle: string;
}

export default function Header({ title, subtitle }: HeaderProps) {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="px-6 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-reddit-dark">{title}</h2>
          <p className="text-reddit-gray mt-1">{subtitle}</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* API Status Indicator */}
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            <span className="text-sm text-reddit-gray">API Online</span>
          </div>
          
          {/* Notifications */}
          <button className="relative p-2 text-reddit-gray hover:text-reddit-dark transition-colors" data-testid="notifications-button">
            <i className="fas fa-bell text-lg"></i>
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-reddit-orange text-white text-xs rounded-full flex items-center justify-center">3</span>
          </button>
          
          {/* User Menu */}
          <button className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded-lg transition-colors" data-testid="user-menu-button">
            <div className="w-8 h-8 bg-reddit-orange rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">U</span>
            </div>
            <i className="fas fa-chevron-down text-sm text-reddit-gray"></i>
          </button>
        </div>
      </div>
    </header>
  );
}
