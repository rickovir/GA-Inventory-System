'use client';

import { useState, useEffect } from 'react';
import { AssetForm } from './components/AssetForm';
import { AssetTable } from './components/AssetTable';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import type { Asset, AssetApiResponse } from '@/types';
import { toast } from 'sonner';

export default function InventoryPage() {
  const { user } = useAuthStore();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Check if user is admin
  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-600">You don't have permission to access this page.</p>
      </div>
    );
  }

  const fetchAssets = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/assets');
      console.log('Assets API Response:', response.data); // Debug log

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
        console.warn('Unexpected response format:', response.data);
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

      console.log('Mapped assets data:', mappedAssets); // Debug log
      setAssets(mappedAssets);
    } catch (error) {
      console.error('Failed to fetch assets:', error);
      toast.error('Failed to load assets');
      // Set mock data for development
      setAssets([
        {
          id: '1',
          name: 'Dell Monitor',
          uniqueId: 'COMP-001',
          comment: 'Primary monitor',
          detail: '24-inch LED monitor',
          qty: 5,
          brand: 'Dell',
          type: 'it',
          status: 'available',
          category: 'Display',
          locationId: '1',
          locationLabel: 'Integrity — 2nd Floor',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'HP Laptop',
          uniqueId: 'COMP-002',
          comment: 'Standard company laptop',
          detail: '15-inch business laptop',
          qty: 10,
          brand: 'HP',
          type: 'it',
          status: 'booked',
          category: 'Computer',
          locationId: '2',
          locationLabel: 'Technology — 1st Floor',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  const handleCreateAsset = () => {
    setSelectedAsset(null);
    setIsFormOpen(true);
  };

  const handleEditAsset = (asset: Asset) => {
    setSelectedAsset(asset);
    setIsFormOpen(true);
  };

  const handleDeleteAsset = async (assetId: string) => {
    if (!confirm('Are you sure you want to delete this asset?')) {
      return;
    }

    try {
      setIsDeleting(true);
      await api.delete(`/assets/${assetId}`);
      setAssets(assets.filter(asset => asset.id !== assetId));
      toast.success('Asset deleted successfully');
    } catch (error) {
      console.error('Failed to delete asset:', error);
      toast.error('Failed to delete asset');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCreateTicket = (asset: Asset) => {
    // This would navigate to ticket creation with pre-selected asset
    toast.info('Create ticket functionality would be implemented here');
  };

  const handleFormSubmit = async (data: Partial<Asset>) => {
    try {
      if (selectedAsset) {
        // Update existing asset
        const response = await api.put(`/assets/${selectedAsset.id}`, data);
        setAssets(assets.map(asset =>
          asset.id === selectedAsset.id
            ? { ...asset, ...response.data }
            : asset
        ));
        toast.success('Asset updated successfully');
      } else {
        // Create new asset
        const response = await api.post('/assets', data);
        setAssets([...assets, response.data]);
        toast.success('Asset created successfully');
      }
      setIsFormOpen(false);
      setSelectedAsset(null);
    } catch (error) {
      console.error('Failed to save asset:', error);
      toast.error('Failed to save asset');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
        <p className="text-gray-600">Manage your company assets and equipment</p>
      </div>

      <AssetTable
        assets={assets}
        onCreate={handleCreateAsset}
        onEdit={handleEditAsset}
        onDelete={handleDeleteAsset}
        onCreateTicket={handleCreateTicket}
      />

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {selectedAsset ? 'Edit Asset' : 'Create New Asset'}
            </DialogTitle>
          </DialogHeader>
          <AssetForm
            asset={selectedAsset || undefined}
            onSubmit={handleFormSubmit}
            onCancel={() => setIsFormOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}