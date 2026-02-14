import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "気に入り物件マッピングアプリ",
  description: "気に入った物件を地図上に登録・管理するアプリ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}
