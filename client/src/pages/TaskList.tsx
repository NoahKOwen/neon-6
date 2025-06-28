import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import API from '../api';

interface TaskTemplate {
  id: number;
  title: string;
  description: string;
  link: string;
  rewardAmount: number;
  rewardType: string;
  isActive: boolean;
  createdAt: string;
}

interface TaskSubmission {
  id: number;
  taskId: number;
  status: string;
  submittedAt: string;
  taskTitle: string;
  rewardAmount: number;
  rewardType: string;
}

export default function TaskList() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [submitting, setSubmitting] = useState<number | null>(null);

  // Fetch available tasks
  const { data: tasks, isLoading: tasksLoading } = useQuery({
    queryKey: ['/tasks'],
    queryFn: async () => {
      const response = await API.get('/tasks');
      return response.data.data || [];
    },
  });

  // Fetch user's task history
  const { data: submissions, isLoading: submissionsLoading } = useQuery({
    queryKey: ['/tasks/my-history'],
    queryFn: async () => {
      const response = await API.get('/tasks/my-history');
      return response.data.data || [];
    },
  });

  // Submit task mutation
  const submitTaskMutation = useMutation({
    mutationFn: async (taskId: number) => {
      const response = await API.post(`/tasks/${taskId}/submit`);
      return response.data;
    },
    onSuccess: (data, taskId) => {
      toast({
        title: 'Task Submitted!',
        description: 'Your task has been submitted for review.',
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: ['/tasks/my-history'] });
      setSubmitting(null);
    },
    onError: (error: any) => {
      toast({
        title: 'Error',
        description: error.response?.data?.error || 'Failed to submit task',
        variant: 'destructive',
      });
      setSubmitting(null);
    },
  });

  const handleSubmitTask = async (taskId: number) => {
    setSubmitting(taskId);
    submitTaskMutation.mutate(taskId);
  };

  const isTaskSubmitted = (taskId: number) => {
    return submissions?.some((sub: TaskSubmission) => sub.taskId === taskId);
  };

  const getTaskStatus = (taskId: number) => {
    const submission = submissions?.find((sub: TaskSubmission) => sub.taskId === taskId);
    return submission?.status || null;
  };

  const getStatusIcon = (status: string | null) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'rejected':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      default:
        return null;
    }
  };

  if (tasksLoading || submissionsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-6"></div>
            <div className="grid gap-6">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Available Tasks
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Complete tasks to earn XNRT tokens and loyalty points
          </p>
        </div>

        {/* Tasks Grid */}
        <div className="grid gap-6">
          {tasks?.map((task: TaskTemplate) => {
            const isSubmitted = isTaskSubmitted(task.id);
            const status = getTaskStatus(task.id);
            
            return (
              <Card key={task.id} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg text-gray-900 dark:text-white">
                        {task.title}
                      </CardTitle>
                      <CardDescription className="text-gray-600 dark:text-gray-300 mt-1">
                        {task.description}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      {getStatusIcon(status)}
                      {getStatusBadge(status)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {/* Reward Info */}
                      <div className="text-sm">
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {task.rewardAmount} {task.rewardType}
                        </span>
                        <span className="text-gray-500 dark:text-gray-400 ml-1">reward</span>
                      </div>

                      {/* External Link */}
                      <a
                        href={task.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 flex items-center gap-1 text-sm"
                      >
                        <ExternalLink className="h-4 w-4" />
                        Visit Link
                      </a>
                    </div>

                    {/* Action Button */}
                    <div>
                      {!isSubmitted ? (
                        <Button
                          onClick={() => handleSubmitTask(task.id)}
                          disabled={submitting === task.id}
                          className="bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          {submitting === task.id ? 'Submitting...' : 'Mark as Done'}
                        </Button>
                      ) : (
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          Submitted
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Empty State */}
        {tasks?.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500 dark:text-gray-400 mb-4">
              <CheckCircle className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium">No tasks available</h3>
              <p>Check back later for new tasks to complete.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}