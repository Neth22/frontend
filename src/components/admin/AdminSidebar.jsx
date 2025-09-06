import React from "react";
import { Button } from "@/components/ui/button";
import {
  LogOut,
  Shield,
  X,
} from "lucide-react";

const AdminSidebar = ({ 
  adminUser, 
  activeTab, 
  setActiveTab, 
  sidebarOpen, 
  setSidebarOpen, 
  onLogout,
  menuItems = [] // Accept menuItems as prop
}) => {

  return (
    <div className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} fixed inset-y-0 left-0 z-50 w-64 bg-slate-900 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 flex flex-col`}>
      {/* Header */}
      <div className="flex items-center justify-between h-16 px-6 bg-slate-800 flex-shrink-0">
        <div className="flex items-center">
          <Shield className="h-8 w-8 text-amber-400 mr-3" />
          <span className="text-white font-bold text-lg">Admin Panel</span>
        </div>
        <button
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-white hover:bg-slate-700 p-2 rounded"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation - takes up available space */}
      <nav className="flex-1 mt-8 overflow-y-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center px-6 py-3 text-left hover:bg-slate-800 transition-colors ${
                activeTab === item.id 
                  ? 'bg-slate-800 border-r-4 border-amber-400 text-white' 
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5 mr-3" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Profile/Logout Section - always at bottom */}
      <div className="flex-shrink-0 p-6 border-t border-slate-800 bg-slate-900">
        <div className="flex items-center mb-4">
          <div className="w-10 h-10 bg-amber-400 rounded-full flex items-center justify-center">
            <Shield className="h-6 w-6 text-slate-900" />
          </div>
          <div className="ml-3">
            <p className="text-white font-medium">{adminUser?.userName || 'Admin'}</p>
            <p className="text-slate-400 text-sm">{adminUser?.email}</p>
          </div>
        </div>
        <Button
          onClick={onLogout}
          variant="outline"
          className="w-full bg-transparent border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
};

export default AdminSidebar;