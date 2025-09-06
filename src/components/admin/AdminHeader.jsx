import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  Home,
  ChevronRight
} from "lucide-react";

const AdminHeader = ({ 
  adminUser, 
  activeTab, 
  menuItems, 
  setSidebarOpen 
}) => {
  const navigate = useNavigate();

  return (
    <header className="bg-white shadow-sm border-b h-16 flex items-center px-6">
      <button
        onClick={() => setSidebarOpen(true)}
        className="lg:hidden mr-4 p-2 hover:bg-gray-100 rounded"
      >
        <Menu className="h-6 w-6" />
      </button>

      <div className="flex items-center">
        <button
          onClick={() => {
            // Redirect admin/counselor to admin dashboard instead of main site
            if (adminUser?.role === 'ADMIN' || adminUser?.role === 'COUNSELOR') {
              navigate('/admin/dashboard');
            } else {
              navigate('/');
            }
          }}
          className="flex items-center text-slate-600 hover:text-slate-800 mr-4"
        >
          <Home className="h-5 w-5 mr-1" />
          {adminUser?.role === 'ADMIN' || adminUser?.role === 'COUNSELOR' ? 'Dashboard' : 'Home'}
        </button>
        <ChevronRight className="h-4 w-4 text-slate-400 mr-2" />
        <span className="text-slate-800 font-medium">
          {menuItems.find(item => item.id === activeTab)?.label || 'Dashboard'}
        </span>
      </div>

      <div className="ml-auto">
        <span className="text-sm text-slate-600">
          Welcome back, <span className="font-medium">{adminUser?.userName || 'Admin'}</span>
        </span>
      </div>
    </header>
  );
};

export default AdminHeader;