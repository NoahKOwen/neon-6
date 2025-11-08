
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useWithdrawals } from '../hooks/useWithdrawals';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Separator } from '../components/ui/separator';
import { 
  Wallet, 
  ArrowDownLeft, 
  Clock, 
  CheckCircle, 
  XCircle, 
  DollarSign,
  History,
  Sparkles
} from 'lucide-react';
import { Navigate } from 'react-router-dom';

const Withdrawal = () => {
  const { userInfo, isLoading } = useAuth();
  const { userWithdrawals, createWithdrawal } = useWithdrawals();
  const [amount, setAmount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!userInfo) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return;

    setIsSubmitting(true);
    try {
      await createWithdrawal.mutateAsync(Number(amount));
      setAmount('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      approved: 'bg-green-100 text-green-800 border-green-200',
      rejected: 'bg-red-100 text-red-800 border-red-200'
    };

    return (
      <Badge className={variants[status as keyof typeof variants] || variants.pending}>
        {getStatusIcon(status)}
        <span className="ml-1 capitalize">{status}</span>
      </Badge>
    );
  };

  return (
    <div className="min-h-screen gradient-bg p-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20">
            <Sparkles className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-primary">XNRT Withdrawals</span>
          </div>
          <h1 className="text-5xl font-bold text-gradient">
            Withdraw Funds
          </h1>
          <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
            Request withdrawals and track your transaction history
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Withdrawal Form */}
          <Card className="border-0 shadow-xl glass-effect">
            <CardHeader className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <ArrowDownLeft className="h-6 w-6 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Request Withdrawal</CardTitle>
                  <CardDescription className="text-base">
                    Submit a withdrawal request for your XNRT tokens
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="amount" className="text-sm font-medium">
                    Withdrawal Amount (XNRT)
                  </Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="amount"
                      type="number"
                      placeholder="Enter amount"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="pl-10 py-3 text-lg"
                      min="1"
                      step="1"
                      required
                    />
                  </div>
                </div>

                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <strong>Note:</strong> Withdrawal requests are processed manually by our team. 
                    Processing typically takes 1-3 business days.
                  </p>
                </div>

                <Button
                  type="submit"
                  className="w-full py-3 text-lg bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                  disabled={isSubmitting || !amount || Number(amount) <= 0}
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Wallet className="mr-2 h-4 w-4" />
                      Submit Withdrawal Request
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Withdrawal History */}
          <Card className="border-0 shadow-xl glass-effect">
            <CardHeader className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <History className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Recent Withdrawals</CardTitle>
                  <CardDescription className="text-base">
                    Track your withdrawal history and status
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {userWithdrawals.isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent"></div>
                </div>
              ) : userWithdrawals.data?.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <ArrowDownLeft className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No withdrawal history yet</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {userWithdrawals.data?.map((withdrawal, index) => (
                    <div key={withdrawal.id}>
                      <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-lg">
                              {withdrawal.amount.toLocaleString()} XNRT
                            </span>
                            {getStatusBadge(withdrawal.status)}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {new Date(withdrawal.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                          {withdrawal.adminNote && (
                            <p className="text-sm text-blue-600 font-medium">
                              Note: {withdrawal.adminNote}
                            </p>
                          )}
                        </div>
                      </div>
                      {index < (userWithdrawals.data?.length || 0) - 1 && (
                        <Separator className="my-4" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Withdrawal;
