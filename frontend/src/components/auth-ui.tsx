"use client";
import Link from "next/link";
import { InputHTMLAttributes, ReactNode, useState } from "react";
import { AccountType, authMode, COUNTRIES } from "@/lib/auth";
import { Logo } from "./app-shell";
const TENANT_PANEL = {
  heading: "Rent a home without worrying about your deposit.",
  points: [
    "Every owner is identity-verified before you see their home.",
    "Your deposit is paid to TrustRent, not the owner, and gets a tamper-proof receipt.",
    "Message owners and book a time to see the home, all in one place.",
  ],
};
export const LAWYER_PANEL = {
  heading: "Prepare rental agreements for verified owners.",
  points: [
    "We check your Bar Council enrolment before your account opens.",
    "Owners send you agreement requests with the property details attached.",
    "Upload the finished agreement as a PDF. It is fingerprinted so any change is caught.",
  ],
};
export function AuthFrame({ title, subtitle, children, panel = TENANT_PANEL, back }: {
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  panel?: { heading: string; points: string[] };
  back?: { href: string; label: string };
}) {
  return (
    <div className="grid min-h-dvh bg-surface lg:grid-cols-[minmax(0,53fr)_minmax(0,47fr)]">
      <div className="flex min-h-dvh flex-col px-6 py-6 sm:px-10 lg:px-16 lg:py-10">
        <Logo />
        <main className="flex flex-1 flex-col justify-center py-10">
          <div className="mx-auto w-full max-w-[420px]">
            {back && (
              <Link href={back.href} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
                <span aria-hidden="true">&larr;</span> {back.label}
              </Link>
            )}
            <h1 className="text-[34px]">{title}</h1>
            {subtitle && <p className="mt-3 text-muted">{subtitle}</p>}
            <div className="mt-8">{children}</div>
            {authMode === "demo" && (
              <p className="mt-8 rounded-lg border border-line bg-mist px-3 py-2 text-xs text-muted">
                Demo mode: accounts are saved in this browser until the backend is connected.
              </p>
            )}
          </div>
        </main>
        <nav className="flex gap-2 text-[13px] text-muted" aria-label="Legal">
          <Link href="/terms" className="hover:text-ink">Terms of Use</Link>
          <span aria-hidden="true">&middot;</span>
          <Link href="/privacy" className="hover:text-ink">Privacy Policy</Link>
        </nav>
      </div>
      <aside className="relative hidden overflow-hidden bg-night text-white lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:justify-end">
        <div aria-hidden="true" className="absolute inset-0 bg-cover bg-center opacity-70" style={{ backgroundImage: "url(/auth-bg.jpg)" }} />
        <div aria-hidden="true" className="absolute inset-0 bg-linear-to-t from-night via-night/70 via-45% to-night/15" />
        <div className="relative px-14 pb-16 xl:px-20">
          <h2 className="max-w-lg text-[40px] leading-[1.08] text-white">{panel.heading}</h2>
          <ol className="mt-10 max-w-lg border-t border-white/12">
            {panel.points.map((p, i) => (
              <li key={p} className="flex gap-6 border-b border-white/12 py-5 text-[15px] text-white/80">
                <span className="mono pt-0.5 text-xs text-[#7fc8b0]">{String(i + 1).padStart(2, "0")}</span>
                {p}
              </li>
            ))}
          </ol>
        </div>
      </aside>
    </div>
  );
}
const inputBase =
  "w-full rounded-lg border bg-surface px-3.5 py-3 text-[15px] text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-vault/15";
export function TextField({
  label,
  error,
  hint,
  id,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; hint?: string; id: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <input
        id={id}
        {...props}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`${inputBase} ${error ? "border-claim focus:border-claim" : "border-line focus:border-vault"}`}
      />
      {error ? (
        <span id={`${id}-error`} className="text-xs text-claim">{error}</span>
      ) : hint ? (
        <span id={`${id}-hint`} className="text-xs text-muted">{hint}</span>
      ) : null}
    </div>
  );
}
export function PasswordField(props: Omit<Parameters<typeof TextField>[0], "type">) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <TextField {...props} type={show ? "text" : "password"} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute top-7.5 right-2 rounded-md px-2 py-1.5 text-xs font-medium text-vault hover:bg-vault-soft"
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}
export function CountrySelect({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor="country" className="text-sm font-medium">Country</label>
      <select
        id="country"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={error ? true : undefined}
        className={`${inputBase} ${error ? "border-claim" : "border-line focus:border-vault"}`}
      >
        <option value="">Choose your country</option>
        {COUNTRIES.map((c) => (
          <option key={c.name} value={c.name}>{c.name}</option>
        ))}
      </select>
      {error && <span className="text-xs text-claim">{error}</span>}
    </div>
  );
}
export function PhoneField({
  value,
  onChange,
  error,
  id = "phone",
  label = "Phone number",
}: {
  value: string;
  onChange: (v: string) => void;
  error?: string;
  id?: string;
  label?: string;
}) {
  const dials = Array.from(new Set(COUNTRIES.map((c) => c.dial)));
  const [code, ...rest] = value.split(" ");
  const dial = dials.includes(code) ? code : "+91";
  const number = dials.includes(code) ? rest.join(" ") : value;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="flex gap-2">
        <select
          aria-label="Country code"
          value={dial}
          onChange={(e) => onChange(`${e.target.value} ${number}`)}
          className={`${inputBase.replace("w-full ", "")} w-24 shrink-0 border-line focus:border-vault`}
        >
          {dials.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <input
          id={id}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={number}
          onChange={(e) => onChange(`${dial} ${e.target.value.replace(/[^\d ]/g, "")}`)}
          placeholder="98765 43210"
          aria-invalid={error ? true : undefined}
          className={`${inputBase.replace("w-full ", "")} min-w-0 flex-1 ${error ? "border-claim" : "border-line focus:border-vault"}`}
        />
      </div>
      {error && <span className="text-xs text-claim">{error}</span>}
    </div>
  );
}
export function Divider({ label = "or" }: { label?: string }) {
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-muted">
      <span className="h-px flex-1 bg-line" />
      {label}
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
export function SubmitButton({ busy, children }: { busy?: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={busy}
      className="w-full rounded-lg bg-vault px-4 py-3.5 text-[15px] font-medium text-white hover:bg-vault-deep disabled:cursor-wait disabled:bg-vault/60"
    >
      {children}
    </button>
  );
}
export function SecondaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-vault underline-offset-2 hover:underline">
      {children}
    </Link>
  );
}
export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p role="alert" className="rounded-lg border border-claim/30 bg-claim-soft px-3 py-2.5 text-sm text-claim">
      {message}
    </p>
  );
}
export function AccountTypeToggle({ value, onChange, legend = "I am...", hint }: {
  value: AccountType | null;
  onChange: (t: AccountType) => void;
  legend?: string;
  hint?: string;
}) {
  const options: { v: AccountType; title: string; text: string }[] = [
    { v: "seeker", title: "Find a home", text: "Search and rent" },
    { v: "owner", title: "Rent out my home", text: "List a property" },
  ];
  return (
    <fieldset className="mb-6">
      <legend className="mb-2 text-sm font-medium">{legend}</legend>
      {hint && <p className="-mt-1 mb-2 text-xs text-muted">{hint}</p>}
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((o) => (
          <label
            key={o.v}
            className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-sm transition-colors ${
              value === o.v ? "border-vault ring-1 ring-vault" : "border-line bg-surface hover:border-ink/30"
            }`}
          >
            <input
              type="radio"
              name="account-type"
              value={o.v}
              checked={value === o.v}
              onChange={() => {
                onChange(o.v);
              }}
              className="sr-only"
            />
            <span aria-hidden="true" className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${value === o.v ? "border-vault" : "border-ink/30"}`}>
              {value === o.v && <span className="h-2 w-2 rounded-full bg-vault" />}
            </span>
            <span className="flex flex-col">
              <span className="font-medium text-ink">{o.title}</span>
              <span className="text-xs text-muted">{o.text}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}