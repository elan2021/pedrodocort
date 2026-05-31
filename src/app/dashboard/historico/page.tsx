"use client";

import { useEffect, useState } from "react";

interface Transaction {
  id: string;
  amount: number;
  description: string | null;
  txid: string;
  status: string;
  createdAt: string;
}

export default function HistoricoPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  async function load(period: string) {
    setLoading(true);
    const res = await fetch(`/api/transactions?period=${period}`);
    const data = await res.json();
    setTransactions(data.transactions);
    setTotal(data.total);
    setLoading(false);
  }

  useEffect(() => { load(filter); }, [filter]);

  async function handleMarkPaid(id: string) {
    await fetch(`/api/transactions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "paid" }),
    });
    load(filter);
  }

  const filters = [
    { value: "all", label: "Todos" },
    { value: "day", label: "Hoje" },
    { value: "week", label: "Semana" },
    { value: "month", label: "Mês" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-px w-8" style={{ background: "var(--gold)" }} />
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--gold)" }}>Registros</span>
          </div>
          <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>Histórico</h1>
        </div>
        {!loading && (
          <div className="text-right">
            <p className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--text-secondary)" }}>Total no período</p>
            <p className="text-2xl font-bold mt-1" style={{ color: "var(--gold)" }}>
              {total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
            </p>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className="px-4 py-2 rounded-xl text-xs font-bold tracking-widest uppercase transition-all border"
            style={
              filter === f.value
                ? { background: "var(--gold)", color: "#0f0f0f", borderColor: "var(--gold)" }
                : { background: "transparent", color: "var(--text-secondary)", borderColor: "var(--border)" }
            }
            onMouseEnter={(e) => {
              if (filter !== f.value) {
                e.currentTarget.style.borderColor = "var(--gold)";
                e.currentTarget.style.color = "var(--gold)";
              }
            }}
            onMouseLeave={(e) => {
              if (filter !== f.value) {
                e.currentTarget.style.borderColor = "var(--border)";
                e.currentTarget.style.color = "var(--text-secondary)";
              }
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "var(--gold)", borderTopColor: "transparent" }} />
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-16">
            <span className="text-5xl block mb-4">✂</span>
            <p className="font-semibold" style={{ color: "var(--text-secondary)" }}>Nenhuma transação no período</p>
          </div>
        ) : (
          <table className="w-full">
            <thead style={{ background: "var(--bg-secondary)", borderBottom: "1px solid var(--border)" }}>
              <tr>
                {["Data", "Descrição", "Valor", "Status", ""].map((h) => (
                  <th
                    key={h}
                    className={`px-6 py-3 text-xs font-bold tracking-widest uppercase ${h === "Valor" || h === "" ? "text-right" : "text-left"} ${h === "Status" ? "text-center" : ""}`}
                    style={{ color: "var(--text-muted)" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {transactions.map((t, i) => (
                <tr
                  key={t.id}
                  style={{ borderBottom: i < transactions.length - 1 ? "1px solid var(--border)" : "none" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-hover)")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <td className="px-6 py-4 text-sm whitespace-nowrap" style={{ color: "var(--text-secondary)" }}>
                    {new Date(t.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                  </td>
                  <td className="px-6 py-4 text-sm" style={{ color: "var(--text-primary)" }}>
                    {t.description || <span style={{ color: "var(--text-muted)" }}>—</span>}
                  </td>
                  <td className="px-6 py-4 text-sm font-bold text-right whitespace-nowrap" style={{ color: "var(--gold)" }}>
                    {t.amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span
                      className="text-xs px-2.5 py-1 rounded-full font-bold tracking-wide"
                      style={
                        t.status === "paid"
                          ? { background: "rgba(125,189,154,0.15)", color: "#7dbd9a" }
                          : { background: "var(--gold-dim)", color: "var(--gold)" }
                      }
                    >
                      {t.status === "paid" ? "Pago" : "Aguardando"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    {t.status !== "paid" && (
                      <button
                        onClick={() => handleMarkPaid(t.id)}
                        className="text-xs font-bold tracking-wide transition-colors"
                        style={{ color: "var(--text-muted)" }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = "var(--gold)")}
                        onMouseLeave={(e) => (e.currentTarget.style.color = "var(--text-muted)")}
                      >
                        Marcar pago
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
