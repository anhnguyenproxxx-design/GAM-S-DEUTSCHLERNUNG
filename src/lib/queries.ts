import { supabaseServer } from "@/lib/supabase/server";
import type {
  LessonRow,
  VocabSourceRow,
  VocabWordRow,
  IdiomRow,
  ReadingItemRow,
  GrammarNodeRow,
  GrammarTaxonomyRow,
  ExamTaskRow,
} from "@/types/content";

export async function listLessons(opts: { category?: string; hasAudio?: boolean } = {}) {
  const supabase = supabaseServer();
  let q = supabase.from("lessons").select("*").order("title");
  if (opts.category) q = q.eq("category", opts.category);
  if (opts.hasAudio !== undefined) q = q.eq("has_audio", opts.hasAudio);
  const { data, error } = await q;
  if (error) throw error;
  return data as LessonRow[];
}

export async function getLesson(id: string) {
  const supabase = supabaseServer();
  const { data, error } = await supabase.from("lessons").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as LessonRow | null;
}

export async function getLessonAudioUrl(mp3Id: string | null) {
  if (!mp3Id) return null;
  const supabase = supabaseServer();
  const { data: row } = await supabase.from("lesson_audio").select("storage_path").eq("id", mp3Id).maybeSingle();
  if (!row) return null;
  const { data } = supabase.storage.from("lesson-audio").getPublicUrl(row.storage_path);
  return data.publicUrl;
}

export async function listVocabSources() {
  const supabase = supabaseServer();
  const { data, error } = await supabase.from("vocab_sources").select("*").order("category").order("title");
  if (error) throw error;
  return data as VocabSourceRow[];
}

export async function getVocabSource(id: string) {
  const supabase = supabaseServer();
  const { data, error } = await supabase.from("vocab_sources").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as VocabSourceRow | null;
}

export async function listVocabWords(sourceId: string) {
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("vocab_words")
    .select("*")
    .eq("source_id", sourceId)
    .order("id");
  if (error) throw error;
  return data as VocabWordRow[];
}

export async function searchVocabWords(query: string, limit = 60) {
  const supabase = supabaseServer();
  const { data, error } = await supabase
    .from("vocab_words")
    .select("*")
    .or(`word_de.ilike.%${query}%,meaning_vi.ilike.%${query}%`)
    .limit(limit);
  if (error) throw error;
  return data as VocabWordRow[];
}

export async function listIdioms() {
  const supabase = supabaseServer();
  const { data, error } = await supabase.from("idioms").select("*").order("category").order("phrase");
  if (error) throw error;
  return data as IdiomRow[];
}

export async function listReadingItems() {
  const supabase = supabaseServer();
  const { data, error } = await supabase.from("reading_items").select("*").order("cefr").order("title");
  if (error) throw error;
  return data as ReadingItemRow[];
}

export async function listGrammarNodes() {
  const supabase = supabaseServer();
  const { data, error } = await supabase.from("grammar_nodes").select("*").order("level").order("title");
  if (error) throw error;
  return data as GrammarNodeRow[];
}

export async function getGrammarNode(id: string) {
  const supabase = supabaseServer();
  const { data, error } = await supabase.from("grammar_nodes").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as GrammarNodeRow | null;
}

export async function getGrammarTaxonomy() {
  const supabase = supabaseServer();
  const { data, error } = await supabase.from("grammar_taxonomy").select("*").eq("id", 1).maybeSingle();
  if (error) throw error;
  return data as GrammarTaxonomyRow | null;
}

export async function listExamTasks(opts: { level?: string; skill?: string } = {}) {
  const supabase = supabaseServer();
  let q = supabase.from("exam_tasks").select("*").order("level").order("skill").order("position");
  if (opts.level) q = q.eq("level", opts.level);
  if (opts.skill) q = q.eq("skill", opts.skill);
  const { data, error } = await q;
  if (error) throw error;
  return data as ExamTaskRow[];
}

export async function getExamTask(id: number) {
  const supabase = supabaseServer();
  const { data, error } = await supabase.from("exam_tasks").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return data as ExamTaskRow | null;
}

export async function listDictationLevels() {
  const supabase = supabaseServer();
  const { data, error } = await supabase.from("dictation_items").select("level").order("level");
  if (error) throw error;
  const counts = new Map<string, number>();
  for (const row of data ?? []) counts.set(row.level, (counts.get(row.level) ?? 0) + 1);
  return [...counts.entries()].map(([level, count]) => ({ level, count }));
}
