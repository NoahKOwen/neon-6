import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import API from "../api";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Trash2, Plus, Settings } from "lucide-react";
import AdminNavigation from "../components/AdminNavigation";

interface StakingTier {
  id: number;
  name: string;
  minAmount: number;
  maxAmount: number;
  durationDays: number;
  roiPercent: number;
  createdAt?: string;
  updatedAt?: string;
}

interface CreateTierForm {
  name: string;
  durationDays: number;
  roiPercent: number;
  minAmount: number;
  maxAmount: number;
}

const AdminPanel = () => {
  const { userInfo } = useAuth();
  const [tiers, setTiers] = useState<StakingTier[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState<CreateTierForm>({
    name: "",
    durationDays: 0,
    roiPercent: 0,
    minAmount: 0,
    maxAmount: 0,
  });

  // Check admin access
  if (!userInfo || userInfo.role !== "admin") {
    return (
      <div className="p-4 text-center">
        <h2 className="text-xl font-bold text-red-600 mb-4">Access Denied</h2>
        <p>You need admin privileges to access this page.</p>
      </div>
    );
  }

  useEffect(() => {
    fetchTiers();
  }, []);

  const fetchTiers = async () => {
    try {
      const response = await API.get("/staking/tiers");
      setTiers(response.data);
    } catch (error) {
      console.error("Failed to fetch tiers:", error);
      toast({
        title: "Error",
        description: "Failed to load staking tiers",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof CreateTierForm, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: typeof value === "string" ? (field === "name" ? value : Number(value)) : value
    }));
  };

  const handleCreateTier = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || formData.durationDays <= 0 || formData.roiPercent <= 0 || 
        formData.minAmount <= 0 || formData.maxAmount <= 0) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields with valid values",
        variant: "destructive",
      });
      return;
    }

    if (formData.minAmount >= formData.maxAmount) {
      toast({
        title: "Validation Error",
        description: "Maximum amount must be greater than minimum amount",
        variant: "destructive",
      });
      return;
    }

    setCreating(true);
    try {
      await API.post("/staking/tiers", formData);
      toast({
        title: "Success",
        description: "Staking tier created successfully",
      });

      // Reset form
      setFormData({
        name: "",
        durationDays: 0,
        roiPercent: 0,
        minAmount: 0,
        maxAmount: 0,
      });

      // Refresh tiers list
      await fetchTiers();
    } catch (error: any) {
      console.error("Failed to create tier:", error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to create staking tier",
        variant: "destructive",
      });
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteTier = async (tierId: number) => {
    if (!confirm("Are you sure you want to delete this staking tier?")) {
      return;
    }

    try {
      await API.delete(`/staking/tiers/${tierId}`);
      toast({
        title: "Success",
        description: "Staking tier deleted successfully",
      });
      await fetchTiers();
    } catch (error: any) {
      console.error("Failed to delete tier:", error);
      toast({
        title: "Error",
        description: error.response?.data?.error || "Failed to delete staking tier",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="p-4 flex items-center justify-center">
        <div className="text-lg">Loading admin panel...</div>
      </div>
    );
  }

  return (
    <>
      <AdminNavigation />
      <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Settings className="h-8 w-8" />
          Admin Panel - Staking Tiers
        </h1>
        <p className="text-gray-600 mt-2">Manage staking tiers and investment options</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create New Tier Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5" />
              Create New Staking Tier
            </CardTitle>
            <CardDescription>
              Add a new staking option with custom parameters
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateTier} className="space-y-4">
              <div>
                <Label htmlFor="name">Tier Name</Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="e.g., Premium, Elite, Diamond"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="durationDays">Duration (Days)</Label>
                  <Input
                    id="durationDays"
                    type="number"
                    value={formData.durationDays || ""}
                    onChange={(e) => handleInputChange("durationDays", e.target.value)}
                    placeholder="30"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="roiPercent">ROI Percentage</Label>
                  <Input
                    id="roiPercent"
                    type="number"
                    step="0.01"
                    value={formData.roiPercent || ""}
                    onChange={(e) => handleInputChange("roiPercent", e.target.value)}
                    placeholder="15.50"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="minAmount">Min Amount (XNRT)</Label>
                  <Input
                    id="minAmount"
                    type="number"
                    value={formData.minAmount || ""}
                    onChange={(e) => handleInputChange("minAmount", e.target.value)}
                    placeholder="1000"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="maxAmount">Max Amount (XNRT)</Label>
                  <Input
                    id="maxAmount"
                    type="number"
                    value={formData.maxAmount || ""}
                    onChange={(e) => handleInputChange("maxAmount", e.target.value)}
                    placeholder="100000"
                    min="1"
                    required
                  />
                </div>
              </div>

              <Button type="submit" disabled={creating} className="w-full">
                {creating ? "Creating..." : "Create Staking Tier"}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Existing Tiers List */}
        <Card>
          <CardHeader>
            <CardTitle>Existing Staking Tiers</CardTitle>
            <CardDescription>
              Currently available staking options ({tiers.length} total)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {tiers.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No staking tiers found</p>
              ) : (
                tiers.map((tier) => (
                  <div
                    key={tier.id}
                    className="border rounded-lg p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg">{tier.name}</h4>
                        <div className="text-sm text-gray-600 space-y-1">
                          <p>Duration: {tier.durationDays} days</p>
                          <p>ROI: {tier.roiPercent.toFixed(2)}%</p>
                          <p>Range: {tier.minAmount.toLocaleString()} - {tier.maxAmount.toLocaleString()} XNRT</p>
                        </div>
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteTier(tier.id)}
                        className="ml-2"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Statistics Overview */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>Staking Tiers Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{tiers.length}</div>
              <div className="text-sm text-gray-600">Total Tiers</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {tiers.length > 0 ? Math.min(...tiers.map(t => t.durationDays)) : 0}
              </div>
              <div className="text-sm text-gray-600">Min Duration (days)</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {tiers.length > 0 ? Math.max(...tiers.map(t => t.durationDays)) : 0}
              </div>
              <div className="text-sm text-gray-600">Max Duration (days)</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {tiers.length > 0 ? Math.max(...tiers.map(t => t.roiPercent)).toFixed(2) : 0}%
              </div>
              <div className="text-sm text-gray-600">Highest ROI</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
      </div>
    </>
  );
};

export default AdminPanel;