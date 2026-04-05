import "./globals.css";
import Link from "next/link";
import { cookies } from "next/headers";

export const metadata = {
  title: "IS 455 — Shop Deployment",
};

export default async function RootLayout({ children }) {
  const cookieStore = await cookies();
  const customerName = cookieStore.get("customer_name")?.value;

  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 min-h-screen">
        <nav className="bg-indigo-700 text-white px-6 py-3 flex flex-wrap gap-4 items-center">
          <span className="font-bold text-lg mr-4">ShopML</span>
          <Link href="/select-customer" className="hover:underline text-sm">Select Customer</Link>
          <Link href="/dashboard" className="hover:underline text-sm">Dashboard</Link>
          <Link href="/place-order" className="hover:underline text-sm">Place Order</Link>
          <Link href="/orders" className="hover:underline text-sm">Order History</Link>
          <Link href="/warehouse" className="hover:underline text-sm">Priority Queue</Link>
          <Link href="/scoring" className="hover:underline text-sm">Run Scoring</Link>
          {customerName && (
            <span className="ml-auto text-indigo-200 text-sm">
              Customer: <strong className="text-white">{customerName}</strong>
            </span>
          )}
        </nav>
        <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
