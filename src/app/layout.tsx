import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Darts WM Live 2026/27 · Ally Pally Match Center & 128er Turnierbaum",
  description:
    "Live-Match-Center, ausführliche Spielstatistiken, Spielplan und interaktiver 128er-Turnierbaum für die PDC World Darts Championship 2026/27 im Alexandra Palace, London.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="de"
      className={`${jakarta.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#070A0D] text-[#F1F5F9] font-sans selection:bg-[#00C853]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
