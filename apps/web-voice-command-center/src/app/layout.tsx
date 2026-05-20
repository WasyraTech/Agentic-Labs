import { VetaProviders } from "@/components/veta-providers";
import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Orbitron, Rajdhani } from "next/font/google";
import "./globals.css";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  display: "swap",
  weight: ["500", "600", "700"],
});

const rajdhani = Rajdhani({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "F.R.I.D.A.Y. — Lab 02 · Agentic Labs",
  description: "Centro de mando por voz. Asistente táctico en español.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#06080c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-theme="dark"
      data-preset="linear"
      className={`${orbitron.variable} ${rajdhani.variable} ${mono.variable} antialiased`}
    >
      <body className="min-h-dvh antialiased">
        <VetaProviders>{children}</VetaProviders>
      </body>
    </html>
  );
}
