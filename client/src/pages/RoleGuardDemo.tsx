import { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { Shield, AlertTriangle, CheckCircle, XCircle } from "lucide-react";

export default function RoleGuardDemo() {
  const { userInfo } = useAuth();
  const [attemptedAccess, setAttemptedAccess] = useState<string[]>([]);

  const protectedRoutes = [
    {
      path: "/admin",
      name: "Admin Dashboard",
      requirement: "admin role",
      icon: Shield,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      path: "/admin/users",
      name: "User Management",
      requirement: "MANAGE_USER_ROLES permission",
      icon: Shield,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      path: "/admin/analytics",
      name: "Analytics",
      requirement: "VIEW_ANALYTICS permission",
      icon: Shield,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
    {
      path: "/moderator-dashboard",
      name: "Moderator Dashboard",
      requirement: "moderator role",
      icon: Shield,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      path: "/vip-dashboard",
      name: "VIP Dashboard",
      requirement: "vip role",
      icon: Shield,
      color: "text-yellow-600",
      bgColor: "bg-yellow-50",
    },
  ];

  const handleAccessAttempt = (routeName: string) => {
    setAttemptedAccess([...attemptedAccess, routeName]);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-6 w-6" />
              Role Guard Demo
            </CardTitle>
            <CardDescription>
              Test role-based access control with toast notifications
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold mb-2">Your Current Access:</h3>
              <div className="flex items-center gap-4">
                <div>
                  <span className="text-gray-600">Email:</span>{" "}
                  <span className="font-medium">{userInfo?.email}</span>
                </div>
                <div>
                  <span className="text-gray-600">Role:</span>{" "}
                  <Badge variant="outline" className="ml-1">
                    {userInfo?.role || "user"}
                  </Badge>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-semibold mb-4">Protected Routes:</h3>
              <p className="text-sm text-gray-600 mb-4">
                Click on any route below to test access control. Unauthorized access will trigger a toast notification.
              </p>
              
              <div className="grid gap-4">
                {protectedRoutes.map((route) => (
                  <div
                    key={route.path}
                    className="border rounded-lg p-4 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${route.bgColor}`}>
                          <route.icon className={`h-5 w-5 ${route.color}`} />
                        </div>
                        <div>
                          <h4 className="font-medium">{route.name}</h4>
                          <p className="text-sm text-gray-600">
                            Requires: <span className="font-medium">{route.requirement}</span>
                          </p>
                        </div>
                      </div>
                      
                      <Link
                        to={route.path}
                        onClick={() => handleAccessAttempt(route.name)}
                      >
                        <Button variant="outline" size="sm">
                          Try Access
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {attemptedAccess.length > 0 && (
              <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  Access Attempts:
                </h3>
                <ul className="text-sm space-y-1">
                  {attemptedAccess.map((route, index) => (
                    <li key={index} className="flex items-center gap-2">
                      <XCircle className="h-3 w-3 text-red-500" />
                      Attempted to access: {route}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold mb-2">How it works:</h3>
              <ul className="text-sm space-y-2 text-gray-700">
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                  <span>RoleGuard component checks user's role and permissions before allowing access</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                  <span>Unauthorized access triggers a toast notification with error message</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                  <span>User is redirected to their dashboard or a fallback route</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                  <span>Toast notifications appear in the bottom-right corner of the screen</span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link to="/dashboard">
            <Button variant="outline">Back to Dashboard</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}