"use client";

import { useState, useEffect } from "react";

const PIX_KEY_TYPES = [
  { value: "cpf", label: "CPF" },
  { value: "cnpj", label: "CNPJ" },
  { value: "email", label: "Email" },
  { value: "phone", label: "Celular" },
  { value: "random", label: "Chave aleatória" },
];

const inputStyle = {
  background: "var(--bg-secondary)",
  borderColor: "var(--border)",
  color: "var(--text-primary)",
};

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="px-7 py-4 border-b" style={{ borderColor: "var(--border)", background: "var(--bg-secondary)" }}>
      <h2 className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--text-secondary)" }}>
        {title}
      </h2>
    </div>
  );
}

export default function ConfiguracoesPage() {
  // PIX fields
  const [pixKey, setPixKey] = useState("");
  const [pixKeyType, setPixKeyType] = useState("cpf");
  const [merchantName, setMerchantName] = useState("");
  const [merchantCity, setMerchantCity] = useState("");
  const [loadingPix, setLoadingPix] = useState(true);
  const [savingPix, setSavingPix] = useState(false);
  const [successPix, setSuccessPix] = useState(false);

  // Account fields
  const [currentEmail, setCurrentEmail] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingAccount, setSavingAccount] = useState(false);
  const [accountMsg, setAccountMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    fetch("/api/pix-key").then((r) => r.json()).then((data) => {
      if (data.pixKey) setPixKey(data.pixKey);
      if (data.pixKeyType) setPixKeyType(data.pixKeyType);
      if (data.merchantName) setMerchantName(data.merchantName);
      if (data.merchantCity) setMerchantCity(data.merchantCity);
      if (data.email) setCurrentEmail(data.email);
      setLoadingPix(false);
    });
  }, []);

  async function handleSavePix(e: React.FormEvent) {
    e.preventDefault();
    setSavingPix(true);
    await fetch("/api/pix-key", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pixKey, pixKeyType, merchantName, merchantCity }),
    });
    setSavingPix(false);
    setSuccessPix(true);
    setTimeout(() => setSuccessPix(false), 3000);
  }

  async function handleSaveAccount(e: React.FormEvent) {
    e.preventDefault();
    setAccountMsg(null);

    if (newPassword && newPassword !== confirmPassword) {
      setAccountMsg({ type: "error", text: "A nova senha e a confirmação não coincidem" });
      return;
    }
    if (newPassword && newPassword.length < 6) {
      setAccountMsg({ type: "error", text: "A nova senha deve ter pelo menos 6 caracteres" });
      return;
    }
    if (!newEmail && !newPassword) {
      setAccountMsg({ type: "error", text: "Informe um novo email ou uma nova senha" });
      return;
    }

    setSavingAccount(true);
    const res = await fetch("/api/account", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: newEmail || undefined,
        currentPassword,
        newPassword: newPassword || undefined,
      }),
    });
    const data = await res.json();
    setSavingAccount(false);

    if (!res.ok) {
      setAccountMsg({ type: "error", text: data.error });
    } else {
      setAccountMsg({ type: "success", text: "Conta atualizada com sucesso!" });
      if (newEmail) setCurrentEmail(newEmail);
      setNewEmail("");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    }
  }

  if (loadingPix) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "var(--gold)", borderTopColor: "transparent" }} />
      </div>
    );
  }

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <div className="flex items-center gap-3 mb-1">
          <div className="h-px w-8" style={{ background: "var(--gold)" }} />
          <span className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--gold)" }}>Conta</span>
        </div>
        <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>Configurações</h1>
      </div>

      {/* PIX Section */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
        <SectionHeader title="Dados PIX" />
        <form onSubmit={handleSavePix} className="p-7 space-y-5">
          <div>
            <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>Tipo de chave</label>
            <select
              value={pixKeyType}
              onChange={(e) => setPixKeyType(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all"
              style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
            >
              {PIX_KEY_TYPES.map((t) => (
                <option key={t.value} value={t.value} style={{ background: "var(--bg-secondary)" }}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
              Chave PIX <span style={{ color: "var(--gold)" }}>*</span>
            </label>
            <input
              type="text" value={pixKey} onChange={(e) => setPixKey(e.target.value)} required
              className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all" style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
              placeholder={pixKeyType === "cpf" ? "000.000.000-00" : pixKeyType === "phone" ? "+5511999999999" : pixKeyType === "email" ? "seu@email.com" : "Cole sua chave aqui"}
            />
          </div>

          <div>
            <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
              Nome do estabelecimento <span style={{ color: "var(--gold)" }}>*</span>
            </label>
            <input
              type="text" value={merchantName} onChange={(e) => setMerchantName(e.target.value)} required maxLength={25}
              className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all" style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
              placeholder="Ex: Barbearia do Pedro"
            />
            <p className="text-xs mt-1.5" style={{ color: "var(--text-muted)" }}>{merchantName.length}/25 caracteres</p>
          </div>

          <div>
            <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
              Cidade <span style={{ color: "var(--gold)" }}>*</span>
            </label>
            <input
              type="text" value={merchantCity} onChange={(e) => setMerchantCity(e.target.value)} required maxLength={15}
              className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all" style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
              placeholder="Ex: Sao Paulo"
            />
          </div>

          <button
            type="submit" disabled={savingPix}
            className="w-full py-3 rounded-xl font-bold tracking-widest uppercase text-sm transition-all disabled:opacity-50"
            style={successPix ? { background: "#7dbd9a", color: "#0f0f0f" } : { background: "var(--gold)", color: "#fff" }}
            onMouseEnter={(e) => !savingPix && !successPix && (e.currentTarget.style.background = "var(--gold-light)")}
            onMouseLeave={(e) => !successPix && (e.currentTarget.style.background = "var(--gold)")}
          >
            {savingPix ? "Salvando..." : successPix ? "✓ Salvo!" : "Salvar dados PIX"}
          </button>
        </form>
      </div>

      {/* Account Section */}
      <div className="rounded-2xl border overflow-hidden" style={{ background: "var(--bg-card)", borderColor: "var(--border)" }}>
        <SectionHeader title="Acesso à conta" />
        <form onSubmit={handleSaveAccount} className="p-7 space-y-5">
          <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "var(--bg-secondary)", border: "1px solid var(--border)" }}>
            <span className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--text-muted)" }}>Email atual: </span>
            <span style={{ color: "var(--text-primary)" }}>{currentEmail}</span>
          </div>

          <div>
            <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
              Novo email <span style={{ color: "var(--text-muted)" }}>(opcional)</span>
            </label>
            <input
              type="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all" style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
              placeholder="novo@email.com"
            />
          </div>

          <div className="border-t pt-5" style={{ borderColor: "var(--border)" }}>
            <p className="text-xs font-bold tracking-widest uppercase mb-4" style={{ color: "var(--text-muted)" }}>Alterar senha</p>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
                  Nova senha <span style={{ color: "var(--text-muted)" }}>(opcional)</span>
                </label>
                <input
                  type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all" style={inputStyle}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                  placeholder="Mínimo 6 caracteres"
                />
              </div>
              <div>
                <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
                  Confirmar nova senha
                </label>
                <input
                  type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all" style={inputStyle}
                  onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
                  onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
                  placeholder="Repita a nova senha"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold tracking-widest uppercase mb-2" style={{ color: "var(--text-secondary)" }}>
              Senha atual <span style={{ color: "var(--gold)" }}>*</span>
            </label>
            <input
              type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required
              className="w-full px-4 py-3 rounded-xl border text-sm outline-none transition-all" style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = "var(--gold)")}
              onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
              placeholder="Confirme sua identidade"
            />
          </div>

          {accountMsg && (
            <p className="text-sm text-center py-2.5 rounded-xl font-medium"
              style={accountMsg.type === "success"
                ? { background: "rgba(125,189,154,0.12)", color: "#7dbd9a" }
                : { background: "rgba(224,82,82,0.08)", color: "var(--red)" }
              }
            >
              {accountMsg.type === "success" ? "✓ " : "✕ "}{accountMsg.text}
            </p>
          )}

          <button
            type="submit" disabled={savingAccount}
            className="w-full py-3 rounded-xl font-bold tracking-widest uppercase text-sm transition-all disabled:opacity-50"
            style={{ background: "var(--gold)", color: "#fff" }}
            onMouseEnter={(e) => !savingAccount && (e.currentTarget.style.background = "var(--gold-light)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "var(--gold)")}
          >
            {savingAccount ? "Salvando..." : "Salvar alterações de conta"}
          </button>
        </form>
      </div>
    </div>
  );
}
