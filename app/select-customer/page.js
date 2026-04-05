import { query } from "@/lib/db";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function SelectCustomerPage({ searchParams }) {
  const params = await searchParams;
  const customers = await query(
    "SELECT customer_id, full_name, email FROM customers WHERE is_active=1 ORDER BY full_name"
  );

  async function selectCustomer(formData) {
    "use server";
    const customerId = formData.get("customer_id");
    const customerName = formData.get("customer_name");
    const cookieStore = await cookies();
    cookieStore.set("customer_id", customerId, { path: "/" });
    cookieStore.set("customer_name", customerName, { path: "/" });
    redirect("/dashboard");
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">Select Customer</h1>
      <p className="text-gray-500 mb-6 text-sm">
        No login required — pick an existing customer to act as.
      </p>
      <div className="grid gap-3 max-w-xl">
        {customers.map((c) => (
          <form key={c.customer_id} action={selectCustomer}>
            <input type="hidden" name="customer_id" value={c.customer_id} />
            <input type="hidden" name="customer_name" value={c.full_name} />
            <button
              type="submit"
              className="w-full text-left bg-white border border-gray-200 rounded-lg px-4 py-3 hover:bg-indigo-50 hover:border-indigo-300 transition"
            >
              <span className="font-medium">{c.full_name}</span>
              <span className="text-gray-400 text-sm ml-3">{c.email}</span>
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
