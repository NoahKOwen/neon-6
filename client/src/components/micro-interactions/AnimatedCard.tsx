import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface AnimatedCardProps {
  children?: React.ReactNode;
  title?: string;
  description?: string;
  className?: string;
  variant?: 'default' | 'hover-lift' | 'hover-tilt' | 'hover-glow' | 'gradient-border' | 'glassmorphism';
  onClick?: () => void;
  loading?: boolean;
}

export const AnimatedCard: React.FC<AnimatedCardProps> = ({
  children,
  title,
  description,
  className,
  variant = 'default',
  onClick,
  loading = false
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const getVariantClasses = () => {
    switch (variant) {
      case 'hover-lift':
        return 'transform transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:-translate-y-2';
      case 'hover-tilt':
        return 'transform transition-all duration-300 hover:rotate-1 hover:scale-105 hover:shadow-xl';
      case 'hover-glow':
        return 'transition-all duration-300 hover:shadow-2xl hover:shadow-blue-500/25 hover:border-blue-300';
      case 'gradient-border':
        return 'bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 p-[1px] rounded-lg';
      case 'glassmorphism':
        return 'backdrop-blur-xl bg-white/10 border-white/20 shadow-xl';
      default:
        return 'transition-all duration-300 hover:shadow-lg';
    }
  };

  const CardWrapper = variant === 'gradient-border' ? 'div' : React.Fragment;
  const cardProps = variant === 'gradient-border' ? { className: getVariantClasses() } : {};

  const cardContent = (
    <Card
      className={cn(
        variant !== 'gradient-border' && getVariantClasses(),
        variant === 'gradient-border' && 'bg-white dark:bg-gray-900 border-0 rounded-lg',
        onClick && 'cursor-pointer',
        loading && 'opacity-70',
        'relative overflow-hidden',
        className
      )}
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 z-10">
          <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      )}
      
      {/* Animated background overlay */}
      <div className={cn(
        'absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 transition-opacity duration-300',
        isHovered ? 'opacity-100' : 'opacity-0'
      )} />
      
      {(title || description) && (
        <CardHeader className="relative z-10">
          {title && (
            <CardTitle className={cn(
              'transition-colors duration-300',
              isHovered && 'text-blue-600'
            )}>
              {title}
            </CardTitle>
          )}
          {description && (
            <CardDescription className="transition-colors duration-300">
              {description}
            </CardDescription>
          )}
        </CardHeader>
      )}
      
      {children && (
        <CardContent className="relative z-10">
          {children}
        </CardContent>
      )}
    </Card>
  );

  return variant === 'gradient-border' ? (
    <CardWrapper {...cardProps}>
      {cardContent}
    </CardWrapper>
  ) : cardContent;
};