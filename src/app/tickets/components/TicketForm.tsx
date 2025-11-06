'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import type { Ticket, Asset, User, AssetApiResponse } from '@/types';
import api from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface TicketFormProps {
  ticket?: Ticket;
  onSubmit: (data: Partial<Ticket>) => Promise<void>;
  onCancel: () => void;
  selectedAssetId?: string;
}

export function TicketForm({ ticket, onSubmit, onCancel, selectedAssetId }: TicketFormProps) {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingAssets, setIsLoadingAssets] = useState(false);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const { user: currentUser } = useAuthStore();

  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<Ticket>({
    defaultValues: ticket || {
      assetId: selectedAssetId || '',
      category: '',
      severity: 'medium',
      duration: '',
      dueDate: '',
      comment: '',
    },
  });

  const fetchAssets = async () => {
    try {
      setIsLoadingAssets(true);
      const response = await api.get('/assets');
      console.log('Ticket Form - Assets Response:', response.data); // Debug log

      // Handle different response formats
      let assetsData;
      if (response.data.success && response.data.data) {
        // API contract format: { success: true, data: { assets: [...] } }
        assetsData = response.data.data.assets || response.data.data.items || response.data.data;
      } else if (response.data.assets) {
        // Direct assets format: { assets: [...], pagination: {...} }
        assetsData = response.data.assets;
      } else if (response.data.items) {
        // Paginated format: { items: [...], pagination: {...} }
        assetsData = response.data.items;
      } else if (Array.isArray(response.data)) {
        // Direct array format: [...]
        assetsData = response.data;
      } else {
        assetsData = [];
      }

      // Map API response fields (snake_case) to frontend fields (camelCase)
      const mappedAssets = (Array.isArray(assetsData) ? assetsData : []).map((asset: AssetApiResponse) => ({
        id: asset.id,
        name: asset.name,
        uniqueId: asset.unique_id,
        comment: asset.comment,
        detail: asset.detail,
        qty: asset.qty,
        brand: asset.brand,
        type: asset.type,
        status: asset.status,
        category: asset.category,
        locationId: asset.location_id || '',
        locationLabel: asset.location_label || '',
        createdAt: asset.created_at,
        updatedAt: asset.updated_at,
      }));

      setAssets(mappedAssets);
    } catch (error) {
      console.error('Failed to fetch assets', error);
    } finally {
      setIsLoadingAssets(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setIsLoadingUsers(true);
      const response = await api.get('/users');
      console.log('Ticket Form - Users Response:', response.data); // Debug log

      // Handle different response formats
      let usersData;
      if (response.data.success && response.data.data) {
        // API contract format: { success: true, data: { users: [...] } }
        usersData = response.data.data.users || response.data.data.items || response.data.data;
      } else if (response.data.users) {
        // Direct users format: { users: [...], pagination: {...} }
        usersData = response.data.users;
      } else if (response.data.items) {
        // Paginated format: { items: [...], pagination: {...} }
        usersData = response.data.items;
      } else if (Array.isArray(response.data)) {
        // Direct array format: [...]
        usersData = response.data;
      } else {
        usersData = [];
      }

      setUsers(Array.isArray(usersData) ? usersData : []);
    } catch (error) {
      console.error('Failed to fetch users', error);
    } finally {
      setIsLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchAssets();
    if (currentUser?.role === 'admin') {
      fetchUsers();
    }
  }, [currentUser?.role]);

  const onFormSubmit = async (data: Ticket) => {
    await onSubmit(data);
  };

  return (
    <Card className="w-full max-w-2xl border-border shadow-lg">
      <CardHeader className="border-b border-border bg-muted/30">
        <CardTitle className="text-foreground flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary"></div>
          {ticket ? 'Edit Ticket' : 'Create New Ticket'}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="assetId">Asset</Label>
              <Controller
                name="assetId"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingAssets}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select asset" />
                    </SelectTrigger>
                    <SelectContent>
                      {assets.map((asset) => (
                        <SelectItem key={asset.id} value={asset.id}>
                          {asset.name} ({asset.uniqueId})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div>
              <Label htmlFor="category">Category</Label>
              <Input
                id="category"
                {...register('category', { required: 'Category is required' })}
                placeholder="Enter category"
              />
              {errors.category && <p className="text-destructive text-sm mt-1">{errors.category.message}</p>}
            </div>

            <div>
              <Label htmlFor="severity">Severity</Label>
              <Controller
                name="severity"
                control={control}
                defaultValue={ticket?.severity || 'medium'}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select severity" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div>
              <Label htmlFor="duration">Duration</Label>
              <Input
                id="duration"
                {...register('duration')}
                placeholder="e.g., 2 hours"
              />
            </div>

            <div>
              <Label htmlFor="dueDate">Due Date</Label>
              <Input
                id="dueDate"
                type="date"
                {...register('dueDate', { required: 'Due date is required' })}
              />
              {errors.dueDate && <p className="text-destructive text-sm mt-1">{errors.dueDate.message}</p>}
            </div>

            {currentUser?.role === 'admin' && (
              <div>
                <Label htmlFor="assignedTo">Assigned To</Label>
                <Controller
                  name="assignedTo"
                  control={control}
                  render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value} disabled={isLoadingUsers}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select user" />
                      </SelectTrigger>
                      <SelectContent>
                        {users.map((user) => (
                          <SelectItem key={user.id} value={user.id}>
                            {user.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            )}
          </div>

          <div>
            <Label htmlFor="comment">Comment</Label>
            <textarea
              id="comment"
              {...register('comment', { required: 'Comment is required' })}
              className="w-full p-3 border border-border rounded-lg bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent transition-all duration-200 resize-none"
              placeholder="Enter ticket details..."
              rows={4}
            />
            {errors.comment && <p className="text-destructive text-sm mt-1">{errors.comment.message}</p>}
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-border">
            <Button type="button" variant="outline" onClick={onCancel} className="min-w-[100px]">
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="min-w-[140px]">
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"></div>
                  Creating...
                </span>
              ) : ticket ? 'Update Ticket' : 'Create Ticket'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}