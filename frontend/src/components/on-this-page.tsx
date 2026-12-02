"use client";
import { useEffect, useState } from "react";
export function OnThisPage() {
  const [items, setItems] = useState<{ id: string; text: string }[]>([]);
  useEffect(() => {
    const hs = Array.from(document.querySelectorAll<HTMLHeadingElement>("#legal h2"));
    const list = hs.map((h, i) => {
      if (!h.id) h.id = h.textContent?.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `s${i}`;
      return { id: h.id, text: h.textContent ?? "" };
    });
    const t = setTimeout(() => setItems(list), 0);
    return () => clearTimeout(t);
  }, []);
  if (!items.length) return <div className="hidden lg:block" />;
  return (
    <nav aria-label="On this page" className="hidden lg:block">
      <div className="sticky top-24">
        <p className="text-xs tracking-[0.08em] text-muted uppercase">On this page</p>
        <ul className="mt-4 flex flex-col gap-2.5 text-sm text-muted">
          {items.map((i) => (
            <li key={i.id}><a href={`#${i.id}`} className="hover:text-ink">{i.text}</a></li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
