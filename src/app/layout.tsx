import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Gestión de Productos — CRUD",
  description: "Aplicación CRUD para gestionar productos. Desarrollado con Next.js, TypeScript, Tailwind CSS y Prisma.",
  keywords: ["Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "React", "Prisma", "CRUD"],
  openGraph: {
    title: "Gestión de Productos — CRUD",
    description: "Aplicación CRUD para gestionar productos. Desarrollado con Next.js, TypeScript, Tailwind CSS y Prisma.",
    siteName: "Gestión de Productos",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
