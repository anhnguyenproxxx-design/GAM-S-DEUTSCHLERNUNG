import { listVocabSources, searchVocabWords } from "@/lib/queries";
import { PageHeader, Section, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

const CAT_LABEL: Record<string, string> = {
  exam: "📝 Đề thi Goethe",
  list: "📋 Danh sách từ",
  media: "🎬 Video, podcast, báo & mạng xã hội",
  lit: "📖 Văn học Đức (Märchen, Fabel...)",
  news: "📰 Báo chí Đức (Sachartikel)",
};

export default async function WortschatzPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const sources = await listVocabSources();
  const searchResults = q && q.trim().length >= 2 ? await searchVocabWords(q.trim()) : null;

  const byCategory = new Map<string, typeof sources>();
  for (const s of sources) {
    if (!byCategory.has(s.category)) byCategory.set(s.category, []);
    byCategory.get(s.category)!.push(s);
  }
  const totalWords = sources.reduce((sum, s) => sum + s.word_count, 0);

  return (
    <div>
      <PageHeader title="📚 Wortschatz – Từ vựng" subtitle={`${totalWords.toLocaleString("vi-VN")} từ trong ${sources.length} nguồn`} />

      <form className="mb-8" action="/wortschatz">
        <input
          name="q"
          defaultValue={q ?? ""}
          placeholder="Tìm từ (tiếng Đức hoặc tiếng Việt)…"
          className="w-full rounded-lg border px-3 py-2 text-sm"
        />
      </form>

      {searchResults && (
        <Section title={`Kết quả tìm kiếm (${searchResults.length})`}>
          <div className="rounded-xl border bg-white divide-y">
            {searchResults.map((w) => (
              <div key={w.id} className="p-3 text-sm flex justify-between gap-4">
                <div>
                  <span className="font-medium">{w.word_de}</span>{" "}
                  <span className="text-neutral-400">{w.pos}</span>
                  {w.example_de && <div className="text-xs text-neutral-400 mt-0.5">{w.example_de}</div>}
                </div>
                <div className="text-neutral-600 whitespace-nowrap">{w.meaning_vi}</div>
              </div>
            ))}
          </div>
        </Section>
      )}

      {!searchResults &&
        [...byCategory.entries()].map(([cat, list]) => (
          <Section key={cat} title={`${CAT_LABEL[cat] ?? cat} (${list.length})`}>
            <CardGrid>
              {list.map((s) => (
                <LinkCard key={s.id} href={`/wortschatz/${s.id}`} title={s.title} subtitle={`${s.level ?? "—"} · ${s.word_count} từ`} />
              ))}
            </CardGrid>
          </Section>
        ))}
    </div>
  );
}
