import { listExamTasks } from "@/lib/queries";
import { PageHeader, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function PracticeLevelSkillPage({
  params,
}: {
  params: Promise<{ level: string; skill: string }>;
}) {
  const { level, skill } = await params;
  const tasks = await listExamTasks({ level, skill });

  return (
    <div>
      <PageHeader title={`${level} · ${skill}`} subtitle={`${tasks.length} bài luyện`} />
      <CardGrid>
        {tasks.map((t) => (
          <LinkCard key={t.id} href={`/practice/task/${t.id}`} title={(t.data as { t?: string }).t ?? `Bài ${t.position + 1}`} />
        ))}
      </CardGrid>
    </div>
  );
}
