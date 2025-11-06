export interface Asset {
  id: string;
  name: string;
  uniqueId: string;
  comment?: string;
  detail?: string;
  qty: number;
  brand?: string;
  type: 'it' | 'non_it';
  status: 'available' | 'booked' | 'broken' | 'repair';
  category?: string;
  locationId: string;
  locationLabel?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Ticket {
  id: string;
  assetId: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  duration?: string;
  dueDate: string;
  comment: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  assignedTo?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  asset?: Asset;
  assignee?: User;
}

export interface Location {
  id: string;
  name: string;
  area: string;
  capacity?: number;
  currentAssetCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'employee';
  lastActivity?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

// API response format (snake_case)
export interface AssetApiResponse {
  id: string;
  unique_id: string;
  name: string;
  comment?: string;
  detail?: string;
  qty: number;
  brand?: string;
  type: 'it' | 'non_it';
  status: 'available' | 'booked' | 'broken' | 'repair';
  category?: string;
  location_id?: string;
  location_label?: string;
  created_at: string;
  updated_at: string;
}

// Locations API response format (snake_case)
export interface LocationApiResponse {
  id: string;
  name: string;
  area: string;
  capacity?: number;
  current_asset_count?: number;
  created_at: string;
  updated_at: string;
}