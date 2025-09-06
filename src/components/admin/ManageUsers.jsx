import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Search,
  Users,
  Filter,
  Eye,
  Edit,
  UserX,
  UserCheck,
  Calendar,
  Mail,
  Phone,
  MapPin,
  BookOpen,
  MoreVertical,
  Trash2,
  AlertCircle,
  CheckCircle,
  Download,
  X,
  Crown,
  Star
} from "lucide-react";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  // Removed filterRole since we only show USER role
  const [isLoading, setIsLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editFormData, setEditFormData] = useState({
    userName: "",
    phoneNumber: "",
    userAddress: "",
    isActive: true,
    isPremium: false,
    premiumExpiry: ""
  });

  // Fetch users from API
  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const response = await fetch('http://localhost:3000/api/user/view', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      // Filter to show only users with USER role
      const userRoleOnly = data.filter(user => user.role === 'USER');
      setUsers(userRoleOnly);
      setFilteredUsers(userRoleOnly);
    } catch (error) {
      console.error('Error fetching users:', error);
      // Handle error - maybe show toast notification
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filter users based on search and status (only USER role users are loaded)
  useEffect(() => {
    let filtered = users.filter(user => {
      const matchesSearch = !searchTerm || 
                          user.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.nic?.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === "all" || 
                          (filterStatus === "active" && user.isActive) ||
                          (filterStatus === "inactive" && !user.isActive);

      return matchesSearch && matchesStatus;
    });

    setFilteredUsers(filtered);
  }, [searchTerm, filterStatus, users]);

  const handleToggleStatus = async (userId) => {
    try {
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const response = await fetch(`http://localhost:3000/api/user/toggle-status/${userId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Update the user in the local state
      setUsers(prev => prev.map(user => 
        user._id === userId 
          ? data.user
          : user
      ));
      
      console.log(data.message);
    } catch (error) {
      console.error('Error toggling user status:', error);
    }
  };

  const handleTogglePremium = async (userId, isPremium, premiumExpiry = null) => {
    try {
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const requestBody = { isPremium };
      if (isPremium && premiumExpiry) {
        requestBody.premiumExpiry = premiumExpiry;
      }

      const response = await fetch(`http://localhost:3000/api/user/toggle-premium/${userId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Update the user in the local state
      setUsers(prev => prev.map(user => 
        user._id === userId 
          ? data.user
          : user
      ));
      
      console.log(data.message);
    } catch (error) {
      console.error('Error toggling user premium status:', error);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Are you sure you want to delete this user? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const response = await fetch(`http://localhost:3000/api/user/deleteUser/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Remove the user from the local state
      setUsers(prev => prev.filter(user => user._id !== userId));
      
      console.log(data.message);
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const handleEditUser = (user) => {
    setSelectedUser(user);
    setEditFormData({
      userName: user.userName,
      phoneNumber: user.phoneNumber,
      userAddress: user.userAddress || "",
      isActive: user.isActive
    });
    setShowEditModal(true);
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    
    if (!selectedUser) return;
    
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const response = await fetch(`http://localhost:3000/api/user/update/${selectedUser._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editFormData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Update the user in the local state
      setUsers(prev => prev.map(user => 
        user._id === selectedUser._id 
          ? data.user
          : user
      ));
      
      // Reset form and close modal
      setEditFormData({
        userName: "",
        phoneNumber: "",
        userAddress: "",
        isActive: true
      });
      setSelectedUser(null);
      setShowEditModal(false);
      
      console.log(data.message);
    } catch (error) {
      console.error('Error updating user:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseEditModal = () => {
    setShowEditModal(false);
    setSelectedUser(null);
    setEditFormData({
      userName: "",
      phoneNumber: "",
      userAddress: "",
      isActive: true
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDateTime = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Manage Registered Users</h1>
          <p className="text-slate-600">View and manage all registered users in the system</p>
        </div>
        <Button 
          onClick={fetchUsers}
          className="mt-4 sm:mt-0 bg-slate-800 hover:bg-slate-900"
        >
          <Search className="h-4 w-4 mr-2" />
          Refresh
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search users by name, email, or NIC..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-5 w-5 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-slate-600">Total Users</p>
              <p className="text-xl font-bold text-slate-900">{users.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <UserCheck className="h-5 w-5 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-slate-600">Active Users</p>
              <p className="text-xl font-bold text-slate-900">
                {users.filter(u => u.isActive).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <UserX className="h-5 w-5 text-red-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-slate-600">Inactive Users</p>
              <p className="text-xl font-bold text-slate-900">
                {users.filter(u => !u.isActive).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-amber-100 rounded-lg">
              <Crown className="h-5 w-5 text-amber-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-slate-600">Premium Users</p>
              <p className="text-xl font-bold text-slate-900">
                {users.filter(u => u.isPremium).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-slate-600">User</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Contact Info</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Location</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Status</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Premium</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Joined</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Last Updated</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredUsers.map((user) => (
                <tr key={user._id} className="hover:bg-slate-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-slate-600" />
                      </div>
                      <div className="ml-3">
                        <p className="font-medium text-slate-900">{user.userName}</p>
                        <p className="text-sm text-slate-500">NIC: {user.nic}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <Mail className="h-4 w-4 text-slate-400" />
                        <span className="text-sm text-slate-600">{user.email}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Phone className="h-4 w-4 text-slate-400" />
                        <span className="text-sm text-slate-600">{user.phoneNumber}</span>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-600">{user.userAddress}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex items-center px-2 py-1 text-sm rounded-full ${
                      user.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {user.isActive ? (
                        <>
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Active
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-3 w-3 mr-1" />
                          Inactive
                        </>
                      )}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex flex-col space-y-1">
                      <span className={`inline-flex items-center px-2 py-1 text-xs rounded-full ${
                        user.isPremium
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {user.isPremium ? (
                          <>
                            <Crown className="h-3 w-3 mr-1" />
                            Premium
                          </>
                        ) : (
                          <>
                            <Users className="h-3 w-3 mr-1" />
                            Free
                          </>
                        )}
                      </span>
                      {user.isPremium && user.premiumExpiry && (
                        <span className="text-xs text-slate-500">
                          Expires: {formatDate(user.premiumExpiry)}
                        </span>
                      )}
                      <button
                        onClick={() => handleTogglePremium(user._id, !user.isPremium, 
                          !user.isPremium ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() : null
                        )}
                        className={`text-xs px-2 py-1 rounded transition-colors ${
                          user.isPremium
                            ? 'text-red-600 hover:text-red-800 hover:bg-red-50'
                            : 'text-amber-600 hover:text-amber-800 hover:bg-amber-50'
                        }`}
                      >
                        {user.isPremium ? 'Remove Premium' : 'Make Premium'}
                      </button>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-slate-600">{formatDate(user.createdAt)}</span>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-slate-600">{formatDate(user.updatedAt || user.createdAt)}</span>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setSelectedUser(user);
                          setShowUserDetails(true);
                        }}
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-900"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditUser(user)}
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-900"
                        title="Edit User"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(user._id)}
                        className={`p-1 hover:bg-slate-100 rounded ${
                          user.isActive ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'
                        }`}
                        title={user.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {user.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user._id)}
                        className="p-1 hover:bg-slate-100 rounded text-red-600 hover:text-red-900"
                        title="Delete User"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-8">
            <Users className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 mb-2">No users found</p>
            <p className="text-sm text-slate-400">
              {searchTerm || filterStatus !== 'all'
                ? 'Try adjusting your search or filter criteria'
                : 'No users have registered yet'
              }
            </p>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {showUserDetails && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h3 className="text-lg font-semibold">User Details</h3>
              <button
                onClick={() => {
                  setShowUserDetails(false);
                  setSelectedUser(null);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Personal Information */}
              <div>
                <h4 className="font-medium text-slate-900 mb-3">Personal Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-600">Full Name</label>
                    <p className="text-slate-900">{selectedUser.userName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">NIC Number</label>
                    <p className="text-slate-900">{selectedUser.nic}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">Email</label>
                    <p className="text-slate-900">{selectedUser.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">Phone</label>
                    <p className="text-slate-900">{selectedUser.phoneNumber}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">Gender</label>
                    <p className="text-slate-900">{selectedUser.gender}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">Address</label>
                    <p className="text-slate-900">{selectedUser.userAddress}</p>
                  </div>
                </div>
              </div>

              {/* Reading Preferences */}
              <div>
                <h4 className="font-medium text-slate-900 mb-3">Reading Preferences</h4>
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-slate-600">Favorite Genres</label>
                    <div className="flex flex-wrap gap-2 mt-1">
                      {selectedUser.preferences?.selectedGenres?.length > 0 ? (
                        selectedUser.preferences.selectedGenres.map((genre, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-sm rounded-full">
                            {genre}
                          </span>
                        ))
                      ) : (
                        <span className="text-slate-500 text-sm">No genres selected</span>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-slate-600">Reading Goal</label>
                      <p className="text-slate-900 capitalize">{selectedUser.preferences?.readingGoal || 'Not set'}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-slate-600">Experience Level</label>
                      <p className="text-slate-900 capitalize">{selectedUser.preferences?.experienceLevel || 'Not set'}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Information */}
              <div>
                <h4 className="font-medium text-slate-900 mb-3">Account Information</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-slate-600">Role</label>
                    <span className="px-2 py-1 bg-slate-100 text-slate-800 text-sm rounded-full">
                      {selectedUser.role}
                    </span>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">Status</label>
                    <span className={`px-2 py-1 text-sm rounded-full ${
                      selectedUser.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                    }`}>
                      {selectedUser.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">Joined Date</label>
                    <p className="text-slate-900">{formatDate(selectedUser.createdAt)}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600">Last Updated</label>
                    <p className="text-slate-900">{formatDate(selectedUser.updatedAt || selectedUser.createdAt)}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEditModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full">
            <form onSubmit={handleUpdateUser}>
              <div className="p-6 border-b">
                <h3 className="text-lg font-semibold">Edit User</h3>
                <p className="text-slate-600 text-sm mt-1">
                  Update user information (Email and NIC cannot be changed)
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editFormData.userName}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, userName: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={editFormData.phoneNumber}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                    placeholder="+94771234567"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Address
                  </label>
                  <textarea
                    value={editFormData.userAddress}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, userAddress: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                    placeholder="123 Main Street, Colombo"
                    rows="3"
                  />
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isActive"
                    checked={editFormData.isActive}
                    onChange={(e) => setEditFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                    className="h-4 w-4 text-slate-600 focus:ring-slate-600 border-slate-300 rounded"
                  />
                  <label htmlFor="isActive" className="ml-2 block text-sm text-slate-700">
                    Active User
                  </label>
                </div>
              </div>

              <div className="p-6 border-t bg-slate-50 flex justify-end space-x-3">
                <Button
                  type="button"
                  onClick={handleCloseEditModal}
                  variant="outline"
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-slate-800 hover:bg-slate-900"
                >
                  {isSubmitting ? (
                    <div className="flex items-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Updating...
                    </div>
                  ) : (
                    'Update User'
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;