
import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import UserProfile from '../components/UserProfile';

export default function Profile() {
  const { userInfo } = useAuth();

  return (
    <div className="min-h-screen gradient-bg p-6">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gradient">
            My Profile
          </h1>
          <p className="text-muted-foreground text-lg">
            Manage your account information and settings
          </p>
        </div>

        {/* Profile Component */}
        <div className="flex justify-center">
          <UserProfile />
        </div>
      </div>
    </div>
  );
}
