import type { Metadata } from "next";
import { Suspense } from "react";
import {
  Bricolage_Grotesque,
  IBM_Plex_Mono,
  IBM_Plex_Sans,
} from "next/font/google";
import "./globals.css";
import { ProverProvider } from "@/components/prover-provider";
import { AppHeader } from "@/components/app-header";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-bricolage",
});

const ibmSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-sans",
});

const ibmMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-mono",
});

export const metadata: Metadata = {
  title: "Prover | Pedís lo que buscás, te responden quienes tienen stock",
  description:
    "Mercado inverso en vivo: publicás tu búsqueda, llega a proveedores verificados con stock real, negociás por chat y sellás el acuerdo en la misma app.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-AR"
      className={`${bricolage.variable} ${ibmSans.variable} ${ibmMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-ink">
        <ProverProvider>
          <Suspense fallback={<div className="h-[61px] border-b border-line bg-card" />}>
            <AppHeader />
          </Suspense>
          <div className="flex-1">{children}</div>
        </ProverProvider>
      </body>
    </html>
  );
}
