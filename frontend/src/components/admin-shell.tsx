"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { LogoMark } from "@/components/app-shell";
import { Wordmark } from "@/components/wordmark";
import { useAuth } from "@/lib/auth-context";
const ALLOWED_OUTSIDE = ["/listings/", "/deposits/lookup", "/legal/", "/help/"];
const NAV: { href: string; label: string; icon: string }[] = [
  { href: "/admin", label: "Overview", icon: "M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-6H3zM13 3v6h8V3z" },
  { href: "/admin/users", label: "Users", icon: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" },
  { href: "/admin/verifications", label: "Verifications", icon: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4" },
  { href: "/admin/listings", label: "Listings", icon: "M3 10.5 12 3l9 7.5V21H3zM9 21v-6h6v6" },
  { href: "/admin/messages", label: "Messages", icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" },
  { href: "/admin/deposits", label: "Deposits & receipts", icon: "M4 7h16v13H4zM8 7V4h8v3M9 13l2 2 4-4" },
  { href: "/admin/premium", label: "Premium", icon: "M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21l1.4-7L2 9.3l7-.8z" },
  { href: "/admin/legal", label: "Legal", icon: "M12 3v18M5 21h14M3 7h18M6 7l-3 7a3 3 0 0 0 6 0zM18 7l-3 7a3 3 0 0 0 6 0z" },
  { href: "/admin/queries", label: "Queries", icon: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" },
];
export function AdminShell({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const inside = pathname.startsWith("/admin") || ALLOWED_OUTSIDE.some((p) => pathname.startsWith(p));
  useEffect(() => {
    if (!inside) router.replace("/admin");
  }, [inside, router]);
  const active = (href: string) => (href === "/admin" ? pathname === "/admin"
    : pathname.startsWith(href) || (href === "/admin/queries" && pathname.startsWith("/help/")));
  const initials = `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase() || "AD";
  const nav = (
    <nav className="flex flex-col gap-1" aria-label="Admin">
      {NAV.map((n) => (
        <Link key={n.href} href={n.href} onClick={() => setOpen(false)} aria-current={active(n.href) ? "page" : undefined}
          className={`rounded-lg px-3 py-2.5 text-[15px] ${active(n.href) ? "bg-vault-soft font-medium text-vault" : "text-ink/75 hover:bg-mist hover:text-ink"}`}>
          {n.label}
        </Link>
      ))}
    </nav>
  );
  const signOutBtn = (
    <button type="button" onClick={() => signOut().then(() => router.replace("/login"))} className="text-sm text-muted hover:text-ink">Sign out</button>
  );
  return (
    <div className="min-h-dvh bg-mist lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="hidden flex-col gap-6 border-r border-line bg-surface px-3 py-6 lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <div className="px-2">
          <p className="flex items-center gap-2.5"><LogoMark /><Wordmark /></p>
          <p className="mt-3 text-xs tracking-[0.08em] text-muted uppercase">Admin console</p>
        </div>
        {nav}
        <div className="mt-auto flex items-center gap-3 border-t border-line px-2 pt-4 text-sm">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-vault-soft text-xs font-semibold text-vault" aria-hidden="true">{initials}</span>
          <span className="min-w-0 flex-1 truncate font-medium" title={user?.email}>{user?.firstName || "Admin"}</span>
          {signOutBtn}
        </div>
      </aside>
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-surface px-4 py-3 lg:hidden">
        <span className="flex items-center gap-2"><LogoMark size={24} /><Wordmark className="text-lg" /> <span className="text-sm text-muted">Admin</span></span>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="rounded-lg border border-line px-3 py-1.5 text-sm">
          {open ? "Close" : "Menu"}
        </button>
      </header>
      {open && (
        <div className="flex flex-col gap-4 border-b border-line bg-surface px-4 pb-4 lg:hidden">
          {nav}
          {signOutBtn}
        </div>
      )}
      <main className="min-w-0 px-4 py-6 sm:px-10 sm:py-10">{inside ? children : null}</main>
    </div>
  );
}
