import type { Metadata } from "next";
import { Admin } from "@/components/admin";

export const metadata: Metadata = {
  title: "Painel — Balca",
  description: "Redireciona para o painel demonstrável da loja.",
};

export default function AdminPage() {
  return <Admin />;
}
