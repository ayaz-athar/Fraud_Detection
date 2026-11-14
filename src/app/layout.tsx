import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Fraud Shield - Real-Time Credit Card Fraud Detection",
  description: "Production Machine Learning inference engine detecting fraudulent transactions with tuned precision-recall thresholds.",
  keywords: ["fraud detection", "credit card", "machine learning", "scikit-learn", "fintech", "ai", "security"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-[#0b0f19] text-gray-100 selection:bg-indigo-500 selection:text-white">
        {children}
      </body>
    </html>
  );
}
