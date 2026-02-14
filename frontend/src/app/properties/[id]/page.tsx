export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";

import { fetchProperty } from "@/lib/api";
import PropertyDetailClient from "@/components/Property/PropertyDetailClient";

interface Props {
  params: { id: string };
}

export default async function PropertyDetailPage({ params }: Props) {
  try {
    const property = await fetchProperty(params.id);
    return <PropertyDetailClient property={property} />;
  } catch {
    notFound();
  }
}
