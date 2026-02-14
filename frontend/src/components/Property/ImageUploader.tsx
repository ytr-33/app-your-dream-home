"use client";

import { useCallback, useRef, useState } from "react";

import { PropertyImage, deleteImage, getImageUrl, uploadImages } from "@/lib/api";

interface ImageUploaderProps {
  propertyId: string;
  images: PropertyImage[];
  onImagesChange: (images: PropertyImage[]) => void;
}

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGES = 10;

export default function ImageUploader({
  propertyId,
  images,
  onImagesChange,
}: ImageUploaderProps) {
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFiles = useCallback(
    async (files: File[]) => {
      const validFiles = files.filter((f) => ALLOWED_TYPES.includes(f.type));
      if (validFiles.length === 0) {
        alert("PNG、JPG、WEBP形式の画像を選択してください。");
        return;
      }
      if (images.length + validFiles.length > MAX_IMAGES) {
        alert(`画像は最大${MAX_IMAGES}枚まで登録できます。`);
        return;
      }
      setUploading(true);
      try {
        const updated = await uploadImages(propertyId, validFiles);
        onImagesChange(updated.images);
      } catch {
        alert("アップロードに失敗しました。もう一度お試しください。");
      } finally {
        setUploading(false);
      }
    },
    [propertyId, images.length, onImagesChange]
  );

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const files = Array.from(e.dataTransfer.files);
      await handleFiles(files);
    },
    [handleFiles]
  );

  const handleInputChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      await handleFiles(files);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [handleFiles]
  );

  async function handleDelete(imageId: string) {
    if (!confirm("この画像を削除しますか？")) return;
    try {
      await deleteImage(imageId);
      onImagesChange(images.filter((i) => i.id !== imageId));
    } catch {
      alert("削除に失敗しました。");
    }
  }

  return (
    <div className="space-y-4">
      {/* ドロップゾーン */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors
          ${dragging
            ? "border-blue-500 bg-blue-50"
            : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"
          }
          ${uploading ? "opacity-50 pointer-events-none" : ""}
        `}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={handleInputChange}
        />
        <div className="text-gray-500 text-sm">
          {uploading ? (
            <span>アップロード中...</span>
          ) : (
            <>
              <p className="font-medium text-gray-700 mb-1">
                画像をここにドラッグ&ドロップ
              </p>
              <p>またはクリックして選択</p>
              <p className="mt-2 text-xs text-gray-400">
                PNG / JPG / WEBP・最大10MB・最大{MAX_IMAGES}枚
              </p>
              <p className="text-xs text-gray-400">
                現在 {images.length} / {MAX_IMAGES} 枚
              </p>
            </>
          )}
        </div>
      </div>

      {/* 画像グリッド */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((img) => (
            <div key={img.id} className="relative group">
              <img
                src={getImageUrl(img.file_name)}
                alt={img.original_name}
                className="w-full h-32 object-cover rounded-lg border border-gray-200"
              />
              <button
                onClick={() => handleDelete(img.id)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6
                  flex items-center justify-center text-xs opacity-0 group-hover:opacity-100
                  transition-opacity hover:bg-red-600"
                aria-label="画像を削除"
              >
                ×
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-xs
                px-2 py-1 rounded-b-lg truncate opacity-0 group-hover:opacity-100 transition-opacity">
                {img.original_name}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
