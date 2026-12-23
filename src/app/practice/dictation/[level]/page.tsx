import { supabaseServer } from "@/lib/supabase/server";
import { PageHeader } from "@/components/ui";
import DictationPractice from "@/components/dictation-practice";

export const dynamic = "force-dynamic";

export default async function DictationLevelPage({ params }: { params: Promise<{ level: string }> }) {
  const { level } = await params;
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("dictation_items")
    .select("position, data")
    .eq("level", level)
    .order("position")
    .limit(60);
  if (error) throw error;

  return (
    <div>
      <PageHeader title={`Hörverstehen & Diktat — ${level.toUpperCase()}`} subtitle={`${data?.length ?? 0} mục (hiển thị tối đa 60)`} />
      <DictationPractice items={(data ?? []).map((r) => r.data) as never} />
    </div>
  );
}
