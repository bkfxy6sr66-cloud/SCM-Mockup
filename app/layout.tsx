import "./globals.css";
import type { Metadata } from "next";
import Link from "next/link";
import { FlaskConical, LayoutDashboard, FileText, Library, Settings, Search, Bell, User } from "lucide-react";

export const metadata: Metadata = {
  title: "Helix Labelling Suite — Structured Content Management",
  description:
    "Structured Content Management System for life sciences: CCDS, SmPC, PIL and ePI with component-level reuse.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen flex">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0">
            <TopBar />
            <main className="flex-1 overflow-auto">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}

function Sidebar() {
  const nav = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard, active: true },
    { href: "/", label: "Documents", icon: FileText },
    { href: "/", label: "Component Library", icon: Library },
    { href: "/", label: "Settings", icon: Settings },
  ];
  return (
    <aside className="w-64 shrink-0 border-r border-ink-200 bg-white flex flex-col">
      <div className="px-5 py-5 border-b border-ink-200">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-brand-600 text-white flex items-center justify-center shadow-sm">
            <FlaskConical className="w-5 h-5" />
          </div>
          <div>
            <div className="font-semibold text-ink-900 leading-tight">Helix Labelling</div>
            <div className="text-[11px] text-ink-500 leading-tight">Structured Content Suite</div>
          </div>
        </Link>
      </div>
      <nav className="p-3 flex-1">
        {nav.map((n, i) => (
          <Link
            key={i}
            href={n.href}
            className={
              "flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium mb-0.5 " +
              (n.active
                ? "bg-brand-50 text-brand-700"
                : "text-ink-700 hover:bg-ink-100")
            }
          >
            <n.icon className="w-4 h-4" />
            {n.label}
          </Link>
        ))}
      </nav>
      <div className="p-3 border-t border-ink-200 text-[11px] text-ink-500">
        <div className="font-semibold text-ink-700">Environment</div>
        <div>Sandbox · EU-West-1</div>
        <div className="mt-1">Build 2026.04.19-mock</div>
      </div>
    </aside>
  );
}

function TopBar() {
  return (
    <header className="h-14 border-b border-ink-200 bg-white flex items-center px-6 gap-4">
      <div className="flex items-center gap-2 text-sm text-ink-500">
        <span className="font-medium text-ink-700">Workspace</span>
        <span>/</span>
        <span>Helix Pharma Europe B.V.</span>
      </div>
      <div className="flex-1" />
      <div className="relative hidden md:block">
        <Search className="w-4 h-4 text-ink-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
        <input
          placeholder="Search documents, components, products…"
          className="w-80 pl-8 pr-3 py-1.5 rounded-lg border border-ink-200 bg-ink-50 text-sm focus:outline-none focus:ring-2 focus:ring-brand-200"
        />
      </div>
      <button className="btn-ghost !p-2" aria-label="Notifications">
        <Bell className="w-4 h-4" />
      </button>
      <div className="flex items-center gap-2 pl-3 border-l border-ink-200">
        <div className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center">
          <User className="w-4 h-4" />
        </div>
        <div className="hidden sm:block text-sm leading-tight">
          <div className="font-medium text-ink-800">Dr. A. Lindqvist</div>
          <div className="text-[11px] text-ink-500">Regulatory Author</div>
        </div>
      </div>
    </header>
  );
}
