import SpendingChart from "@/components/spending-chart";
import ConnectBankButton from "@/components/connect-bank-button";

export const dynamic = "force-dynamic";

const API = "http://127.0.0.1:8000";

function qs(bank_account_id: string | undefined) {
  return bank_account_id ? `?bank_account_id=${bank_account_id}` : "";
}

async function getMonthlySummary(bankAccountId?: string) {
  const res = await fetch(`${API}/analytics/monthly-summary${qs(bankAccountId)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch monthly summary");
  return res.json();
}

async function getInsightSummary(bankAccountId?: string) {
  const res = await fetch(`${API}/insights/summary${qs(bankAccountId)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch AI insight");
  return res.json();
}

async function getCategorySpend(bankAccountId?: string) {
  const res = await fetch(`${API}/analytics/category-spend${qs(bankAccountId)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch category spend");
  return res.json();
}

async function getSubscriptions(bankAccountId?: string) {
  const res = await fetch(`${API}/subscriptions/${qs(bankAccountId)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch subscriptions");
  return res.json();
}

async function getRenewals(bankAccountId?: string) {
  const res = await fetch(`${API}/renewals/${qs(bankAccountId)}`, {
    cache: "no-store",
  });
  if (!res.ok) throw new Error("Failed to fetch renewals");
  return res.json();
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ bank_account_id?: string }>;
}) {
  const params = await searchParams;
  const bankAccountId = params.bank_account_id;

  const [summary, categorySpend, subscriptions, renewals, insight] = await Promise.all([
    getMonthlySummary(bankAccountId),
    getCategorySpend(bankAccountId),
    getSubscriptions(bankAccountId),
    getRenewals(bankAccountId),
    getInsightSummary(bankAccountId),
  ]);

  return (
    <main className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">DayNest Dashboard</h1>
            <p className="mt-2 text-slate-600">
              Track recurring spend, upcoming renewals, and where your money goes.
            </p>
          </div>

          <ConnectBankButton />
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Total Spend</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              ${summary.total_spend}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Recurring Spend</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              ${summary.recurring_spend}
            </p>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <p className="text-sm text-slate-500">Non-Recurring Spend</p>
            <p className="mt-2 text-2xl font-semibold text-slate-900">
              ${summary.non_recurring_spend}
            </p>
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">AI Insight</h2>
              <p className="mt-1 text-sm text-slate-500">
                Smart intervention based on your current spending and subscriptions
              </p>
            </div>

            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                insight.priority === "high"
                  ? "bg-red-100 text-red-700"
                  : insight.priority === "medium"
                  ? "bg-yellow-100 text-yellow-700"
                  : "bg-green-100 text-green-700"
              }`}
            >
              {insight.priority?.toUpperCase() ?? "INFO"}
            </span>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">{insight.headline}</h3>
              <p className="mt-2 leading-7 text-slate-700">{insight.message}</p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-sm font-medium text-slate-500">Recommended Action</p>
              <p className="mt-1 text-slate-900">{insight.recommended_action}</p>
            </div>
          </div>
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Category Spend</h2>
            <div className="mt-4">
              <SpendingChart data={categorySpend} />
            </div>
          </div>

          <div className="rounded-2xl border bg-white p-5 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-900">Upcoming Renewals</h2>
            <div className="mt-4 space-y-3">
              {renewals.length === 0 ? (
                <p className="text-slate-500">No renewals in the next 3 days.</p>
              ) : (
                renewals.map(
                  (item: {
                    id: number;
                    merchant_name: string;
                    average_amount: string;
                    next_charge_date: string;
                    recommendation: string | null;
                  }) => (
                    <div key={item.id} className="rounded-xl bg-slate-50 px-4 py-3">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-slate-900">{item.merchant_name}</p>
                        <p className="text-slate-700">${item.average_amount}</p>
                      </div>
                      <p className="mt-1 text-sm text-slate-500">
                        Charges on {item.next_charge_date}
                      </p>
                      <p className="mt-1 text-sm text-slate-600">
                        Recommendation: {item.recommendation ?? "review"}
                      </p>
                    </div>
                  )
                )
              )}
            </div>
          </div>
        </section>

        <section className="rounded-2xl border bg-white p-5 shadow-sm">
          <h2 className="text-xl font-semibold text-slate-900">Subscriptions</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b text-slate-500">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Category</th>
                  <th className="py-3 pr-4">Amount</th>
                  <th className="py-3 pr-4">Cycle</th>
                  <th className="py-3 pr-4">Waste Score</th>
                  <th className="py-3 pr-4">Recommendation</th>
                </tr>
              </thead>
              <tbody>
                {subscriptions.map(
                  (item: {
                    id: number;
                    merchant_name: string;
                    category: string | null;
                    average_amount: string;
                    billing_cycle: string;
                    waste_score: number | null;
                    recommendation: string | null;
                  }) => (
                    <tr key={item.id} className="border-b last:border-0">
                      <td className="py-3 pr-4 text-slate-900">{item.merchant_name}</td>
                      <td className="py-3 pr-4 text-slate-600">{item.category ?? "-"}</td>
                      <td className="py-3 pr-4 text-slate-600">${item.average_amount}</td>
                      <td className="py-3 pr-4 text-slate-600">{item.billing_cycle}</td>
                      <td className="py-3 pr-4 text-slate-600">{item.waste_score ?? "-"}</td>
                      <td className="py-3 pr-4 text-slate-600">
                        {item.recommendation ?? "-"}
                      </td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
