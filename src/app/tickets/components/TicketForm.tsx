'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import type { Ticket, Asset, User } from '@/types';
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
        assetsData = response.data.data.items || response.data.data;
      } else if (response.data.items) {
        assetsData = response.data.items;
      } else if (Array.isArray(response.data)) {
        assetsData = response.data;
      } else {
        assetsData = [];
      }

      setAssets(Array.isArray(assetsData) ? assetsData : []);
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
      setUsers(response.data);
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
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>{ticket ? 'Edit Ticket' : 'Create New Ticket'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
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
              {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category.message}</p>}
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
              {errors.dueDate && <p className="text-red-500 text-sm mt-1">{errors.dueDate.message}</p>}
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
              className="w-full p-2 border rounded-md"
              placeholder="Enter ticket details"
              rows={4}
            />
            {errors.comment && <p className="text-red-500 text-sm mt-1">{errors.comment.message}</p>}
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating...' : ticket ? 'Update Ticket' : 'Create Ticket'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}