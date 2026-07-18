import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BentoVerse | Spatial OS for Prediction Markets",
  description: "A living 3D WebGL universe for navigating, analyzing, and placing predictions on-chain via the Bento Protocol SDK.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark select-none">
      <body className="h-full w-full overflow-hidden bg-[#020205] text-slate-100">
        {children}
      </body>
    </html>
  );
}
