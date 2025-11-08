import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  Star, 
  Trophy, 
  CheckCircle, 
  Circle, 
  SkipForward, 
  ArrowRight, 
  ArrowLeft,
  Gift,
  Zap,
  Target,
  Award,
  X,
  BookOpen,
  Play,
  Route,
  Shield
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "../api";
import ConfettiAnimation from "./ConfettiAnimation";
import InteractiveTutorial from "./InteractiveTutorial";
import PersonalizedPaths from "./PersonalizedPaths";

interface OnboardingStep {
  stepKey: string;
  title: string;
  description: string;
  category: string;
  orderIndex: number;
  requiredAction: string;
  targetSelector: string | null;
  rewardType: string | null;
  rewardAmount: number | null;
  isCompleted: boolean | null;
  completedAt: string | null;
  attempts: number | null;
}

interface OnboardingProgress {
  overallProgress: number;
  totalSteps: number;
  completedSteps: number;
  nextStep: OnboardingStep | null;
  stepsByCategory: Record<string, OnboardingStep[]>;
  earnedBadges: Array<{
    badgeKey: string;
    name: string;
    description: string;
    iconUrl: string | null;
    rarity: string;
    earnedAt: string;
  }>;
  steps: OnboardingStep[];
}

interface OnboardingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  autoStart?: boolean;
}

export default function OnboardingWizard({ isOpen, onClose, autoStart = false }: OnboardingWizardProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showCompletionCelebration, setShowCompletionCelebration] = useState(false);
  const [showInteractiveTutorial, setShowInteractiveTutorial] = useState(false);
  const [showPersonalizedPaths, setShowPersonalizedPaths] = useState(false);
  const [currentTutorialStep, setCurrentTutorialStep] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch onboarding progress
  const { data: progressData, isLoading, refetch } = useQuery<{ success: boolean; data: OnboardingProgress }>({
    queryKey: ["onboarding", "progress"],
    queryFn: async () => {
      const response = await api.get("/onboarding/progress");
      return response.data;
    },
    enabled: isOpen,
  });

  // Complete step mutation
  const completeStepMutation = useMutation({
    mutationFn: async (stepKey: string) => {
      const response = await api.post(`/onboarding/complete/${stepKey}`);
      return response.data;
    },
    onSuccess: (data, stepKey) => {
      toast({
        title: "Step Completed! 🎉",
        description: data.data?.rewardAwarded 
          ? `You earned ${data.data.rewardAwarded.amount} ${data.data.rewardAwarded.type.toUpperCase()}!`
          : "Great job completing this step!",
      });
      
      // Trigger confetti animation
      setShowCompletionCelebration(true);
      setTimeout(() => setShowCompletionCelebration(false), 3000);
      
      // Refresh data
      refetch();
      queryClient.invalidateQueries({ queryKey: ["loyalty"] });
      
      // Move to next step
      const currentSteps = progressData?.data.steps || [];
      const nextIncompleteStep = currentSteps.findIndex((step, index) => 
        index > currentStepIndex && !step.isCompleted
      );
      
      if (nextIncompleteStep !== -1) {
        setCurrentStepIndex(nextIncompleteStep);
      }
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to complete step",
        variant: "destructive",
      });
    },
  });

  // Skip step mutation
  const skipStepMutation = useMutation({
    mutationFn: async (stepKey: string) => {
      const response = await api.post(`/onboarding/skip/${stepKey}`);
      return response.data;
    },
    onSuccess: () => {
      toast({
        title: "Step Skipped",
        description: "You can always come back to complete this step later",
      });
      refetch();
      
      // Move to next step
      const currentSteps = progressData?.data.steps || [];
      const nextIncompleteStep = currentSteps.findIndex((step, index) => 
        index > currentStepIndex && !step.isCompleted
      );
      
      if (nextIncompleteStep !== -1) {
        setCurrentStepIndex(nextIncompleteStep);
      }
    },
  });

  const progress = progressData?.data;
  const currentStep = progress?.steps[currentStepIndex];

  // Auto-start onboarding for new users
  useEffect(() => {
    if (autoStart && progress && progress.completedSteps === 0) {
      setCurrentStepIndex(0);
    }
  }, [autoStart, progress]);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "profile": return <Star className="h-5 w-5" />;
      case "wallet": return <Zap className="h-5 w-5" />;
      case "staking": return <Target className="h-5 w-5" />;
      case "rewards": return <Gift className="h-5 w-5" />;
      default: return <Circle className="h-5 w-5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "profile": return "from-blue-500 to-cyan-500";
      case "wallet": return "from-green-500 to-emerald-500";
      case "staking": return "from-purple-500 to-pink-500";
      case "rewards": return "from-orange-500 to-red-500";
      default: return "from-gray-400 to-gray-500";
    }
  };

  const handleCompleteStep = () => {
    if (currentStep) {
      completeStepMutation.mutate(currentStep.stepKey);
    }
  };

  const handleSkipStep = () => {
    if (currentStep) {
      skipStepMutation.mutate(currentStep.stepKey);
    }
  };

  const goToNextStep = () => {
    const steps = progress?.steps || [];
    if (currentStepIndex < steps.length - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    }
  };

  const goToPreviousStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  if (!isOpen) return null;

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
        <Card className="w-full max-w-2xl mx-4">
          <CardContent className="p-8">
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              <div className="h-4 bg-gray-200 rounded"></div>
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!progress) return null;

  return (
    <>
      {showCompletionCelebration && <ConfettiAnimation type="celebration" trigger={true} />}
      
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
          <CardHeader className="relative">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-2xl font-bold">Welcome to XNRT Platform</CardTitle>
                <CardDescription>
                  Complete the onboarding to unlock all features and earn rewards
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            
            {/* Overall Progress */}
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span>Overall Progress</span>
                <span className="font-bold">{progress.completedSteps}/{progress.totalSteps} completed</span>
              </div>
              <Progress value={progress.overallProgress} className="h-3" />
            </div>
          </CardHeader>

          <CardContent className="overflow-y-auto max-h-[60vh]">
            <Tabs defaultValue="current" className="space-y-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="current">Current Step</TabsTrigger>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="interactive">Interactive</TabsTrigger>
                <TabsTrigger value="paths">Paths</TabsTrigger>
                <TabsTrigger value="badges">Badges</TabsTrigger>
              </TabsList>

              {/* Current Step Tab */}
              <TabsContent value="current" className="space-y-6">
                {currentStep && (
                  <Card className="border-2 border-dashed border-blue-200">
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className={`p-3 rounded-xl bg-gradient-to-r ${getCategoryColor(currentStep.category)} text-white`}>
                          {getCategoryIcon(currentStep.category)}
                        </div>
                        <div className="flex-1">
                          <CardTitle className="flex items-center gap-2">
                            {currentStep.title}
                            {currentStep.isCompleted && (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            )}
                          </CardTitle>
                          <CardDescription className="text-base">
                            {currentStep.description}
                          </CardDescription>
                        </div>
                        <Badge variant="secondary">
                          Step {currentStepIndex + 1} of {progress.steps.length}
                        </Badge>
                      </div>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      {/* Reward Information */}
                      {currentStep.rewardType && currentStep.rewardAmount && (
                        <div className="flex items-center gap-2 p-3 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200">
                          <Award className="h-5 w-5 text-yellow-600" />
                          <span className="font-medium text-gray-800">
                            Reward: {currentStep.rewardAmount} {currentStep.rewardType.toUpperCase()}
                          </span>
                        </div>
                      )}

                      {/* Action Buttons */}
                      <div className="flex gap-3 pt-4">
                        {!currentStep.isCompleted ? (
                          <>
                            <Button 
                              onClick={handleCompleteStep}
                              disabled={completeStepMutation.isPending}
                              className="flex-1"
                            >
                              {completeStepMutation.isPending ? "Completing..." : "Complete Step"}
                              <CheckCircle className="ml-2 h-4 w-4" />
                            </Button>
                            <Button 
                              variant="outline" 
                              onClick={handleSkipStep}
                              disabled={skipStepMutation.isPending}
                            >
                              <SkipForward className="h-4 w-4" />
                            </Button>
                          </>
                        ) : (
                          <Button onClick={goToNextStep} className="flex-1">
                            Next Step
                            <ArrowRight className="ml-2 h-4 w-4" />
                          </Button>
                        )}
                      </div>

                      {/* Navigation */}
                      <div className="flex justify-between pt-2">
                        <Button 
                          variant="ghost" 
                          onClick={goToPreviousStep}
                          disabled={currentStepIndex === 0}
                        >
                          <ArrowLeft className="mr-2 h-4 w-4" />
                          Previous
                        </Button>
                        <Button 
                          variant="ghost" 
                          onClick={goToNextStep}
                          disabled={currentStepIndex >= progress.steps.length - 1}
                        >
                          Next
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Overview Tab */}
              <TabsContent value="overview" className="space-y-6">
                {Object.entries(progress.stepsByCategory).map(([category, steps]) => (
                  <Card key={category}>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-gradient-to-r ${getCategoryColor(category)} text-white`}>
                          {getCategoryIcon(category)}
                        </div>
                        <span className="capitalize">{category}</span>
                        <Badge variant="secondary">
                          {steps.filter(s => s.isCompleted).length}/{steps.length}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {steps.map((step) => (
                          <div 
                            key={step.stepKey}
                            className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                              step.isCompleted 
                                ? "bg-green-50 border-green-200" 
                                : "bg-gray-50 border-gray-200 hover:bg-gray-100"
                            }`}
                          >
                            {step.isCompleted ? (
                              <CheckCircle className="h-5 w-5 text-green-500" />
                            ) : (
                              <Circle className="h-5 w-5 text-gray-400" />
                            )}
                            <div className="flex-1">
                              <h4 className="font-medium">{step.title}</h4>
                              <p className="text-sm text-gray-600">{step.description}</p>
                            </div>
                            {step.rewardAmount && (
                              <Badge variant="outline">
                                +{step.rewardAmount} {step.rewardType?.toUpperCase()}
                              </Badge>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              {/* Interactive Tutorial Tab */}
              <TabsContent value="interactive" className="space-y-6">
                <div className="text-center space-y-4">
                  <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg">
                    <Zap className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">Interactive Learning</h3>
                    <p className="text-gray-600 mb-4">
                      Experience hands-on tutorials with interactive elements, videos, and guided walkthroughs.
                    </p>
                    <Button
                      onClick={() => {
                        if (currentStep) {
                          setCurrentTutorialStep(currentStep.stepKey);
                          setShowInteractiveTutorial(true);
                        }
                      }}
                      className="bg-blue-500 hover:bg-blue-600"
                      disabled={!currentStep}
                    >
                      <Play className="mr-2 h-4 w-4" />
                      Start Interactive Tutorial
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-4">
                      <div className="text-center">
                        <BookOpen className="h-8 w-8 text-green-600 mx-auto mb-2" />
                        <h4 className="font-semibold">Guided Tours</h4>
                        <p className="text-sm text-gray-600">Step-by-step platform exploration</p>
                      </div>
                    </Card>
                    <Card className="p-4">
                      <div className="text-center">
                        <Play className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                        <h4 className="font-semibold">Video Tutorials</h4>
                        <p className="text-sm text-gray-600">Watch and learn at your pace</p>
                      </div>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              {/* Personalized Paths Tab */}
              <TabsContent value="paths" className="space-y-6">
                <div className="text-center space-y-4">
                  <div className="p-6 bg-gradient-to-br from-purple-50 to-pink-100 rounded-lg">
                    <Route className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                    <h3 className="text-xl font-bold mb-2">Learning Paths</h3>
                    <p className="text-gray-600 mb-4">
                      Choose a personalized learning journey tailored to your experience level and goals.
                    </p>
                    <Button
                      onClick={() => setShowPersonalizedPaths(true)}
                      className="bg-purple-500 hover:bg-purple-600"
                    >
                      <Target className="mr-2 h-4 w-4" />
                      Explore Learning Paths
                    </Button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Card className="p-4">
                      <div className="text-center">
                        <Star className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                        <h4 className="font-semibold">Beginner</h4>
                        <p className="text-sm text-gray-600">New to crypto staking</p>
                      </div>
                    </Card>
                    <Card className="p-4">
                      <div className="text-center">
                        <Zap className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                        <h4 className="font-semibold">Expert</h4>
                        <p className="text-sm text-gray-600">Experienced crypto user</p>
                      </div>
                    </Card>
                    <Card className="p-4">
                      <div className="text-center">
                        <Shield className="h-8 w-8 text-green-600 mx-auto mb-2" />
                        <h4 className="font-semibold">High Value</h4>
                        <p className="text-sm text-gray-600">Serious investor</p>
                      </div>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              {/* Badges Tab */}
              <TabsContent value="badges" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {progress.earnedBadges.map((badge) => (
                    <Card key={badge.badgeKey} className="border-2 border-yellow-200 bg-gradient-to-br from-yellow-50 to-orange-50">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-3">
                          <Trophy className="h-6 w-6 text-yellow-600" />
                          <div>
                            <h3 className="font-bold">{badge.name}</h3>
                            <Badge variant="secondary" className="mt-1">
                              {badge.rarity}
                            </Badge>
                          </div>
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-gray-600 mb-2">{badge.description}</p>
                        <p className="text-xs text-gray-500">
                          Earned: {new Date(badge.earnedAt).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                {progress.earnedBadges.length === 0 && (
                  <div className="text-center py-8">
                    <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Complete onboarding steps to earn badges!</p>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Interactive Components */}
      <InteractiveTutorial
        stepKey={currentTutorialStep || ""}
        isOpen={showInteractiveTutorial}
        onClose={() => {
          setShowInteractiveTutorial(false);
          setCurrentTutorialStep(null);
        }}
        onComplete={() => {
          setShowInteractiveTutorial(false);
          setCurrentTutorialStep(null);
          refetch();
        }}
      />

      <PersonalizedPaths
        isOpen={showPersonalizedPaths}
        onClose={() => setShowPersonalizedPaths(false)}
        onPathSelected={(pathKey) => {
          setShowPersonalizedPaths(false);
          toast({
            title: "Learning Path Selected! 🎯",
            description: "Your personalized onboarding journey has been configured.",
          });
          refetch();
        }}
      />
    </>
  );
}