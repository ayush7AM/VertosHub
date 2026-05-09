import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VertosHub — LPU Peer Mentoring Platform",
  description:
    "Connect with seniors, batchmates, and peers at LPU. Get course guidance, subject help, project assistance, and more from verified LPU students.",
  keywords: [
    "LPU",
    "peer mentoring",
    "course guidance",
    "student help",
    "VertosHub",
    "Lovely Professional University",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
