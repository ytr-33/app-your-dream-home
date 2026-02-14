export const dynamic = "force-dynamic";

import nextDynamic from "next/dynamic";

// Leaflet は SSR 非対応のため、マップ画面全体をクライアントサイドのみで描画
const MapPageClient = nextDynamic(
  () => import("@/components/MapPageClient"),
  {
    ssr: false,
    loading: () => (
      <div className="h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">地図を読み込んでいます...</p>
      </div>
    ),
  }
);

export default function HomePage() {
  return <MapPageClient />;
}
