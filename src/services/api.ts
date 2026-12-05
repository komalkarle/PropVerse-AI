// Frontend service layer. All UI talks to these functions only.
// Each function currently resolves mock data; swap the body for a real
// fetch(`${API_BASE_URL}/...`) once the backend is ready.
import { queryOptions } from "@tanstack/react-query";
import { seedProperties, type Property } from "@/data/properties";
import {
  mockPropGenius,
  mockPropWire,
  type PropGeniusResult,
  type PropWireResult,
} from "@/data/analysis";

export const API_BASE_URL = import.meta.env["VITE_API_BASE_URL"] ?? "";

export type AccountRole = "buyer" | "owner";
export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: AccountRole;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function readAuthUser(value: unknown): AuthUser {
  if (
    !isRecord(value) ||
    typeof value["id"] !== "number" ||
    typeof value["name"] !== "string" ||
    typeof value["email"] !== "string" ||
    (value["role"] !== "buyer" && value["role"] !== "owner")
  ) {
    throw new Error("The server returned an invalid account response.");
  }
  return {
    id: value["id"],
    name: value["name"],
    email: value["email"],
    role: value["role"],
  };
}

async function authResponseError(response: Response): Promise<Error> {
  if ([502, 503, 504].includes(response.status)) {
    return new Error(
      "Authentication service is unavailable. Start it with `cd backend` and `npm run dev`.",
    );
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      const payload: unknown = await response.json();
      if (isRecord(payload) && typeof payload["error"] === "string") {
        return new Error(payload["error"]);
      }
    } catch {
      return new Error("The server returned an invalid response.");
    }
  }
  return new Error(`Authentication request failed (${response.status}).`);
}

async function readAuthResponse(
  response: Response,
  allowSignedOut = false,
): Promise<AuthUser | null> {
  if (!response.ok) {
    if (allowSignedOut && response.status === 401) return null;
    throw await authResponseError(response);
  }
  if (!(response.headers.get("content-type") ?? "").includes("application/json")) {
    throw new Error("The server returned an invalid response.");
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }
  if (!isRecord(payload)) throw new Error("The server returned an invalid account response.");
  return readAuthUser(payload["user"]);
}

async function authRequest(
  path: "register" | "login",
  body: Record<string, string>,
): Promise<AuthUser> {
  const response = await fetch(`${API_BASE_URL}/api/auth/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });
  const user = await readAuthResponse(response);
  if (!user) throw new Error("Authentication did not return a user.");
  return user;
}

export function registerAccount(input: {
  name: string;
  email: string;
  password: string;
  role: AccountRole;
}): Promise<AuthUser> {
  return authRequest("register", input);
}

export function loginAccount(input: { email: string; password: string }): Promise<AuthUser> {
  return authRequest("login", input);
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    credentials: "include",
  });
  return readAuthResponse(response, true);
}

export async function logoutAccount(): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
  if (!response.ok) throw await authResponseError(response);
}

function readWishlistIds(payload: unknown): string[] {
  if (
    !isRecord(payload) ||
    !Array.isArray(payload["propertyIds"]) ||
    !payload["propertyIds"].every((id) => typeof id === "string")
  ) {
    throw new Error("The server returned an invalid wishlist response.");
  }
  return payload["propertyIds"];
}

export async function getWishlist(): Promise<string[]> {
  const response = await fetch(`${API_BASE_URL}/api/wishlist`, {
    credentials: "include",
  });
  if (response.status === 401) return [];
  if (!response.ok) throw await authResponseError(response);

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The server returned an invalid wishlist response.");
  }
  return readWishlistIds(payload);
}

async function updateWishlist(propertyId: string, method: "POST" | "DELETE"): Promise<string[]> {
  const response = await fetch(`${API_BASE_URL}/api/wishlist/${encodeURIComponent(propertyId)}`, {
    method,
    credentials: "include",
  });
  if (!response.ok) throw await authResponseError(response);

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    throw new Error("The server returned an invalid wishlist response.");
  }
  return readWishlistIds(payload);
}

export function addToWishlist(propertyId: string): Promise<string[]> {
  return updateWishlist(propertyId, "POST");
}

export function removeFromWishlist(propertyId: string): Promise<string[]> {
  return updateWishlist(propertyId, "DELETE");
}

export const authUserQuery = () =>
  queryOptions({
    queryKey: ["auth", "user"],
    queryFn: getCurrentUser,
    retry: false,
  });

export const wishlistQuery = () =>
  queryOptions({
    queryKey: ["wishlist"],
    queryFn: getWishlist,
    retry: false,
  });

let store: Property[] = [...seedProperties];
const delay = (ms = 150) => new Promise((r) => setTimeout(r, ms));

export async function getProperties(): Promise<Property[]> {
  await delay();
  return [...store];
}

export async function getPropertyById(id: string): Promise<Property | null> {
  await delay();
  return store.find((p) => p.id === id) ?? null;
}

export async function analyzePropGenius(propertyId: string): Promise<PropGeniusResult | null> {
  await delay();
  const p = store.find((x) => x.id === propertyId);
  return p ? mockPropGenius(p) : null;
}

export async function analyzePropWire(propertyId: string): Promise<PropWireResult | null> {
  await delay();
  const p = store.find((x) => x.id === propertyId);
  return p ? mockPropWire(p) : null;
}

export type PropertyInput = Omit<Property, "id">;

export async function createProperty(data: PropertyInput): Promise<Property> {
  await delay();
  const created: Property = { ...data, id: `pv-${Date.now()}`, status: "Pending", views: 0 };
  store = [created, ...store];
  return created;
}

export async function updateProperty(
  id: string,
  data: Partial<PropertyInput>,
): Promise<Property | null> {
  await delay();
  store = store.map((p) => (p.id === id ? { ...p, ...data } : p));
  return store.find((p) => p.id === id) ?? null;
}

export async function deleteProperty(id: string): Promise<void> {
  await delay();
  store = store.filter((p) => p.id !== id);
}

// Query options shared by routes (loader + component).
export const propertiesQuery = () =>
  queryOptions({ queryKey: ["properties"], queryFn: getProperties });
export const propertyQuery = (id: string) =>
  queryOptions({ queryKey: ["property", id], queryFn: () => getPropertyById(id) });
export const propGeniusQuery = (id: string) =>
  queryOptions({ queryKey: ["propgenius", id], queryFn: () => analyzePropGenius(id) });
export const propWireQuery = (id: string) =>
  queryOptions({ queryKey: ["propwire", id], queryFn: () => analyzePropWire(id) });
