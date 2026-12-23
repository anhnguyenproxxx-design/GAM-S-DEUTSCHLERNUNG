import { listExamTasks, listDictationLevels } from "@/lib/queries";
import { PageHeader, Section, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

const LEVELS = ["A1", "A2", "B1", "B2", "C1"];
const SKILLS: [string, string][] = [
  ["lesen", "📖 Lesen"],
  ["hoeren", "🎧 Hören"],
  ["schreiben", "✍️ Schreiben"],
  ["sprechen", "🗣️ Sprechen"],
];

export default async function PracticePage({
  searchParams,
}: {
  searchParams: Promise<{ skill?: string }>;
}) {
  const { skill } = await searchParams;
  const [tasks, dkLevels] = await Promise.all([listExamTasks({ skill }), listDictationLevels()]);

  const bucket = new Map<string, typeof tasks>();
  for (const t of tasks) {
    const key = `${t.level}|${t.skill}`;
    if (!bucket.has(key)) bucket.set(key, []);
    bucket.get(key)!.push(t);
  }

  return (
    <div>
      <PageHeader title="📝 Luyện tập & Kiểm tra" subtitle="Bài luyện soạn theo cấu trúc đề Goethe-Zertifikat A1–C1 (không phải đề thi gốc)" />

      <Section title="Prüfungstraining A1–C1">
        <div className="space-y-5">
          {LEVELS.map((lv) => (
            <div key={lv}>
              <div className="text-sm font-medium text-neutral-500 mb-2">{lv}</div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {SKILLS.filter(([sk]) => !skill || sk === skill).map(([sk, label]) => {
                  const list = bucket.get(`${lv}|${sk}`) ?? [];
                  if (!list.length) return null;
                  return (
                    <a
                      key={sk}
                      href={`/practice/${lv}/${sk}`}
                      className="block rounded-xl border bg-white p-3 hover:border-neutral-400 text-sm"
                    >
                      <div className="font-medium">{label}</div>
                      <div className="text-neutral-400">{list.length} bài</div>
                    </a>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Hörverstehen & Diktat">
        <CardGrid>
          {dkLevels.map(({ level, count }) => (
            <LinkCard key={level} href={`/practice/dictation/${level}`} title={level.toUpperCase()} subtitle={`${count} mục`} />
          ))}
        </CardGrid>
      </Section>
    </div>
  );
}
