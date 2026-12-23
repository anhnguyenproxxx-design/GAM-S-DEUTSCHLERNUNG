import { notFound } from "next/navigation";
import { getVocabSource, listVocabWords } from "@/lib/queries";
import { PageHeader } from "@/components/ui";
import VocabSourceView from "@/components/vocab-source-view";

export const dynamic = "force-dynamic";

export default async function VocabSourcePage({ params }: { params: Promise<{ sourceId: string }> }) {
  const { sourceId } = await params;
  const source = await getVocabSource(sourceId);
  if (!source) notFound();
  const words = await listVocabWords(sourceId);

  return (
    <div>
      <PageHeader title={source.title} subtitle={`${source.level ?? "—"} · ${words.length} từ`} />
      <VocabSourceView words={words} />
    </div>
  );
}
