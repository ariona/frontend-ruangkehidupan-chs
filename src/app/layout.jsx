import { Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/bottom-nav";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "Catatan Harian – Ruangkehidupan.id",
  description: "Catatan Harian menjadi lebih baik by RuangKehidupan.id",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="max-w-[640px] mx-auto min-h-[100dvh] flex flex-col bg-slate-50 relative md:border-x">
          {children}
        </div>
      </body>
    </html>
  );
}
