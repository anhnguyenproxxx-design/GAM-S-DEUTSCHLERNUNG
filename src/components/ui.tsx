import Link from "next/link";
import type { ReactNode } from "react";

export function PageHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {subtitle && <p className="text-neutral-500 mt-1">{subtitle}</p>}
    </div>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="text-lg font-semibold mb-3">{title}</h2>
      {children}
    </section>
  );
}

export function CardGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

export function LinkCard({
  href,
  title,
  subtitle,
}: {
  href: string;
  title: string;
  subtitle?: ReactNode;
}) {
  return (
    <Link
      href={href}
      className="block rounded-xl border bg-white p-4 hover:border-neutral-400 hover:shadow-sm transition"
    >
      <div className="font-medium">{title}</div>
      {subtitle && <div className="text-sm text-neutral-500 mt-1">{subtitle}</div>}
    </Link>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-block text-xs bg-neutral-100 text-neutral-600 rounded-full px-2 py-0.5">
      {children}
    </span>
  );
}
