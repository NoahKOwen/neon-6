
import React, { useEffect, useState } from 'react';
import { getCurrentUser } from '../services/userService';
import { Card, CardContent } from '@/components/ui/card';
import { Wallet, User } from 'lucide-react';

export default function UserBalanceWidget() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setError("No authentication token");
      setLoading(false);
      return;
    }

    getCurrentUser(token)
      .then((userData) => {
        setUser(userData);
      })
      .catch((err) => {
        setError("Failed to load user data");
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, []);

  const formatBalance = (balance: string) => {
    const num = parseFloat(balance);
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 8,
    }).format(num);
  };

  if (loading) {
    return (
      <Card className="w-full">
        <CardContent className="p-4">
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-6 bg-gray-200 rounded animate-pulse w-3/4"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !user) {
    return (
      <Card className="w-full">
        <CardContent className="p-4">
          <div className="text-red-600 text-sm">
            Failed to load user data
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardContent className="p-4">
        <div className="space-y-3">
          {/* Username */}
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-gray-500" />
            <div>
              <p className="text-sm text-gray-500">Username</p>
              <p className="font-medium">
                {user.username || 'Not set'}
              </p>
            </div>
          </div>

          {/* Balance */}
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-green-500" />
            <div>
              <p className="text-sm text-gray-500">Balance</p>
              <p className="text-lg font-bold text-green-600">
                {formatBalance(user.balance)} XNRT
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
