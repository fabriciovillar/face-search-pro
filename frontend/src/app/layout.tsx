import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Face Search Pro",
  description: "Plataforma profesional de búsqueda e identificación de rostros.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
