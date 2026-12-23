import Link from "next/link";

const LINKS: [string, string][] = [
  ["/", "🏠 Start Here"],
  ["/hoeren", "🎧 Hören"],
  ["/lesen", "📖 Lesen"],
  ["/sprechen", "🗣 Sprechen"],
  ["/schreiben", "✍️ Schreiben"],
  ["/wortschatz", "📚 Wortschatz"],
  ["/grammatik", "📐 Grammatik"],
  ["/context", "🌍 Context"],
  ["/library", "🗂 Library"],
  ["/practice", "📝 Practice"],
  ["/progress", "📊 Progress"],
];

export default function SiteNav() {
  return (
    <header className="border-b bg-white sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-4">
        <Link href="/" className="font-semibold shrink-0">
          🇩🇪 German Hub
        </Link>
        <nav className="flex gap-1 overflow-x-auto text-sm">
          {LINKS.map(([href, label]) => (
            <Link
              key={href}
              href={href}
              className="px-2.5 py-1.5 rounded-md whitespace-nowrap hover:bg-neutral-100"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
