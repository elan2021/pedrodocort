"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SetupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    fetch("/api/setup")
      .then((r) => r.json())
      .then((data) => {
        if (data.hasUser) router.push("/login");
        else setChecking(false);
      });
  }, [router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await fetch("/api/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await res.json();
    if (!res.ok) {
      setError(data.error);
      setLoading(false);
    } else {
      router.push("/login");
    }
  }

  const inputStyle = {
    background: "var(--bg-secondary)",
    borderColor: "var(--border)",
    color: "var(--text-primary)",
  };

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "var(--gold)", borderTopColor: "transparent" }} />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
      <div className="fixed inset-0 opacity-[0.03]" style={{
        backgroundImage: `repeating-linear-gradient(45deg, #c9a84c 0, #c9a84c 1px, transparent 0, transparent 50%)`,
        backgroundSize: "20px 20px"
      }} />

      <div className="relative w-full max-w-sm px-6">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-5 border-2" style={{ borderColor: "var(--gold)", background: "var(--bg-secondary)" }}>
            <span className="text-4xl">✂</span>
          </div>
          <h1 className="text-3xl font-bold tracking-widest uppercase" style={{ color: "var(--gold)", letterSpacing: "0.2em" }}>
            Franco do Cort
          </h1>
          <div className="flex items-center justify-center gap-3 mt-2">
            <div className="h-px w-12" style={{ background: "var(--gold)", opacity: 0.4 }} />
            <span className="text-xs tracking-widest uppercase" style={{ color: "var(--text-secondary)" }}>Criar conta</span>
            <div className="h-px w-12" style={{ background: "var(--gold)", opacity: 0.4 }} />
          </div>
        </div>

        <div className="rounded-2xl p-8 border" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            {[
              { label: "Nome", value: name, setter: setName, type: "text", placeholder: "Seu nome" },
              { label: "Email", value: email, setter: setEmail, type: "email", placeholder: "seu@email.com" },
              { label: "Senha", value: password, setter: setPassword, type: "password", placeholder: "Mínimo 6 caracteres" },
            ].map((field) => (
              <div key={field.label}>
                <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
                  {field.label}
                </label>
                <input
                  type={field.type}
                  value={field.value}
                  onChange={(e) => field.setter(e.target.value)}
                  required
                  minLength={field.label === "Senha" ? 6 : undefined}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                  style={inputStyle}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                  placeholder={field.placeholder}
                />
              </div>
            ))}

            {error && (
              <p className="text-sm text-center py-2 rounded-lg" style={{ color: "var(--red)", background: "rgba(224,82,82,0.08)" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold tracking-widest uppercase text-sm transition-all disabled:opacity-50 mt-2"
              style={{ background: "var(--gold)", color: "#0f0f0f" }}
              onMouseEnter={(e) => !loading && (e.currentTarget.style.background = "var(--gold-light)")}
              onMouseLeave={(e) => (e.currentTarget.style.background = "var(--gold)")}
            >
              {loading ? "Criando..." : "Criar conta"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm mt-6" style={{ color: "var(--text-secondary)" }}>
          Já tem conta?{" "}
          <a href="/login" className="font-semibold" style={{ color: "var(--gold)" }}>
            Fazer login
          </a>
        </p>
      </div>
    </div>
  );
}
