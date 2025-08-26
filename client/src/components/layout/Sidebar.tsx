import { useState } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/", icon: "fas fa-tachometer-alt" },
  { name: "Quick Search", href: "/search", icon: "fas fa-search" },
  { name: "Advanced Search", href: "/search/advanced", icon: "fas fa-search-plus" },
  { name: "Collection Jobs", href: "/jobs", icon: "fas fa-database" },
  { name: "Data Explorer", href: "/data", icon: "fas fa-table" },
  { name: "Analytics", href: "/analytics", icon: "fas fa-chart-bar" },
  { name: "Sentiment Analysis", href: "/sentiment", icon: "fas fa-brain" },
  { name: "Export Center", href: "/export", icon: "fas fa-download" },
  { name: "API Documentation", href: "/docs", icon: "fas fa-book" },
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
      <div className="flex items-center justify-center h-16 px-4 bg-blue-800 text-white">
        <i className="fas fa-chart-line text-reddit mr-2"></i>
        <h1 className="text-xl font-bold">Trendit API</h1>
      </div>
      
      <nav className="mt-8" data-testid="sidebar-navigation">
        {navigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center px-6 py-3 text-sm font-medium transition-colors",
                isActive
                  ? "text-blue-800 bg-blue-50 border-r-4 border-reddit"
                  : "text-gray-700 hover:bg-gray-50 hover:text-blue-800"
              )}
              data-testid={`nav-link-${item.name.toLowerCase().replace(/\s+/g, '-')}`}
            >
              <i className={`${item.icon} mr-3`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-reddit rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">U</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">User Account</p>
            <p className="text-xs text-gray-500">Free Plan</p>
          </div>
        </div>
      </div>
    </div>
  );
}
