
import React, { useState } from 'react';
import { useAdminWithdrawals } from '../hooks/useWithdrawals';
import PermissionGuard from '../components/PermissionGuard';
import AdminNavigation from '../components/AdminNavigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Badge } from '../components/ui/badge';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { 
  Wallet, 
  TrendingDown, 
  Clock, 
  CheckCircle, 
  XCircle, 
  DollarSign,
  Users,
  AlertTriangle
} from 'lucide-react';

const AdminWithdrawals = () => {
  const { allWithdrawals, withdrawalStats, updateStatus } = useAdminWithdrawals();
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<any>(null);
  const [newStatus, setNewStatus] = useState('');
  const [adminNote, setAdminNote] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const handleStatusUpdate = async () => {
    if (!selectedWithdrawal || !newStatus) return;

    try {
      await updateStatus.mutateAsync({
        id: selectedWithdrawal.id,
        status: newStatus,
        adminNote: adminNote.trim() || undefined
      });
      
      setIsDialogOpen(false);
      setSelectedWithdrawal(null);
      setNewStatus('');
      setAdminNote('');
    } catch (error) {
      console.error('Failed to update withdrawal status:', error);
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
    <PermissionGuard requiredPermission="MANAGE_WITHDRAWALS">
      <div className="min-h-screen gradient-bg">
        <AdminNavigation />
        
        <div className="max-w-7xl mx-auto p-6 space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <h1 className="text-4xl font-bold text-gradient">Withdrawal Management</h1>
            <p className="text-muted-foreground text-lg">
              Manage user withdrawal requests and track platform statistics
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-0 shadow-xl glass-effect">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Pending Requests
                </CardTitle>
                <div className="p-2 bg-yellow-500/10 rounded-lg">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-yellow-600">
                  {withdrawalStats.data?.totalPending || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {withdrawalStats.data?.pendingAmount?.toLocaleString() || 0} XNRT
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl glass-effect">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Approved
                </CardTitle>
                <div className="p-2 bg-green-500/10 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-green-600">
                  {withdrawalStats.data?.totalApproved || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Total processed
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl glass-effect">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Rejected
                </CardTitle>
                <div className="p-2 bg-red-500/10 rounded-lg">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-red-600">
                  {withdrawalStats.data?.totalRejected || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Declined requests
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl glass-effect">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total Withdrawn
                </CardTitle>
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <TrendingDown className="h-5 w-5 text-blue-600" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                  {withdrawalStats.data?.totalAmount?.toLocaleString() || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  XNRT tokens
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Withdrawals Table */}
          <Card className="border-0 shadow-xl glass-effect">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Wallet className="h-5 w-5" />
                Withdrawal Requests
              </CardTitle>
              <CardDescription>
                Review and manage user withdrawal requests
              </CardDescription>
            </CardHeader>
            <CardContent>
              {allWithdrawals.isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-600 border-t-transparent"></div>
                </div>
              ) : allWithdrawals.data?.data.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Wallet className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p>No withdrawal requests found</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {allWithdrawals.data?.data.map((withdrawal) => (
                    <div key={withdrawal.id} className="p-4 border rounded-lg bg-gradient-to-r from-gray-50 to-white">
                      <div className="flex items-center justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-3">
                            <span className="font-semibold text-lg">
                              {withdrawal.amount.toLocaleString()} XNRT
                            </span>
                            {getStatusBadge(withdrawal.status)}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            User ID: {withdrawal.userId} • 
                            {new Date(withdrawal.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                          {withdrawal.adminNote && (
                            <p className="text-sm text-blue-600 font-medium">
                              Admin Note: {withdrawal.adminNote}
                            </p>
                          )}
                        </div>
                        
                        {withdrawal.status === 'pending' && (
                          <Dialog open={isDialogOpen && selectedWithdrawal?.id === withdrawal.id} onOpenChange={setIsDialogOpen}>
                            <DialogTrigger asChild>
                              <Button
                                onClick={() => setSelectedWithdrawal(withdrawal)}
                                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
                              >
                                Review
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-md">
                              <DialogHeader>
                                <DialogTitle>Review Withdrawal Request</DialogTitle>
                                <DialogDescription>
                                  Update the status of this withdrawal request
                                </DialogDescription>
                              </DialogHeader>
                              
                              <div className="space-y-4">
                                <div className="p-4 bg-gray-50 rounded-lg">
                                  <p><strong>Amount:</strong> {withdrawal.amount.toLocaleString()} XNRT</p>
                                  <p><strong>User ID:</strong> {withdrawal.userId}</p>
                                  <p><strong>Requested:</strong> {new Date(withdrawal.createdAt).toLocaleString()}</p>
                                </div>

                                <div className="space-y-2">
                                  <Label htmlFor="status">New Status</Label>
                                  <Select value={newStatus} onValueChange={setNewStatus}>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select status" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="approved">Approve</SelectItem>
                                      <SelectItem value="rejected">Reject</SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>

                                <div className="space-y-2">
                                  <Label htmlFor="note">Admin Note (Optional)</Label>
                                  <Textarea
                                    id="note"
                                    placeholder="Add a note about this decision..."
                                    value={adminNote}
                                    onChange={(e) => setAdminNote(e.target.value)}
                                  />
                                </div>

                                <div className="flex justify-end gap-2">
                                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                                    Cancel
                                  </Button>
                                  <Button
                                    onClick={handleStatusUpdate}
                                    disabled={!newStatus || updateStatus.isPending}
                                    className="bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
                                  >
                                    {updateStatus.isPending ? (
                                      <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2" />
                                        Updating...
                                      </>
                                    ) : (
                                      'Update Status'
                                    )}
                                  </Button>
                                </div>
                              </div>
                            </DialogContent>
                          </Dialog>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PermissionGuard>
  );
};

export default AdminWithdrawals;
