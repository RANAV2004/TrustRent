"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";
import { PublicHeader, SiteFooter } from "@/components/app-shell";
import { homeFor, useAuth } from "@/lib/auth-context";
const STEPS = [
  { title: "Find a verified home", text: "Search by city, area or pin code. Only owners who have passed identity checks can list." },
  { title: "Pay the deposit, keep the receipt", text: "You pay through normal payment methods. The amount and date are recorded as a receipt nobody can edit later." },
  { title: "Settle when you move out", text: "The owner proposes any deduction with a reason. You accept it, or ask TrustRent to decide." },
];
const FEATURES = [
  { title: "Identity-checked owners", text: "Owners verify before listing. Every listing shows who checked it." },
  { title: "Deposit cap shown", text: "Listings asking above two months of rent are flagged before you enquire." },
  { title: "Move-in photos", text: "Condition photos are attached to the deposit, so damage claims have evidence." },
  { title: "Legal help", text: "Agreements and disputes can be reviewed by a registered lawyer on the platform." },
];
export default function Home() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [q, setQ] = useState("");
  useEffect(() => {
    if (ready && user) router.replace(homeFor(user));
  }, [ready, user, router]);
  if (!ready || user) return <div className="grid min-h-dvh place-items-center text-sm text-muted" role="status">Loading...</div>;
  function search(e: FormEvent) {
    e.preventDefault();
    router.push(`/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
  }
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <PublicHeader />
      <main className="flex-1">
        <section className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-20 sm:px-6 lg:grid-cols-[minmax(0,1fr)_400px] lg:py-24">
          <div>
            <p className="text-xs font-medium tracking-[0.08em] text-vault uppercase">Rentals in India, done properly</p>
            <h1 className="mt-5 text-5xl leading-[1.02] tracking-[-0.045em] sm:text-[64px]">Verified owners. Deposits you can prove.</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Every owner is identity-checked before they can list. Your security deposit gets a tamper-proof receipt, and the refund is settled in writing when you move out.
            </p>
            <form onSubmit={search} className="mt-9 flex max-w-xl gap-2 rounded-xl border border-line p-1.5 focus-within:border-vault">
              <label htmlFor="hero-q" className="sr-only">City, area or pin code</label>
              <input id="hero-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="City, area or pin code"
                className="min-w-0 flex-1 bg-transparent px-3 text-[15px] placeholder:text-muted/70 focus:outline-none" />
              <button className="rounded-lg bg-vault px-6 py-3 text-sm font-medium text-white hover:bg-vault-deep">Search</button>
            </form>
            <p className="mt-3 text-[13px] text-muted">Try Indore, Vijay Nagar or 452010</p>
          </div>
          <ReceiptCard />
        </section>
        <section id="how-it-works" className="border-y border-line bg-mist">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="max-w-xl text-4xl leading-[1.08]">From search to refund, every step is on record.</h2>
            <ol className="mt-12 grid overflow-hidden rounded-xl border border-line bg-surface md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="border-line p-7 not-last:border-b md:not-last:border-r md:not-last:border-b-0">
                  <span className="mono text-xs text-vault">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="mt-6 text-lg font-semibold tracking-[-0.01em]">{s.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="max-w-md text-4xl leading-[1.08]">Built around what goes wrong in renting.</h2>
            <p className="mt-5 max-w-md text-muted">Fake listings, deposits that never come back and disputes with no paper trail. Each feature answers one of these.</p>
          </div>
          <dl className="border-t border-line">
            {FEATURES.map((f) => (
              <div key={f.title} className="grid gap-2 border-b border-line py-6 sm:grid-cols-[180px_1fr]">
                <dt className="font-semibold">{f.title}</dt>
                <dd className="text-muted">{f.text}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="bg-night text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-8 px-4 py-20 sm:px-6">
            <div className="max-w-xl">
              <h2 className="text-4xl leading-[1.08] text-white">Own a property? List it with a verified badge.</h2>
              <p className="mt-4 text-white/70">Verify once, add photos and terms, and talk to tenants who are already identity-checked.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/signup?as=owner" className="rounded-lg bg-white px-5 py-3 text-sm font-medium text-ink hover:bg-white/90">List your property</Link>
              <Link href="/terms#verification" className="rounded-lg border border-white/25 px-5 py-3 text-sm font-medium text-white hover:bg-white/10">How verification works</Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
function ReceiptCard() {
  return (
    <div className="hidden rounded-xl border border-line bg-surface shadow-[0_24px_60px_-30px_rgba(17,26,23,0.35)] lg:block" aria-label="Example deposit receipt">
      <div className="flex items-start justify-between border-b border-line p-6">
        <div>
          <p className="text-[13px] text-muted">Deposit TR-24817</p>
          <p className="mt-1 font-medium">2 BHK, Vijay Nagar, Indore</p>
        </div>
        <span className="rounded-full bg-vault-soft px-2.5 py-1 text-xs font-medium text-vault">Held</span>
      </div>
      <dl className="grid grid-cols-2 gap-y-5 p-6">
        <div><dt className="text-[13px] text-muted">Deposited</dt><dd className="tabular mt-1 text-2xl font-semibold tracking-[-0.02em]">₹36,000</dd></div>
        <div><dt className="text-[13px] text-muted">Monthly rent</dt><dd className="tabular mt-1 text-2xl font-semibold tracking-[-0.02em]">₹18,000</dd></div>
        <div><dt className="text-[13px] text-muted">Paid on</dt><dd className="mt-1">4 Nov 2026</dd></div>
        <div><dt className="text-[13px] text-muted">Owner</dt><dd className="mt-1">Verified</dd></div>
      </dl>
      <div className="rounded-b-2xl border-t border-line bg-mist p-6">
        <p className="text-[13px] text-muted">Receipt hash, Polygon</p>
        <p className="mono mt-1.5 text-sm">0x7f3a…c91e 4b02 d8a6 11f0</p>
        <p className="mt-3 text-sm font-medium text-vault">Details match the receipt</p>
      </div>
    </div>
  );
}
