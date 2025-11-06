'use client';

import { useState, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import type { Asset, Location } from '@/types';
import api from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface AssetFormProps {
  asset?: Asset;
  onSubmit: (data: Partial<Asset>) => Promise<void>;
  onCancel: () => void;
}

export function AssetForm({ asset, onSubmit, onCancel }: AssetFormProps) {
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<Asset>({
    defaultValues: asset || {
      name: '',
      uniqueId: '',
      comment: '',
      detail: '',
      qty: 1,
      brand: '',
      type: 'it',
      status: 'available',
      category: '',
      locationId: '',
      locationLabel: '',
    },
  });

  const fetchLocations = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/locations');
      console.log('Asset Form - Locations Response:', response.data); // Debug log

      // Handle different response formats
      let locationsData;
      if (response.data.success && response.data.data) {
        locationsData = response.data.data;
      } else if (Array.isArray(response.data)) {
        locationsData = response.data;
      } else {
        locationsData = [];
      }

      setLocations(Array.isArray(locationsData) ? locationsData : []);
    } catch (error) {
      console.error('Failed to fetch locations:', error);
      // Set fallback data if API fails
      setLocations([
        {
          id: 'general',
          name: 'General',
          area: 'Outside Floor',
          capacity: 0,
          currentAssetCount: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const onFormSubmit = async (data: Asset) => {
    await onSubmit(data);
  };

  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <CardTitle>{asset ? 'Edit Asset' : 'Create New Asset'}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Asset Name</Label>
              <Input
                id="name"
                {...register('name', { required: 'Asset name is required' })}
                placeholder="Enter asset name"
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <Label htmlFor="uniqueId">Unique ID</Label>
              <Input
                id="uniqueId"
                {...register('uniqueId', { required: 'Unique ID is required' })}
                placeholder="Enter unique ID"
              />
              {errors.uniqueId && <p className="text-red-500 text-sm mt-1">{errors.uniqueId.message}</p>}
            </div>

            <div>
              <Label htmlFor="type">Type</Label>
              <Controller
                name="type"
                control={control}
                defaultValue={asset?.type || 'it'}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="it">IT Equipment</SelectItem>
                      <SelectItem value="non_it">Non-IT Equipment</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div>
              <Label htmlFor="status">Status</Label>
              <Controller
                name="status"
                control={control}
                defaultValue={asset?.status || 'available'}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="available">Available</SelectItem>
                      <SelectItem value="booked">Booked</SelectItem>
                      <SelectItem value="broken">Broken</SelectItem>
                      <SelectItem value="repair">Repair</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div>
              <Label htmlFor="locationId">Location</Label>
              <Controller
                name="locationId"
                control={control}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {(Array.isArray(locations) ? locations : []).map((location) => (
                        <SelectItem key={location.id} value={location.id}>
                          {location.name} ({location.area})
                        </SelectItem>
                      ))}
                      <SelectItem value="general">General</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div>
              <Label htmlFor="qty">Quantity</Label>
              <Input
                id="qty"
                type="number"
                min="1"
                {...register('qty', { required: 'Quantity is required', min: { value: 1, message: 'Quantity must be at least 1' } })}
                placeholder="Enter quantity"
              />
              {errors.qty && <p className="text-red-500 text-sm mt-1">{errors.qty.message}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="brand">Brand</Label>
            <Input
              id="brand"
              {...register('brand')}
              placeholder="Enter brand"
            />
          </div>

          <div>
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              {...register('category')}
              placeholder="Enter category"
            />
          </div>

          <div>
            <Label htmlFor="comment">Comment</Label>
            <Input
              id="comment"
              {...register('comment')}
              placeholder="Enter comment"
            />
          </div>

          <div>
            <Label htmlFor="detail">Details</Label>
            <textarea
              id="detail"
              {...register('detail')}
              className="w-full p-2 border rounded-md"
              placeholder="Enter detailed information"
              rows={3}
            />
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : asset ? 'Update Asset' : 'Create Asset'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}