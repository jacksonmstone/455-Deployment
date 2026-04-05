import { query, queryOne } from "@/lib/db";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function OrderDetailPage({ params }) {
  const cookieStore = await cookies();
  const customerId = cookieStore.get("customer_id")?.value;
  if (!customerId) redirect("/select-customer");

  const { order_id } = await params;

  const order = await queryOne(
    `SELECT o.*, c.full_name,
            CASE WHEN s.shipment_id IS NOT NULL THEN 'Yes' ELSE 'No' END AS shipped
     FROM orders o
     JOIN customers c ON c.customer_id = o.customer_id
     LEFT JOIN shipments s ON s.order_id = o.order_id
     WHERE o.order_id = ?`,
    [order_id]
  );

  if (!order) return <p>Order not found.</p>;

  const items = await query(
    `SELECT oi.quantity, oi.unit_price, oi.line_total, p.product_name, p.category
     FROM order_items oi
     JOIN products p ON p.product_id = oi.product_id
     WHERE oi.order_id = ?`,
    [order_id]
  );

  return (
    <div>
      <Link href="/orders" className="text-indigo-600 hover:underline text-sm">← Back to Orders</Link>
      <h1 className="text-2xl font-bold mt-3 mb-1">Order #{order.order_id}</h1>
      <p className="text-gray-500 text-sm mb-6">{String(order.order_datetime ?? "").slice(0, 16)} · {order.full_name}</p>

      <table className="w-full text-sm border-collapse bg-white rounded-lg overflow-hidden shadow-sm mb-6">
        <thead className="bg-gray-100 text-gray-600">
          <tr>
            <th className="px-4 py-2 text-left">Product</th>
            <th className="px-4 py-2 text-left">Category</th>
            <th className="px-4 py-2 text-center">Qty</th>
            <th className="px-4 py-2 text-right">Unit Price</th>
            <th className="px-4 py-2 text-right">Line Total</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={i} className="border-t">
              <td className="px-4 py-2">{item.product_name}</td>
              <td className="px-4 py-2 text-gray-500">{item.category}</td>
              <td className="px-4 py-2 text-center">{item.quantity}</td>
              <td className="px-4 py-2 text-right">${Number(item.unit_price ?? 0).toFixed(2)}</td>
              <td className="px-4 py-2 text-right">${Number(item.line_total ?? 0).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="bg-white border rounded-lg p-4 max-w-xs text-sm space-y-1">
        <div className="flex justify-between"><span>Subtotal</span><span>${Number(order.order_subtotal ?? 0).toFixed(2)}</span></div>
        <div className="flex justify-between"><span>Shipping</span><span>${Number(order.shipping_fee ?? 0).toFixed(2)}</span></div>
        <div className="flex justify-between"><span>Tax</span><span>${Number(order.tax_amount ?? 0).toFixed(2)}</span></div>
        <div className="flex justify-between font-bold border-t pt-1"><span>Total</span><span>${Number(order.order_total ?? 0).toFixed(2)}</span></div>
        <div className="flex justify-between text-gray-500 pt-1"><span>Shipped</span><span>{order.shipped}</span></div>
      </div>
    </div>
  );
}
