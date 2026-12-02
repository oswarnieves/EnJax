import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { UserNav } from "@/components/user-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Mi Plan Jax · En Jacksonville", template: "%s · Mi Plan Jax" },
  description:
    "Convierte tu idea en un plan de negocio claro, en español y pensado para Jacksonville. Una herramienta de En Jacksonville para emprendedores.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className="min-h-screen">
        <header className="no-print border-b border-navy/10 bg-white/80 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-navy text-lg font-black text-gold">
                J
              </span>
              <span className="leading-tight">
                <span className="block text-base font-extrabold text-navy">Mi Plan Jax</span>
                <span className="block text-xs text-muted">por En Jacksonville</span>
              </span>
            </Link>
            <Suspense fallback={<div className="h-9 w-24" />}>
              <UserNav />
            </Suspense>
          </div>
        </header>
        <main>{children}</main>
        <footer className="no-print mt-20 border-t border-navy/10 py-8 text-center text-sm text-muted">
          Hecho con 💛 por{" "}
          <a href="https://enjacksonville.com" className="font-semibold text-navy hover:underline">
            En Jacksonville
          </a>{" "}
          · Vive Tu Ciudad Jax
        </footer>
      </body>
    </html>
  );
}
