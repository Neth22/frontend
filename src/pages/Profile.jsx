import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Edit3,
  Save,
  X,
  Crown,
  Calendar,
  BookOpen,
  Target,
  TrendingUp,
  Award,
  Lock,
  Eye,
  EyeOff,
} from "lucide-react";

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [passwordError, setPasswordError] = useState("");
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [availableGenres, setAvailableGenres] = useState([]);

  // Fetch user profile data and categories
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          setError('No authentication token found');
          return;
        }

        // Fetch both profile and categories in parallel
        const [profileResponse, categoriesResponse] = await Promise.all([
          fetch('http://localhost:3000/api/user/profile', {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          }),
          fetch('http://localhost:3000/api/category/view')
        ]);

        const profileData = await profileResponse.json();
        const categoriesData = await categoriesResponse.json();

        if (profileData.success) {
          setUser(profileData.data);
          setEditForm(profileData.data);
        } else {
          setError(profileData.message || 'Failed to fetch profile');
        }

        // Set available genres from categories
        if (categoriesData && Array.isArray(categoriesData)) {
          setAvailableGenres(categoriesData.map(cat => cat.categoryName));
        } else {
          // Fallback to hardcoded genres if categories API fails
          setAvailableGenres([
            "Fiction", "Non-Fiction", "Mystery & Thriller", "Romance", 
            "Science Fiction & Fantasy", "Biography & Autobiography", "History", 
            "Self-Help & Personal Development", "Business & Economics", 
            "Health & Wellness", "Science & Technology", "Religion & Spirituality",
            "Travel", "Cooking & Food", "Art & Design", "Poetry", "Drama",
            "Children's Books", "Young Adult", "Educational & Academic",
            "Philosophy", "Psychology", "Politics & Social Issues"
          ]);
        }
      } catch (err) {
        setError('Failed to fetch data');
        console.error('Data fetch error:', err);
        
        // Set fallback genres
        setAvailableGenres([
          "Fiction", "Non-Fiction", "Mystery & Thriller", "Romance", 
          "Science Fiction & Fantasy", "Biography & Autobiography", "History", 
          "Self-Help & Personal Development", "Business & Economics", 
          "Health & Wellness", "Science & Technology", "Religion & Spirituality",
          "Travel", "Cooking & Food", "Art & Design", "Poetry", "Drama",
          "Children's Books", "Young Adult", "Educational & Academic",
          "Philosophy", "Psychology", "Politics & Social Issues"
        ]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setEditForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle nested preferences changes
  const handlePreferenceChange = (field, value) => {
    setEditForm(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        [field]: value
      }
    }));
  };

  // Handle genre selection
  const handleGenreToggle = (genre) => {
    setEditForm(prev => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        selectedGenres: prev.preferences?.selectedGenres?.includes(genre)
          ? prev.preferences.selectedGenres.filter(g => g !== genre)
          : [...(prev.preferences?.selectedGenres || []), genre]
      }
    }));
  };

  // Save profile changes
  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://localhost:3000/api/user/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(editForm)
      });

      const data = await response.json();
      if (data.success) {
        setUser(data.data);
        setIsEditing(false);
        // Update localStorage user data
        const storedUser = JSON.parse(localStorage.getItem('user'));
        localStorage.setItem('user', JSON.stringify({ ...storedUser, ...data.data }));
      } else {
        setError(data.message || 'Failed to update profile');
      }
    } catch (err) {
      setError('Failed to update profile');
      console.error('Profile update error:', err);
    } finally {
      setSaving(false);
    }
  };

  // Handle password change
  const handlePasswordChange = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New passwords don't match");
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      return;
    }

    try {
      setSaving(true);
      setPasswordError("");
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://localhost:3000/api/user/change-password', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword
        })
      });

      const data = await response.json();
      if (data.success) {
        setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
        setShowPasswordChange(false);
        alert("Password changed successfully!");
      } else {
        setPasswordError(data.message || 'Failed to change password');
      }
    } catch (err) {
      setPasswordError('Failed to change password');
      console.error('Password change error:', err);
    } finally {
      setSaving(false);
    }
  };


  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <p className="text-red-600 mb-4">{error}</p>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              {/* Profile Image */}
              <div className="relative">
                <img
                  src={user?.profile || "https://img.freepik.com/free-vector/user-blue-gradient_78370-4692.jpg"}
                  alt={user?.userName}
                  className="w-32 h-32 rounded-full object-cover border-4 border-amber-600/20"
                />
                {user?.isPremium && (
                  <Crown className="absolute -top-2 -right-2 h-8 w-8 text-amber-600" />
                )}
              </div>

              {/* Profile Info */}
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row md:items-center gap-2 mb-2">
                  <h1 className="text-2xl font-bold text-slate-800">{user?.userName}</h1>
                  {user?.isPremium && (
                    <Badge className="bg-amber-600 text-white px-3 py-1">
                      <Crown className="h-4 w-4 mr-1" />
                      Premium
                    </Badge>
                  )}
                </div>
                <p className="text-slate-600 mb-4">{user?.email}</p>
                
                {/* Quick Stats */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-amber-600">{user?.preferences?.selectedGenres?.length || 0}</div>
                    <div className="text-sm text-slate-600">Preferred Genres</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-amber-600">
                      {user?.preferences?.readingGoal ? user.preferences.readingGoal : 'N/A'}
                    </div>
                    <div className="text-sm text-slate-600">Reading Goal</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-amber-600">
                      {user?.preferences?.experienceLevel || 'N/A'}
                    </div>
                    <div className="text-sm text-slate-600">Experience</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-amber-600">
                      {new Date(user?.createdAt).getFullYear()}
                    </div>
                    <div className="text-sm text-slate-600">Member Since</div>
                  </div>
                </div>
              </div>

              {/* Edit Button */}
              <div className="flex flex-col gap-2">
                <Button
                  onClick={() => setIsEditing(!isEditing)}
                  variant={isEditing ? "outline" : "default"}
                  className={isEditing ? "border-red-500 text-red-500 hover:bg-red-50" : "bg-amber-600 hover:bg-amber-700"}
                >
                  {isEditing ? <X className="h-4 w-4 mr-2" /> : <Edit3 className="h-4 w-4 mr-2" />}
                  {isEditing ? "Cancel" : "Edit Profile"}
                </Button>
                <Button
                  onClick={() => setShowPasswordChange(!showPasswordChange)}
                  variant="outline"
                  className="border-slate-300"
                >
                  <Lock className="h-4 w-4 mr-2" />
                  Change Password
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-slate-800 flex items-center">
                <User className="h-5 w-5 mr-2 text-amber-600" />
                Personal Information
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                <>
                  <div>
                    <Label htmlFor="userName">Full Name</Label>
                    <Input
                      id="userName"
                      value={editForm.userName || ""}
                      onChange={(e) => handleInputChange("userName", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={editForm.email || ""}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input
                      id="phoneNumber"
                      value={editForm.phoneNumber || ""}
                      onChange={(e) => handleInputChange("phoneNumber", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="nic">NIC</Label>
                    <Input
                      id="nic"
                      value={editForm.nic || ""}
                      onChange={(e) => handleInputChange("nic", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="gender">Gender</Label>
                    <Select value={editForm.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="userAddress">Address</Label>
                    <Textarea
                      id="userAddress"
                      value={editForm.userAddress || ""}
                      onChange={(e) => handleInputChange("userAddress", e.target.value)}
                      className="mt-1"
                      rows={3}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center space-x-3">
                    <Mail className="h-5 w-5 text-slate-400" />
                    <span>{user?.email}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Phone className="h-5 w-5 text-slate-400" />
                    <span>{user?.phoneNumber}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <User className="h-5 w-5 text-slate-400" />
                    <span>{user?.gender}</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Calendar className="h-5 w-5 text-slate-400" />
                    <span>NIC: {user?.nic}</span>
                  </div>
                  {user?.userAddress && (
                    <div className="flex items-start space-x-3">
                      <MapPin className="h-5 w-5 text-slate-400 mt-0.5" />
                      <span>{user.userAddress}</span>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Reading Preferences */}
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-slate-800 flex items-center">
                <BookOpen className="h-5 w-5 mr-2 text-amber-600" />
                Reading Preferences
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              {isEditing ? (
                <>
                  <div>
                    <Label>Preferred Genres</Label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {availableGenres.map(genre => (
                        <Badge
                          key={genre}
                          variant={editForm.preferences?.selectedGenres?.includes(genre) ? "default" : "outline"}
                          className={`cursor-pointer ${
                            editForm.preferences?.selectedGenres?.includes(genre)
                              ? "bg-amber-600 text-white"
                              : "border-slate-300 text-slate-700 hover:bg-amber-50"
                          }`}
                          onClick={() => handleGenreToggle(genre)}
                        >
                          {genre}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <Label>Reading Goal</Label>
                    <Select 
                      value={editForm.preferences?.readingGoal || ""} 
                      onValueChange={(value) => handlePreferenceChange("readingGoal", value)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select reading goal" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="casual">Casual Reading</SelectItem>
                        <SelectItem value="educational">Educational</SelectItem>
                        <SelectItem value="career">Career Development</SelectItem>
                        <SelectItem value="challenge">Reading Challenge</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Experience Level</Label>
                    <Select 
                      value={editForm.preferences?.experienceLevel || ""} 
                      onValueChange={(value) => handlePreferenceChange("experienceLevel", value)}
                    >
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Select experience level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="occasional">Occasional Reader</SelectItem>
                        <SelectItem value="regular">Regular Reader</SelectItem>
                        <SelectItem value="voracious">Voracious Reader</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <div className="flex items-center space-x-3 mb-2">
                      <Target className="h-5 w-5 text-slate-400" />
                      <span className="font-medium">Reading Goal:</span>
                      <Badge variant="outline" className="capitalize">
                        {user?.preferences?.readingGoal || "Not set"}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center space-x-3 mb-2">
                      <TrendingUp className="h-5 w-5 text-slate-400" />
                      <span className="font-medium">Experience Level:</span>
                      <Badge variant="outline" className="capitalize">
                        {user?.preferences?.experienceLevel || "Not set"}
                      </Badge>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-start space-x-3">
                      <Award className="h-5 w-5 text-slate-400 mt-0.5" />
                      <div>
                        <span className="font-medium">Preferred Genres:</span>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {user?.preferences?.selectedGenres?.length > 0 ? (
                            user.preferences.selectedGenres.map(genre => (
                              <Badge key={genre} variant="secondary" className="text-xs">
                                {genre}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-slate-500 text-sm">No genres selected</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Password Change Section */}
        {showPasswordChange && (
          <Card className="mt-8">
            <CardHeader>
              <h2 className="text-xl font-semibold text-slate-800 flex items-center">
                <Lock className="h-5 w-5 mr-2 text-amber-600" />
                Change Password
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              {passwordError && (
                <div className="bg-red-50 border border-red-200 rounded-md p-3">
                  <p className="text-red-600 text-sm">{passwordError}</p>
                </div>
              )}
              
              <div>
                <Label htmlFor="currentPassword">Current Password</Label>
                <div className="relative mt-1">
                  <Input
                    id="currentPassword"
                    type={showPasswords.current ? "text" : "password"}
                    value={passwordForm.currentPassword}
                    onChange={(e) => setPasswordForm(prev => ({...prev, currentPassword: e.target.value}))}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPasswords(prev => ({...prev, current: !prev.current}))}
                  >
                    {showPasswords.current ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="newPassword">New Password</Label>
                <div className="relative mt-1">
                  <Input
                    id="newPassword"
                    type={showPasswords.new ? "text" : "password"}
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm(prev => ({...prev, newPassword: e.target.value}))}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPasswords(prev => ({...prev, new: !prev.new}))}
                  >
                    {showPasswords.new ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="confirmPassword">Confirm New Password</Label>
                <div className="relative mt-1">
                  <Input
                    id="confirmPassword"
                    type={showPasswords.confirm ? "text" : "password"}
                    value={passwordForm.confirmPassword}
                    onChange={(e) => setPasswordForm(prev => ({...prev, confirmPassword: e.target.value}))}
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3"
                    onClick={() => setShowPasswords(prev => ({...prev, confirm: !prev.confirm}))}
                  >
                    {showPasswords.confirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={handlePasswordChange}
                  disabled={saving || !passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword}
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  {saving ? "Saving..." : "Change Password"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowPasswordChange(false);
                    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
                    setPasswordError("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Save Changes Button */}
        {isEditing && (
          <div className="mt-8 flex justify-end">
            <Button
              onClick={handleSaveProfile}
              disabled={saving}
              className="bg-green-600 hover:bg-green-700 px-8"
            >
              <Save className="h-4 w-4 mr-2" />
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;