'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Package,
  Ticket as TicketIcon,
  AlertTriangle,
  TrendingUp,
  Plus,
  Eye,
} from 'lucide-react';
import { useAuthStore } from '@/lib/store';
import api from '@/lib/api';
import type { Ticket } from '@/types';

interface DashboardStats {
  totalAssets: number;
  availableAssets: number;
  bookedAssets: number;
  brokenAssets: number;
  repairAssets: number;
  openTickets: number;
  inProgressTickets: number;
  criticalTickets: number;
  resolvedTickets: number;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentTickets, setRecentTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);

      // Fetch assets and tickets to calculate stats
      const [assetsResponse, ticketsResponse] = await Promise.all([
        api.get('/assets'),
        api.get('/tickets?limit=5')
      ]);

      console.log('Dashboard - Assets Response:', assetsResponse.data); // Debug log
      console.log('Dashboard - Tickets Response:', ticketsResponse.data); // Debug log

      // Handle different response formats for assets
      let assets;
      if (assetsResponse.data.success && assetsResponse.data.data) {
        assets = assetsResponse.data.data.items || assetsResponse.data.data;
      } else if (assetsResponse.data.items) {
        assets = assetsResponse.data.items;
      } else if (Array.isArray(assetsResponse.data)) {
        assets = assetsResponse.data;
      } else {
        assets = [];
      }

      // Handle different response formats for tickets
      let tickets;
      if (ticketsResponse.data.success && ticketsResponse.data.data) {
        tickets = ticketsResponse.data.data.items || ticketsResponse.data.data;
      } else if (ticketsResponse.data.items) {
        tickets = ticketsResponse.data.items;
      } else if (Array.isArray(ticketsResponse.data)) {
        tickets = ticketsResponse.data;
      } else {
        tickets = [];
      }

      assets = Array.isArray(assets) ? assets : [];
      tickets = Array.isArray(tickets) ? tickets : [];

      // Calculate dashboard stats from real data
      const calculatedStats = {
        totalAssets: assets.length,
        availableAssets: assets.filter(a => a.status === 'available').length,
        bookedAssets: assets.filter(a => a.status === 'booked').length,
        brokenAssets: assets.filter(a => a.status === 'broken').length,
        repairAssets: assets.filter(a => a.status === 'repair').length,
        openTickets: tickets.filter(t => t.status === 'open').length,
        inProgressTickets: tickets.filter(t => t.status === 'in_progress').length,
        criticalTickets: tickets.filter(t => t.severity === 'critical').length,
        resolvedTickets: tickets.filter(t => t.status === 'resolved').length,
      };

      setStats(calculatedStats);
      setRecentTickets(tickets.slice(0, 5)); // Get most recent 5 tickets
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      // Set mock data for development when API is not available
      setStats({
        totalAssets: 45,
        availableAssets: 30,
        bookedAssets: 10,
        brokenAssets: 3,
        repairAssets: 2,
        openTickets: 12,
        inProgressTickets: 8,
        criticalTickets: 2,
        resolvedTickets: 25,
      });
      setRecentTickets([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low':
        return 'bg-gray-100 text-gray-800';
      case 'medium':
        return 'bg-blue-100 text-blue-800';
      case 'high':
        return 'bg-amber-100 text-amber-800';
      case 'critical':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open':
        return 'bg-red-100 text-red-800';
      case 'in_progress':
        return 'bg-blue-100 text-blue-800';
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'closed':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name}!</p>
        </div>

        <div className="flex space-x-3">
          {user?.role === 'admin' && (
            <>
              <Button asChild variant="outline">
                <Link href="/inventory">
                  <Package className="mr-2 h-4 w-4" />
                  Add Asset
                </Link>
              </Button>
            </>
          )}
          <Button asChild>
            <Link href="/tickets">
              <Plus className="mr-2 h-4 w-4" />
              Create Ticket
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assets</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalAssets || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.availableAssets || 0} available
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Open Tickets</CardTitle>
            <TicketIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.openTickets || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.criticalTickets || 0} critical
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Progress</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.inProgressTickets || 0}</div>
            <p className="text-xs text-muted-foreground">
              Being resolved
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Broken Assets</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.brokenAssets || 0}</div>
            <p className="text-xs text-muted-foreground">
              Need attention
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Asset Status Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Asset Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Available</span>
                </div>
                <span className="font-medium">{stats?.availableAssets || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm">Booked</span>
                </div>
                <span className="font-medium">{stats?.bookedAssets || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <span className="text-sm">Broken</span>
                </div>
                <span className="font-medium">{stats?.brokenAssets || 0}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                  <span className="text-sm">Under Repair</span>
                </div>
                <span className="font-medium">{stats?.repairAssets || 0}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              {user?.role === 'admin' && (
                <>
                  <Button asChild variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                    <Link href="/inventory">
                      <Package className="h-6 w-6" />
                      <span>Manage Assets</span>
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                    <Link href="/locations">
                      <Package className="h-6 w-6" />
                      <span>Locations</span>
                    </Link>
                  </Button>
                </>
              )}
              <Button asChild variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <Link href={user?.role === 'admin' ? '/tickets' : '/my-tickets'}>
                  <TicketIcon className="h-6 w-6" />
                  <span>{user?.role === 'admin' ? 'All Tickets' : 'My Tickets'}</span>
                </Link>
              </Button>
              <Button asChild variant="outline" className="h-auto p-4 flex flex-col items-center space-y-2">
                <Link href={user?.role === 'admin' ? '/inventory' : '/inventory-view'}>
                  <Eye className="h-6 w-6" />
                  <span>View Inventory</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Tickets */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Recent Tickets</CardTitle>
          <Button variant="outline" asChild>
            <Link href={user?.role === 'admin' ? '/tickets' : '/my-tickets'}>
              View All
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {recentTickets.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ticket ID</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentTickets.map((ticket) => (
                  <TableRow key={ticket.id}>
                    <TableCell className="font-medium">{ticket.id}</TableCell>
                    <TableCell>{ticket.category}</TableCell>
                    <TableCell>
                      <Badge className={getSeverityColor(ticket.severity)}>
                        {ticket.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(ticket.status)}>
                        {ticket.status.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {new Date(ticket.createdAt).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <TicketIcon className="mx-auto h-12 w-12 text-gray-300 mb-4" />
              <p>No recent tickets</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}