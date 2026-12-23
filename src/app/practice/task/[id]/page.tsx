import { notFound } from "next/navigation";
import { getExamTask } from "@/lib/queries";
import { PageHeader } from "@/components/ui";
import ExamTaskView from "@/components/exam-task-view";

export const dynamic = "force-dynamic";

export default async function ExamTaskPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const task = await getExamTask(Number(id));
  if (!task) notFound();

  return (
    <div>
      <PageHeader title={`${task.level} · ${task.skill}`} />
      <ExamTaskView skill={task.skill} data={task.data} />
    </div>
  );
}
