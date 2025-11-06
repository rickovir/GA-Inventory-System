'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  MoreHorizontal,
  Edit,
  Trash2,
  Plus,
  MapPin,
  Search
} from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import type { Location, LocationApiResponse } from '@/types';
import { toast } from 'sonner';

export default function LocationsPage() {
  const { user } = useAuthStore();
  const [locations, setLocations] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Check if user is admin
  if (user?.role !== 'admin') {
    return (
      <div className="text-center py-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
        <p className="text-gray-600">You don't have permission to access this page.</p>
      </div>
    );
  }

  const fetchLocations = async () => {
    try {
      setIsLoading(true);
      const response = await api.get('/locations');
      console.log('Locations API Response:', response.data); // Debug log

      // Handle different response formats
      let locationsData;
      if (response.data.success && response.data.data) {
        // API contract format: { success: true, data: { locations: [...] } }
        locationsData = response.data.data.locations || response.data.data.items || response.data.data;
      } else if (response.data.locations) {
        // Direct locations format: { locations: [...], pagination: {...} }
        locationsData = response.data.locations;
      } else if (response.data.items) {
        // Paginated format: { items: [...], pagination: {...} }
        locationsData = response.data.items;
      } else if (Array.isArray(response.data)) {
        // Direct array format: [...]
        locationsData = response.data;
      } else {
        console.warn('Unexpected response format:', response.data);
        locationsData = [];
      }

      // Map API response fields (snake_case) to frontend fields (camelCase)
      const mappedLocations = (Array.isArray(locationsData) ? locationsData : []).map((location: LocationApiResponse) => ({
        id: location.id,
        name: location.name,
        area: location.area,
        capacity: location.capacity,
        currentAssetCount: location.current_asset_count,
        createdAt: location.created_at,
        updatedAt: location.updated_at,
      }));

      console.log('Mapped locations data:', mappedLocations); // Debug log
      setLocations(mappedLocations);
    } catch (error) {
      console.error('Failed to fetch locations:', error);
      toast.error('Failed to load locations');
      // Set mock data for development
      setLocations([
        {
          id: '1',
          name: 'Integrity',
          area: '2nd Floor',
          capacity: 6,
          currentAssetCount: 12,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          name: 'Technology',
          area: '1st Floor',
          capacity: 8,
          currentAssetCount: 5,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
        {
          id: '3',
          name: 'General',
          area: 'Outside Floor',
          capacity: 0,
          currentAssetCount: 8,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const filteredLocations = (Array.isArray(locations) ? locations : []).filter(location =>
    location.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    location.area.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditLocation = (location: Location) => {
    toast.info(`Edit location ${location.name} functionality would be implemented here`);
  };

  const handleDeleteLocation = async (locationId: string) => {
    if (!confirm('Are you sure you want to delete this location?')) {
      return;
    }

    try {
      await api.delete(`/locations/${locationId}`);
      setLocations(locations.filter(location => location.id !== locationId));
      toast.success('Location deleted successfully');
    } catch (error) {
      console.error('Failed to delete location:', error);
      toast.error('Failed to delete location');
    }
  };

  const handleCreateLocation = () => {
    toast.info('Create location functionality would be implemented here');
  };

  const getCapacityStatus = (location: Location) => {
    if (!location.capacity || location.capacity === 0) return 'text-gray-600';
    const percentage = (location.currentAssetCount || 0) / location.capacity;
    if (percentage >= 1) return 'text-red-600';
    if (percentage >= 0.8) return 'text-amber-600';
    return 'text-green-600';
  };

  const getCapacityText = (location: Location) => {
    if (!location.capacity || location.capacity === 0) return 'Unlimited';
    return `${location.currentAssetCount || 0}/${location.capacity}`;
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
          <h1 className="text-3xl font-bold text-gray-900">Location Management</h1>
          <p className="text-gray-600">Manage company locations and asset distribution</p>
        </div>

        <Button onClick={handleCreateLocation}>
          <Plus className="mr-2 h-4 w-4" />
          Add Location
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Locations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{locations.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {locations.reduce((sum, loc) => sum + (loc.currentAssetCount || 0), 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Capacity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {locations.reduce((sum, loc) => sum + (loc.capacity || 0), 0)}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {locations.length > 0 && locations.reduce((sum, loc) => sum + (loc.capacity || 0), 0) > 0
                ? `${Math.round((locations.reduce((sum, loc) => sum + (loc.currentAssetCount || 0), 0) /
                    locations.reduce((sum, loc) => sum + (loc.capacity || 0), 0)) * 100)}%`
                : 'N/A'
              }
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Locations ({filteredLocations.length})</CardTitle>

            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search locations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredLocations.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Area</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Current Assets</TableHead>
                    <TableHead>Utilization</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLocations.map((location) => {
                    const utilization = location.capacity && location.capacity > 0
                      ? Math.round(((location.currentAssetCount || 0) / location.capacity) * 100)
                      : 0;

                    return (
                      <TableRow key={location.id}>
                        <TableCell className="font-medium">
                          <div className="flex items-center space-x-2">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span>{location.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{location.area}</TableCell>
                        <TableCell>
                          {location.capacity === 0 ? (
                            <span className="text-gray-500">Unlimited</span>
                          ) : (
                            location.capacity
                          )}
                        </TableCell>
                        <TableCell>{location.currentAssetCount || 0}</TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <span className={getCapacityStatus(location)}>
                              {getCapacityText(location)}
                            </span>
                            {location.capacity && location.capacity > 0 && (
                              <span className="text-sm text-gray-500">
                                ({utilization}%)
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {new Date(location.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEditLocation(location)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteLocation(location.id)}
                                className="text-red-600"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8">
              <MapPin className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <div className="text-muted-foreground">
                {searchTerm
                  ? 'No locations found matching your search'
                  : 'No locations found'
                }
              </div>
              {!searchTerm && (
                <Button onClick={handleCreateLocation} className="mt-4">
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Location
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}