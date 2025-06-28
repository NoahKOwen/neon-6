import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { CheckCircle, XCircle, Clock, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import API from '../api';

interface TaskSubmission {
  id: number;
  taskId: number;
  userId: number;
  submittedAt: string;
  status: string;
  adminNote: string | null;
  processedAt: string | null;
  processedBy: number | null;
  taskTitle: string;
  taskDescription: string;
  rewardAmount: number;
  rewardType: string;
  userEmail: string;
}

export default function AdminTaskPanel() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [processing, setProcessing] = useState<number | null>(null);
  const [adminNotes, setAdminNotes] = useState<Record<number, string>>({});

  // Fetch task submissions
  const { data: submissions, isLoading } = useQuery({
    queryKey: ['/tasks/admin/submissions', selectedStatus],
    queryFn: async () => {
      const params = selectedStatus !== 'all' ? `?status=${selectedStatus}` : '';
      const response = await API.get(`/tasks/admin/submissions${params}`);
      return response.data.data || [];
    },
  });

  // Process submission mutation
  const processSubmissionMutation = useMutation({
    mutationFn: async ({ submissionId, status, adminNote }: { 
      submissionId: number; 
      status: string; 
      adminNote: string; 
    }) => {
      const response = await API.patch(`/tasks/admin/submissions/${submissionId}`, {
        status,
        adminNote
      });
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast({
        title: 'Submission Processed',
        description: `Task ${variables.status} successfully`,
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: ['/tasks/admin/submissions'] });
      setProcessing(null);
      setAdminNotes(prev => ({ ...prev, [variables.submissionId]: '' }));
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to process submission',
        variant: 'destructive',
      });
      setProcessing(null);
    },
  });

  const handleProcessSubmission = (submissionId: number, status: 'approved' | 'rejected') => {
    setProcessing(submissionId);
    const adminNote = adminNotes[submissionId] || '';
    processSubmissionMutation.mutate({ submissionId, status, adminNote });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">{status}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
            <div className="grid gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-48 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Task Administration
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Review and approve task submissions from users
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Status:
            </label>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Submissions Grid */}
        <div className="grid gap-6">
          {submissions?.map((submission: TaskSubmission) => (
            <Card key={submission.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg text-gray-900 dark:text-white">
                      {submission.taskTitle}
                    </CardTitle>
                    <CardDescription className="text-gray-600 dark:text-gray-300 mt-1">
                      {submission.taskDescription}
                    </CardDescription>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                      <span>User: {submission.userEmail}</span>
                      <span>Submitted: {formatDate(submission.submittedAt)}</span>
                      <span>Reward: {submission.rewardAmount} {submission.rewardType}</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    {getStatusBadge(submission.status)}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                {submission.status === 'pending' ? (
                  <div className="space-y-4">
                    {/* Admin Note Input */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Admin Note (Optional)
                      </label>
                      <Textarea
                        value={adminNotes[submission.id] || ''}
                        onChange={(e) => setAdminNotes(prev => ({ 
                          ...prev, 
                          [submission.id]: e.target.value 
                        }))}
                        placeholder="Add a note about this submission..."
                        className="min-h-[80px]"
                      />
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center gap-3">
                      <Button
                        onClick={() => handleProcessSubmission(submission.id, 'approved')}
                        disabled={processing === submission.id}
                        className="bg-green-600 hover:bg-green-700 text-white flex items-center gap-2"
                      >
                        <CheckCircle className="h-4 w-4" />
                        {processing === submission.id ? 'Processing...' : 'Approve'}
                      </Button>
                      <Button
                        onClick={() => handleProcessSubmission(submission.id, 'rejected')}
                        disabled={processing === submission.id}
                        variant="destructive"
                        className="flex items-center gap-2"
                      >
                        <XCircle className="h-4 w-4" />
                        {processing === submission.id ? 'Processing...' : 'Reject'}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <Clock className="h-4 w-4" />
                      <span>
                        Processed: {submission.processedAt ? formatDate(submission.processedAt) : 'N/A'}
                      </span>
                    </div>
                    {submission.adminNote && (
                      <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-md">
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          <strong>Admin Note:</strong> {submission.adminNote}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {submissions?.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500 dark:text-gray-400 mb-4">
              <Clock className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium">No submissions found</h3>
              <p>No task submissions match your current filter criteria.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}