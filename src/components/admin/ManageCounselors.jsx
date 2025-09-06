import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  UserCheck,
  Mail,
  Phone,
  Calendar,
  Filter,
  MoreVertical,
  Eye,
  UserX,
  AlertCircle,
  CheckCircle
} from "lucide-react";

const ManageCounselors = () => {
  const [counselors, setCounselors] = useState([]);
  const [filteredCounselors, setFilteredCounselors] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCounselor, setSelectedCounselor] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    userName: "",
    email: "",
    nic: "",
    phoneNumber: "",
    gender: "",
    userAddress: "",
    password: ""
  });

  // Fetch counselors from API
  const fetchCounselors = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const response = await fetch('http://localhost:3000/api/counselor/', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setCounselors(data.counselors);
      setFilteredCounselors(data.counselors);
    } catch (error) {
      console.error('Error fetching counselors:', error);
      // Handle error - maybe show toast notification
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCounselors();
  }, []);

  // Filter counselors based on search and status
  useEffect(() => {
    let filtered = counselors.filter(counselor => {
      const matchesSearch = counselor.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          counselor.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesStatus = filterStatus === "all" || 
                          (filterStatus === "active" && counselor.isActive) ||
                          (filterStatus === "inactive" && !counselor.isActive);

      return matchesSearch && matchesStatus;
    });

    setFilteredCounselors(filtered);
  }, [searchTerm, filterStatus, counselors]);

  const handleToggleStatus = async (counselorId) => {
    try {
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const response = await fetch(`http://localhost:3000/api/counselor/toggle-status/${counselorId}`, {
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
      
      // Update the counselor in the local state
      setCounselors(prev => prev.map(counselor => 
        counselor._id === counselorId 
          ? data.counselor
          : counselor
      ));
      
      console.log(data.message);
    } catch (error) {
      console.error('Error toggling counselor status:', error);
    }
  };

  const handleDeleteCounselor = async (counselorId) => {
    if (!window.confirm('Are you sure you want to delete this counselor? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const response = await fetch(`http://localhost:3000/api/counselor/delete/${counselorId}`, {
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
      
      // Remove the counselor from the local state
      setCounselors(prev => prev.filter(counselor => counselor._id !== counselorId));
      
      console.log(data.message);
    } catch (error) {
      console.error('Error deleting counselor:', error);
    }
  };

  const handleCreateCounselor = async (e) => {
    e.preventDefault();
    
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        console.error('No admin token found');
        return;
      }

      const response = await fetch('http://localhost:3000/api/counselor/create', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Add the new counselor to the local state
      setCounselors(prev => [data.counselor, ...prev]);
      
      // Reset form and close modal
      setFormData({
        userName: "",
        email: "",
        nic: "",
        phoneNumber: "",
        gender: "",
        userAddress: "",
        password: ""
      });
      setShowAddModal(false);
      
      console.log(data.message);
    } catch (error) {
      console.error('Error creating counselor:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateCounselor = async (e) => {
    e.preventDefault();
    
    if (!selectedCounselor) return;
    
    try {
      setIsSubmitting(true);
      const token = localStorage.getItem('adminToken');
      
      if (!token) {
        console.error('No admin token found');
        return;
      }

      // Don't send password in update unless it's provided
      const updateData = { ...formData };
      if (!updateData.password) {
        delete updateData.password;
      }

      const response = await fetch(`http://localhost:3000/api/counselor/update/${selectedCounselor._id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // Update the counselor in the local state
      setCounselors(prev => prev.map(counselor => 
        counselor._id === selectedCounselor._id 
          ? data.counselor
          : counselor
      ));
      
      // Reset form and close modal
      setFormData({
        userName: "",
        email: "",
        nic: "",
        phoneNumber: "",
        gender: "",
        userAddress: "",
        password: ""
      });
      setSelectedCounselor(null);
      
      console.log(data.message);
    } catch (error) {
      console.error('Error updating counselor:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (counselor) => {
    setSelectedCounselor(counselor);
    setFormData({
      userName: counselor.userName,
      email: counselor.email,
      nic: counselor.nic,
      phoneNumber: counselor.phoneNumber,
      gender: counselor.gender,
      userAddress: counselor.userAddress || "",
      password: "" // Don't pre-fill password
    });
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setSelectedCounselor(null);
    setFormData({
      userName: "",
      email: "",
      nic: "",
      phoneNumber: "",
      gender: "",
      userAddress: "",
      password: ""
    });
  };

  if (isLoading) {
    return (
      <div className="p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading counselors...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 mb-2">Manage Counselors</h1>
          <p className="text-slate-600">Add, edit, and manage counselor accounts</p>
        </div>
        <Button
          onClick={() => setShowAddModal(true)}
          className="mt-4 sm:mt-0 bg-slate-800 hover:bg-slate-900"
        >
          <Plus className="h-4 w-4 mr-2" />
          Add New Counselor
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search counselors by name, email, or specialization..."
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <UserCheck className="h-5 w-5 text-green-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-slate-600">Active Counselors</p>
              <p className="text-xl font-bold text-slate-900">
                {counselors.filter(c => c.isActive).length}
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
              <p className="text-sm text-slate-600">Inactive Counselors</p>
              <p className="text-xl font-bold text-slate-900">
                {counselors.filter(c => !c.isActive).length}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <UserCheck className="h-5 w-5 text-blue-600" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-slate-600">Total Counselors</p>
              <p className="text-xl font-bold text-slate-900">{counselors.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Counselors Table */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Counselor</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Contact</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">NIC</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Status</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Created</th>
                <th className="text-left py-3 px-4 font-medium text-slate-600">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredCounselors.map((counselor) => (
                <tr key={counselor._id} className="hover:bg-slate-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center">
                        <UserCheck className="h-5 w-5 text-slate-600" />
                      </div>
                      <div className="ml-3">
                        <p className="font-medium text-slate-900">{counselor.userName}</p>
                        <p className="text-sm text-slate-500">{counselor.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-600">{counselor.email}</span>
                    </div>
                    <div className="flex items-center space-x-2 mt-1">
                      <Phone className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-600">{counselor.phoneNumber}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span className="text-sm text-slate-600 font-mono">
                      {counselor.nic}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <span className={`inline-flex items-center px-2 py-1 text-sm rounded-full ${
                      counselor.isActive
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {counselor.isActive ? (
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
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-slate-400" />
                      <span className="text-sm text-slate-600">
                        {new Date(counselor.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setSelectedCounselor(counselor)}
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-900"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleEditClick(counselor)}
                        className="p-1 hover:bg-slate-100 rounded text-slate-600 hover:text-slate-900"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleToggleStatus(counselor._id)}
                        className={`p-1 hover:bg-slate-100 rounded ${
                          counselor.isActive ? 'text-red-600 hover:text-red-900' : 'text-green-600 hover:text-green-900'
                        }`}
                        title={counselor.isActive ? 'Deactivate' : 'Activate'}
                      >
                        {counselor.isActive ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => handleDeleteCounselor(counselor._id)}
                        className="p-1 hover:bg-slate-100 rounded text-red-600 hover:text-red-900"
                        title="Delete"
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

        {filteredCounselors.length === 0 && (
          <div className="text-center py-8">
            <UserCheck className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 mb-2">No counselors found</p>
            <p className="text-sm text-slate-400">
              {searchTerm || filterStatus !== 'all' 
                ? 'Try adjusting your search or filter criteria'
                : 'Get started by adding your first counselor'
              }
            </p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {(showAddModal || selectedCounselor) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-screen overflow-y-auto">
            <form onSubmit={selectedCounselor ? handleUpdateCounselor : handleCreateCounselor}>
              <div className="p-6 border-b">
                <h3 className="text-lg font-semibold">
                  {selectedCounselor ? 'Edit Counselor' : 'Add New Counselor'}
                </h3>
                <p className="text-slate-600 text-sm mt-1">
                  {selectedCounselor ? 'Update counselor information' : 'Fill in the details to create a new counselor account'}
                </p>
              </div>

              <div className="p-6 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.userName}
                      onChange={(e) => setFormData(prev => ({ ...prev, userName: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                      placeholder="Dr. John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                      placeholder="john.doe@elibrary.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      NIC Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.nic}
                      onChange={(e) => setFormData(prev => ({ ...prev, nic: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                      placeholder="199012345678"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phoneNumber}
                      onChange={(e) => setFormData(prev => ({ ...prev, phoneNumber: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                      placeholder="+94771234567"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Gender *
                    </label>
                    <select
                      required
                      value={formData.gender}
                      onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Password {selectedCounselor ? '(leave blank to keep current)' : '*'}
                    </label>
                    <input
                      type="password"
                      required={!selectedCounselor}
                      value={formData.password}
                      onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                      placeholder="Enter password"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Address
                  </label>
                  <textarea
                    value={formData.userAddress}
                    onChange={(e) => setFormData(prev => ({ ...prev, userAddress: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-600 focus:border-slate-600 outline-none"
                    placeholder="123 Main Street, Colombo"
                    rows="3"
                  />
                </div>
              </div>

              <div className="p-6 border-t bg-slate-50 flex justify-end space-x-3">
                <Button
                  type="button"
                  onClick={handleCloseModal}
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
                      {selectedCounselor ? 'Updating...' : 'Creating...'}
                    </div>
                  ) : (
                    selectedCounselor ? 'Update Counselor' : 'Create Counselor'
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

export default ManageCounselors;