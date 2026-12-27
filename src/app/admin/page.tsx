import type { Metadata } from "next";
import { Admin } from "@/components/admin";

export const metadata: Metadata = {
  title: "Painel — Balca",
  description: "Área administrativa demonstrável do Balca: Admin da L&E e painel da loja.",
};

export default function AdminPage() {
  return <Admin />;
}
