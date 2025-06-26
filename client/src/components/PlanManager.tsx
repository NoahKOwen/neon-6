
import React, { useState } from 'react';
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { useStakingPlans, useCreateStakingPlan, useDeleteStakingPlan } from '../hooks/useStakingPlans';
import { StakingPlan } from '../services/stakingPlanService';

const PlanManager: React.FC = () => {
  const [isCreating, setIsCreating] = useState(false);
  const [editingPlan, setEditingPlan] = useState<StakingPlan | null>(null);
  const [formData, setFormData] = useState({
    tier: '',
    name: '',
    durationDays: 0,
    dailyRate: 0,
    minXNRT: 0,
    maxXNRT: 0,
  });

  const { data: plans = [], isLoading } = useStakingPlans();
  const createPlanMutation = useCreateStakingPlan();
  const deletePlanMutation = useDeleteStakingPlan();

  const handleInputChange = (field: string, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: field.includes('Days') || field.includes('Rate') || field.includes('XNRT') 
        ? Number(value) 
        : value
    }));
  };

  const handleCreate = () => {
    setIsCreating(true);
    setFormData({
      tier: '',
      name: '',
      durationDays: 0,
      dailyRate: 0,
      minXNRT: 0,
      maxXNRT: 0,
    });
  };

  const handleEdit = (plan: StakingPlan) => {
    setEditingPlan(plan);
    setFormData({
      tier: plan.tier,
      name: plan.name,
      durationDays: plan.durationDays,
      dailyRate: plan.dailyRate,
      minXNRT: plan.minXNRT,
      maxXNRT: plan.maxXNRT,
    });
  };

  const handleSave = async () => {
    try {
      if (isCreating) {
        await createPlanMutation.mutateAsync(formData);
        setIsCreating(false);
      }
      // Note: Update functionality would go here if needed
      setFormData({
        tier: '',
        name: '',
        durationDays: 0,
        dailyRate: 0,
        minXNRT: 0,
        maxXNRT: 0,
      });
    } catch (error) {
      console.error('Failed to save plan:', error);
    }
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingPlan(null);
    setFormData({
      tier: '',
      name: '',
      durationDays: 0,
      dailyRate: 0,
      minXNRT: 0,
      maxXNRT: 0,
    });
  };

  const handleDelete = async (planId: string, planName: string) => {
    if (window.confirm(`Are you sure you want to delete "${planName}"?`)) {
      try {
        await deletePlanMutation.mutateAsync(planId);
      } catch (error) {
        console.error('Failed to delete plan:', error);
      }
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="text-center">Loading staking plans...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Create New Plan */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Staking Plan Management</CardTitle>
            {!isCreating && (
              <Button onClick={handleCreate}>
                <Plus className="w-4 h-4 mr-2" />
                Create Plan
              </Button>
            )}
          </div>
        </CardHeader>
        {isCreating && (
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium">Tier</label>
                <Input
                  value={formData.tier}
                  onChange={(e) => handleInputChange('tier', e.target.value)}
                  placeholder="e.g., Bronze, Silver, Gold"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Plan Name</label>
                <Input
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="e.g., 30-Day Basic Plan"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Duration (Days)</label>
                <Input
                  type="number"
                  value={formData.durationDays || ''}
                  onChange={(e) => handleInputChange('durationDays', e.target.value)}
                  placeholder="30"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Daily Rate (per 10K)</label>
                <Input
                  type="number"
                  value={formData.dailyRate || ''}
                  onChange={(e) => handleInputChange('dailyRate', e.target.value)}
                  placeholder="10"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Min XNRT</label>
                <Input
                  type="number"
                  value={formData.minXNRT || ''}
                  onChange={(e) => handleInputChange('minXNRT', e.target.value)}
                  placeholder="1000"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Max XNRT</label>
                <Input
                  type="number"
                  value={formData.maxXNRT || ''}
                  onChange={(e) => handleInputChange('maxXNRT', e.target.value)}
                  placeholder="100000"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleSave}
                disabled={createPlanMutation.isPending}
              >
                <Save className="w-4 h-4 mr-2" />
                {createPlanMutation.isPending ? 'Creating...' : 'Create Plan'}
              </Button>
              <Button variant="outline" onClick={handleCancel}>
                <X className="w-4 h-4 mr-2" />
                Cancel
              </Button>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Existing Plans */}
      <Card>
        <CardHeader>
          <CardTitle>Existing Staking Plans ({plans.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {plans.map((plan) => (
              <div key={plan.id} className="border rounded-lg p-4 flex justify-between items-center">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-lg">{plan.name}</div>
                    <Badge variant="secondary">{plan.tier}</Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {plan.durationDays} days • {plan.dailyRate}/10K daily rate
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Range: {plan.minXNRT.toLocaleString()} - {plan.maxXNRT.toLocaleString()} XNRT
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(plan)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(plan.id, plan.name)}
                    disabled={deletePlanMutation.isPending}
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
};

export default PlanManager;
