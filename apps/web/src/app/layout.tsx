import type { Metadata } from "next";
import "./globals.css";
import "./dashboard.css";
import "./modules.css";
import "./maqueta/maqueta.css";
import "./public.css";
import "./checkout.css";
import "./demo-enhancements.css";

export const metadata: Metadata = {
  title: "VetCloud | Gestión veterinaria",
  description: "Plataforma veterinaria segura y multi-tenant.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-PE"><body>{children}</body></html>;
}
