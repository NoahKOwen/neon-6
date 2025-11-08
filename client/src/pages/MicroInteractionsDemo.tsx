import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { AnimatedButton } from '@/components/micro-interactions/AnimatedButton';
import { AnimatedCard } from '@/components/micro-interactions/AnimatedCard';
import { LoadingSpinner } from '@/components/micro-interactions/LoadingSpinner';
import { AnimatedInput } from '@/components/micro-interactions/AnimatedInput';
import { ProgressIndicator } from '@/components/micro-interactions/ProgressIndicator';
import { AnimatedTooltip } from '@/components/micro-interactions/AnimatedTooltip';
import { NotificationProvider, useNotifications } from '@/components/micro-interactions/NotificationSystem';
import { Sparkles, Info, Mail, Lock, Search, Heart, Star, Zap } from 'lucide-react';

const DemoContent: React.FC = () => {
  const [progress, setProgress] = useState(65);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const { addNotification } = useNotifications();

  const handleButtonClick = (variant: string) => {
    setLoading(true);
    addNotification({
      type: 'info',
      title: 'Button Clicked!',
      message: `You clicked the ${variant} button variant`
    });
    
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      addNotification({
        type: 'success',
        title: 'Action Completed',
        message: 'The micro-interaction worked perfectly!'
      });
      
      setTimeout(() => setSuccess(false), 2000);
    }, 2000);
  };

  const triggerNotification = (type: 'success' | 'error' | 'warning' | 'info') => {
    const messages = {
      success: { title: 'Success!', message: 'Your action was completed successfully.' },
      error: { title: 'Error!', message: 'Something went wrong. Please try again.' },
      warning: { title: 'Warning!', message: 'Please review your input before proceeding.' },
      info: { title: 'Information', message: 'Here is some helpful information for you.' }
    };

    addNotification({
      type,
      ...messages[type],
      duration: 4000
    });
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      {/* Header */}
      <div className="mb-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl shadow-lg animate-pulse">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            Micro-Interaction Design System
          </h1>
        </div>
        <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
          A comprehensive collection of smooth animations, hover effects, and interactive feedback components
          to enhance user experience across your XNRT Platform.
        </p>
      </div>

      <Tabs defaultValue="buttons" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="buttons">Buttons</TabsTrigger>
          <TabsTrigger value="cards">Cards</TabsTrigger>
          <TabsTrigger value="inputs">Inputs</TabsTrigger>
          <TabsTrigger value="loaders">Loaders</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
          <TabsTrigger value="tooltips">Tooltips</TabsTrigger>
        </TabsList>

        {/* Animated Buttons */}
        <TabsContent value="buttons" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Animated Buttons</CardTitle>
              <CardDescription>
                Interactive buttons with smooth animations, loading states, and success feedback
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="space-y-3">
                  <h4 className="font-medium">Default Variants</h4>
                  <div className="space-y-2">
                    <AnimatedButton 
                      variant="default" 
                      onClick={() => handleButtonClick('default')}
                      loading={loading}
                      success={success}
                    >
                      Default Button
                    </AnimatedButton>
                    <AnimatedButton 
                      variant="gradient" 
                      onClick={() => handleButtonClick('gradient')}
                    >
                      Gradient Button
                    </AnimatedButton>
                    <AnimatedButton 
                      variant="scale" 
                      onClick={() => handleButtonClick('scale')}
                    >
                      Scale Effect
                    </AnimatedButton>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">Special Effects</h4>
                  <div className="space-y-2">
                    <AnimatedButton 
                      variant="pulse" 
                      onClick={() => handleButtonClick('pulse')}
                    >
                      Pulse Animation
                    </AnimatedButton>
                    <AnimatedButton 
                      variant="bounce" 
                      onClick={() => handleButtonClick('bounce')}
                    >
                      Bounce Effect
                    </AnimatedButton>
                    <AnimatedButton 
                      variant="shine" 
                      onClick={() => handleButtonClick('shine')}
                    >
                      Shine Effect
                    </AnimatedButton>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium">Sizes</h4>
                  <div className="space-y-2">
                    <AnimatedButton size="sm" variant="gradient">
                      Small Button
                    </AnimatedButton>
                    <AnimatedButton size="md" variant="gradient">
                      Medium Button
                    </AnimatedButton>
                    <AnimatedButton size="lg" variant="gradient">
                      Large Button
                    </AnimatedButton>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Animated Cards */}
        <TabsContent value="cards" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Animated Cards</CardTitle>
              <CardDescription>
                Interactive cards with hover effects, tilt animations, and glow effects
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatedCard
                  variant="hover-lift"
                  title="Hover Lift"
                  description="Card lifts up on hover with shadow"
                  className="h-40"
                >
                  <div className="flex items-center justify-center h-16">
                    <Heart className="w-8 h-8 text-red-500" />
                  </div>
                </AnimatedCard>

                <AnimatedCard
                  variant="hover-tilt"
                  title="Hover Tilt"
                  description="Card tilts slightly on hover"
                  className="h-40"
                >
                  <div className="flex items-center justify-center h-16">
                    <Star className="w-8 h-8 text-yellow-500" />
                  </div>
                </AnimatedCard>

                <AnimatedCard
                  variant="hover-glow"
                  title="Hover Glow"
                  description="Card glows with blue light on hover"
                  className="h-40"
                >
                  <div className="flex items-center justify-center h-16">
                    <Zap className="w-8 h-8 text-blue-500" />
                  </div>
                </AnimatedCard>

                <AnimatedCard
                  variant="gradient-border"
                  title="Gradient Border"
                  description="Card with animated gradient border"
                  className="h-40"
                >
                  <div className="flex items-center justify-center h-16">
                    <Sparkles className="w-8 h-8 text-purple-500" />
                  </div>
                </AnimatedCard>

                <AnimatedCard
                  variant="glassmorphism"
                  title="Glassmorphism"
                  description="Card with glass effect and backdrop blur"
                  className="h-40"
                >
                  <div className="flex items-center justify-center h-16">
                    <Info className="w-8 h-8 text-blue-500" />
                  </div>
                </AnimatedCard>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Animated Inputs */}
        <TabsContent value="inputs" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Animated Inputs</CardTitle>
              <CardDescription>
                Interactive form inputs with floating labels, underline effects, and validation states
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h4 className="font-medium">Floating Labels</h4>
                  <AnimatedInput
                    variant="floating"
                    label="Email Address"
                    type="email"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    icon={<Mail className="w-4 h-4" />}
                  />
                  <AnimatedInput
                    variant="floating"
                    label="Password"
                    type="password"
                    icon={<Lock className="w-4 h-4" />}
                  />
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Underline Style</h4>
                  <AnimatedInput
                    variant="underline"
                    label="Search"
                    placeholder="Type to search..."
                    icon={<Search className="w-4 h-4" />}
                  />
                  <AnimatedInput
                    variant="underline"
                    label="Username"
                    placeholder="Enter username"
                  />
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Glow Effect</h4>
                  <AnimatedInput
                    variant="glow"
                    label="Focus for glow"
                    placeholder="Focus this input"
                  />
                  <AnimatedInput
                    variant="glow"
                    label="Error state"
                    error="This field is required"
                    placeholder="Input with error"
                  />
                </div>

                <div className="space-y-4">
                  <h4 className="font-medium">Material Design</h4>
                  <AnimatedInput
                    variant="material"
                    label="Material Input"
                    placeholder="Material design style"
                  />
                  <AnimatedInput
                    variant="material"
                    label="Success state"
                    success={true}
                    placeholder="Validated input"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Loading Spinners */}
        <TabsContent value="loaders" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Loading Spinners</CardTitle>
              <CardDescription>
                Various loading animations for different use cases and aesthetic preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
                <div className="text-center space-y-3">
                  <LoadingSpinner variant="default" size="lg" />
                  <p className="text-sm text-gray-600">Default</p>
                </div>
                <div className="text-center space-y-3">
                  <LoadingSpinner variant="dots" size="lg" />
                  <p className="text-sm text-gray-600">Dots</p>
                </div>
                <div className="text-center space-y-3">
                  <LoadingSpinner variant="pulse" size="lg" />
                  <p className="text-sm text-gray-600">Pulse</p>
                </div>
                <div className="text-center space-y-3">
                  <LoadingSpinner variant="wave" size="lg" />
                  <p className="text-sm text-gray-600">Wave</p>
                </div>
                <div className="text-center space-y-3">
                  <LoadingSpinner variant="orbit" size="lg" />
                  <p className="text-sm text-gray-600">Orbit</p>
                </div>
                <div className="text-center space-y-3">
                  <LoadingSpinner variant="gradient" size="lg" />
                  <p className="text-sm text-gray-600">Gradient</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Progress Indicators */}
        <TabsContent value="progress" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Progress Indicators</CardTitle>
              <CardDescription>
                Animated progress bars and indicators with various styles and configurations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-4">
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-sm font-medium">Progress Value:</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={progress}
                    onChange={(e) => setProgress(Number(e.target.value))}
                    className="flex-1 max-w-xs"
                  />
                  <Badge variant="outline">{progress}%</Badge>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <ProgressIndicator
                      value={progress}
                      variant="linear"
                      label="Linear Progress"
                      showPercentage={true}
                      color="blue"
                    />
                    <ProgressIndicator
                      value={progress}
                      variant="gradient"
                      label="Gradient Progress"
                      showPercentage={true}
                    />
                  </div>

                  <div className="flex justify-center">
                    <ProgressIndicator
                      value={progress}
                      variant="circular"
                      label="Circular Progress"
                      showPercentage={true}
                      color="purple"
                    />
                  </div>
                </div>

                <ProgressIndicator
                  value={progress}
                  variant="stepped"
                  steps={['Setup', 'Configuration', 'Processing', 'Complete']}
                  label="Stepped Progress"
                  color="green"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Animated Tooltips */}
        <TabsContent value="tooltips" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Animated Tooltips & Notifications</CardTitle>
              <CardDescription>
                Hover tooltips and notification system for enhanced user feedback
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              <div className="space-y-6">
                <div>
                  <h4 className="font-medium mb-4">Tooltips</h4>
                  <div className="flex flex-wrap gap-6">
                    <AnimatedTooltip content="This tooltip appears on top" position="top">
                      <Badge variant="outline" className="cursor-pointer">Hover for top tooltip</Badge>
                    </AnimatedTooltip>
                    
                    <AnimatedTooltip content="This tooltip appears on bottom" position="bottom">
                      <Badge variant="outline" className="cursor-pointer">Hover for bottom tooltip</Badge>
                    </AnimatedTooltip>
                    
                    <AnimatedTooltip content="Left side tooltip" position="left" variant="dark">
                      <Badge variant="outline" className="cursor-pointer">Dark tooltip (left)</Badge>
                    </AnimatedTooltip>
                    
                    <AnimatedTooltip 
                      content={
                        <div>
                          <h4 className="font-medium">Rich Content</h4>
                          <p>Tooltips can contain complex content</p>
                        </div>
                      } 
                      position="right" 
                      variant="colored"
                      size="lg"
                    >
                      <Badge variant="outline" className="cursor-pointer">Rich tooltip (right)</Badge>
                    </AnimatedTooltip>
                  </div>
                </div>

                <div>
                  <h4 className="font-medium mb-4">Notification System</h4>
                  <div className="flex flex-wrap gap-3">
                    <AnimatedButton 
                      size="sm" 
                      variant="gradient"
                      onClick={() => triggerNotification('success')}
                    >
                      Success Notification
                    </AnimatedButton>
                    <AnimatedButton 
                      size="sm" 
                      variant="gradient"
                      onClick={() => triggerNotification('error')}
                    >
                      Error Notification
                    </AnimatedButton>
                    <AnimatedButton 
                      size="sm" 
                      variant="gradient"
                      onClick={() => triggerNotification('warning')}
                    >
                      Warning Notification
                    </AnimatedButton>
                    <AnimatedButton 
                      size="sm" 
                      variant="gradient"
                      onClick={() => triggerNotification('info')}
                    >
                      Info Notification
                    </AnimatedButton>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default function MicroInteractionsDemo() {
  return (
    <NotificationProvider position="top-right">
      <DemoContent />
    </NotificationProvider>
  );
}