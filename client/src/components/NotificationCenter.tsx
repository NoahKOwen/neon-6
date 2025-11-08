import React, { useState } from "react";
import { useNotifications } from "../contexts/SimpleNotificationContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Bell,
  BellRing,
  Check,
  CheckCheck,
  AlertCircle,
  Info,
  CheckCircle,
  AlertTriangle,
  Coins,
  Users,
  Pickaxe,
  FileCheck,
  CreditCard,
  PiggyBank,
  Shield,
  Settings,
  X
} from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

// Icon mapping for notification types
const getNotificationIcon = (type: string, category: string) => {
  const iconClass = "h-4 w-4";
  
  switch (type) {
    case 'staking':
      return <Coins className={cn(iconClass, "text-green-600")} />;
    case 'referral':
      return <Users className={cn(iconClass, "text-blue-600")} />;
    case 'mining':
      return <Pickaxe className={cn(iconClass, "text-yellow-600")} />;
    case 'kyc':
      return <FileCheck className={cn(iconClass, "text-purple-600")} />;
    case 'withdrawal':
      return <CreditCard className={cn(iconClass, "text-red-600")} />;
    case 'deposit':
      return <PiggyBank className={cn(iconClass, "text-green-600")} />;
    case 'admin':
      return <Shield className={cn(iconClass, "text-red-600")} />;
    case 'system':
      return <Settings className={cn(iconClass, "text-gray-600")} />;
    default:
      switch (category) {
        case 'success':
          return <CheckCircle className={cn(iconClass, "text-green-600")} />;
        case 'warning':
          return <AlertTriangle className={cn(iconClass, "text-yellow-600")} />;
        case 'error':
          return <AlertCircle className={cn(iconClass, "text-red-600")} />;
        default:
          return <Info className={cn(iconClass, "text-blue-600")} />;
      }
  }
};

// Badge color for categories
const getCategoryBadgeColor = (category: string) => {
  switch (category) {
    case 'success':
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case 'warning':
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    case 'error':
      return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
    default:
      return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
  }
};

// Priority indicator
const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'urgent':
      return "border-l-red-500";
    case 'high':
      return "border-l-orange-500";
    case 'normal':
      return "border-l-blue-500";
    case 'low':
      return "border-l-gray-500";
    default:
      return "border-l-blue-500";
  }
};

interface NotificationItemProps {
  notification: any;
  onMarkAsRead: (id: string) => void;
}

const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onMarkAsRead }) => {
  const timeAgo = formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true });
  
  return (
    <div
      className={cn(
        "p-3 border-l-4 transition-all duration-200 hover:bg-slate-50 dark:hover:bg-slate-800/50",
        getPriorityColor(notification.priority),
        !notification.isRead && "bg-blue-50/50 dark:bg-blue-950/20"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3 flex-1">
          <div className="mt-0.5">
            {getNotificationIcon(notification.type, notification.category)}
          </div>
          
          <div className="flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h4 className={cn(
                "text-sm font-medium",
                !notification.isRead && "font-semibold"
              )}>
                {notification.title}
              </h4>
              {!notification.isRead && (
                <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
              )}
            </div>
            
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {notification.message}
            </p>
            
            <div className="flex items-center gap-2 pt-1">
              <Badge 
                variant="outline" 
                className={cn("text-xs", getCategoryBadgeColor(notification.category))}
              >
                {notification.type}
              </Badge>
              <span className="text-xs text-slate-500">
                {timeAgo}
              </span>
            </div>
          </div>
        </div>
        
        {!notification.isRead && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => onMarkAsRead(notification.id)}
            className="h-6 w-6 p-0 hover:bg-blue-100 dark:hover:bg-blue-900"
          >
            <Check className="h-3 w-3" />
          </Button>
        )}
      </div>
    </div>
  );
};

export const NotificationCenter: React.FC = () => {
  const { 
    notifications, 
    unreadCount, 
    isLoading, 
    markAsRead, 
    markAllAsRead, 
    fetchNotifications 
  } = useNotifications();
  
  const [isOpen, setIsOpen] = useState(false);

  const handleMarkAsRead = async (notificationId: string) => {
    await markAsRead(notificationId);
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
  };

  const handleRefresh = async () => {
    await fetchNotifications();
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm"
          className="relative h-9 w-9 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          {unreadCount > 0 ? (
            <BellRing className="h-5 w-5 text-blue-600" />
          ) : (
            <Bell className="h-5 w-5 text-slate-600 dark:text-slate-400" />
          )}
          
          {unreadCount > 0 && (
            <Badge 
              variant="destructive" 
              className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs font-bold"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="end" 
        className="w-80 p-0"
        sideOffset={5}
      >
        <Card className="border-0 shadow-lg">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BellRing className="h-4 w-4" />
                <h3 className="font-semibold">Notifications</h3>
                {unreadCount > 0 && (
                  <Badge variant="secondary" className="text-xs">
                    {unreadCount} new
                  </Badge>
                )}
              </div>
              
              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleMarkAllAsRead}
                    className="h-7 px-2 text-xs"
                  >
                    <CheckCheck className="h-3 w-3 mr-1" />
                    Mark all read
                  </Button>
                )}
                
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleRefresh}
                  disabled={isLoading}
                  className="h-7 w-7 p-0"
                >
                  <Settings className={cn("h-3 w-3", isLoading && "animate-spin")} />
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <Separator />
          
          <CardContent className="p-0">
            <ScrollArea className="h-96">
              {isLoading && notifications.length === 0 ? (
                <div className="flex items-center justify-center h-24 text-sm text-slate-500">
                  Loading notifications...
                </div>
              ) : notifications.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-24 text-sm text-slate-500 space-y-2">
                  <Bell className="h-8 w-8 text-slate-300" />
                  <p>No notifications yet</p>
                </div>
              ) : (
                <div className="divide-y divide-slate-200 dark:divide-slate-700">
                  {notifications.map((notification, index) => (
                    <NotificationItem
                      key={notification.id}
                      notification={notification}
                      onMarkAsRead={handleMarkAsRead}
                    />
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};