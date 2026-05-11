import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Registro-Datacenter",
  description: "Registro de ingreso al datacenter de Dromos Pavimentos S.A.S",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
