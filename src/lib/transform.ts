import type {
  WireProperty,
  WirePaginatedProperties,
  WireRoleResponse,
  Property,
  PaginatedProperties,
  RoleResponse,
  Role,
  WireRole,
} from "../types";

function toRole(wire: WireRole): Role {
  if (wire === "Manager" || wire === "Tenant") return wire;
  throw new Error(`Unexpected role from server: ${wire}`);
}

export function toProperty(wire: WireProperty): Property {
  return {
    id: wire.id,
    name: wire.name,
    addressLine1: wire.address_line1,
    addressLine2: wire.address_line2,
    city: wire.city,
    unitCount: wire.unit_count,
    role: toRole(wire.role),
  };
}

export function toPaginatedProperties(
  wire: WirePaginatedProperties,
): PaginatedProperties {
  return {
    data: wire.data.map(toProperty),
    total: wire.total,
    page: wire.page,
    perPage: wire.per_page,
  };
}

export function toRoleResponse(wire: WireRoleResponse): RoleResponse {
  return {
    propertyId: wire.property_id,
    role: toRole(wire.role),
  };
}
