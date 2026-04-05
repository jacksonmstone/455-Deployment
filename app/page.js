import Link from "next/link";

export default function Home() {
  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">IS 455 — Deploying ML Pipelines</h1>
      <p className="text-gray-600 mb-6">
        This app demonstrates an end-to-end ML deployment: operational data → ETL →
        trained model → inference predictions → operational workflow.
      </p>
      <div className="grid grid-cols-2 gap-4 max-w-lg">
        <Link href="/select-customer"
          className="bg-indigo-600 text-white rounded px-4 py-3 text-center hover:bg-indigo-700">
          Select Customer
        </Link>
        <Link href="/warehouse"
          className="bg-emerald-600 text-white rounded px-4 py-3 text-center hover:bg-emerald-700">
          Priority Queue
        </Link>
        <Link href="/scoring"
          className="bg-orange-500 text-white rounded px-4 py-3 text-center hover:bg-orange-600">
          Run Scoring
        </Link>
        <Link href="/place-order"
          className="bg-blue-500 text-white rounded px-4 py-3 text-center hover:bg-blue-600">
          Place Order
        </Link>
      </div>
    </div>
  );
}
