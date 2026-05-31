"use client";

import { useState, useEffect, useRef } from "react";
import QRCode from "qrcode";
import { generatePixPayload } from "@/lib/pix";

interface UserConfig {
  pixKey: string | null;
  pixKeyType: string | null;
  merchantName: string | null;
  merchantCity: string | null;
}

export default function NovoPagamentoPage() {
  const [config, setConfig] = useState<UserConfig | null>(null);
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [pixPayload, setPixPayload] = useState<string | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    fetch("/api/pix-key").then((r) => r.json()).then(setConfig);
  }, []);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!config?.pixKey) return;
    setLoading(true);

    const res = await fetch("/api/transactions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: parseFloat(amount), description }),
    });
    const transaction = await res.json();
    setTransactionId(transaction.id);

    const payload = generatePixPayload({
      pixKey: config.pixKey,
      amount: parseFloat(amount),
      merchantName: config.merchantName || "Barbearia",
      merchantCity: config.merchantCity || "Brasil",
      txid: transaction.txid,
      description,
    });

    setPixPayload(payload);

    const dataUrl = await QRCode.toDataURL(payload, {
      width: 300,
      margin: 2,
      color: { dark: "#9B2335", light: "#1a1a1a" },
    });

    setQrDataUrl(dataUrl);
    setLoading(false);
  }

  async function handleMarkPaid() {
    if (!transactionId) return;
    await fetch(`/api/transactions/${transactionId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "paid" }),
    });
    handleReset();
  }

  function handleReset() {
    setQrDataUrl(null);
    setPixPayload(null);
    setTransactionId(null);
    setAmount("");
    setDescription("");
  }

  async function handleCopy() {
    if (!pixPayload) return;
    await navigator.clipboard.writeText(pixPayload);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (!config) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "var(--gold)", borderTopColor: "transparent" }} />
      </div>
    );
  }

  if (!config.pixKey) {
    return (
      <div className="max-w-md mx-auto mt-16">
        <div className="rounded-2xl p-10 border text-center" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
          <span className="text-5xl block mb-5">⚙</span>
          <h2 className="text-xl font-bold mb-2" style={{ color: "var(--text-primary)" }}>Chave PIX não cadastrada</h2>
          <p className="text-sm mb-8" style={{ color: "var(--text-secondary)" }}>
            Configure sua chave PIX antes de gerar QR Codes
          </p>
          <a
            href="/dashboard/configuracoes"
            className="inline-block px-6 py-3 rounded-xl font-bold text-sm tracking-widest uppercase"
            style={{ background: "var(--gold)", color: "#0f0f0f" }}
          >
            Configurar agora
          </a>
        </div>
      </div>
    );
  }

  if (qrDataUrl && pixPayload) {
    return (
      <div className="max-w-sm mx-auto space-y-6">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-px w-8" style={{ background: "var(--gold)" }} />
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--gold)" }}>Pronto para pagar</span>
          </div>
          <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>QR Code PIX</h1>
        </div>

        <div className="rounded-2xl border p-8 text-center" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
          {/* Amount */}
          <p className="text-4xl font-bold mb-1" style={{ color: "var(--gold)" }}>
            {parseFloat(amount).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
          </p>
          {description && (
            <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>{description}</p>
          )}

          {/* QR Code */}
          <div className="flex justify-center my-6">
            <div className="p-3 rounded-2xl" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
              <img src={qrDataUrl} alt="QR Code PIX" width={220} height={220} className="rounded-xl" />
            </div>
          </div>

          <p className="text-xs mb-6 font-medium" style={{ color: "var(--text-muted)" }}>
            Mostre para o cliente escanear com o app do banco
          </p>

          <button
            onClick={handleCopy}
            className="w-full py-3 rounded-xl text-sm font-bold tracking-wide border transition-all mb-3"
            style={{ borderColor: "var(--gold)", color: "var(--gold)", background: "transparent" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--gold-dim)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            {copied ? "✓ Código copiado!" : "Copiar código PIX"}
          </button>

          <div className="flex gap-3">
            <button
              onClick={handleReset}
              className="flex-1 py-3 rounded-xl text-sm font-bold tracking-wide border transition-all"
              style={{ borderColor: "var(--border)", color: "var(--text-secondary)", background: "transparent" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-hover)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
            >
              Novo QR Code
            </button>
            <button
              onClick={handleMarkPaid}
              className="flex-1 py-3 rounded-xl text-sm font-bold tracking-wide transition-all"
              style={{ background: "var(--gold)", color: "#0f0f0f" }}
              onMouseEnter={(e) => (e.currentTarget.style.background = "var(--gold-light)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "var(--gold)")}
            >
              ✓ Marcar pago
            </button>
          </div>
        </div>

        <canvas ref={canvasRef} className="hidden" />
      </div>
    );
  }

  return (
    <div className="max-w-sm mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="h-px w-8" style={{ background: "var(--gold)" }} />
          <span className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--gold)" }}>PIX</span>
        </div>
        <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>Novo Pagamento</h1>
      </div>

      {/* Pix key badge */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-xl" style={{ background: "var(--gold-dim)", border: "1px solid rgba(201,168,76,0.2)" }}>
        <div className="w-2 h-2 rounded-full animate-pulse" style={{ background: "var(--gold)" }} />
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--gold)" }}>Chave PIX ativa</p>
          <p className="text-sm truncate mt-0.5" style={{ color: "var(--text-primary)" }}>{config.pixKey}</p>
        </div>
      </div>

      <div className="rounded-2xl border p-7" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
        <form onSubmit={handleGenerate} className="space-y-5">
          <div>
            <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
              Valor <span style={{ color: "var(--gold)" }}>*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-sm" style={{ color: "var(--text-secondary)" }}>R$</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                min="0.01"
                step="0.01"
                className="w-full pl-10 pr-4 py-4 rounded-xl border text-2xl font-bold outline-none transition-all"
                style={{ background: "var(--bg-secondary)", borderColor: "var(--border)", color: "var(--text-primary)" }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                placeholder="0,00"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
              Descrição <span style={{ color: "var(--text-muted)" }}>(opcional)</span>
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={72}
              className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
              style={{ background: "var(--bg-secondary)", borderColor: "var(--border)", color: "var(--text-primary)" }}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
              placeholder="Ex: Corte + barba"
            />
          </div>

          <button
            type="submit"
            disabled={loading || !amount}
            className="w-full py-4 rounded-xl font-bold tracking-widest uppercase text-sm transition-all disabled:opacity-40 mt-2"
            style={{ background: "var(--gold)", color: "#0f0f0f" }}
            onMouseEnter={(e) => !loading && (e.currentTarget.style.background = "var(--gold-light)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "var(--gold)")}
          >
            {loading ? "Gerando..." : "✦ Gerar QR Code PIX"}
          </button>
        </form>
      </div>
    </div>
  );
}
