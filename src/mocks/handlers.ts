import { http, HttpResponse } from "msw";
import type { WireProperty } from "../types";

const PROPERTIES: WireProperty[] = [
  {
    id: "prop-001",
    name: "Eko Pearl Towers",
    address_line1: "1 Pearl Drive",
    address_line2: "Block A",
    city: "Lagos",
    unit_count: 220,
    role: "Manager",
  },
  {
    id: "prop-002",
    name: "Lekki Gardens Phase 2",
    address_line1: "45 Admiralty Way",
    address_line2: null,
    city: "Lagos",
    unit_count: 148,
    role: "Tenant",
  },
  {
    id: "prop-003",
    name: "Victoria Crown Plaza",
    address_line1: "12 Ozumba Mbadiwe",
    address_line2: "Suite 4",
    city: "Lagos",
    unit_count: 96,
    role: "Tenant",
  },
  {
    id: "prop-004",
    name: "Banana Island Residences",
    address_line1: "7 Ocean Drive",
    address_line2: null,
    city: "Lagos",
    unit_count: 64,
    role: "Tenant",
  },
  {
    id: "prop-005",
    name: "Ikoyi Club Annex",
    address_line1: "3 Bourdillon Road",
    address_line2: "Wing C",
    city: "Lagos",
    unit_count: 38,
    role: "Tenant",
  },
  {
    id: "prop-006",
    name: "Maryland Court",
    address_line1: "22 Ikorodu Road",
    address_line2: null,
    city: "Lagos",
    unit_count: 72,
    role: "Tenant",
  },
  {
    id: "prop-007",
    name: "Gbagada Phase 1 Estate",
    address_line1: "9 Gbagada Expressway",
    address_line2: null,
    city: "Lagos",
    unit_count: 184,
    role: "Tenant",
  },
  {
    id: "prop-008",
    name: "Surulere Heights",
    address_line1: "14 Adeniran Ogunsanya",
    address_line2: "Floor 3",
    city: "Lagos",
    unit_count: 52,
    role: "Tenant",
  },
  {
    id: "prop-009",
    name: "Ajah Waterfront",
    address_line1: "5 Lekki-Epe Expressway",
    address_line2: null,
    city: "Lagos",
    unit_count: 108,
    role: "Tenant",
  },
  {
    id: "prop-010",
    name: "Oniru Private Estate",
    address_line1: "31 Oniru Road",
    address_line2: "Penthouse",
    city: "Lagos",
    unit_count: 44,
    role: "Manager",
  },
  {
    id: "prop-011",
    name: "Chevron Drive Apartments",
    address_line1: "17 Chevron Drive",
    address_line2: null,
    city: "Lagos",
    unit_count: 126,
    role: "Tenant",
  },
  {
    id: "prop-012",
    name: "Parkview Estate",
    address_line1: "2 Parkview Close",
    address_line2: "Unit 5",
    city: "Lagos",
    unit_count: 86,
    role: "Tenant",
  },
  {
    id: "prop-013",
    name: "Ikate Elegushi Residence",
    address_line1: "18 Admiralty Circle",
    address_line2: null,
    city: "Lagos",
    unit_count: 134,
    role: "Tenant",
  },
  {
    id: "prop-014",
    name: "Ikeja GRA Courts",
    address_line1: "11 Isaac John Street",
    address_line2: "Block B",
    city: "Lagos",
    unit_count: 58,
    role: "Manager",
  },
  {
    id: "prop-015",
    name: "Yaba Park Apartments",
    address_line1: "6 Herbert Macaulay Way",
    address_line2: null,
    city: "Lagos",
    unit_count: 92,
    role: "Tenant",
  },
  {
    id: "prop-016",
    name: "Apapa Marina View",
    address_line1: "4 Wharf Road",
    address_line2: "Tower 2",
    city: "Lagos",
    unit_count: 30,
    role: "Tenant",
  },
];

const roleState: Record<string, WireProperty["role"]> = Object.fromEntries(
  PROPERTIES.map((p) => [p.id, p.role]),
);

const PER_PAGE = 10;

function getPropertyId(request: Request): string | null {
  return request.headers.get("X-Property-ID");
}

export const handlers = [
  http.get("/properties", ({ request }) => {
    const url = new URL(request.url);
    const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
    const start = (page - 1) * PER_PAGE;
    const slice = PROPERTIES.slice(start, start + PER_PAGE).map((p) => ({
      ...p,
      role: roleState[p.id],
    }));
    return HttpResponse.json({
      data: slice,
      total: PROPERTIES.length,
      page,
      per_page: PER_PAGE,
    });
  }),

  http.get("/properties/:id/role", ({ params }) => {
    const { id } = params as { id: string };
    const role = roleState[id];
    if (!role) {
      return HttpResponse.json(
        { error: "Property not found", code: 404 },
        { status: 404 },
      );
    }
    return HttpResponse.json({ property_id: id, role });
  }),

  http.post("/action", ({ request }) => {
    const propertyId = getPropertyId(request);
    if (!propertyId) {
      return HttpResponse.json(
        { error: "X-Property-ID header missing", code: 400 },
        { status: 400 },
      );
    }
    const role = roleState[propertyId];
    if (!role) {
      return HttpResponse.json(
        { error: "Property not found", code: 404 },
        { status: 404 },
      );
    }
    if (role !== "Manager") {
      return HttpResponse.json(
        { error: "Forbidden: Manager role required", code: 403 },
        { status: 403 },
      );
    }
    return HttpResponse.json({ message: "Action completed successfully." });
  }),

  http.post("/dev/downgrade", ({ request }) => {
    const propertyId = getPropertyId(request);
    if (!propertyId) {
      return HttpResponse.json(
        { error: "X-Property-ID header missing", code: 400 },
        { status: 400 },
      );
    }
    if (!roleState[propertyId]) {
      return HttpResponse.json(
        { error: "Property not found", code: 404 },
        { status: 404 },
      );
    }
    roleState[propertyId] = "Tenant";
    return HttpResponse.json({ message: "Role downgraded to Tenant." });
  }),

  http.post("/dev/upgrade", ({ request }) => {
    const propertyId = getPropertyId(request);
    if (!propertyId) {
      return HttpResponse.json(
        { error: "X-Property-ID header missing", code: 400 },
        { status: 400 },
      );
    }
    if (!roleState[propertyId]) {
      return HttpResponse.json(
        { error: "Property not found", code: 404 },
        { status: 404 },
      );
    }
    roleState[propertyId] = "Manager";
    return HttpResponse.json({ message: "Role upgraded to Manager." });
  }),
];
