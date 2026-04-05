import { query, queryOne } from "@/lib/db";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const customerId = cookieStore.get("customer_id")?.value;
  if (!customerId) redirect("/select-customer");

  const customer = await queryOne(
    "SELECT * FROM customers WHERE customer_id = ?",
    [customerId]
  );

  const stats = await queryOne(
    `SELECT COUNT(*) AS total_orders, ROUND(SUM(order_total),2) AS total_spend
     FROM orders WHERE customer_id = ?`,
    [customerId]
  );

  const recentOrders = await query(
    `SELECT o.order_id, o.order_datetime, o.order_total,
            CASE WHEN s.shipment_id IS NOT NULL THEN 'Yes' ELSE 'No' END AS shipped
     FROM orders o
     LEFT JOIN shipments s ON s.order_id = o.order_id
     WHERE o.customer_id = ?
     ORDER BY o.order_datetime DESC
     LIMIT 5`,
    [customerId]
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Dashboard</h1>
      <p className="text-gray-500 mb-6 text-sm">{customer?.email}</p>

      <div className="grid grid-cols-2 gap-4 mb-8 max-w-sm">
        <div className="bg-white border rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-indigo-600">{stats?.total_orders}</div>
          <div className="text-sm text-gray-500">Total Orders</div>
        </div>
        <div className="bg-white border rounded-lg p-4 text-center">
          <div className="text-3xl font-bold text-emerald-600">${Number(stats?.total_spend ?? 0).toFixed(2)}</div>
          <div className="text-sm text-gray-500">Total Spend</div>
        </div>
      </div>

      <h2 className="text-lg font-semibold mb-3">Recent Orders</h2>
      <table className="w-full text-sm border-collapse bg-white rounded-lg overflow-hidden shadow-sm">
        <thead className="bg-gray-100 text-gray-600">
          <tr>
            <th className="px-4 py-2 text-left">Order ID</th>
            <th className="px-4 py-2 text-left">Date</th>
            <th className="px-4 py-2 text-right">Total</th>
            <th className="px-4 py-2 text-center">Shipped</th>
          </tr>
        </thead>
        <tbody>
          {recentOrders.map((o) => (
            <tr key={o.order_id} className="border-t hover:bg-gray-50">
              <td className="px-4 py-2">
                <Link href={`/orders/${o.order_id}`} className="text-indigo-600 hover:underline">
                  #{o.order_id}
                </Link>
              </td>
              <td className="px-4 py-2">{String(o.order_datetime ?? "").slice(0, 16)}</td>
              <td className="px-4 py-2 text-right">${Number(o.order_total ?? 0).toFixed(2)}</td>
              <td className="px-4 py-2 text-center">{o.shipped}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 flex gap-3">
        <Link href="/place-order" className="bg-indigo-600 text-white rounded px-4 py-2 text-sm hover:bg-indigo-700">
          Place New Order
        </Link>
        <Link href="/orders" className="bg-gray-200 text-gray-700 rounded px-4 py-2 text-sm hover:bg-gray-300">
          All Orders
        </Link>
      </div>
    </div>
  );
}
