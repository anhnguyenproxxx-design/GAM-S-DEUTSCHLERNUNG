import { listLessons } from "@/lib/queries";
import { PageHeader, Section, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function SprechenPage() {
  const lessons = await listLessons();
  const withDialogue = lessons.filter((l) => l.data.d && l.data.d.length > 0);

  return (
    <div>
      <PageHeader title="🗣 Sprechen – Nói" subtitle="Hội thoại theo chủ đề, đóng vai, luyện nói theo mẫu" />

      <Section title={`💬 Bài học có hội thoại (${withDialogue.length})`}>
        <CardGrid>
          {withDialogue.map((l) => (
            <LinkCard key={l.id} href={`/lessons/${l.id}`} title={l.title} subtitle={l.topics ?? undefined} />
          ))}
        </CardGrid>
      </Section>

      <Section title="Luyện thi Goethe — Sprechen">
        <CardGrid>
          <LinkCard href="/practice?skill=sprechen" title="📝 Đề nói theo cấp độ A1–C1" />
        </CardGrid>
      </Section>
    </div>
  );
}
