const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface PropertyImage {
  id: string;
  file_name: string;
  original_name: string;
  file_size: number;
  mime_type: string;
  sort_order: number;
  created_at: string;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  rent: number | null;
  layout: string | null;
  area_sqm: number | null;
  url: string | null;
  status: "checking" | "candidate" | "excluded";
  memo: string | null;
  created_at: string;
  updated_at: string;
  images: PropertyImage[];
}

export type PropertyCreate = Omit<
  Property,
  "id" | "created_at" | "updated_at" | "images"
>;
export type PropertyUpdate = Partial<PropertyCreate>;

export const STATUS_LABELS: Record<Property["status"], string> = {
  checking: "検討中",
  candidate: "候補",
  excluded: "除外",
};

export const STATUS_COLORS: Record<Property["status"], string> = {
  checking: "#3B82F6",
  candidate: "#22C55E",
  excluded: "#9CA3AF",
};

export function getImageUrl(fileName: string): string {
  return `${API_BASE}/uploads/${fileName}`;
}

export async function fetchProperties(status?: string): Promise<Property[]> {
  const url = new URL(`${API_BASE}/api/properties`);
  if (status) url.searchParams.set("status", status);
  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch properties");
  return res.json();
}

export async function fetchProperty(id: string): Promise<Property> {
  const res = await fetch(`${API_BASE}/api/properties/${id}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Property not found");
  return res.json();
}

export async function createProperty(data: PropertyCreate): Promise<Property> {
  const res = await fetch(`${API_BASE}/api/properties`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to create property");
  return res.json();
}

export async function updateProperty(
  id: string,
  data: PropertyUpdate
): Promise<Property> {
  const res = await fetch(`${API_BASE}/api/properties/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error("Failed to update property");
  return res.json();
}

export async function deleteProperty(id: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/properties/${id}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete property");
}

export async function uploadImages(
  propertyId: string,
  files: File[]
): Promise<Property> {
  const form = new FormData();
  files.forEach((f) => form.append("files", f));
  const res = await fetch(`${API_BASE}/api/properties/${propertyId}/images`, {
    method: "POST",
    body: form,
  });
  if (!res.ok) throw new Error("Failed to upload images");
  return res.json();
}

export async function deleteImage(imageId: string): Promise<void> {
  const res = await fetch(`${API_BASE}/api/images/${imageId}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error("Failed to delete image");
}

export async function geocodeAddress(address: string): Promise<{
  latitude: number;
  longitude: number;
  display_name: string;
}> {
  const url = new URL(`${API_BASE}/api/geocode`);
  url.searchParams.set("address", address);
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error("Geocoding failed");
  return res.json();
}
