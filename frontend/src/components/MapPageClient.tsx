"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Property, STATUS_LABELS, fetchProperties } from "@/lib/api";
import PropertyForm from "@/components/Property/PropertyForm";

// Leaflet は SSR 非対応のため動的インポート
const MapView = dynamic(() => import("@/components/Map/MapView"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full flex items-center justify-center bg-gray-100">
      <p className="text-gray-500 text-sm">地図を読み込んでいます...</p>
    </div>
  ),
});

type StatusFilter = Property["status"] | "all";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "すべて" },
  { value: "checking", label: STATUS_LABELS.checking },
  { value: "candidate", label: STATUS_LABELS.candidate },
  { value: "excluded", label: STATUS_LABELS.excluded },
];

export default function MapPageClient() {
  const router = useRouter();
  const [properties, setProperties] = useState<Property[]>([]);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [showForm, setShowForm] = useState(false);
  const [clickedLat, setClickedLat] = useState<number | undefined>();
  const [clickedLng, setClickedLng] = useState<number | undefined>();

  useEffect(() => {
    fetchProperties().then(setProperties).catch(console.error);
  }, []);

  const filtered =
    filter === "all" ? properties : properties.filter((p) => p.status === filter);

  function handleMapClick(lat: number, lng: number) {
    setClickedLat(lat);
    setClickedLng(lng);
    setShowForm(true);
  }

  function handlePinClick(property: Property) {
    router.push(`/properties/${property.id}`);
  }

  function handleOpenForm() {
    setClickedLat(undefined);
    setClickedLng(undefined);
    setShowForm(true);
  }

  function handleFormSuccess(property: Property) {
    setProperties((prev) => {
      const idx = prev.findIndex((p) => p.id === property.id);
      return idx >= 0
        ? prev.map((p) => (p.id === property.id ? property : p))
        : [...prev, property];
    });
    setShowForm(false);
  }

  return (
    <div className="h-screen w-screen relative overflow-hidden">
      {/* ステータスフィルタバー */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[500] flex gap-1 bg-white rounded-full shadow-lg px-2 py-1.5">
        {STATUS_OPTIONS.map(({ value, label }) => (
          <button
            key={value}
            onClick={() => setFilter(value)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors
              ${
                filter === value
                  ? "bg-gray-800 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 物件数バッジ */}
      <div className="absolute top-4 right-4 z-[500] bg-white rounded-full shadow px-3 py-1 text-sm text-gray-600">
        {filtered.length} 件
      </div>

      {/* 地図 */}
      <MapView
        properties={filtered}
        onMapClick={handleMapClick}
        onPinClick={handlePinClick}
      />

      {/* フローティングアクションボタン */}
      <button
        onClick={handleOpenForm}
        className="absolute bottom-8 right-8 z-[500] w-14 h-14 bg-blue-600 hover:bg-blue-700
          text-white rounded-full shadow-lg flex items-center justify-center text-3xl
          transition-colors"
        aria-label="物件を追加"
        title="物件を追加"
      >
        +
      </button>

      {/* 物件登録/編集モーダル */}
      {showForm && (
        <PropertyForm
          initialLat={clickedLat}
          initialLng={clickedLng}
          onSuccess={handleFormSuccess}
          onClose={() => setShowForm(false)}
        />
      )}
    </div>
  );
}
