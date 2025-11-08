import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Trophy, CheckCircle, ArrowRight, Star } from "lucide-react";
import OnboardingWizard from "./OnboardingWizard";
import api from "../api";

interface OnboardingProgress {
  overallProgress: number;
  totalSteps: number;
  completedSteps: number;
  nextStep: {
    stepKey: string;
    title: string;
    description: string;
    category: string;
    rewardType: string | null;
    rewardAmount: number | null;
  } | null;
  earnedBadges: Array<{
    badgeKey: string;
    name: string;
    rarity: string;
  }>;
}

export default function OnboardingCard() {
  const [showWizard, setShowWizard] = useState(false);

  const { data: progressData, isLoading } = useQuery<{ success: boolean; data: OnboardingProgress }>({
    queryKey: ["onboarding", "progress"],
    queryFn: async () => {
      const response = await api.get("/onboarding/progress");
      return response.data;
    },
  });

  const progress = progressData?.data;

  // Don't show if fully completed
  if (progress && progress.overallProgress >= 100) {
    return null;
  }

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200">
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-6 bg-blue-200 rounded w-3/4"></div>
            <div className="h-4 bg-blue-200 rounded w-1/2"></div>
            <div className="h-3 bg-blue-200 rounded"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!progress) return null;

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "profile": return <Star className="h-4 w-4" />;
      case "wallet": return <Star className="h-4 w-4" />;
      case "staking": return <Star className="h-4 w-4" />;
      case "rewards": return <Star className="h-4 w-4" />;
      default: return <BookOpen className="h-4 w-4" />;
    }
  };

  return (
    <>
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200 hover:shadow-lg transition-all duration-300">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 bg-blue-500 text-white rounded-lg">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">Platform Onboarding</h3>
              <CardDescription className="text-blue-700">
                Learn and earn rewards
              </CardDescription>
            </div>
          </CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Progress Overview */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Progress</span>
              <span className="font-bold text-blue-700">
                {progress.completedSteps}/{progress.totalSteps} completed
              </span>
            </div>
            <Progress value={progress.overallProgress} className="h-2" />
          </div>

          {/* Next Step */}
          {progress.nextStep && (
            <div className="p-3 bg-white/70 rounded-lg border border-blue-200">
              <div className="flex items-start gap-3">
                <div className="p-1 bg-blue-100 text-blue-600 rounded">
                  {getCategoryIcon(progress.nextStep.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium text-sm truncate">
                    {progress.nextStep.title}
                  </h4>
                  <p className="text-xs text-gray-600 line-clamp-2">
                    {progress.nextStep.description}
                  </p>
                  {progress.nextStep.rewardAmount && (
                    <Badge variant="secondary" className="mt-1 text-xs">
                      +{progress.nextStep.rewardAmount} {progress.nextStep.rewardType?.toUpperCase()}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Earned Badges */}
          {progress.earnedBadges.length > 0 && (
            <div className="flex items-center gap-2">
              <Trophy className="h-4 w-4 text-yellow-600" />
              <span className="text-sm font-medium">
                {progress.earnedBadges.length} badges earned
              </span>
            </div>
          )}

          {/* Action Button */}
          <Button 
            onClick={() => setShowWizard(true)}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white"
            size="sm"
          >
            {progress.completedSteps === 0 ? "Get Started" : "Continue Learning"}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>

          {/* Completion Status */}
          {progress.overallProgress >= 100 && (
            <div className="flex items-center gap-2 p-2 bg-green-100 text-green-800 rounded-lg">
              <CheckCircle className="h-4 w-4" />
              <span className="text-sm font-medium">Onboarding Complete!</span>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Onboarding Wizard Modal */}
      <OnboardingWizard 
        isOpen={showWizard}
        onClose={() => setShowWizard(false)}
        autoStart={progress.completedSteps === 0}
      />
    </>
  );
}