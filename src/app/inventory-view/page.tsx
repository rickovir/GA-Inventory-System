'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Plus, Search, Package, MapPin } from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import type { Asset, AssetApiResponse } from '@/types';
import { toast } from 'sonner';

export default function InventoryViewPage() {
  const { user } = useAuthStore();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const fetchAssets = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/assets');
      console.log('Inventory View - Assets Response:', response.data); // Debug log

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
        {
          id: '3',
          name: 'Office Chair',
          uniqueId: 'FUR-001',
          comment: 'Ergonomic office chair',
          detail: 'Adjustable height and lumbar support',
          qty: 20,
          brand: 'Herman Miller',
          type: 'non_it',
          status: 'available',
          category: 'Furniture',
          locationId: '1',
          locationLabel: 'Integrity — 2nd Floor',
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

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.uniqueId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.category?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || asset.status === statusFilter;
    const matchesType = typeFilter === 'all' || asset.type === typeFilter;

    return matchesSearch && matchesStatus && matchesType;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800';
      case 'booked':
        return 'bg-blue-100 text-blue-800';
      case 'broken':
        return 'bg-red-100 text-red-800';
      case 'repair':
        return 'bg-amber-100 text-amber-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'it':
        return 'bg-purple-100 text-purple-800';
      case 'non_it':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleCreateTicket = (asset: Asset) => {
    toast.info(`Create ticket for ${asset.name} functionality would be implemented here`);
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Inventory</h1>
          <p className="text-gray-600">Browse available company assets</p>
        </div>

        <Button asChild>
          <Link href="/my-tickets">
            <Plus className="mr-2 h-4 w-4" />
            Create Ticket
          </Link>
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{assets.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Available</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {assets.filter(a => a.status === 'available').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">IT Equipment</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {assets.filter(a => a.type === 'it').length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Non-IT</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-600">
              {assets.filter(a => a.type === 'non_it').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle>Assets ({filteredAssets.length})</CardTitle>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="available">Available</SelectItem>
                <SelectItem value="booked">Booked</SelectItem>
                <SelectItem value="broken">Broken</SelectItem>
                <SelectItem value="repair">Repair</SelectItem>
              </SelectContent>
            </Select>

            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="it">IT Equipment</SelectItem>
                <SelectItem value="non_it">Non-IT Equipment</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {filteredAssets.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAssets.map((asset) => (
                <Card key={asset.id} className="hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg">{asset.name}</CardTitle>
                      <Badge className={getStatusColor(asset.status)}>
                        {asset.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{asset.uniqueId}</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center space-x-2">
                      <Package className="h-4 w-4 text-gray-400" />
                      <Badge className={getTypeColor(asset.type)}>
                        {asset.type === 'it' ? 'IT' : 'Non-IT'}
                      </Badge>
                      {asset.category && (
                        <Badge variant="outline">{asset.category}</Badge>
                      )}
                    </div>

                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Brand:</span>
                        <span className="font-medium">{asset.brand || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Quantity:</span>
                        <span className="font-medium">{asset.qty}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="flex items-center">
                          <MapPin className="h-4 w-4 mr-1" />
                          Location:
                        </span>
                        <span className="font-medium">{asset.locationLabel || 'General'}</span>
                      </div>
                    </div>

                    {asset.comment && (
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {asset.comment}
                      </p>
                    )}

                    <div className="pt-2 border-t">
                      <Button
                        size="sm"
                        className="w-full"
                        onClick={() => handleCreateTicket(asset)}
                        disabled={asset.status === 'available' ? false : true}
                      >
                        {asset.status === 'available' ? 'Request Ticket' : 'Not Available'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Package className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <div className="text-muted-foreground">
                {searchTerm || statusFilter !== 'all' || typeFilter !== 'all'
                  ? 'No assets found matching your filters'
                  : 'No assets available'
                }
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}