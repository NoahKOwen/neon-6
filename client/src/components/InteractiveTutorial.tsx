import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Play, 
  Pause, 
  CheckCircle, 
  Circle, 
  Lightbulb,
  Target,
  Clock,
  TrendingUp,
  Users,
  BookOpen,
  ArrowRight,
  Star,
  Zap,
  Activity
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "../api";
import ConfettiAnimation from "./ConfettiAnimation";

interface TutorialContent {
  stepKey: string;
  tutorialType: string;
  content: any;
  estimatedDuration: number;
  difficultyLevel: string;
  stepInfo: {
    title: string;
    description: string;
    rewardType: string;
    rewardAmount: number;
  };
}

interface OnboardingPath {
  path_key: string;
  name: string;
  description: string;
  target_audience: string;
  step_sequence: string[];
  estimated_completion_time: number;
  difficulty_rating: number;
  is_recommended: boolean;
}

interface InteractiveTutorialProps {
  stepKey: string;
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
}

export default function InteractiveTutorial({ stepKey, isOpen, onClose, onComplete }: InteractiveTutorialProps) {
  const [sessionId] = useState(() => Math.random().toString(36));
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [showCelebration, setShowCelebration] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get tutorial content
  const { data: tutorialData, isLoading } = useQuery<{ success: boolean; data: TutorialContent }>({
    queryKey: ["tutorial", stepKey],
    queryFn: async () => {
      const response = await api.get(`/onboarding/tutorial/${stepKey}`);
      return response.data;
    },
    enabled: isOpen && !!stepKey,
  });

  // Track activity mutation
  const trackActivity = useMutation({
    mutationFn: async (activityData: any) => {
      const response = await api.post("/onboarding/activity", {
        stepKey,
        activityType: activityData.type,
        activityData: activityData.data,
        sessionId,
      });
      return response.data;
    },
  });

  // Complete step mutation
  const completeStep = useMutation({
    mutationFn: async () => {
      const response = await api.post(`/onboarding/complete/${stepKey}`);
      return response.data;
    },
    onSuccess: () => {
      toast({
        title: "Tutorial Completed! 🎉",
        description: `You've successfully completed the ${tutorialData?.data.stepInfo.title} tutorial!`,
      });
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3000);
      onComplete();
      queryClient.invalidateQueries({ queryKey: ["onboarding"] });
    },
  });

  // Timer effect for video tutorials
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && tutorialData?.data.tutorialType === "video") {
      interval = setInterval(() => {
        setCurrentTime(prev => {
          const newTime = prev + 1;
          if (newTime >= tutorialData.data.estimatedDuration) {
            setIsPlaying(false);
            trackActivity.mutate({
              type: "video_completed",
              data: { duration: tutorialData.data.estimatedDuration }
            });
            return tutorialData.data.estimatedDuration;
          }
          return newTime;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isPlaying, tutorialData]);

  // Track when tutorial is started
  useEffect(() => {
    if (isOpen && stepKey) {
      trackActivity.mutate({
        type: "tutorial_started",
        data: { stepKey, timestamp: new Date().toISOString() }
      });
    }
  }, [isOpen, stepKey]);

  const tutorial = tutorialData?.data;

  const getDifficultyColor = (level: string) => {
    switch (level) {
      case "beginner": return "text-green-600 bg-green-100";
      case "intermediate": return "text-yellow-600 bg-yellow-100";
      case "advanced": return "text-red-600 bg-red-100";
      default: return "text-gray-600 bg-gray-100";
    }
  };

  const getTutorialIcon = (type: string) => {
    switch (type) {
      case "video": return <Play className="h-5 w-5" />;
      case "interactive": return <Zap className="h-5 w-5" />;
      case "guided": return <BookOpen className="h-5 w-5" />;
      case "checklist": return <CheckCircle className="h-5 w-5" />;
      default: return <Star className="h-5 w-5" />;
    }
  };

  const handleComplete = () => {
    trackActivity.mutate({
      type: "tutorial_completed",
      data: { 
        stepKey, 
        completedAt: new Date().toISOString(),
        timeSpent: currentTime 
      }
    });
    completeStep.mutate();
  };

  const handleInteraction = (interactionType: string, data: any) => {
    trackActivity.mutate({
      type: interactionType,
      data: { ...data, timestamp: new Date().toISOString() }
    });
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
              <div className="h-32 bg-gray-200 rounded"></div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!tutorial) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
        <Card className="w-full max-w-2xl mx-4">
          <CardContent className="p-8 text-center">
            <h3 className="text-lg font-semibold mb-2">Tutorial Not Available</h3>
            <p className="text-gray-600 mb-4">This tutorial is not available or may require prerequisites.</p>
            <Button onClick={onClose}>Close</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      {showCelebration && <ConfettiAnimation type="achievement" trigger={true} />}
      
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
          <CardHeader className="relative">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500 text-white rounded-lg">
                  {getTutorialIcon(tutorial.tutorialType)}
                </div>
                <div>
                  <CardTitle className="text-xl font-bold">
                    {tutorial.stepInfo.title}
                  </CardTitle>
                  <CardDescription className="text-base">
                    {tutorial.stepInfo.description}
                  </CardDescription>
                </div>
              </div>
              <Button variant="outline" onClick={onClose}>
                ✕
              </Button>
            </div>
            
            {/* Tutorial Metadata */}
            <div className="flex items-center gap-4 mt-4">
              <Badge className={`${getDifficultyColor(tutorial.difficultyLevel)} text-xs`}>
                {tutorial.difficultyLevel.toUpperCase()}
              </Badge>
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <Clock className="h-4 w-4" />
                {Math.floor(tutorial.estimatedDuration / 60)}m {tutorial.estimatedDuration % 60}s
              </div>
              <div className="flex items-center gap-1 text-sm text-gray-600">
                <Target className="h-4 w-4" />
                {tutorial.stepInfo.rewardAmount} {tutorial.stepInfo.rewardType?.toUpperCase()}
              </div>
            </div>
          </CardHeader>

          <CardContent className="overflow-y-auto max-h-[60vh]">
            <ScrollArea className="h-full">
              {/* Tutorial Content Based on Type */}
              {tutorial.tutorialType === "video" && (
                <div className="space-y-4">
                  <div className="bg-gray-900 rounded-lg p-8 text-center text-white">
                    <Play className="h-12 w-12 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Video Tutorial</h3>
                    <p className="text-gray-300 mb-4">
                      Watch this tutorial to learn about {tutorial.stepInfo.title.toLowerCase()}
                    </p>
                    
                    {/* Video Progress */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{Math.floor(currentTime / 60)}:{(currentTime % 60).toString().padStart(2, '0')}</span>
                        <span>{Math.floor(tutorial.estimatedDuration / 60)}:{(tutorial.estimatedDuration % 60).toString().padStart(2, '0')}</span>
                      </div>
                      <Progress value={(currentTime / tutorial.estimatedDuration) * 100} className="h-2" />
                    </div>
                    
                    <div className="flex justify-center gap-2 mt-4">
                      <Button
                        variant={isPlaying ? "secondary" : "default"}
                        onClick={() => {
                          setIsPlaying(!isPlaying);
                          handleInteraction(isPlaying ? "video_paused" : "video_played", { currentTime });
                        }}
                      >
                        {isPlaying ? <Pause className="h-4 w-4 mr-2" /> : <Play className="h-4 w-4 mr-2" />}
                        {isPlaying ? "Pause" : "Play"}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {tutorial.tutorialType === "interactive" && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-lg p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Zap className="h-5 w-5 text-blue-600" />
                      Interactive Tutorial
                    </h3>
                    
                    {tutorial.content.type === "guided_tour" && (
                      <div className="space-y-4">
                        <p className="text-gray-700 mb-4">
                          Follow the highlighted areas to learn about different platform features.
                        </p>
                        {tutorial.content.highlights?.map((highlight: string, index: number) => (
                          <div key={index} className="flex items-center gap-3 p-3 bg-white rounded-lg border">
                            <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium">{tutorial.content.tooltips?.[index] || `Step ${index + 1}`}</p>
                              <p className="text-sm text-gray-600">Target: {highlight}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {tutorial.content.type === "staking_simulator" && (
                      <div className="space-y-4">
                        <p className="text-gray-700 mb-4">
                          Explore different staking amounts and see potential returns.
                        </p>
                        <div className="grid grid-cols-3 gap-4">
                          {tutorial.content.demo_amounts?.map((amount: number, index: number) => (
                            <div
                              key={index}
                              className="p-4 bg-white rounded-lg border hover:border-blue-500 cursor-pointer transition-colors"
                              onClick={() => handleInteraction("staking_demo_clicked", { amount })}
                            >
                              <div className="text-center">
                                <p className="font-bold text-lg">{amount.toLocaleString()}</p>
                                <p className="text-sm text-gray-600">XNRT</p>
                                <Badge variant="outline" className="mt-2">
                                  {tutorial.content.tiers?.[index] || "Tier"}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {tutorial.tutorialType === "guided" && (
                <div className="space-y-4">
                  {tutorial.content.steps?.map((step: any, index: number) => (
                    <Card key={index} className="border-l-4 border-l-blue-500">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold">{step.title}</h4>
                            <p className="text-gray-600 mt-1">{step.content}</p>
                            {step.highlight && (
                              <Badge variant="outline" className="mt-2">
                                Focus: {step.highlight}
                              </Badge>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {tutorial.tutorialType === "checklist" && (
                <div className="space-y-4">
                  <div className="bg-green-50 rounded-lg p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      Complete These Tasks
                    </h3>
                    
                    <div className="space-y-3">
                      {tutorial.content.items?.map((item: any, index: number) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 p-3 bg-white rounded-lg border cursor-pointer hover:bg-gray-50"
                          onClick={() => handleInteraction("checklist_item_clicked", { item: item.task, index })}
                        >
                          <Circle className="h-5 w-5 text-gray-400" />
                          <div className="flex-1">
                            <p className="font-medium">{item.task}</p>
                            {item.selector && (
                              <p className="text-sm text-gray-600">Target: {item.selector}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    
                    {tutorial.content.completion_message && (
                      <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <p className="text-blue-800 font-medium">{tutorial.content.completion_message}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <Separator className="my-6" />

              {/* Action Buttons */}
              <div className="flex justify-between">
                <Button variant="outline" onClick={onClose}>
                  Close Tutorial
                </Button>
                <Button 
                  onClick={handleComplete}
                  disabled={completeStep.isPending}
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  {completeStep.isPending ? "Completing..." : "Mark as Complete"}
                  <CheckCircle className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </>
  );
}