// Admin Panel Page
import React, { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../contexts/AuthContext";
import { usePermissions } from "../hooks/usePermissions";
import { apiRequest } from "../lib/queryClient";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { useToast } from "../hooks/use-toast";
import { Edit2, Trash2, Plus } from "lucide-react";

interface StakingTier {
  id: number;
  name: string;
  durationDays: number;
  roiPercent: number;
  minAmount: number;
  maxAmount: number;
}

export default function AdminTiers() {
  const { user } = useAuth();
  const { hasPermission } = usePermissions();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [newTier, setNewTier] = useState({ 
    name: "", 
    durationDays: 30, 
    roiPercent: 5, 
    minAmount: 1000, 
    maxAmount: 100000 
  });
  const [editId, setEditId] = useState<number | null>(null);

  // Check permissions
  if (!hasPermission("MANAGE_STAKING_TIERS")) {
    return (
      <div className="p-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-red-600 text-center">Access Denied - Insufficient Permissions</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fetch staking tiers
  const { data: tiers = [], isLoading } = useQuery({
    queryKey: ["/api/staking/tiers"],
  });

  // Create tier mutation
  const createTierMutation = useMutation({
    mutationFn: (tierData: any) => apiRequest("/api/admin/staking-tier", {
      method: "POST",
      body: JSON.stringify(tierData),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staking/tiers"] });
      setNewTier({ name: "", durationDays: 30, roiPercent: 5, minAmount: 1000, maxAmount: 100000 });
      setEditId(null);
      toast({
        title: "Success",
        description: "Staking tier created successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create tier",
        variant: "destructive",
      });
    },
  });

  // Delete tier mutation
  const deleteTierMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/admin/staking-tier/${id}`, {
      method: "DELETE",
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staking/tiers"] });
      toast({
        title: "Success",
        description: "Staking tier deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete tier",
        variant: "destructive",
      });
    },
  });

  const handleSave = async () => {
    if (!newTier.name || newTier.durationDays <= 0 || newTier.roiPercent <= 0) {
      toast({
        title: "Validation Error",
        description: "Please fill all fields with valid values",
        variant: "destructive",
      });
      return;
    }

    createTierMutation.mutate(newTier);
  };

  const handleDelete = async (id: number, name: string) => {
    if (window.confirm(`Delete "${name}" tier? This action cannot be undone.`)) {
      deleteTierMutation.mutate(id);
    }
  };

  const handleEdit = (tier: StakingTier) => {
    setNewTier({
      name: tier.name,
      durationDays: tier.durationDays,
      roiPercent: tier.roiPercent,
      minAmount: tier.minAmount,
      maxAmount: tier.maxAmount,
    });
    setEditId(tier.id);
  };

  const resetForm = () => {
    setNewTier({ name: "", durationDays: 30, roiPercent: 5, minAmount: 1000, maxAmount: 100000 });
    setEditId(null);
  };

  if (isLoading) {
    return (
      <div className="p-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-center">Loading staking tiers...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Admin - Manage Staking Tiers</h1>
        <div className="text-sm text-muted-foreground">
          Role: {user?.role} | User: {user?.email}
        </div>
      </div>

      {/* Create/Edit Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            {editId ? "Edit Tier" : "Create New Tier"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Tier Name</Label>
              <Input
                id="name"
                value={newTier.name}
                placeholder="e.g., Elite, Master, Legend"
                onChange={(e) => setNewTier({ ...newTier, name: e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="duration">Duration (Days)</Label>
              <Input
                id="duration"
                type="number"
                value={newTier.durationDays}
                onChange={(e) => setNewTier({ ...newTier, durationDays: +e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="roi">ROI Percentage</Label>
              <Input
                id="roi"
                type="number"
                step="0.01"
                value={newTier.roiPercent}
                onChange={(e) => setNewTier({ ...newTier, roiPercent: +e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="minAmount">Min Amount (XNRT)</Label>
              <Input
                id="minAmount"
                type="number"
                value={newTier.minAmount}
                onChange={(e) => setNewTier({ ...newTier, minAmount: +e.target.value })}
              />
            </div>
            <div>
              <Label htmlFor="maxAmount">Max Amount (XNRT)</Label>
              <Input
                id="maxAmount"
                type="number"
                value={newTier.maxAmount}
                onChange={(e) => setNewTier({ ...newTier, maxAmount: +e.target.value })}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button 
              onClick={handleSave}
              disabled={createTierMutation.isPending}
            >
              {createTierMutation.isPending ? "Saving..." : (editId ? "Update Tier" : "Create Tier")}
            </Button>
            {editId && (
              <Button variant="outline" onClick={resetForm}>
                Cancel
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Existing Tiers */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Staking Tiers ({tiers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {tiers.map((tier: StakingTier) => (
              <div key={tier.id} className="border rounded-lg p-4 flex justify-between items-center">
                <div className="space-y-1">
                  <div className="font-semibold text-lg">{tier.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {tier.durationDays} days • {tier.roiPercent}% ROI
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Range: {tier.minAmount.toLocaleString()} - {tier.maxAmount.toLocaleString()} XNRT
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(tier)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(tier.id, tier.name)}
                    disabled={deleteTierMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}