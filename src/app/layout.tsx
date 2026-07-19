import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "FIRE Calculator | Premium",
  description: "Advanced Financial Independence & Retire Early Calculator",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav>
          <div className="nav-brand gradient-text">FIRE Calc</div>
          <div>
            <button style={{ padding: "8px 16px", fontSize: "0.9rem" }}>Login</button>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
