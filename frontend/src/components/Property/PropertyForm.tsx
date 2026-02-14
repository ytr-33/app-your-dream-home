"use client";

import { useState } from "react";

import {
  Property,
  PropertyCreate,
  PropertyUpdate,
  STATUS_LABELS,
  createProperty,
  geocodeAddress,
  updateProperty,
} from "@/lib/api";

interface PropertyFormProps {
  initialLat?: number;
  initialLng?: number;
  property?: Property;
  onSuccess: (property: Property) => void;
  onClose: () => void;
}

export default function PropertyForm({
  initialLat,
  initialLng,
  property,
  onSuccess,
  onClose,
}: PropertyFormProps) {
  const [form, setForm] = useState({
    name: property?.name ?? "",
    address: property?.address ?? "",
    latitude: property ? String(property.latitude) : String(initialLat ?? 35.6812),
    longitude: property ? String(property.longitude) : String(initialLng ?? 139.7671),
    rent: property?.rent != null ? String(property.rent) : "",
    layout: property?.layout ?? "",
    area_sqm: property?.area_sqm != null ? String(property.area_sqm) : "",
    url: property?.url ?? "",
    status: property?.status ?? "checking",
    memo: property?.memo ?? "",
  });
  const [geocoding, setGeocoding] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleGeocode() {
    if (!form.address.trim()) return;
    setGeocoding(true);
    setError(null);
    try {
      const result = await geocodeAddress(form.address);
      setForm((f) => ({
        ...f,
        latitude: String(result.latitude),
        longitude: String(result.longitude),
      }));
    } catch {
      setError("住所の座標取得に失敗しました。住所を確認してください。");
    } finally {
      setGeocoding(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    if (!form.name.trim()) {
      setError("物件名を入力してください。");
      setSubmitting(false);
      return;
    }
    if (!form.address.trim()) {
      setError("住所を入力してください。");
      setSubmitting(false);
      return;
    }

    const payload = {
      name: form.name.trim(),
      address: form.address.trim(),
      latitude: Number(form.latitude),
      longitude: Number(form.longitude),
      rent: form.rent ? Number(form.rent) : null,
      layout: form.layout.trim() || null,
      area_sqm: form.area_sqm ? Number(form.area_sqm) : null,
      url: form.url.trim() || null,
      status: form.status as Property["status"],
      memo: form.memo.trim() || null,
    };

    try {
      let result: Property;
      if (property) {
        result = await updateProperty(property.id, payload as PropertyUpdate);
      } else {
        result = await createProperty(payload as PropertyCreate);
      }
      onSuccess(result);
    } catch {
      setError("保存に失敗しました。もう一度お試しください。");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[1000] p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-gray-900">
              {property ? "物件を編集" : "物件を登録"}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
              aria-label="閉じる"
            >
              ×
            </button>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 物件名 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                物件名 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="例: 代々木マンション"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* 住所 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                住所 <span className="text-red-500">*</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="例: 東京都渋谷区代々木1-1-1"
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <button
                  type="button"
                  onClick={handleGeocode}
                  disabled={geocoding || !form.address.trim()}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 border border-gray-300 rounded-lg text-sm whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {geocoding ? "取得中..." : "座標を取得"}
                </button>
              </div>
            </div>

            {/* 緯度・経度 */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  緯度
                </label>
                <input
                  type="number"
                  name="latitude"
                  value={form.latitude}
                  onChange={handleChange}
                  step="any"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  経度
                </label>
                <input
                  type="number"
                  name="longitude"
                  value={form.longitude}
                  onChange={handleChange}
                  step="any"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* 賃料・間取り・広さ */}
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  賃料（円）
                </label>
                <input
                  type="number"
                  name="rent"
                  value={form.rent}
                  onChange={handleChange}
                  placeholder="例: 80000"
                  min="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  間取り
                </label>
                <input
                  type="text"
                  name="layout"
                  value={form.layout}
                  onChange={handleChange}
                  placeholder="例: 1LDK"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  広さ（㎡）
                </label>
                <input
                  type="number"
                  name="area_sqm"
                  value={form.area_sqm}
                  onChange={handleChange}
                  placeholder="例: 45.5"
                  step="0.01"
                  min="0"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* URL */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                参照URL
              </label>
              <input
                type="url"
                name="url"
                value={form.url}
                onChange={handleChange}
                placeholder="https://..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* ステータス */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ステータス
              </label>
              <select
                name="status"
                value={form.status}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {(
                  ["checking", "candidate", "excluded"] as Property["status"][]
                ).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>

            {/* メモ */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                メモ（Markdown対応）
              </label>
              <textarea
                name="memo"
                value={form.memo}
                onChange={handleChange}
                rows={4}
                placeholder="物件の特徴・メモなどを自由に記入..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-vertical"
              />
            </div>

            {/* ボタン */}
            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 font-medium text-sm transition-colors"
              >
                {submitting ? "保存中..." : "保存"}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 border border-gray-300 py-2 rounded-lg hover:bg-gray-50 font-medium text-sm transition-colors"
              >
                キャンセル
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
