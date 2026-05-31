"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (result?.error) {
      setError("Email ou senha incorretos");
      setLoading(false);
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--bg-primary)" }}>
      {/* Background texture */}
      <div className="fixed inset-0 opacity-[0.03]" style={{
        backgroundImage: `repeating-linear-gradient(45deg, #c9a84c 0, #c9a84c 1px, transparent 0, transparent 50%)`,
        backgroundSize: "20px 20px"
      }} />

      <div className="relative w-full max-w-sm px-6">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-5 border-2" style={{ borderColor: "var(--gold)", background: "var(--bg-secondary)" }}>
            <span className="text-4xl">✂</span>
          </div>
          <h1 className="text-3xl font-bold tracking-widest uppercase" style={{ color: "var(--gold)", letterSpacing: "0.2em" }}>
            Franco do Cort
          </h1>
          <div className="flex items-center justify-center gap-3 mt-2">
            <div className="h-px w-12" style={{ background: "var(--gold)", opacity: 0.4 }} />
            <span className="text-xs tracking-widest uppercase" style={{ color: "var(--text-secondary)" }}>Acesso ao sistema</span>
            <div className="h-px w-12" style={{ background: "var(--gold)", opacity: 0.4 }} />
          </div>
        </div>

        <div className="rounded-2xl p-8 border" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                style={{
                  background: "var(--bg-secondary)",
                  borderColor: "var(--border)",
                  color: "var(--text-primary)",
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                placeholder="seu@email.com"
              />
            </div>

            <div>
              <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
                Senha
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
                style={{
                  background: "var(--bg-secondary)",
                  borderColor: "var(--border)",
                  color: "var(--text-primary)",
                }}
                onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
                onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                placeholder="••••••••"
              />
            </div>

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
              {loading ? "Entrando..." : "Entrar"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm mt-6" style={{ color: "var(--text-secondary)" }}>
          Primeira vez?{" "}
          <a href="/setup" className="font-semibold transition-colors" style={{ color: "var(--gold)" }}>
            Criar conta
          </a>
        </p>
      </div>
    </div>
  );
}
