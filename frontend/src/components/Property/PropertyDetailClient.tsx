"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";

import {
  Property,
  STATUS_COLORS,
  STATUS_LABELS,
  deleteProperty,
} from "@/lib/api";
import ImageUploader from "./ImageUploader";
import PropertyForm from "./PropertyForm";

interface Props {
  property: Property;
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className="mt-1 text-gray-900 text-sm">{value}</dd>
    </div>
  );
}

function FormattedDate({ isoString }: { isoString: string }) {
  const fallback = isoString.replace("T", " ").substring(0, 19);
  const [text, setText] = useState(fallback);
  useEffect(() => {
    setText(new Date(isoString).toLocaleString("ja-JP"));
  }, [isoString]);
  return <>{text}</>;
}

export default function PropertyDetailClient({
  property: initialProperty,
}: Props) {
  const router = useRouter();
  const [property, setProperty] = useState(initialProperty);
  const [editing, setEditing] = useState(false);

  const statusColor = STATUS_COLORS[property.status];
  const statusLabel = STATUS_LABELS[property.status];

  async function handleDelete() {
    if (!confirm("この物件を削除しますか？\n画像も含めてすべて削除されます。")) return;
    try {
      await deleteProperty(property.id);
      router.push("/");
    } catch {
      alert("削除に失敗しました。");
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => router.push("/")}
            className="flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium shrink-0"
          >
            ← 地図に戻る
          </button>
          <h1 className="text-base font-bold text-gray-900 flex-1 truncate">
            {property.name}
          </h1>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={() => setEditing(true)}
              className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              編集
            </button>
            <button
              onClick={handleDelete}
              className="px-3 py-1.5 text-sm bg-red-50 text-red-600 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
            >
              削除
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* ステータスバッジ */}
        <div>
          <span
            className="inline-flex items-center px-3 py-1 rounded-full text-white text-sm font-medium"
            style={{ backgroundColor: statusColor }}
          >
            {statusLabel}
          </span>
        </div>

        {/* 基本情報 */}
        <section className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-4">基本情報</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DetailRow label="住所" value={property.address} />
            <DetailRow
              label="緯度 / 経度"
              value={`${property.latitude} / ${property.longitude}`}
            />
            <DetailRow
              label="賃料"
              value={
                property.rent != null
                  ? `${property.rent.toLocaleString("ja-JP")} 円`
                  : "—"
              }
            />
            <DetailRow label="間取り" value={property.layout ?? "—"} />
            <DetailRow
              label="広さ"
              value={property.area_sqm != null ? `${property.area_sqm} ㎡` : "—"}
            />
            {property.url ? (
              <div className="sm:col-span-2">
                <dt className="text-sm text-gray-500">参照URL</dt>
                <dd className="mt-1">
                  <a
                    href={property.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm break-all"
                  >
                    {property.url}
                  </a>
                </dd>
              </div>
            ) : (
              <DetailRow label="参照URL" value="—" />
            )}
            <DetailRow
              label="登録日時"
              value={<FormattedDate isoString={property.created_at} />}
            />
            <DetailRow
              label="更新日時"
              value={<FormattedDate isoString={property.updated_at} />}
            />
          </dl>
        </section>

        {/* メモ */}
        <section className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-3">メモ</h2>
          {property.memo ? (
            <div className="prose prose-sm max-w-none text-gray-700">
              <ReactMarkdown>{property.memo}</ReactMarkdown>
            </div>
          ) : (
            <p className="text-sm text-gray-400">メモはありません。</p>
          )}
        </section>

        {/* 画像 */}
        <section className="bg-white rounded-xl shadow-sm p-6">
          <h2 className="text-base font-semibold text-gray-900 mb-3">
            画像（{property.images.length} 枚）
          </h2>
          <ImageUploader
            propertyId={property.id}
            images={property.images}
            onImagesChange={(images) => setProperty((p) => ({ ...p, images }))}
          />
        </section>
      </main>

      {/* 編集モーダル */}
      {editing && (
        <PropertyForm
          property={property}
          onSuccess={(updated) => {
            setProperty(updated);
            setEditing(false);
          }}
          onClose={() => setEditing(false)}
        />
      )}
    </div>
  );
}
