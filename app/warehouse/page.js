import { query } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function WarehousePage() {
  const rows = await query(`
    SELECT
      o.order_id,
      o.order_datetime,
      o.order_total,
      c.customer_id,
      c.full_name AS customer_name,
      p.late_delivery_probability,
      p.predicted_late_delivery,
      p.prediction_timestamp
    FROM orders o
    JOIN customers c ON c.customer_id = o.customer_id
    JOIN order_predictions p ON p.order_id = o.order_id
    LEFT JOIN shipments s ON s.order_id = o.order_id
    WHERE s.shipment_id IS NULL
    ORDER BY p.late_delivery_probability DESC, o.order_datetime ASC
    LIMIT 50
  `);

  const fallbackRows = rows.length === 0
    ? await query(`
        SELECT
          o.order_id,
          o.order_datetime,
          o.order_total,
          c.customer_id,
          c.full_name AS customer_name,
          p.late_delivery_probability,
          p.predicted_late_delivery,
          p.prediction_timestamp
        FROM orders o
        JOIN customers c ON c.customer_id = o.customer_id
        JOIN order_predictions p ON p.order_id = o.order_id
        ORDER BY p.late_delivery_probability DESC
        LIMIT 50
      `)
    : rows;

  const displaying = rows.length === 0
    ? "top 50 scored orders (all shipped — showing for demo)"
    : `${rows.length} unshipped orders ranked by late-delivery risk`;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Late Delivery Priority Queue</h1>
      <p className="text-gray-500 text-sm mb-1">
        Orders ranked by predicted probability of late delivery. Warehouse staff
        should process high-risk orders first to reduce delays.
      </p>
      <p className="text-indigo-600 text-xs mb-6">Showing {displaying}</p>

      {fallbackRows.length === 0 ? (
        <div className="bg-yellow-50 border border-yellow-200 rounded p-4 text-sm text-yellow-800">
          No predictions found. Go to{" "}
          <a href="/scoring" className="underline">Run Scoring</a> to generate them.
        </div>
      ) : (
        <table className="w-full text-sm border-collapse bg-white rounded-lg overflow-hidden shadow-sm">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="px-3 py-2 text-left">Order</th>
              <th className="px-3 py-2 text-left">Customer</th>
              <th className="px-3 py-2 text-left">Order Date</th>
              <th className="px-3 py-2 text-right">Total</th>
              <th className="px-3 py-2 text-right">Late Risk</th>
              <th className="px-3 py-2 text-center">Pred.</th>
              <th className="px-3 py-2 text-left">Scored At</th>
            </tr>
          </thead>
          <tbody>
            {fallbackRows.map((r) => {
              const risk = r.late_delivery_probability ?? 0;
              const riskPct = (risk * 100).toFixed(1);
              const riskColor =
                risk >= 0.7
                  ? "text-red-700 font-bold"
                  : risk >= 0.5
                  ? "text-orange-600 font-medium"
                  : "text-gray-600";
              return (
                <tr key={r.order_id} className="border-t hover:bg-gray-50">
                  <td className="px-3 py-2">#{r.order_id}</td>
                  <td className="px-3 py-2">{r.customer_name}</td>
                  <td className="px-3 py-2">{r.order_datetime?.slice(0, 16)}</td>
                  <td className="px-3 py-2 text-right">${r.order_total?.toFixed(2)}</td>
                  <td className={`px-3 py-2 text-right ${riskColor}`}>{riskPct}%</td>
                  <td className="px-3 py-2 text-center">
                    {r.predicted_late_delivery === 1 ? "⚠️ Late" : "✓ OK"}
                  </td>
                  <td className="px-3 py-2 text-xs text-gray-400">
                    {r.prediction_timestamp?.slice(0, 16)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
