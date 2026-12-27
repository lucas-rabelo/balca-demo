import type { Metadata } from "next";
import { Inter, Sora } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";
import { BalcaProvider } from "@/lib/store";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const sora = Sora({ subsets: ["latin"], variable: "--font-sora", weight: ["600", "700", "800"] });

export const metadata: Metadata = {
  title: "Balca — Seu balcão no celular do cliente",
  description:
    "Catálogo online com pedidos formatados no WhatsApp para restaurantes e lojas. Teste a demonstração interativa.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} ${sora.variable}`}>
      <body><BalcaProvider>{children}</BalcaProvider></body>
    </html>
  );
}
