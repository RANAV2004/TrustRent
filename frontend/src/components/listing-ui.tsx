"use client";
import Link from "next/link";
import { useState } from "react";
import { formatINR } from "@/lib/format";
import {
  AMENITY_LABEL, depositMonths, earlyAccessHoursLeft, Listing, photoTone, trustLine,
} from "@/lib/listings";
export function SafeImg({ src, alt, className = "", l }: { src: string; alt: string; className?: string; l: Listing }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <NoPhoto l={l} className={className} />;
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
}
export function ListingPhoto({ l, className = "" }: { l: Listing; className?: string }) {
  const src = l.photos?.[0];
  if (src) return <SafeImg key={src} src={src} alt={`Photo of ${l.title}`} l={l} className={className} />;
  return <NoPhoto l={l} className={className} />;
}
function NoPhoto({ l, className = "" }: { l: Listing; className?: string }) {
  return (
    <div
      className={`grid place-items-center bg-[#eef0ef] text-xs text-muted ${className}`}
      data-tone={photoTone(l)}
      role="img"
      aria-label="No photo yet"
    >
      No photo yet
    </div>
  );
}
export function PremiumBadge({ small = false }: { small?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-[#F5E8CF] font-semibold text-[#7A4B00] ${small ? "px-1.5 py-0 text-[10px]" : "px-2 py-0.5 text-xs"}`}
      title="Verified Premium member: identity checked by TrustRent"
    >
      <svg width={small ? 10 : 12} height={small ? 10 : 12} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2l2.9 6.3 6.9.6-5.2 4.6 1.6 6.8L12 16.8 5.8 20.3l1.6-6.8L2.2 8.9l6.9-.6z" />
      </svg>
      Verified Premium
    </span>
  );
}
export function VerifiedLandlord() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-vault-soft px-2 py-0.5 text-xs font-medium text-vault">
      <svg width="10" height="10" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 6.5 4.8 9 10 3" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
      Verified owner
    </span>
  );
}
export function EarlyAccessTag({ l, premium }: { l: Listing; premium: boolean }) {
  const hours = earlyAccessHoursLeft(l);
  if (!hours) return null;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${premium ? "bg-[#F5E8CF] text-[#7A4B00]" : "bg-ink text-white"}`}>
      {premium ? "New, you have early access" : `New, Premium only for ${hours}h`}
    </span>
  );
}
export function ListingCard({ l, premium }: { l: Listing; premium: boolean }) {
  const months = depositMonths(l);
  const trust = trustLine(l);
  const locked = !premium && earlyAccessHoursLeft(l) > 0;
  const avail = new Date(l.available_from);
  const availText = avail <= new Date() ? "Available now" : `Available ${avail.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`;
  return (
    <article className="group border-b border-line py-7 first:pt-2">
      <Link href={`/listings/${l.id}`} className="grid gap-6 sm:grid-cols-[260px_minmax(0,1fr)]">
        <div className="relative">
          <ListingPhoto l={l} className="h-48 w-full rounded-xl sm:h-44" />
          {(l.photos?.length ?? 0) > 1 && (
            <span className="absolute right-2 bottom-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[11px] text-white">{l.photos!.length} photos</span>
          )}
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 className="font-sans text-lg font-semibold tracking-[-0.01em] group-hover:text-vault">{l.title}</h3>
            <p className="tabular">
              <span className="text-xl font-semibold tracking-[-0.02em]">{formatINR(l.rent)}</span>
              <span className="text-sm text-muted"> / month</span>
            </p>
          </div>
          <p className="text-[15px] text-muted">
            {l.locality}, {l.city} {l.pincode} · {l.furnishing}{l.area_sqft ? ` · ${l.area_sqft.toLocaleString("en-IN")} sq ft` : ""}
          </p>
          <p className="text-[15px]">
            Deposit <span className="tabular font-medium">{formatINR(l.deposit)}</span>{" "}
            <span className={months > 2 ? "text-amber" : "text-muted"}>({months} month{months === 1 ? "" : "s"}{months > 2 ? ", above the 2-month cap" : ""})</span>
          </p>
          <p className="text-sm text-muted">{l.amenities.slice(0, 5).map((a) => AMENITY_LABEL[a] ?? a).join(" · ")}{l.amenities.length > 5 ? ` · +${l.amenities.length - 5} more` : ""}</p>
          <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2 text-sm">
            <span className="flex flex-wrap items-center gap-2">
              <EarlyAccessTag l={l} premium={premium} />
              <span className="font-medium text-vault">Owner verified</span>
              {trust.tone === "good" && <span className="text-muted">· {trust.text}</span>}
            </span>
            <span className="text-muted">{availText}</span>
          </div>
          {locked && <p className="text-xs text-muted">Premium members can contact this owner now; it opens to everyone soon.</p>}
        </div>
      </Link>
    </article>
  );
}
