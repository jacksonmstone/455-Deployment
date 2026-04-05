import { query, queryOne, getDb } from "@/lib/db";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function PlaceOrderPage({ searchParams }) {
  const cookieStore = await cookies();
  const customerId = cookieStore.get("customer_id")?.value;
  if (!customerId) redirect("/select-customer");

  const params = await searchParams;
  const success = params?.success === "1";

  const products = query(
    "SELECT product_id, product_name, category, price FROM products WHERE is_active=1 ORDER BY category, product_name"
  );

  async function placeOrder(formData) {
    "use server";
    const cookieStore = await cookies();
    const customerId = cookieStore.get("customer_id")?.value;
    if (!customerId) redirect("/select-customer");

    const db = getDb();

    // Collect line items from form
    const lineItems = [];
    for (const [key, value] of formData.entries()) {
      if (key.startsWith("qty_") && parseInt(value) > 0) {
        const productId = parseInt(key.replace("qty_", ""));
        const qty = parseInt(value);
        lineItems.push({ productId, qty });
      }
    }

    if (lineItems.length === 0) redirect("/place-order");

    const insertOrder = db.prepare(`
      INSERT INTO orders (customer_id, order_datetime, billing_zip, shipping_zip,
        shipping_state, payment_method, device_type, ip_country, promo_used,
        order_subtotal, shipping_fee, tax_amount, order_total, risk_score, is_fraud)
      VALUES (?, datetime('now'), '', '', '', 'credit_card', 'desktop', 'US', 0,
              ?, ?, ?, ?, 0, 0)
    `);

    const insertItem = db.prepare(`
      INSERT INTO order_items (order_id, product_id, quantity, unit_price, line_total)
      VALUES (?, ?, ?, ?, ?)
    `);

    const transaction = db.transaction(() => {
      // Calculate totals
      let subtotal = 0;
      const items = lineItems.map(({ productId, qty }) => {
        const product = db.prepare("SELECT price FROM products WHERE product_id=?").get(productId);
        const lineTotal = product.price * qty;
        subtotal += lineTotal;
        return { productId, qty, price: product.price, lineTotal };
      });

      const shippingFee = subtotal > 100 ? 0 : 9.99;
      const taxAmount = subtotal * 0.08;
      const orderTotal = subtotal + shippingFee + taxAmount;

      const result = insertOrder.run(
        customerId, subtotal, shippingFee, taxAmount, orderTotal
      );
      const orderId = result.lastInsertRowid;

      for (const item of items) {
        insertItem.run(orderId, item.productId, item.qty, item.price, item.lineTotal);
      }

      return orderId;
    });

    transaction();
    redirect("/orders?success=1");
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Place New Order</h1>
      <p className="text-gray-500 mb-6 text-sm">
        Enter quantities for the products you want to order.
      </p>

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-800 rounded px-4 py-3 mb-4 text-sm">
          Order placed successfully!
        </div>
      )}

      <form action={placeOrder}>
        <table className="w-full text-sm bg-white border-collapse rounded-lg overflow-hidden shadow-sm mb-4">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="px-4 py-2 text-left">Product</th>
              <th className="px-4 py-2 text-left">Category</th>
              <th className="px-4 py-2 text-right">Price</th>
              <th className="px-4 py-2 text-center w-24">Qty</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.product_id} className="border-t hover:bg-gray-50">
                <td className="px-4 py-2">{p.product_name}</td>
                <td className="px-4 py-2 text-gray-500">{p.category}</td>
                <td className="px-4 py-2 text-right">${p.price.toFixed(2)}</td>
                <td className="px-4 py-2 text-center">
                  <input
                    type="number"
                    name={`qty_${p.product_id}`}
                    min="0"
                    max="99"
                    defaultValue="0"
                    className="w-16 border rounded px-2 py-1 text-center text-sm"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="text-xs text-gray-400 mb-4">
          Orders &gt;$100 ship free. Tax is 8%. Set qty &gt; 0 for at least one item.
        </p>

        <button
          type="submit"
          className="bg-indigo-600 text-white rounded px-6 py-2 hover:bg-indigo-700 font-medium"
        >
          Place Order
        </button>
      </form>
    </div>
  );
}
