import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  Clock, 
  Star, 
  TrendingUp, 
  Shield, 
  Zap,
  Target,
  ArrowRight,
  CheckCircle,
  Award,
  BookOpen
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import api from "../api";
import ConfettiAnimation from "./ConfettiAnimation";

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

interface PersonalizedPathsProps {
  isOpen: boolean;
  onClose: () => void;
  onPathSelected: (pathKey: string) => void;
}

export default function PersonalizedPaths({ isOpen, onClose, onPathSelected }: PersonalizedPathsProps) {
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get available paths
  const { data: pathsData, isLoading } = useQuery<{
    success: boolean;
    data: {
      availablePaths: OnboardingPath[];
      currentPath: any;
      recommendations: OnboardingPath[];
    };
  }>({
    queryKey: ["onboarding", "paths"],
    queryFn: async () => {
      const response = await api.get("/onboarding/paths");
      return response.data;
    },
    enabled: isOpen,
  });

  // Assign path mutation
  const assignPath = useMutation({
    mutationFn: async (pathKey: string) => {
      const response = await api.post("/onboarding/paths/assign", { pathKey });
      return response.data;
    },
    onSuccess: (data, pathKey) => {
      toast({
        title: "Onboarding Path Selected! 🎯",
        description: "Your personalized learning journey has been set up successfully.",
      });
      setShowCelebration(true);
      setTimeout(() => setShowCelebration(false), 3000);
      onPathSelected(pathKey);
      queryClient.invalidateQueries({ queryKey: ["onboarding"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to assign onboarding path",
        variant: "destructive",
      });
    },
  });

  const getAudienceIcon = (audience: string) => {
    switch (audience) {
      case "new_investor": return <Users className="h-5 w-5" />;
      case "crypto_expert": return <Zap className="h-5 w-5" />;
      case "casual_user": return <BookOpen className="h-5 w-5" />;
      case "high_value": return <Shield className="h-5 w-5" />;
      case "social_user": return <Target className="h-5 w-5" />;
      default: return <Star className="h-5 w-5" />;
    }
  };

  const getAudienceColor = (audience: string) => {
    switch (audience) {
      case "new_investor": return "from-blue-500 to-cyan-500";
      case "crypto_expert": return "from-purple-500 to-pink-500";
      case "casual_user": return "from-green-500 to-emerald-500";
      case "high_value": return "from-yellow-500 to-orange-500";
      case "social_user": return "from-red-500 to-rose-500";
      default: return "from-gray-500 to-slate-500";
    }
  };

  const getDifficultyStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`h-4 w-4 ${i < rating ? "text-yellow-500 fill-current" : "text-gray-300"}`} 
      />
    ));
  };

  const handleSelectPath = (pathKey: string) => {
    setSelectedPath(pathKey);
    assignPath.mutate(pathKey);
  };

  if (!isOpen) return null;

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
        <Card className="w-full max-w-4xl mx-4">
          <CardContent className="p-8">
            <div className="animate-pulse space-y-6">
              <div className="h-8 bg-gray-200 rounded w-1/2 mx-auto"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-48 bg-gray-200 rounded"></div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const paths = pathsData?.data.availablePaths || [];
  const recommendations = pathsData?.data.recommendations || [];
  const currentPath = pathsData?.data.currentPath;

  return (
    <>
      {showCelebration && <ConfettiAnimation type="celebration" trigger={true} />}
      
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-6xl max-h-[90vh] overflow-hidden">
          <CardHeader className="relative">
            <div className="flex items-center justify-between">
              <div className="text-center w-full">
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Choose Your Learning Journey
                </CardTitle>
                <CardDescription className="text-lg mt-2">
                  Select a personalized onboarding path tailored to your experience level and goals
                </CardDescription>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                ✕
              </Button>
            </div>

            {currentPath && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-2 text-green-800">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-medium">Current Path: {currentPath.path_key}</span>
                  <Badge variant="secondary">Step {currentPath.current_step_index + 1}</Badge>
                </div>
              </div>
            )}
          </CardHeader>

          <CardContent className="overflow-y-auto max-h-[70vh] p-6">
            {/* Recommended Paths */}
            {recommendations.length > 0 && (
              <div className="mb-8">
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Award className="h-5 w-5 text-yellow-500" />
                  Recommended for You
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {recommendations.map((path) => (
                    <Card 
                      key={path.path_key} 
                      className="border-2 border-yellow-200 bg-gradient-to-br from-yellow-50 to-orange-50 hover:shadow-lg transition-all duration-300 cursor-pointer"
                      onClick={() => handleSelectPath(path.path_key)}
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className={`p-3 rounded-xl bg-gradient-to-r ${getAudienceColor(path.target_audience)} text-white`}>
                            {getAudienceIcon(path.target_audience)}
                          </div>
                          <Badge className="bg-yellow-500 text-yellow-900">
                            RECOMMENDED
                          </Badge>
                        </div>
                        <CardTitle className="text-xl">{path.name}</CardTitle>
                        <CardDescription className="text-base leading-relaxed">
                          {path.description}
                        </CardDescription>
                      </CardHeader>
                      
                      <CardContent className="space-y-4">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-gray-500" />
                            <span>{path.estimated_completion_time} minutes</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {getDifficultyStars(path.difficulty_rating)}
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">Steps:</span>
                          <Badge variant="outline">{path.step_sequence.length} total</Badge>
                        </div>
                        
                        <Button 
                          className={`w-full bg-gradient-to-r ${getAudienceColor(path.target_audience)} text-white hover:shadow-lg`}
                          disabled={assignPath.isPending && selectedPath === path.path_key}
                        >
                          {assignPath.isPending && selectedPath === path.path_key 
                            ? "Setting up..." 
                            : "Start This Journey"
                          }
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* All Available Paths */}
            <div>
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-500" />
                All Learning Paths
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {paths.map((path) => (
                  <Card 
                    key={path.path_key} 
                    className="hover:shadow-lg transition-all duration-300 cursor-pointer group"
                    onClick={() => handleSelectPath(path.path_key)}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className={`p-3 rounded-xl bg-gradient-to-r ${getAudienceColor(path.target_audience)} text-white group-hover:scale-110 transition-transform`}>
                          {getAudienceIcon(path.target_audience)}
                        </div>
                        {path.is_recommended && (
                          <Badge variant="secondary">
                            Popular
                          </Badge>
                        )}
                      </div>
                      <CardTitle className="text-lg">{path.name}</CardTitle>
                      <CardDescription className="line-clamp-3">
                        {path.description}
                      </CardDescription>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-gray-500" />
                            <span>{path.estimated_completion_time}m</span>
                          </div>
                          <div className="flex items-center gap-1">
                            {getDifficultyStars(path.difficulty_rating)}
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between text-sm">
                          <span className="capitalize text-gray-600">
                            {path.target_audience.replace('_', ' ')}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {path.step_sequence.length} steps
                          </Badge>
                        </div>
                      </div>
                      
                      <Button 
                        variant="outline" 
                        className="w-full group-hover:bg-blue-50 group-hover:border-blue-300"
                        disabled={assignPath.isPending && selectedPath === path.path_key}
                      >
                        {assignPath.isPending && selectedPath === path.path_key 
                          ? "Setting up..." 
                          : "Select Path"
                        }
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Path Comparison */}
            <div className="mt-8 p-6 bg-gray-50 rounded-lg">
              <h4 className="font-semibold mb-4">Path Comparison</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">{paths.length}</div>
                  <div className="text-sm text-gray-600">Total Paths</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {Math.min(...paths.map(p => p.estimated_completion_time))}m
                  </div>
                  <div className="text-sm text-gray-600">Fastest Path</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {Math.max(...paths.map(p => p.step_sequence.length))}
                  </div>
                  <div className="text-sm text-gray-600">Most Comprehensive</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-600">
                    {recommendations.length}
                  </div>
                  <div className="text-sm text-gray-600">Recommended</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}