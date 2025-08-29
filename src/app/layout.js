import "./globals.css";

export const metadata = {
  title: "Alpha-X Pro",
  description: "3D Product Showcase built with Next.js 15, Three.js, and Tailwind CSS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-gray-100">{children}</body>
    </html>
  );
}
