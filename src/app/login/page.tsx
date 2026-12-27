import type { Metadata } from "next";
import { Login } from "@/components/login";

export const metadata: Metadata = {
  title: "Entrar — Balca",
  description: "Acesso demonstrável ao Admin da L&E e ao painel da loja.",
};

export default function LoginPage() {
  return <Login />;
}
