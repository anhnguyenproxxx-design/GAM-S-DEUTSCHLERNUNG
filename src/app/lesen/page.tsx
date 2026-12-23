import Link from "next/link";
import { listReadingItems, listLessons } from "@/lib/queries";
import { PageHeader, Section, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function LesenPage() {
  const [readings, litLessons] = await Promise.all([listReadingItems(), listLessons({ category: "lit" })]);

  return (
    <div>
      <PageHeader title="📖 Lesen – Đọc" subtitle="Thư viện đọc tiếng Đức thật, truyện Grimm có phân tích văn học, báo chí" />

      <Section title={`📖 Văn học & truyện cổ Grimm (${litLessons.length} bài, có quiz + phân tích)`}>
        <CardGrid>
          {litLessons.slice(0, 12).map((l) => (
            <LinkCard key={l.id} href={`/lessons/${l.id}`} title={l.title} subtitle={l.level ?? undefined} />
          ))}
        </CardGrid>
        {litLessons.length > 12 && (
          <Link href="/lessons?cat=lit" className="inline-block mt-3 text-sm underline">
            Xem tất cả {litLessons.length} bài →
          </Link>
        )}
      </Section>

      <Section title={`📚 Thư viện đọc — nguồn thật (${readings.length})`}>
        <CardGrid>
          {readings.map((r) => (
            <LinkCard
              key={r.id}
              href={r.fully_lesson ? `/lessons/${r.fully_lesson}` : (r.data.url ?? "#")}
              title={r.title}
              subtitle={`${r.cefr ?? "—"} · ${r.data.author ?? ""}${r.fully_lesson ? " · đã có bài học tương tác" : ""}`}
            />
          ))}
        </CardGrid>
      </Section>

      <Section title="Luyện thi Goethe — Lesen">
        <CardGrid>
          <LinkCard href="/practice?skill=lesen" title="📝 Đề đọc theo cấp độ A1–C1" />
        </CardGrid>
      </Section>
    </div>
  );
}
