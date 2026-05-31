"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Stats {
  total: number;
  count: number;
  transactions: Array<{
    id: string;
    amount: number;
    description: string | null;
    createdAt: string;
    status: string;
  }>;
}

function StatCard({
  label,
  total,
  count,
  accent,
}: {
  label: string;
  total: number;
  count: number;
  accent: string;
}) {
  return (
    <div
      className="rounded-2xl p-6 border relative overflow-hidden"
      style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}
    >
      <div
        className="absolute top-0 left-0 w-1 h-full rounded-l-2xl"
        style={{ background: accent }}
      />
      <p className="text-xs font-bold tracking-widest uppercase pl-2" style={{ color: "var(--text-secondary)" }}>
        {label}
      </p>
      <p className="text-3xl font-bold mt-2 pl-2" style={{ color: accent }}>
        {total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
      </p>
      <p className="text-xs mt-1 pl-2" style={{ color: "var(--text-muted)" }}>
        {count} transaç{count !== 1 ? "ões" : "ão"}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const [day, setDay] = useState<Stats>({ total: 0, count: 0, transactions: [] });
  const [week, setWeek] = useState<Stats>({ total: 0, count: 0, transactions: [] });
  const [month, setMonth] = useState<Stats>({ total: 0, count: 0, transactions: [] });
  const [recent, setRecent] = useState<Stats["transactions"]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [d, w, m, all] = await Promise.all([
        fetch("/api/transactions?period=day").then((r) => r.json()),
        fetch("/api/transactions?period=week").then((r) => r.json()),
        fetch("/api/transactions?period=month").then((r) => r.json()),
        fetch("/api/transactions").then((r) => r.json()),
      ]);
      setDay(d);
      setWeek(w);
      setMonth(m);
      setRecent(all.transactions.slice(0, 6));
      setLoading(false);
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "var(--gold)", borderTopColor: "transparent" }} />
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-px w-8" style={{ background: "var(--gold)" }} />
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--gold)" }}>
              Visão geral
            </span>
          </div>
          <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>Dashboard</h1>
        </div>
        <Link
          href="/dashboard/novo-pagamento"
          className="flex items-center gap-2 px-5 py-3 rounded-xl font-bold tracking-wide text-sm transition-all"
          style={{ background: "var(--gold)", color: "#0f0f0f" }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--gold-light)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "var(--gold)")}
        >
          <span className="text-base">✦</span> Novo Pagamento
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Hoje" total={day.total} count={day.count} accent="var(--gold)" />
        <StatCard label="Esta semana" total={week.total} count={week.count} accent="#7c8fbd" />
        <StatCard label="Este mês" total={month.total} count={month.count} accent="#7dbd9a" />
      </div>

      {/* Recent transactions */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <div className="flex items-center gap-3">
            <div className="h-px w-6" style={{ background: "var(--gold)" }} />
            <h2 className="font-bold tracking-wide text-sm uppercase" style={{ color: "var(--text-primary)" }}>
              Transações recentes
            </h2>
          </div>
          <Link href="/dashboard/historico" className="text-xs font-bold tracking-widest uppercase transition-colors" style={{ color: "var(--gold)" }}>
            Ver todas →
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="text-center py-16">
            <span className="text-5xl block mb-4">✂</span>
            <p className="font-semibold" style={{ color: "var(--text-secondary)" }}>Nenhuma transação ainda</p>
            <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>Gere seu primeiro QR Code PIX</p>
          </div>
        ) : (
          <div>
            {recent.map((t, i) => (
              <div
                key={t.id}
                className="flex items-center justify-between px-6 py-4 transition-colors"
                style={{
                  borderBottom: i < recent.length - 1 ? "1px solid var(--border)" : "none",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-hover)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <div className="flex items-center gap-4">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ background: "var(--gold-dim)", color: "var(--gold)" }}>
                    ₽
                  </div>
                  <div>
                    <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                      {t.description || "Pagamento PIX"}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                      {new Date(t.createdAt).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                </div>
                <div className="text-right flex items-center gap-4">
                  <span
                    className="text-xs px-2.5 py-1 rounded-full font-bold tracking-wide"
                    style={
                      t.status === "paid"
                        ? { background: "rgba(125,189,154,0.15)", color: "#7dbd9a" }
                        : { background: "rgba(201,168,76,0.1)", color: "var(--gold)" }
                    }
                  >
                    {t.status === "paid" ? "Pago" : "Aguardando"}
                  </span>
                  <p className="font-bold text-sm" style={{ color: "var(--gold)" }}>
                    {t.amount.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
