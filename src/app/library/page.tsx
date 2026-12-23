import Link from "next/link";
import { listIdioms, listReadingItems, listLessons } from "@/lib/queries";
import { PageHeader, Section, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  const [idioms, readings, lessons] = await Promise.all([listIdioms(), listReadingItems(), listLessons()]);

  return (
    <div>
      <PageHeader title="🗂 Learning Library" subtitle="Toàn bộ tài nguyên học tập: bài học, bài đọc, thành ngữ" />

      <Section title={`📺 Tất cả bài học (${lessons.length})`}>
        <CardGrid>
          {lessons.slice(0, 9).map((l) => (
            <LinkCard key={l.id} href={`/lessons/${l.id}`} title={l.title} subtitle={l.level ?? undefined} />
          ))}
        </CardGrid>
        <Link href="/lessons" className="inline-block mt-3 text-sm underline">
          Xem tất cả {lessons.length} bài →
        </Link>
      </Section>

      <Section title={`📚 Thư viện đọc (${readings.length})`}>
        <CardGrid>
          {readings.slice(0, 9).map((r) => (
            <LinkCard key={r.id} href={r.fully_lesson ? `/lessons/${r.fully_lesson}` : (r.data.url ?? "#")} title={r.title} subtitle={r.cefr ?? undefined} />
          ))}
        </CardGrid>
      </Section>

      <Section title={`📜 Thành ngữ & Tục ngữ (${idioms.length})`}>
        <div id="idioms" className="rounded-xl border bg-white divide-y">
          {idioms.map((idiom) => (
            <div key={idiom.id} className="p-4">
              <div className="font-medium text-sm">{idiom.phrase}</div>
              <div className="text-sm text-neutral-600 mt-1">{idiom.data.figurative}</div>
              {idiom.data.example && <div className="text-xs text-neutral-400 mt-1 italic">{idiom.data.example}</div>}
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
