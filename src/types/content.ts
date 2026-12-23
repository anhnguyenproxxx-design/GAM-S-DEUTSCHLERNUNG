// Hand-written types for the migrated content. The original app's data was
// dynamically typed across ~1000 lines of UI code with many optional,
// loosely-shaped fields; these types cover the fields actually rendered by
// this v1 website and fall back to `unknown`/optional for the long tail,
// rather than over-specifying shapes that were never contractually fixed in
// the source.

export type Sentence = [index: number, de: string, en: string, vi: string];
export type VocabEntry = [de: string, pos: string, vi: string, en: string, example: string, note: string];
export type QuizItem = { t: string; q: string; o: string[]; a: number; ex?: string };
export type GrammarDrill = { t: string; p: string; a: string; n?: string };
export type DialogueLine = [speaker: string, de: string, en: string, vi: string];
export type DialogueBlock = { n: string; l: DialogueLine[] };
export type SpeakWriteTask = { lv: string; t: "speak" | "write"; p: string };

export interface LiteraryAnalysis {
  mainMessage?: string;
  symbolism?: string;
  characterMotivation?: string;
  historicalContext?: string;
  ethicalQuestions?: string;
  alternativeInterpretations?: string;
}

export interface LiteraryInfo {
  genre?: string;
  author?: string;
  work?: string;
  firstPublished?: string;
  publicDomain?: boolean;
  atClassification?: string;
  sourceNote?: string;
  sourceUrlToVerify?: string;
  literaryAnalysis?: LiteraryAnalysis;
  discussionQuestions?: string[];
}

export interface LessonData {
  cat: "podcast" | "biz" | "exam" | "lit" | "news" | string;
  s: Sentence[];
  p: string[]; // paragraph/section titles
  v: VocabEntry[];
  ph?: string[]; // notable phrases
  q: QuizItem[];
  g: GrammarDrill[];
  d: DialogueBlock[];
  norm?: [string, string, string][];
  orig: string; // full original German text
  coll?: unknown[]; // Kollokationen, see original app for exact shape
  idioms?: unknown[];
  lit?: LiteraryInfo;
  sw?: SpeakWriteTask[];
  [key: string]: unknown;
}

export interface LessonRow {
  id: string;
  title: string;
  topics: string | null;
  level: string | null;
  category: string;
  mp3_id: string | null;
  has_audio: boolean;
  note: string | null;
  dlg_end: number | null;
  data: LessonData;
}

export interface LessonAudioRow {
  id: string;
  storage_path: string;
  duration_sec: number | null;
  bytes: number | null;
}

export interface VocabSourceRow {
  id: string;
  title: string;
  level: string | null;
  category: "exam" | "list" | "media" | "lit" | "news" | string;
  word_count: number;
}

export interface VocabWordRow {
  id: number;
  source_id: string;
  word_de: string;
  ipa: string | null;
  pos: string | null;
  extra_form: string | null;
  meaning_vi: string | null;
  example_de: string | null;
  topic_group: string | null;
}

export interface IdiomRow {
  id: number;
  phrase: string;
  category: string | null;
  data: {
    phrase: string;
    type?: string;
    literal?: string;
    figurative?: string;
    culture?: string;
    register?: string;
    example?: string;
    cat?: string;
  };
}

export interface ReadingItemRow {
  id: number;
  title: string;
  cefr: string | null;
  genre: string | null;
  fully_lesson: string | null;
  data: {
    title: string;
    author?: string;
    source?: string;
    url?: string;
    topic?: string;
    cefr?: string;
    len_words?: string;
    desc?: string;
    status?: string;
  };
}

export interface GrammarNodeRow {
  id: string;
  level: string | null;
  group_key: string | null;
  title: string;
  data: Record<string, unknown>;
}

export interface GrammarTaxonomyRow {
  id: 1;
  data: {
    tax: { lv: [string, string][]; grp: [string, string, string[]][] };
    cmp: unknown[];
  };
}

export interface ExamTaskRow {
  id: number;
  level: string;
  skill: "lesen" | "hoeren" | "schreiben" | "sprechen";
  position: number;
  data: Record<string, unknown>;
}

export interface DictationItemRow {
  id: number;
  level: string;
  position: number;
  data: unknown;
}
