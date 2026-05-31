"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";

interface Props {
  userName: string;
}

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: "◈" },
  { href: "/dashboard/novo-pagamento", label: "Novo Pagamento", icon: "✦" },
  { href: "/dashboard/historico", label: "Histórico", icon: "◎" },
  { href: "/dashboard/configuracoes", label: "Configurações", icon: "⚙" },
];

export default function Sidebar({ userName }: Props) {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-full w-64 flex flex-col" style={{ background: "var(--bg-secondary)", borderRight: "1px solid var(--border)" }}>
      {/* Logo */}
      <div className="px-6 py-7 border-b" style={{ borderColor: "var(--border)" }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full flex items-center justify-center border-2 shrink-0" style={{ borderColor: "var(--gold)", background: "var(--bg-primary)" }}>
            <span className="text-lg">✂</span>
          </div>
          <div className="min-w-0">
            <h2 className="font-bold text-sm tracking-widest uppercase" style={{ color: "var(--gold)" }}>
              Franco do Cort
            </h2>
            <p className="text-xs truncate mt-0.5" style={{ color: "var(--text-secondary)" }}>
              {userName}
            </p>
          </div>
        </div>
      </div>

      {/* Nav divider label */}
      <div className="px-6 pt-6 pb-2">
        <span className="text-xs font-bold tracking-widest uppercase" style={{ color: "var(--text-muted)" }}>
          Menu
        </span>
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
              style={
                isActive
                  ? { background: "var(--gold-dim)", color: "var(--gold)", borderLeft: "3px solid var(--gold)" }
                  : { color: "var(--text-secondary)", borderLeft: "3px solid transparent" }
              }
              onMouseEnter={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = "var(--bg-hover)";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-primary)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  (e.currentTarget as HTMLElement).style.background = "transparent";
                  (e.currentTarget as HTMLElement).style.color = "var(--text-secondary)";
                }
              }}
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
          style={{ color: "var(--text-muted)", borderLeft: "3px solid transparent" }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(224,82,82,0.08)";
            e.currentTarget.style.color = "var(--red)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--text-muted)";
          }}
        >
          <span className="text-base w-5 text-center">⏏</span>
          Sair
        </button>
      </div>
    </aside>
  );
}
