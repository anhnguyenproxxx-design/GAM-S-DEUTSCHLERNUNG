import { listExamTasks } from "@/lib/queries";
import { PageHeader, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function SchreibenPage() {
  const tasks = await listExamTasks({ skill: "schreiben" });

  return (
    <div>
      <PageHeader title="✍️ Schreiben – Viết" subtitle="Luyện viết theo cấu trúc đề Goethe A1–C1, có Redemittel & bài mẫu để tự chấm" />
      <CardGrid>
        {tasks.map((t) => (
          <LinkCard
            key={t.id}
            href={`/practice/task/${t.id}`}
            title={(t.data as { t?: string }).t ?? `Bài ${t.position + 1}`}
            subtitle={t.level}
          />
        ))}
      </CardGrid>
    </div>
  );
}
