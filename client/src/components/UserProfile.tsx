
import React, { useEffect, useState } from 'react';
import { getCurrentUser, updateUser, UserProfile } from '../services/userService';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { User, Wallet, Shield, Edit, Save, X } from 'lucide-react';

export default function UserProfileComponent() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    getCurrentUser(token)
      .then((data) => {
        setUser(data);
        setUsername(data.username || '');
        setWalletAddress(data.walletAddress || '');
      })
      .catch((error) => {
        console.error("Failed to fetch user:", error);
        toast({
          title: "Error",
          description: "Failed to load user profile",
          variant: "destructive",
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleEdit = () => {
    setUsername(user?.username || '');
    setWalletAddress(user?.walletAddress || '');
    setIsEditing(true);
  };

  const handleSave = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setSaving(true);
    try {
      const updatedUser = await updateUser({ username, walletAddress }, token);
      setUser(updatedUser);
      setIsEditing(false);
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    } catch (error) {
      console.error("Update failed:", error);
      toast({
        title: "Error",
        description: "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setUsername(user?.username || '');
    setWalletAddress(user?.walletAddress || '');
  };

  if (loading) {
    return (
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            User Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-600">
            <User className="h-5 w-5" />
            Error Loading Profile
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-red-600">Failed to load user profile. Please try again.</p>
        </CardContent>
      </Card>
    );
  }

  const formatBalance = (balance: string) => {
    const num = parseFloat(balance);
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    }).format(num);
  };

  const getKycStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            User Profile
          </CardTitle>
          {!isEditing && (
            <Button onClick={handleEdit} variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
          )}
          {isEditing && (
            <div className="flex gap-2">
              <Button 
                onClick={handleSave} 
                size="sm"
                disabled={saving}
              >
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
              <Button 
                onClick={handleCancel} 
                variant="outline" 
                size="sm"
                disabled={saving}
              >
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
            </div>
          )}
        </div>
        <CardDescription>
          Manage your account information and settings
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              value={user.email}
              disabled
              className="bg-gray-50"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="username">Username</Label>
            {isEditing ? (
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
              />
            ) : (
              <Input
                id="username"
                value={user.username || 'Not set'}
                disabled
                className="bg-gray-50"
              />
            )}
          </div>
        </div>

        {/* Wallet and Balance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="walletAddress">Wallet Address</Label>
            {isEditing ? (
              <Input
                id="walletAddress"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                placeholder="Enter wallet address"
              />
            ) : (
              <Input
                id="walletAddress"
                value={user.walletAddress || 'Not set'}
                disabled
                className="bg-gray-50"
              />
            )}
          </div>
          
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Wallet className="h-4 w-4" />
              Balance (XNRT)
            </Label>
            <div className="text-2xl font-bold text-green-600">
              {formatBalance(user.balance)}
            </div>
          </div>
        </div>

        {/* Status and Role */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Role
            </Label>
            <Badge variant="secondary" className="w-fit">
              {user.role.toUpperCase()}
            </Badge>
          </div>
          
          <div className="space-y-2">
            <Label>KYC Status</Label>
            <Badge className={`w-fit ${getKycStatusColor(user.kycStatus)}`}>
              {user.kycStatus.toUpperCase()}
            </Badge>
          </div>
        </div>

        {/* Referral Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Referral Code</Label>
            <Input
              value={user.referralCode}
              disabled
              className="bg-gray-50 font-mono"
            />
          </div>
          
          <div className="space-y-2">
            <Label>Referred By</Label>
            <Input
              value={user.referredBy || 'None'}
              disabled
              className="bg-gray-50"
            />
          </div>
        </div>

        {/* Timestamps */}
        <div className="pt-4 border-t">
          <div className="text-sm text-gray-500 space-y-1">
            <p>Member since: {new Date(user.createdAt).toLocaleDateString()}</p>
            <p>Last updated: {new Date(user.updatedAt).toLocaleDateString()}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
