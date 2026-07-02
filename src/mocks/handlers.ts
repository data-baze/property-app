import { http, HttpResponse, delay } from "msw";
import { SEED_PROPERTIES, SEED_ROLES, ITEMS_PER_PAGE } from "@/utils/data";
import { Role } from "@/types";
import type {
  PaginatedResponseWire,
  PropertyWire,
  RoleResponseWire,
  ActionResponseWire,
} from "@/types";

const roles = { ...SEED_ROLES };

export const handlers = [
  http.get("*/api/properties", async ({ request }) => {
    await delay(300);

    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") ?? "1", 10);
    const perPage = parseInt(
      url.searchParams.get("per_page") ?? String(ITEMS_PER_PAGE),
      10
    );

    const start = (page - 1) * perPage;
    const end = start + perPage;
    const paginatedData = SEED_PROPERTIES.slice(start, end);

    const response: PaginatedResponseWire<PropertyWire> = {
      data: paginatedData,
      page,
      per_page: perPage,
      total: SEED_PROPERTIES.length,
      total_pages: Math.ceil(SEED_PROPERTIES.length / perPage),
    };

    return HttpResponse.json(response);
  }),

  http.get("*/api/properties/:id/role", async ({ params }) => {
    await delay(200);

    const { id } = params;
    const propertyId = Array.isArray(id) ? id[0]! : id;
    const role = roles[propertyId];

    if (!role) {
      return HttpResponse.json(
        { message: "Property not found" },
        { status: 404 }
      );
    }

    const response: RoleResponseWire = {
      role,
      property_id: propertyId,
    };

    return HttpResponse.json(response);
  }),

  http.post("*/api/action", async ({ request }) => {
    await delay(200);

    const propertyId = request.headers.get("X-Property-ID");

    if (!propertyId) {
      return HttpResponse.json(
        { message: "Missing X-Property-ID header" },
        { status: 400 }
      );
    }

    const role = roles[propertyId];

    if (role !== Role.Manager) {
      return HttpResponse.json(
        { message: "Forbidden: insufficient permissions" },
        { status: 403 }
      );
    }

    const response: ActionResponseWire = {
      success: true,
      message: "Action completed successfully",
    };

    return HttpResponse.json(response);
  }),

  http.post("*/api/dev/downgrade", async ({ request }) => {
    await delay(100);

    const propertyId = request.headers.get("X-Property-ID");

    if (!propertyId) {
      return HttpResponse.json(
        { message: "Missing X-Property-ID header" },
        { status: 400 }
      );
    }

    if (!roles[propertyId]) {
      return HttpResponse.json(
        { message: "Property not found" },
        { status: 404 }
      );
    }

    roles[propertyId] = Role.Tenant;

    return HttpResponse.json({
      success: true,
      message: `Role for ${propertyId} downgraded to tenant`,
      new_role: Role.Tenant,
    });
  }),
];

export function resetMockRoles() {
  Object.assign(roles, SEED_ROLES);
}
