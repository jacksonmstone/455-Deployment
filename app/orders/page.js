import { query } from "@/lib/db";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function OrdersPage({ searchParams }) {
  const cookieStore = await cookies();
  const customerId = cookieStore.get("customer_id")?.value;
  if (!customerId) redirect("/select-customer");

  const params = await searchParams;
  const success = params?.success === "1";

  const orders = await query(
    `SELECT o.order_id, o.order_datetime, o.order_total,
            CASE WHEN s.shipment_id IS NOT NULL THEN 'Yes' ELSE 'No' END AS shipped
     FROM orders o
     LEFT JOIN shipments s ON s.order_id = o.order_id
     WHERE o.customer_id = ?
     ORDER BY o.order_datetime DESC`,
    [customerId]
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Order History</h1>

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 rounded px-4 py-3 mb-4 text-sm">
          Order placed successfully!
        </div>
      )}

      {orders.length === 0 ? (
        <p className="text-gray-500">No orders yet. <Link href="/place-order" className="text-indigo-600 hover:underline">Place one now.</Link></p>
      ) : (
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
            {orders.map((o) => (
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
      )}
    </div>
  );
}
