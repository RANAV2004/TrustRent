"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { AdminShell } from "@/components/admin-shell";
import { Wordmark } from "@/components/wordmark";
import { PremiumBadge } from "@/components/listing-ui";
import { apiMode } from "@/lib/api";
import { isPremium } from "@/lib/auth";
import { homeFor, useAuth } from "@/lib/auth-context";
import { useStore } from "@/lib/local-store";
import { unreadCount } from "@/lib/messages";
import { ApiSync } from "@/lib/sync";
export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect x="1" y="1" width="38" height="38" rx="9" fill="var(--vault)" />
      <path d="M13 19.5 20 13.5l7 6V27h-4.5v-4.5h-5V27H13z" fill="none" stroke="white" strokeWidth="2.4" strokeLinejoin="round" />
    </svg>
  );
}
export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 text-ink">
      <LogoMark />
      <Wordmark />
    </Link>
  );
}
export function SiteFooter({ note }: { note?: string }) {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-[13px] text-muted sm:px-6">
        <span>© {new Date().getFullYear()} TrustRent. {note ?? "Deposits are receipted on a tamper-proof ledger."}</span>
        <nav className="flex gap-5" aria-label="Legal">
          <Link href="/privacy" className="hover:text-ink">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-ink">Terms of Use</Link>
          <Link href="/help" className="hover:text-ink">Help</Link>
        </nav>
      </div>
    </footer>
  );
}
export function PublicHeader() {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-8 px-4 sm:px-6">
        <Logo />
        <nav className="hidden gap-6 text-sm text-ink/80 md:flex" aria-label="Main">
          <Link href="/search" className="hover:text-ink">Find a home</Link>
          <Link href="/signup?as=owner" className="hover:text-ink">List your property</Link>
          <Link href="/deposits/lookup" className="hover:text-ink">Deposit lookup</Link>
          <Link href="/#how-it-works" className="hover:text-ink">How it works</Link>
        </nav>
        <div className="ml-auto flex items-center gap-3 text-sm">
          {user ? (
            <Link href={homeFor(user)} className="rounded-lg bg-night px-4 py-2.5 font-medium text-white hover:bg-black">Open TrustRent</Link>
          ) : (
            <>
              <Link href="/login" className="px-2 py-2 text-ink/80 hover:text-ink">Sign in</Link>
              <Link href="/signup" className="rounded-lg bg-night px-4 py-2.5 font-medium text-white hover:bg-black">Create account</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
export function AppShell({ children }: { children: ReactNode }) {
  const { user, signOut, setAccountType } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const unread = useStore(() => (user ? unreadCount(user.id) : 0), [user?.id]);
  const owner = user?.accountType === "owner";
  const lawyer = user?.accountType === "lawyer";
  const lawyerOutside = lawyer && !pathname.startsWith("/lawyer") && !pathname.startsWith("/legal/") && !pathname.startsWith("/help");
  useEffect(() => {
    if (lawyerOutside) router.replace("/lawyer");
  }, [lawyerOutside, router]);
  const main: { href: string; label: string; active: boolean; badge?: boolean; count?: number }[] = lawyer
    ? [
        { href: "/lawyer", label: "Cases", active: pathname.startsWith("/lawyer") || pathname.startsWith("/legal/") },
        { href: "/help", label: "Help", active: pathname.startsWith("/help") },
      ]
    : owner
    ? [
        { href: "/owner", label: "Dashboard", active: pathname === "/owner" || pathname.startsWith("/owner/verify") },
        { href: "/owner/listings/new", label: "Add listing", active: pathname.startsWith("/owner/listings") },
        { href: "/messages", label: "Messages", active: pathname.startsWith("/messages"), count: unread },
        { href: "/deposits", label: "Deposits", active: pathname.startsWith("/deposits") },
        { href: "/owner/lawyers", label: "Lawyers", active: pathname.startsWith("/owner/lawyers") || pathname.startsWith("/legal/") },
        { href: "/help", label: "Help", active: pathname.startsWith("/help") },
      ]
    : [
        { href: "/search", label: "Find a home", active: pathname.startsWith("/search") || pathname.startsWith("/listings") },
        { href: "/messages", label: "Messages", active: pathname.startsWith("/messages"), count: unread },
        { href: "/deposits", label: "Deposits", active: pathname.startsWith("/deposits") },
        { href: "/agreements", label: "Agreements", active: pathname.startsWith("/agreements") },
        { href: "/premium", label: "Premium", active: pathname.startsWith("/premium") },
        { href: "/help", label: "Help", active: pathname.startsWith("/help") },
      ];
  async function switchType() {
    if (!user) return;
    const u = await setAccountType(owner ? "seeker" : "owner");
    router.push(homeFor(u));
  }
  if (user?.isAdmin) return <AdminShell>{children}</AdminShell>;
  const initials = user ? `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase() : "";
  return (
    <div className="flex min-h-dvh flex-col">
      {user && !lawyer && <ApiSync userId={user.id} />}
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-8 px-4 sm:px-6 lg:h-16 lg:flex-nowrap">
          <div className="flex h-14 items-center lg:h-auto"><Logo href={user ? homeFor(user) : "/"} /></div>
          <nav className="order-last -mx-1 flex w-full gap-1 overflow-x-auto text-sm lg:order-none lg:mx-0 lg:h-full lg:w-auto lg:gap-0" aria-label="Main">
            {main.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={item.active ? "page" : undefined}
                className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-3 lg:h-full lg:py-0 ${item.active ? "border-vault font-medium text-ink" : "border-transparent text-muted hover:text-ink"}`}
              >
                {item.label}
                {!!item.count && <span className="text-xs font-semibold text-vault" aria-label={`${item.count} unread`}>{item.count}</span>}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-4">
            {user && (
              <>
                {!lawyer && (
                  <button onClick={switchType} className="hidden text-sm text-vault hover:underline sm:block"
                    title={owner ? "Switch to looking for a home" : "Switch to renting out a home"}>
                    {owner ? "I'm looking for a home" : "Rent out my home"}
                  </button>
                )}
                <UserMenu
                  initials={initials}
                  name={`${user.firstName} ${user.lastName}`}
                  role={lawyer ? "Lawyer" : owner ? "Owner" : "Looking for a home"}
                  premium={isPremium(user)}
                  onSwitch={lawyer ? undefined : switchType}
                  switchLabel={owner ? "I'm looking for a home" : "Rent out my home"}
                  onSignOut={() => signOut().then(() => router.replace("/login"))}
                />
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{lawyerOutside ? null : children}</main>
      <SiteFooter note={apiMode ? undefined : "Demo mode: data stays in this browser."} />
    </div>
  );
}
function UserMenu({ initials, name, role, premium, onSwitch, switchLabel, onSignOut }: {
  initials: string; name: string; role: string; premium: boolean; onSwitch?: () => void; switchLabel: string; onSignOut: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" className="flex items-center gap-2.5 py-2 text-left text-sm">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-vault-soft text-xs font-semibold text-vault" aria-hidden="true">{initials}</span>
        <span className="hidden flex-col leading-tight md:flex">
          <span className="flex items-center gap-1.5 font-medium">{name}{premium && <PremiumBadge small />}</span>
          <span className="text-xs text-muted">{role}</span>
        </span>
      </button>
      {open && (
        <div role="menu" className="absolute right-0 z-30 mt-1 w-52 rounded-xl border border-line bg-surface p-1.5 text-sm shadow-lg">
          {onSwitch && (
            <button role="menuitem" type="button" onClick={() => { setOpen(false); onSwitch(); }} className="w-full rounded-lg px-3 py-2 text-left hover:bg-mist sm:hidden">{switchLabel}</button>
          )}
          <button role="menuitem" type="button" onClick={onSignOut} className="w-full rounded-lg px-3 py-2 text-left text-claim hover:bg-claim-soft">Sign out</button>
        </div>
      )}
    </div>
  );
}
