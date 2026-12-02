import { ReactNode } from "react";
import { PublicHeader, SiteFooter } from "@/components/app-shell";
import { OnThisPage } from "@/components/on-this-page";
export const LEGAL_UPDATED = "29 October 2026";
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || "";
export const GRIEVANCE_OFFICER = process.env.NEXT_PUBLIC_GRIEVANCE_OFFICER || "";
export function Contact() {
  return CONTACT_EMAIL ? <a href={`mailto:${CONTACT_EMAIL}`} className="text-vault underline">{CONTACT_EMAIL}</a> : <strong>the contact email listed on this page</strong>;
}
export function LegalPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <PublicHeader />
      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-12 px-4 py-12 sm:px-6 lg:grid-cols-[200px_minmax(0,1fr)]">
        <OnThisPage />
        <main id="legal" className="flex max-w-3xl flex-col gap-5 [&_h2]:mt-6 [&_h2]:border-t [&_h2]:border-line [&_h2]:pt-8 [&_h2]:text-xl [&_h2]:tracking-[-0.02em] [&_li]:ml-5 [&_li]:list-disc [&_li]:text-[15px] [&_li]:text-ink/80 [&_p]:leading-relaxed [&_p]:text-ink/80 [&_ul]:flex [&_ul]:flex-col [&_ul]:gap-2">
          <div>
            <p className="text-[13px] text-muted">Last updated {LEGAL_UPDATED}</p>
            <h1 className="mt-2 text-4xl sm:text-[44px]">{title}</h1>
          </div>
          {children}
        </main>
      </div>
      <SiteFooter />
    </div>
  );
}
