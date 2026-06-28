export interface WireProperty {
  id: string;
  name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  unit_count?: number;
  role: WireRole;
}

export interface WirePaginatedProperties {
  data: WireProperty[];
  total: number;
  page: number;
  per_page: number;
}

export type WireRole = "Manager" | "Tenant";

export interface WireRoleResponse {
  property_id: string;
  role: WireRole;
}

export interface WireActionResponse {
  message: string;
}

export interface WireErrorResponse {
  error: string;
  code: number;
}

export interface Property {
  id: string;
  name: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  unitCount?: number;
  role: Role;
}

export interface PaginatedProperties {
  data: Property[];
  total: number;
  page: number;
  perPage: number;
}

export type Role = "Manager" | "Tenant";

export interface RoleResponse {
  propertyId: string;
  role: Role;
}

export interface ActiveContext {
  property: Property;
  role: Role;
}
