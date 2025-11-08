
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, CheckCircle, Clock, AlertCircle, Coins, Trophy, Star } from 'lucide-react';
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
  startDate?: string;
  endDate?: string;
  dailyLimit?: number;
  loyaltyPoints?: number;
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
        title: '🎉 Task Submitted!',
        description: 'Your task has been submitted for review. Rewards will be credited upon approval.',
        variant: 'default',
      });
      queryClient.invalidateQueries({ queryKey: ['/tasks/my-history'] });
      setSubmitting(null);
    },
    onError: (error: any) => {
      toast({
        title: '❌ Error',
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
        return <CheckCircle className="h-5 w-5 text-emerald-500" />;
      case 'rejected':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      case 'pending':
        return <Clock className="h-5 w-5 text-amber-500" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string | null) => {
    switch (status) {
      case 'approved':
        return <Badge className="status-approved animate-pulse-slow">✅ Approved</Badge>;
      case 'rejected':
        return <Badge className="status-rejected">❌ Rejected</Badge>;
      case 'pending':
        return <Badge className="status-pending animate-bounce-slow">⏳ Pending</Badge>;
      default:
        return null;
    }
  };

  const getRewardIcon = (rewardType: string) => {
    switch (rewardType.toLowerCase()) {
      case 'xnrt':
        return <Coins className="h-4 w-4 text-blue-500" />;
      case 'loyalty':
        return <Star className="h-4 w-4 text-purple-500" />;
      default:
        return <Trophy className="h-4 w-4 text-yellow-500" />;
    }
  };

  if (tasksLoading || submissionsLoading) {
    return (
      <div className="page-container">
        <div className="max-w-6xl mx-auto p-6">
          <div className="animate-pulse space-y-8">
            <div className="page-header">
              <div className="h-12 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-2xl w-1/3 mx-auto mb-4"></div>
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-xl w-2/3 mx-auto"></div>
            </div>
            <div className="grid gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-48 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-3xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="max-w-6xl mx-auto p-6 relative z-10">
        {/* Floating Background Elements */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-br from-blue-400/20 to-purple-500/20 rounded-full blur-xl animate-float"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-gradient-to-br from-green-400/20 to-blue-500/20 rounded-full blur-xl animate-float-delay"></div>
        <div className="absolute bottom-40 left-1/4 w-20 h-20 bg-gradient-to-br from-purple-400/20 to-pink-500/20 rounded-full blur-xl animate-float-delay-2"></div>

        {/* Header */}
        <div className="page-header">
          <h1 className="page-title">
            🎯 Available Tasks
          </h1>
          <p className="page-subtitle">
            Complete exciting tasks to earn <span className="font-bold text-blue-600 dark:text-blue-400">XNRT tokens</span> and 
            <span className="font-bold text-purple-600 dark:text-purple-400"> loyalty points</span>. 
            Your journey to rewards starts here!
          </p>
          
          {/* Stats Cards */}
          <div className="flex justify-center gap-6 mt-8">
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl px-6 py-4 shadow-xl border border-white/20 dark:border-gray-700/20">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{tasks?.length || 0}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">Available Tasks</div>
              </div>
            </div>
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl px-6 py-4 shadow-xl border border-white/20 dark:border-gray-700/20">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">{submissions?.filter((s: TaskSubmission) => s.status === 'approved').length || 0}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">Completed</div>
              </div>
            </div>
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-2xl px-6 py-4 shadow-xl border border-white/20 dark:border-gray-700/20">
              <div className="text-center">
                <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">{submissions?.filter((s: TaskSubmission) => s.status === 'pending').length || 0}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300">Pending</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tasks Grid */}
        <div className="grid gap-8 relative z-10">
          {tasks?.map((task: TaskTemplate, index: number) => {
            const isSubmitted = isTaskSubmitted(task.id);
            const status = getTaskStatus(task.id);
            
            // Define different color themes for each task
            const colorThemes = [
              {
                bg: 'bg-gradient-to-br from-blue-50/90 via-indigo-50/80 to-purple-100/70',
                darkBg: 'dark:from-blue-900/20 dark:via-indigo-900/15 dark:to-purple-900/10',
                border: 'border-blue-200/50 dark:border-blue-700/30',
                accent: 'from-blue-500/10 via-indigo-500/5 to-purple-500/10',
                rewardBg: 'from-blue-50 to-indigo-50 dark:from-blue-900/40 dark:to-indigo-900/40',
                rewardBorder: 'border-blue-200/60 dark:border-blue-700/60'
              },
              {
                bg: 'bg-gradient-to-br from-emerald-50/90 via-green-50/80 to-teal-100/70',
                darkBg: 'dark:from-emerald-900/20 dark:via-green-900/15 dark:to-teal-900/10',
                border: 'border-emerald-200/50 dark:border-emerald-700/30',
                accent: 'from-emerald-500/10 via-green-500/5 to-teal-500/10',
                rewardBg: 'from-emerald-50 to-green-50 dark:from-emerald-900/40 dark:to-green-900/40',
                rewardBorder: 'border-emerald-200/60 dark:border-emerald-700/60'
              },
              {
                bg: 'bg-gradient-to-br from-rose-50/90 via-pink-50/80 to-red-100/70',
                darkBg: 'dark:from-rose-900/20 dark:via-pink-900/15 dark:to-red-900/10',
                border: 'border-rose-200/50 dark:border-rose-700/30',
                accent: 'from-rose-500/10 via-pink-500/5 to-red-500/10',
                rewardBg: 'from-rose-50 to-pink-50 dark:from-rose-900/40 dark:to-pink-900/40',
                rewardBorder: 'border-rose-200/60 dark:border-rose-700/60'
              },
              {
                bg: 'bg-gradient-to-br from-amber-50/90 via-yellow-50/80 to-orange-100/70',
                darkBg: 'dark:from-amber-900/20 dark:via-yellow-900/15 dark:to-orange-900/10',
                border: 'border-amber-200/50 dark:border-amber-700/30',
                accent: 'from-amber-500/10 via-yellow-500/5 to-orange-500/10',
                rewardBg: 'from-amber-50 to-yellow-50 dark:from-amber-900/40 dark:to-yellow-900/40',
                rewardBorder: 'border-amber-200/60 dark:border-amber-700/60'
              },
              {
                bg: 'bg-gradient-to-br from-violet-50/90 via-purple-50/80 to-fuchsia-100/70',
                darkBg: 'dark:from-violet-900/20 dark:via-purple-900/15 dark:to-fuchsia-900/10',
                border: 'border-violet-200/50 dark:border-violet-700/30',
                accent: 'from-violet-500/10 via-purple-500/5 to-fuchsia-500/10',
                rewardBg: 'from-violet-50 to-purple-50 dark:from-violet-900/40 dark:to-purple-900/40',
                rewardBorder: 'border-violet-200/60 dark:border-violet-700/60'
              },
              {
                bg: 'bg-gradient-to-br from-cyan-50/90 via-sky-50/80 to-blue-100/70',
                darkBg: 'dark:from-cyan-900/20 dark:via-sky-900/15 dark:to-blue-900/10',
                border: 'border-cyan-200/50 dark:border-cyan-700/30',
                accent: 'from-cyan-500/10 via-sky-500/5 to-blue-500/10',
                rewardBg: 'from-cyan-50 to-sky-50 dark:from-cyan-900/40 dark:to-sky-900/40',
                rewardBorder: 'border-cyan-200/60 dark:border-cyan-700/60'
              }
            ];
            
            const currentTheme = colorThemes[index % colorThemes.length];
            
            return (
              <Card 
                key={task.id} 
                className={`card-hover group relative overflow-hidden ${currentTheme.bg} ${currentTheme.darkBg} backdrop-blur-xl border ${currentTheme.border} rounded-3xl shadow-2xl ${
                  status === 'approved' ? 'ring-2 ring-emerald-500/50' : 
                  status === 'pending' ? 'ring-2 ring-amber-500/50' : 
                  status === 'rejected' ? 'ring-2 ring-red-500/50' : ''
                }`}
                style={{
                  animationDelay: `${index * 150}ms`
                }}
              >
                {/* Gradient Overlay */}
                <div className={`absolute inset-0 bg-gradient-to-br ${currentTheme.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-700`}></div>
                
                {/* Status Indicator */}
                {status && (
                  <div className="absolute top-4 right-4 z-10">
                    {getStatusBadge(status)}
                  </div>
                )}

                <CardHeader className="relative z-10 pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 pr-4">
                      <CardTitle className="text-xl font-bold text-gray-900 dark:text-white mb-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-300">
                        {task.title}
                      </CardTitle>
                      <CardDescription className="text-gray-600 dark:text-gray-300 text-base leading-relaxed">
                        {task.description}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-3">
                      {getStatusIcon(status)}
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="relative z-10 pt-0">
                  {/* Task Info Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
                    {/* Reward Info */}
                    <div className={`flex items-center gap-2 bg-gradient-to-r ${currentTheme.rewardBg} rounded-2xl px-4 py-3 border ${currentTheme.rewardBorder}`}>
                      {getRewardIcon(task.rewardType)}
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white text-lg">
                          {task.rewardAmount} {task.rewardType}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Reward
                        </div>
                      </div>
                    </div>

                    {/* Loyalty Points */}
                    {task.loyaltyPoints && (
                      <div className={`flex items-center gap-2 bg-gradient-to-r ${currentTheme.rewardBg} rounded-2xl px-4 py-3 border ${currentTheme.rewardBorder}`}>
                        <Star className="h-5 w-5 text-yellow-500" />
                        <div>
                          <div className="font-bold text-gray-900 dark:text-white text-lg">
                            +{task.loyaltyPoints}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Loyalty Points
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Daily Limit */}
                    {task.dailyLimit && task.dailyLimit > 1 && (
                      <div className={`flex items-center gap-2 bg-gradient-to-r ${currentTheme.rewardBg} rounded-2xl px-4 py-3 border ${currentTheme.rewardBorder}`}>
                        <Clock className="h-5 w-5 text-blue-500" />
                        <div>
                          <div className="font-bold text-gray-900 dark:text-white text-lg">
                            {task.dailyLimit}x/day
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Daily Limit
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Deadline Info */}
                  {(task.endDate || task.startDate) && (
                    <div className="mb-4">
                      <div className={`p-3 rounded-xl border ${currentTheme.rewardBorder} bg-gradient-to-r ${currentTheme.rewardBg}`}>
                        <div className="flex items-center gap-2 text-sm">
                          <AlertCircle className="h-4 w-4 text-orange-500" />
                          {task.endDate && new Date(task.endDate) > new Date() && (
                            <span className="text-gray-700 dark:text-gray-300">
                              <strong>Deadline:</strong> {new Date(task.endDate).toLocaleDateString()} at {new Date(task.endDate).toLocaleTimeString()}
                            </span>
                          )}
                          {task.endDate && new Date(task.endDate) <= new Date() && (
                            <span className="text-red-600 dark:text-red-400 font-semibold">
                              ⏰ Deadline Passed
                            </span>
                          )}
                          {task.startDate && new Date(task.startDate) > new Date() && (
                            <span className="text-blue-600 dark:text-blue-400">
                              <strong>Starts:</strong> {new Date(task.startDate).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      {/* External Link */}
                      <a
                        href={task.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 font-medium transition-all duration-300 hover:scale-105 bg-gradient-to-r ${currentTheme.rewardBg} rounded-xl px-4 py-2 border ${currentTheme.rewardBorder}`}
                      >
                        <ExternalLink className="h-4 w-4" />
                        Visit Link
                      </a>
                    </div>

                    {/* Action Button */}
                    <div className="ml-4">
                      {!isSubmitted ? (
                        <Button
                          onClick={() => handleSubmitTask(task.id)}
                          disabled={submitting === task.id}
                          className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-semibold px-8 py-3 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:transform-none"
                        >
                          {submitting === task.id ? (
                            <>
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                              Submitting...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Mark as Done
                            </>
                          )}
                        </Button>
                      ) : (
                        <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-700/50 rounded-2xl px-6 py-3 border border-gray-200/50 dark:border-gray-600/50">
                          <CheckCircle className="h-4 w-4" />
                          <span className="font-medium">Submitted</span>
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
          <div className="text-center py-20 relative z-10">
            <div className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-xl rounded-3xl p-12 shadow-2xl border border-white/20 dark:border-gray-700/20 max-w-md mx-auto">
              <div className="text-gray-500 dark:text-gray-400 mb-6">
                <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 rounded-full flex items-center justify-center">
                  <CheckCircle className="h-12 w-12 opacity-50 text-blue-500" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">No Tasks Available</h3>
                <p className="text-gray-600 dark:text-gray-300">
                  All caught up! Check back later for exciting new tasks and opportunities to earn rewards.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
