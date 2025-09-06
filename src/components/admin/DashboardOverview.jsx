import React, { useState, useEffect } from "react";
import {
  Users,
  UserCheck,
  BookOpen,
  BarChart3,
  TrendingUp,
  Crown,
  Activity,
  Star,
  AlertTriangle,
  CheckCircle,
  Clock,
  RefreshCw
} from "lucide-react";

const DashboardOverview = ({ userRole }) => {
  const [dashboardData, setDashboardData] = useState(null);
  const [systemHealth, setSystemHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('adminToken');
      
      const [statsResponse, healthResponse] = await Promise.all([
        fetch('http://localhost:3000/api/dashboard/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('http://localhost:3000/api/dashboard/health', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      if (!statsResponse.ok || !healthResponse.ok) {
        throw new Error('Failed to fetch dashboard data');
      }

      const statsData = await statsResponse.json();
      const healthData = await healthResponse.json();
      
      setDashboardData(statsData.data);
      setSystemHealth(healthData.data.health);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      console.error('Dashboard data fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    // Refresh data every 5 minutes
    const interval = setInterval(fetchDashboardData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  const formatNumber = (num) => {
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'k';
    }
    return num?.toString() || '0';
  };

  const getStorageStatus = (usage) => {
    if (typeof usage === 'object') {
      return {
        color: usage.status === 'warning' ? 'text-yellow-800 bg-yellow-100' : 'text-green-800 bg-green-100',
        text: usage.usage
      };
    }
    return { color: 'text-green-800 bg-green-100', text: usage || 'N/A' };
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-blue-600" />
          <span className="ml-2 text-lg text-slate-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <span className="ml-2 text-red-800 font-medium">Error loading dashboard</span>
          </div>
          <p className="text-red-700 mt-2">{error}</p>
          <button 
            onClick={fetchDashboardData}
            className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Dashboard Overview</h1>
            <p className="text-slate-600">
              Welcome to the Richard Pathirana E-Library {userRole === 'COUNSELOR' ? 'Counselor' : 'Admin'} Panel
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-slate-500">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </div>
            <button 
              onClick={fetchDashboardData}
              className="p-2 text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
              title="Refresh data"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="p-3 bg-blue-100 rounded-full">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-slate-600">Total Users</p>
                <p className="text-2xl font-bold text-slate-900">
                  {formatNumber(dashboardData?.overview?.totalUsers)}
                </p>
              </div>
            </div>
            {dashboardData?.growth?.userGrowthPercentage > 0 && (
              <div className="flex items-center text-green-600 text-sm">
                <TrendingUp className="h-4 w-4" />
                <span className="ml-1">+{dashboardData.growth.userGrowthPercentage}%</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="p-3 bg-green-100 rounded-full">
              <UserCheck className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600">Active Counselors</p>
              <p className="text-2xl font-bold text-slate-900">
                {dashboardData?.overview?.activeCounselors || 0}
              </p>
              <p className="text-xs text-slate-500">
                of {dashboardData?.overview?.totalCounselors || 0} total
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="p-3 bg-purple-100 rounded-full">
              <BookOpen className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600">Total Books</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatNumber(dashboardData?.overview?.totalBooks)}
              </p>
              <p className="text-xs text-slate-500">
                {dashboardData?.overview?.totalReviews || 0} reviews
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="p-3 bg-amber-100 rounded-full">
              <Activity className="h-6 w-6 text-amber-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600">Daily Active Users</p>
              <p className="text-2xl font-bold text-slate-900">
                {dashboardData?.overview?.activeUsersToday || 0}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 bg-indigo-100 rounded-full">
              <Crown className="h-6 w-6 text-indigo-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600">Premium Users</p>
              <p className="text-2xl font-bold text-slate-900">
                {dashboardData?.overview?.premiumUsers || 0}
              </p>
              <p className="text-xs text-slate-500">
                {dashboardData?.overview?.totalUsers > 0 
                  ? Math.round((dashboardData.overview.premiumUsers / dashboardData.overview.totalUsers) * 100)
                  : 0}% conversion
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 bg-yellow-100 rounded-full">
              <Star className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600">Average Rating</p>
              <p className="text-2xl font-bold text-slate-900">
                {dashboardData?.overview?.averageRating || 0}/5
              </p>
              <p className="text-xs text-slate-500">
                {dashboardData?.overview?.totalReviews || 0} total reviews
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-3 bg-teal-100 rounded-full">
              <TrendingUp className="h-6 w-6 text-teal-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-slate-600">New Users This Week</p>
              <p className="text-2xl font-bold text-slate-900">
                {dashboardData?.growth?.newUsersThisWeek || 0}
              </p>
              <p className="text-xs text-slate-500">
                {dashboardData?.growth?.userGrowthPercentage > 0 ? '+' : ''}
                {dashboardData?.growth?.userGrowthPercentage || 0}% vs last week
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
            <Users className="h-5 w-5 mr-2" />
            Recent User Registrations
          </h3>
          <div className="space-y-3">
            {dashboardData?.activity?.recentUsers?.length > 0 ? (
              dashboardData.activity.recentUsers.map((user, index) => (
                <div key={user.id || index} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center">
                      {user.isPremium ? (
                        <Crown className="h-4 w-4 text-amber-500" />
                      ) : (
                        <Users className="h-4 w-4 text-slate-600" />
                      )}
                    </div>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-slate-900">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-500">
                      {new Date(user.joinDate).toLocaleDateString()}
                    </span>
                    {user.isPremium && (
                      <div className="text-xs text-amber-600 font-medium">Premium</div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4 text-slate-500">
                <Users className="h-8 w-8 mx-auto mb-2 text-slate-300" />
                <p>No recent registrations</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            System Status
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                <span className="text-sm text-slate-600">Database Connection</span>
              </div>
              <span className={`px-2 py-1 text-xs rounded-full ${
                systemHealth?.database === 'connected' 
                  ? 'bg-green-100 text-green-800' 
                  : 'bg-red-100 text-red-800'
              }`}>
                {systemHealth?.database === 'connected' ? 'Active' : 'Error'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                <span className="text-sm text-slate-600">API Services</span>
              </div>
              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                {systemHealth?.api || 'Running'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                <span className="text-sm text-slate-600">Authentication</span>
              </div>
              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                {systemHealth?.authentication || 'Online'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                {systemHealth?.storage?.status === 'warning' ? (
                  <AlertTriangle className="h-4 w-4 text-yellow-600 mr-2" />
                ) : (
                  <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                )}
                <span className="text-sm text-slate-600">Storage</span>
              </div>
              <span className={`px-2 py-1 text-xs rounded-full ${
                getStorageStatus(systemHealth?.storage).color
              }`}>
                {getStorageStatus(systemHealth?.storage).text}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Section */}
      {dashboardData?.analytics?.topGenres?.length > 0 && (
        <div className="mt-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Popular Genres
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {dashboardData.analytics.topGenres.slice(0, 10).map((genre, index) => (
                <div key={genre._id || index} className="text-center p-3 bg-slate-50 rounded-lg">
                  <div className="text-2xl font-bold text-slate-800">{genre.count}</div>
                  <div className="text-sm text-slate-600 capitalize">{genre._id}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardOverview;