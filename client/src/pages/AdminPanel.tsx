import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import API from "../api";
import AdminNavigation from "../components/AdminNavigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Trash2, Plus, AlertCircle } from "lucide-react";

interface Tier {
  id: number;
  name: string;
  durationDays: number;
  roiPercent: number;
  minAmount?: number;
  maxAmount?: number;
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const { userInfo, isLoading: authLoading } = useAuth();
  const [tiers, setTiers] = useState<Tier[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    name: "",
    durationDays: "",
    roiPercent: "",
    minAmount: "",
    maxAmount: "",
  });

  // Redirect if not admin
  useEffect(() => {
    if (!authLoading && (!userInfo || userInfo.role !== "admin")) {
      toast({
        title: "Access Denied",
        description: "You need admin privileges to access this page",
        variant: "destructive",
      });
      navigate(userInfo ? "/dashboard" : "/login");
    }
  }, [authLoading, userInfo, navigate]);

  // Fetch tiers when user is loaded
  useEffect(() => {
    if (userInfo?.role === "admin") {
      fetchTiers();
    }
  }, [userInfo]);

  const fetchTiers = async () => {
    try {
      setLoading(true);
      const res = await API.get("/staking/tiers");
      setTiers(res.data.tiers || res.data || []);
    } catch (err) {
      console.error("Failed to fetch tiers", err);
      toast({
        title: "Error",
        description: "Failed to fetch staking tiers",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!form.name || !form.durationDays || !form.roiPercent) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      setSubmitting(true);
      await API.post("/staking/tiers", {
        name: form.name,
        durationDays: Number(form.durationDays),
        roiPercent: Number(form.roiPercent),
        minAmount: form.minAmount ? Number(form.minAmount) : undefined,
        maxAmount: form.maxAmount ? Number(form.maxAmount) : undefined,
      });
      
      toast({
        title: "Success",
        description: "Staking tier created successfully",
      });
      
      setForm({ name: "", durationDays: "", roiPercent: "", minAmount: "", maxAmount: "" });
      fetchTiers();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to create tier",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this tier?")) return;

    try {
      await API.delete(`/staking/tiers/${id}`);
      toast({
        title: "Success",
        description: "Staking tier deleted successfully",
      });
      fetchTiers();
    } catch (err: any) {
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to delete tier",
        variant: "destructive",
      });
    }
  };

  // Show loading state
  if (authLoading) {
    return (
      <div className="container mx-auto p-6">
        <AdminNavigation />
        <div className="mt-8">
          <Skeleton className="h-10 w-48 mb-6" />
          <div className="grid gap-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <Skeleton className="h-6 w-full mb-2" />
                  <Skeleton className="h-4 w-3/4" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Check if user is admin
  if (!userInfo || userInfo.role !== "admin") {
    return null; // Redirect will happen in useEffect
  }

  return (
    <div className="container mx-auto p-6">
      <AdminNavigation />
      
      <div className="mt-8">
        <h1 className="text-3xl font-bold mb-6">Staking Tier Management</h1>

        {/* Create New Tier Form */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Create New Staking Tier
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="name">Tier Name *</Label>
                  <Input
                    id="name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g., Silver"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="duration">Duration (Days) *</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={form.durationDays}
                    onChange={(e) => setForm({ ...form, durationDays: e.target.value })}
                    placeholder="e.g., 30"
                    required
                    min="1"
                  />
                </div>
                
                <div>
                  <Label htmlFor="roi">ROI (%) *</Label>
                  <Input
                    id="roi"
                    type="number"
                    value={form.roiPercent}
                    onChange={(e) => setForm({ ...form, roiPercent: e.target.value })}
                    placeholder="e.g., 10.5"
                    required
                    step="0.01"
                    min="0"
                  />
                </div>
                
                <div>
                  <Label htmlFor="minAmount">Min Amount (XNRT)</Label>
                  <Input
                    id="minAmount"
                    type="number"
                    value={form.minAmount}
                    onChange={(e) => setForm({ ...form, minAmount: e.target.value })}
                    placeholder="e.g., 1000"
                    min="0"
                  />
                </div>
                
                <div>
                  <Label htmlFor="maxAmount">Max Amount (XNRT)</Label>
                  <Input
                    id="maxAmount"
                    type="number"
                    value={form.maxAmount}
                    onChange={(e) => setForm({ ...form, maxAmount: e.target.value })}
                    placeholder="e.g., 100000"
                    min="0"
                  />
                </div>
              </div>
              
              <Button type="submit" disabled={submitting}>
                {submitting ? "Creating..." : "Create Tier"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Existing Tiers */}
        <Card>
          <CardHeader>
            <CardTitle>Existing Staking Tiers</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </div>
            ) : tiers.length === 0 ? (
              <div className="flex items-center gap-2 text-muted-foreground">
                <AlertCircle className="h-4 w-4" />
                <p>No staking tiers found. Create one above.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {tiers.map((tier) => (
                  <div
                    key={tier.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1">
                      <h3 className="font-semibold">{tier.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {tier.durationDays} days • {tier.roiPercent}% ROI
                        {tier.minAmount && ` • Min: ${tier.minAmount.toLocaleString()} XNRT`}
                        {tier.maxAmount && ` • Max: ${tier.maxAmount.toLocaleString()} XNRT`}
                      </p>
                    </div>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(tier.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}