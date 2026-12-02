"use client";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { formatINR } from "@/lib/format";
import { earlyAccessHoursLeft } from "@/lib/listings";
import { useStore } from "@/lib/local-store";
import { conversationsFor, messagesIn, unreadCount } from "@/lib/messages";
import { deleteOwnerListing, getApplication, ownerListingsFor, setListingStatus } from "@/lib/owner";
function VerificationCard({ status, note }: { status: string; note?: string }) {
  const copy: Record<string, { title: string; body: string; cta?: string; tone: string }> = {
    not_started: {
      title: "Verify yourself to list a home",
      body: "Upload one ID document and one property document. The TrustRent team checks them, usually within a day, and then you can publish listings with a Verified owner badge.",
      cta: "Start verification",
      tone: "border-amber/40 bg-amber-soft",
    },
    submitted: {
      title: "Your application is under review",
      body: "We're checking your documents. You'll be able to publish listings as soon as you're approved.",
      cta: "View application",
      tone: "border-line bg-surface",
    },
    approved: {
      title: "You're a verified owner",
      body: "Your listings carry the Verified owner badge, and tenants can see your TrustRent record.",
      tone: "border-vault/30 bg-vault-soft",
    },
    rejected: {
      title: "We couldn't verify your documents",
      body: note ?? "Please upload clearer documents and apply again.",
      cta: "Fix and resubmit",
      tone: "border-claim/30 bg-claim-soft",
    },
  };
  const c = copy[status];
  return (
    <section className={`flex flex-col gap-2 rounded-xl border p-5 sm:flex-row sm:items-center sm:justify-between ${c.tone}`}>
      <div>
        <h2 className="text-lg">{c.title}</h2>
        <p className="max-w-2xl text-sm text-muted">{c.body}</p>
      </div>
      {c.cta && (
        <Link href="/owner/verify" className="shrink-0 rounded-lg bg-vault px-4 py-2.5 text-center text-sm font-medium text-white hover:bg-vault-deep">
          {c.cta}
        </Link>
      )}
    </section>
  );
}
export default function OwnerDashboard() {
  const { user } = useAuth();
  const uidv = user?.id ?? "";
  const [actionError, setActionError] = useState<string | null>(null);
  const app = useStore(() => getApplication(uidv), [uidv]);
  const listings = useStore(() => ownerListingsFor(uidv), [uidv]);
  const convs = useStore(() => conversationsFor(uidv), [uidv]);
  const unread = useStore(() => unreadCount(uidv), [uidv]);
  const pendingVisits = useStore(
    () => conversationsFor(uidv).flatMap((c) => messagesIn(c.id)).filter((m) => m.kind === "visit" && m.visit?.status === "pending" && m.senderId !== uidv).length,
    [uidv],
  );
  if (!user) return null;
  const status = app?.status ?? "not_started";
  function act(fn: () => Promise<unknown>) {
    setActionError(null);
    fn().catch((err) => setActionError(err instanceof Error ? err.message : "Couldn't update the listing."));
  }
  const approved = status === "approved";
  const stats = [
    { label: "Live listings", value: listings.filter((l) => l.status !== "paused").length },
    { label: "Conversations", value: convs.length },
    { label: "Unread", value: unread },
    { label: "Visit requests", value: pendingVisits },
  ];
  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="text-3xl sm:text-[34px]">Owner dashboard</h1>
        {approved && (
          <Link href="/owner/listings/new" className="rounded-lg bg-vault px-4 py-2.5 text-sm font-medium text-white hover:bg-vault-deep">
            Add a listing
          </Link>
        )}
      </div>
      <VerificationCard status={status} note={app?.reviewNote} />
      <section className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-4" aria-label="Summary">
        {stats.map((s) => (
          <div key={s.label} className="bg-surface p-5">
            <p className="text-sm text-muted">{s.label}</p>
            <p className={`mt-1.5 text-[28px] leading-tight font-semibold tabular ${s.label === "Unread" && s.value ? "text-vault" : s.label === "Visit requests" && s.value ? "text-amber" : ""}`}>{s.value}</p>
          </div>
        ))}
      </section>
      {(unread > 0 || pendingVisits > 0) && (
        <Link href="/messages" className="-mt-4 w-fit text-sm text-vault hover:underline">
          Open messages{pendingVisits ? `, ${pendingVisits} visit request${pendingVisits === 1 ? "" : "s"} waiting` : ""}
        </Link>
      )}
      <section className="flex flex-col gap-3">
        <h2 className="font-sans text-lg font-semibold tracking-[-0.01em]">My listings</h2>
        {actionError && <p role="alert" className="text-sm text-claim">{actionError}</p>}
        {listings.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">
            {approved ? (
              <>No listings yet. <Link href="/owner/listings/new" className="text-vault hover:underline">Add your first home</Link>.</>
            ) : (
              "Once you're verified you can add your home here."
            )}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-muted">
                  <th className="px-5 py-3 font-medium">Home</th>
                  <th className="px-5 py-3 font-medium">Rent</th>
                  <th className="px-5 py-3 font-medium">Photos</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {listings.map((l) => {
                  const early = earlyAccessHoursLeft(l);
                  return (
                    <tr key={l.id} className="border-b border-line align-top last:border-0">
                      <td className="px-5 py-4">
                        <Link href={`/listings/${l.id}`} className="font-medium hover:underline">{l.title}</Link>
                        <p className="text-xs text-muted">{l.locality}, {l.city} · Ref {l.id}</p>
                        {early > 0 && l.status === "live" && <p className="text-xs text-muted">Premium-only for {early}h more</p>}
                        {l.status === "blocked" && <p className="mt-1 text-xs text-claim">Reason: {l.admin_note}. Contact TrustRent support to get it relisted.</p>}
                      </td>
                      <td className="tabular px-5 py-4">{formatINR(l.rent)}</td>
                      <td className="px-5 py-4 text-muted">{l.photos?.length ?? 0}</td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${l.status === "blocked" ? "bg-claim-soft text-claim" : l.status === "paused" ? "bg-mist text-muted" : "bg-vault-soft text-vault"}`}>
                          {l.status === "blocked" ? "Unlisted by TrustRent" : l.status === "paused" ? "Paused" : "Live"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-3">
                          {l.status !== "blocked" && <button type="button" onClick={() => act(() => setListingStatus(l.id, l.status === "paused" ? "live" : "paused"))}
                            className="text-vault hover:underline">{l.status === "paused" ? "Resume" : "Pause"}</button>}
                          <button type="button" onClick={() => act(() => deleteOwnerListing(l.id))} className="text-claim hover:underline">Delete</button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
