import type { PropertyWire } from "@/types";
import { Role } from "@/types";

export const AUTH_TOKEN = "opaque-token-abc123";

export const ITEMS_PER_PAGE = 10;

interface PropertySeed {
  properties: PropertyWire[];
  roles: Record<string, Role>;
}

function generateProperties(count: number): PropertySeed {
  const properties: PropertyWire[] = [];
  const roles: Record<string, Role> = {};

  const streetNames = [
    "Oak Avenue",
    "Maple Drive",
    "Cedar Lane",
    "Pine Street",
    "Elm Court",
    "Birch Way",
    "Willow Boulevard",
    "Ash Road",
    "Spruce Circle",
    "Walnut Place",
    "Cherry Hill",
    "Poplar Terrace",
    "Cypress Path",
    "Hazel Row",
    "Linden Square",
    "Beech Park",
    "Juniper Close",
    "Magnolia Way",
    "Alder Crescent",
    "Redwood Drive",
    "Ivory Lane",
    "Sycamore Street",
  ];

  for (let i = 1; i <= count; i++) {
    const id = `prop-${String(i).padStart(3, "0")}`;
    const street = streetNames[(i - 1) % streetNames.length]!;
    properties.push({
      id,
      name: `${street} Residences`,
      address: `${i * 100} ${street}, City ${Math.ceil(i / 5)}`,
      unit_count: 10 + (i % 20),
    });
    roles[id] = i % 2 !== 0 ? Role.Manager : Role.Tenant;
  }

  return { properties, roles };
}

const seed = generateProperties(22);

export const SEED_PROPERTIES = seed.properties;
export const SEED_ROLES: Record<string, Role> = { ...seed.roles };
