import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  UserCheck,
  BookOpen,
  BarChart3,
  Settings,
  Tag,
  PenTool,
} from "lucide-react";
import ManageCounselors from "../components/admin/ManageCounselors";
import ManageUsers from "../components/admin/ManageUsers";
import DashboardOverview from "../components/admin/DashboardOverview";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";
import ManageBooks from "../components/counselor/ManageBooks";
import ManageCategories from "../components/counselor/ManageCategories";
import ManageBlogs from "../components/counselor/ManageBlogs";

const AdminDashboard = ({ adminUser, onAdminLogout }) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getMenuItems = () => {
    if (adminUser?.role === 'ADMIN') {
      return [
        { id: 'overview', label: 'Dashboard Overview', icon: BarChart3 },
        { id: 'counselors', label: 'Manage Counselors', icon: UserCheck },
        { id: 'users', label: 'Manage Users', icon: Users },
        { id: 'settings', label: 'System Settings', icon: Settings },
      ];
    } else if (adminUser?.role === 'COUNSELOR') {
      return [
        { id: 'overview', label: 'Dashboard Overview', icon: BarChart3 },
        { id: 'books', label: 'Manage Books', icon: BookOpen },
        { id: 'categories', label: 'Manage Categories', icon: Tag },
        { id: 'blogs', label: 'Manage Blogs', icon: PenTool },
      ];
    }
    return [];
  };

  const menuItems = getMenuItems();

  // URL protection: Check if current tab is allowed for user role
  useEffect(() => {
    const userRole = adminUser?.role;
    const allowedTabs = menuItems.map(item => item.id);
    
    if (!allowedTabs.includes(activeTab)) {
      setActiveTab('overview'); // Redirect to overview if trying to access unauthorized tab
    }
  }, [adminUser, activeTab, menuItems]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    onAdminLogout();
    navigate('/', { replace: true });
  };

  const renderContent = () => {
    // Role-based access control
    const userRole = adminUser?.role;
    
    switch (activeTab) {
      case 'overview':
        return <DashboardOverview userRole={userRole} />;
      case 'counselors':
        if (userRole === 'ADMIN') {
          return <ManageCounselors />;
        }
        return <div className="p-6"><h2 className="text-2xl font-bold text-red-600">Access Denied</h2></div>;
      case 'users':
        if (userRole === 'ADMIN') {
          return <ManageUsers />;
        }
        return <div className="p-6"><h2 className="text-2xl font-bold text-red-600">Access Denied</h2></div>;
      case 'books':
        if (userRole === 'COUNSELOR') {
          return <ManageBooks />;
        }
        return <div className="p-6"><h2 className="text-2xl font-bold text-red-600">Access Denied</h2></div>;
      case 'categories':
        if (userRole === 'COUNSELOR') {
          return <ManageCategories />;
        }
        return <div className="p-6"><h2 className="text-2xl font-bold text-red-600">Access Denied</h2></div>;
      case 'blogs':
        if (userRole === 'COUNSELOR') {
          return <ManageBlogs />;
        }
        return <div className="p-6"><h2 className="text-2xl font-bold text-red-600">Access Denied</h2></div>;
      case 'settings':
        if (userRole === 'ADMIN') {
          return <div className="p-6"><h2 className="text-2xl font-bold">System Settings - Coming Soon</h2></div>;
        }
        return <div className="p-6"><h2 className="text-2xl font-bold text-red-600">Access Denied</h2></div>;
      default:
        return <DashboardOverview userRole={userRole} />;
    }
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Sidebar */}
      <AdminSidebar
        adminUser={adminUser}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        onLogout={handleLogout}
        menuItems={menuItems}
      />

      {/* Main Content */}
      <div className="flex-1 lg:ml-0 flex flex-col">
        {/* Top Header */}
        <AdminHeader
          adminUser={adminUser}
          activeTab={activeTab}
          menuItems={menuItems}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>

      {/* Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default AdminDashboard;