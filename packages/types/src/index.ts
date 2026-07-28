// ==========================================
// Grabber Business OS — Core Shared Types
// ==========================================

export type UserRole = 'RIDER' | 'DRIVER' | 'STORE' | 'ADMIN' | 'COMPANY' | 'OWNER' | 'BROKER' | 'HOST' | 'VENDOR' | 'CUSTOMER' | 'POS_OPERATOR';

export type OrganizationRole = 'OWNER' | 'ADMIN' | 'MEMBER' | 'POS_OPERATOR' | 'AUDITOR';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  logoUrl?: string | null;
  currency: 'LKR' | 'USD';
  timezone: string;
  isActive: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface OrganizationMember {
  id: string;
  organizationId: string;
  userId: string;
  role: OrganizationRole;
  createdAt: Date | string;
}

export interface OrganizationContext {
  organizationId: string;
  actor: {
    id: string;
    role: string;
    name?: string;
  };
}

export interface User {
  id: string;
  role: UserRole;
  email?: string | null;
  phone?: string | null;
  name?: string | null;
  avatarUrl?: string | null;
  preferredLang: string;
  isVerified: boolean;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface Trip {
  id: string;
  riderId: string;
  driverProfileId?: string | null;
  status: 'REQUESTED' | 'ACCEPTED' | 'ARRIVED' | 'STARTED' | 'COMPLETED' | 'CANCELED';
  vehicleType: string;
  pickupLat: number;
  pickupLng: number;
  pickupAddress?: string | null;
  dropLat: number;
  dropLng: number;
  dropAddress?: string | null;
  estimatedFare?: number | null;
  finalFare?: number | null;
  createdAt: Date | string;
}

export interface Property {
  id: string;
  userId: string;
  title: string;
  description?: string | null;
  propertyType: 'HOUSE' | 'APARTMENT' | 'VILLA' | 'LAND' | 'COMMERCIAL' | 'SHOP' | 'WAREHOUSE' | 'HOTEL' | 'OFFICE' | 'FACTORY';
  listingType: 'SALE' | 'RENT';
  price: number;
  district: string;
  city: string;
  isActive: boolean;
  createdAt: Date | string;
}

export interface POSReceiptItem {
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface POSReceipt {
  receiptId: string;
  storeName: string;
  storeAddress?: string;
  cashierName?: string;
  customerName?: string;
  items: POSReceiptItem[];
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  grandTotal: number;
  paymentMethod: 'CASH' | 'CARD' | 'QR' | 'CREDIT';
  timestamp: Date | string;
}

export interface AiChatMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date | string;
  metadata?: Record<string, unknown>;
}
