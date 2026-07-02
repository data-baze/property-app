export enum Role {
  Manager = "manager",
  Tenant = "tenant",
}

export interface Property {
  id: string;
  name: string;
  address: string;
  unitCount: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

export interface RoleResponse {
  role: Role;
  propertyId: string;
}

export interface ActionResponse {
  success: boolean;
  message: string;
}

export interface ApiError {
  status: number;
  message: string;
}

// Wire types — what the server actually returns (snake_case)
export interface PropertyWire {
  id: string;
  name: string;
  address: string;
  unit_count: number;
}

export interface PaginatedResponseWire<T> {
  data: T[];
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface RoleResponseWire {
  role: Role;
  property_id: string;
}

export interface ActionResponseWire {
  success: boolean;
  message: string;
}

// Transformers: snake_case → camelCase at the boundary
export function transformProperty(wire: PropertyWire): Property {
  return {
    id: wire.id,
    name: wire.name,
    address: wire.address,
    unitCount: wire.unit_count,
  };
}

export function transformPaginatedResponse<W, T>(
  wire: PaginatedResponseWire<W>,
  transformItem: (item: W) => T
): PaginatedResponse<T> {
  return {
    data: wire.data.map(transformItem),
    page: wire.page,
    perPage: wire.per_page,
    total: wire.total,
    totalPages: wire.total_pages,
  };
}

export function transformRoleResponse(wire: RoleResponseWire): RoleResponse {
  return {
    role: wire.role,
    propertyId: wire.property_id,
  };
}
