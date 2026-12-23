import { listLessons, listDictationLevels } from "@/lib/queries";
import { PageHeader, Section, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

const DK_LABEL: Record<string, string> = {
  l1: "1 · Einzelwörter — Từ đơn",
  l2: "2 · Lange Wörter — Từ dài, từ ghép",
  l3: "3 · Wortgruppen — Cụm từ",
  l4: "4 · Sätze — Câu",
  l5: "5 · Dialoge — Hội thoại",
  l6: "6 · Texte — Đoạn văn",
};

export default async function HoerenPage() {
  const [audioLessons, dkLevels] = await Promise.all([listLessons({ hasAudio: true }), listDictationLevels()]);

  return (
    <div>
      <PageHeader title="🎧 Hören – Nghe" subtitle="Luyện nghe & chính tả theo 6 cấp độ, bài nghe MP3 trong các bài học" />

      <Section title={`Bài học có audio thật (${audioLessons.length})`}>
        <CardGrid>
          {audioLessons.map((l) => (
            <LinkCard key={l.id} href={`/lessons/${l.id}`} title={l.title} subtitle={l.topics ?? undefined} />
          ))}
        </CardGrid>
      </Section>

      <Section title="Hörverstehen & Diktat (6 cấp độ)">
        <CardGrid>
          {dkLevels.map(({ level, count }) => (
            <LinkCard
              key={level}
              href={`/practice/dictation/${level}`}
              title={DK_LABEL[level] ?? level}
              subtitle={`${count} mục`}
            />
          ))}
        </CardGrid>
      </Section>

      <Section title="Luyện thi Goethe — Hören">
        <CardGrid>
          <LinkCard href="/practice?skill=hoeren" title="📝 Đề nghe theo cấp độ A1–C1" />
        </CardGrid>
      </Section>
    </div>
  );
}
