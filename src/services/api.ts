// Frontend service layer. All UI talks to these functions only.
// Each function currently resolves mock data; swap the body for a real
// fetch(`${API_BASE_URL}/...`) once the backend is ready.
import { queryOptions } from "@tanstack/react-query";
import { seedProperties, type Property } from "@/data/properties";
import { mockPropGenius, mockPropWire, type PropGeniusResult, type PropWireResult } from "@/data/analysis";

export const API_BASE_URL = import.meta.env["VITE_API_BASE_URL"] ?? "";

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

export async function updateProperty(id: string, data: Partial<PropertyInput>): Promise<Property | null> {
  await delay();
  store = store.map((p) => (p.id === id ? { ...p, ...data } : p));
  return store.find((p) => p.id === id) ?? null;
}

export async function deleteProperty(id: string): Promise<void> {
  await delay();
  store = store.filter((p) => p.id !== id);
}

// Query options shared by routes (loader + component).
export const propertiesQuery = () => queryOptions({ queryKey: ["properties"], queryFn: getProperties });
export const propertyQuery = (id: string) => queryOptions({ queryKey: ["property", id], queryFn: () => getPropertyById(id) });
export const propGeniusQuery = (id: string) => queryOptions({ queryKey: ["propgenius", id], queryFn: () => analyzePropGenius(id) });
export const propWireQuery = (id: string) => queryOptions({ queryKey: ["propwire", id], queryFn: () => analyzePropWire(id) });
