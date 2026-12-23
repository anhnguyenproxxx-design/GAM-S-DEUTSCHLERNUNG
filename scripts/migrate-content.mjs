#!/usr/bin/env node
// Extracts content from content-source/ (a snapshot of the original single-
// file Claude Artifact's data files) into seed JSON files under
// supabase/seed/*.generated.json, one per table, matching
// supabase/migrations/0001_init.sql exactly.
//
// Usage:
//   node scripts/migrate-content.mjs                 # just write the seed files
//   node scripts/migrate-content.mjs --push           # also upsert into Supabase
//                                                      # (needs SUPABASE_URL +
//                                                      #  SUPABASE_SERVICE_ROLE_KEY)
//
// This script only ever uses the service-role key, and only from your own
// machine/CI — never ship it to the browser.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadJsObject } from "./lib/load-js-object.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRC = path.join(ROOT, "content-source");
const OUT = path.join(ROOT, "supabase", "seed");
fs.mkdirSync(OUT, { recursive: true });

const readJson = (name) => JSON.parse(fs.readFileSync(path.join(SRC, name), "utf8"));
const writeSeed = (name, rows) => {
  const file = path.join(OUT, `${name}.generated.json`);
  fs.writeFileSync(file, JSON.stringify(rows, null, 1));
  console.log(`wrote ${rows.length.toString().padStart(5)} rows -> ${path.relative(ROOT, file)}`);
};

// ---------------------------------------------------------------------------
// 1. Lessons + lesson_audio   (conv.js)
// ---------------------------------------------------------------------------
const CONV = loadJsObject(path.join(SRC, "conv.js"), "CONV");
const AUDIO_DIR = path.join(SRC, "audio");
const audioFiles = fs.existsSync(AUDIO_DIR)
  ? new Set(fs.readdirSync(AUDIO_DIR).map((f) => f.replace(/\.mp3$/i, "")))
  : new Set();

let dlgEndSanitizedCount = 0;
const lessonAudioRows = [];
const lessonRows = CONV.lessons.map((l) => {
  // NOTE: `note` is kept in `rest`/`data` too (not just the flat column) and
  // `dlgEnd` is *always* kept in `data.dlgEnd` verbatim, whatever its type —
  // see the sanitization note below for why.
  const { id, title, topics, lv, mp3, ...rest } = l;
  const mp3Id = mp3 && mp3.trim() ? mp3.trim() : null;
  if (mp3Id && !lessonAudioRows.some((a) => a.id === mp3Id)) {
    lessonAudioRows.push({
      id: mp3Id,
      storage_path: `${mp3Id}.mp3`,
      duration_sec: null, // filled in by scripts/upload-audio.mjs after probing the file
      bytes: audioFiles.has(mp3Id) ? fs.statSync(path.join(AUDIO_DIR, `${mp3Id}.mp3`)).size : null,
    });
  }
  // Data quality note found during migration: for 83 of the 94 lessons
  // (the Grimm/literature batch, built across many earlier sessions), the
  // `dlgEnd` field was accidentally populated with a leftover note string
  // (e.g. "📖 Xem tab 'Văn học & Mạng lưới từ' để biết nguồn gốc.") instead
  // of a numeric dialogue-end index or being left unset. The lessons table's
  // `dlg_end` column is typed integer, so a non-numeric value is sanitized
  // to NULL there — but the original value is always preserved verbatim in
  // `data.dlgEnd` (part of `rest`), so nothing is lost, only mistyped data is
  // kept out of the typed column.
  const rawDlgEnd = rest.dlgEnd;
  const numericDlgEnd = typeof rawDlgEnd === "number" ? rawDlgEnd : null;
  if (rawDlgEnd !== undefined && rawDlgEnd !== null && typeof rawDlgEnd !== "number") dlgEndSanitizedCount++;
  return {
    id,
    title,
    topics: topics ?? null,
    level: lv ?? null,
    category: rest.cat ?? "podcast",
    mp3_id: mp3Id,
    note: rest.note ?? null,
    dlg_end: numericDlgEnd,
    // Everything else (s,p,v,ph,q,g,d,norm,orig,coll,idioms,lit,sw,cat,note,
    // dlgEnd,...) kept verbatim so no field is ever silently dropped, even
    // the mistyped dlgEnd strings above.
    data: rest,
  };
});
if (dlgEndSanitizedCount) {
  console.warn(
    `note: ${dlgEndSanitizedCount} lesson(s) had a non-numeric \`dlgEnd\` in the source data; ` +
      `dlg_end was set to NULL for those rows but the original value is kept in data.dlgEnd.`
  );
}
writeSeed("lesson_audio", lessonAudioRows);
writeSeed("lessons", lessonRows);

const missingAudio = lessonAudioRows.filter((a) => a.bytes === null).map((a) => a.id);
if (missingAudio.length) {
  console.warn(
    `warning: ${missingAudio.length} lesson(s) reference audio not found in content-source/audio/: ${missingAudio.join(", ")}`
  );
}

// ---------------------------------------------------------------------------
// 2. Vocabulary  (all6.json -> {meta, data})
// ---------------------------------------------------------------------------
const VOCAB = readJson("all6.json");
const vocabSourceRows = VOCAB.meta.map((m) => ({
  id: m.id,
  title: m.t,
  level: m.l ?? null,
  category: m.k,
  word_count: m.n ?? (VOCAB.data[m.id] ? VOCAB.data[m.id].length : 0),
}));
const vocabWordRows = [];
for (const [sourceId, words] of Object.entries(VOCAB.data)) {
  for (const w of words) {
    vocabWordRows.push({
      source_id: sourceId,
      word_de: w.w,
      ipa: w.i ?? null,
      pos: w.p ?? null,
      extra_form: w.f ?? null,
      meaning_vi: w.v ?? null,
      example_de: w.e ?? null,
      topic_group: w.g ?? null,
    });
  }
}
writeSeed("vocab_sources", vocabSourceRows);
writeSeed("vocab_words", vocabWordRows);

// ---------------------------------------------------------------------------
// 3. Dictation items  (dik2.json -> {l1..l6:[...]})
// ---------------------------------------------------------------------------
const DIK = readJson("dik2.json");
const dictationRows = [];
for (const [level, items] of Object.entries(DIK)) {
  items.forEach((item, position) => {
    dictationRows.push({ level, position, data: item });
  });
}
writeSeed("dictation_items", dictationRows);

// ---------------------------------------------------------------------------
// 4. Idioms  (idioms.json -> {items:[...]})
// ---------------------------------------------------------------------------
const IDIOM = readJson("idioms.json");
const idiomRows = IDIOM.items.map((it) => ({
  phrase: it.phrase,
  category: it.cat ?? null,
  data: it,
}));
writeSeed("idioms", idiomRows);

// ---------------------------------------------------------------------------
// 5. Reading library  (readinglib.json -> {items:[...]})
// ---------------------------------------------------------------------------
const READLIB = readJson("readinglib.json");
const lessonIds = new Set(lessonRows.map((l) => l.id));
const readingRows = READLIB.items.map((it) => ({
  title: it.title,
  cefr: it.cefr ?? null,
  genre: it.genre ?? null,
  fully_lesson: it.fully_lesson && lessonIds.has(it.fully_lesson) ? it.fully_lesson : null,
  data: it,
}));
writeSeed("reading_items", readingRows);

// ---------------------------------------------------------------------------
// 6. Grammar  (grammar.js -> GRAM = {tax, lessons, cmp})
// ---------------------------------------------------------------------------
const GRAM = loadJsObject(path.join(SRC, "grammar.js"), "GRAM");
writeSeed("grammar_taxonomy", [{ id: 1, data: { tax: GRAM.tax, cmp: GRAM.cmp } }]);
const grammarNodeRows = GRAM.lessons.map((n) => ({
  id: n.id,
  level: n.lv ?? null,
  group_key: n.grp ?? null,
  title: n.de ?? n.vi ?? n.id,
  data: n,
}));
writeSeed("grammar_nodes", grammarNodeRows);

// ---------------------------------------------------------------------------
// 7. Exam tasks  (exam.js -> EXAM[level][skill][...])
// ---------------------------------------------------------------------------
const EXAM = loadJsObject(path.join(SRC, "exam.js"), "EXAM");
const examRows = [];
for (const [level, bySkill] of Object.entries(EXAM)) {
  for (const [skill, tasks] of Object.entries(bySkill)) {
    tasks.forEach((task, position) => {
      examRows.push({ level, skill, position, data: task });
    });
  }
}
writeSeed("exam_tasks", examRows);

console.log("\nDone. Seed files are in supabase/seed/*.generated.json.");

// ---------------------------------------------------------------------------
// Optional: push straight into a live Supabase project
// ---------------------------------------------------------------------------
if (process.argv.includes("--push")) {
  const { createClient } = await import("@supabase/supabase-js");
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error(
      "\n--push requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY env vars (service-role key, not anon key)."
    );
    process.exit(1);
  }
  const supabase = createClient(url, key, { auth: { persistSession: false } });

  const tables = [
    ["lesson_audio", lessonAudioRows, "id"],
    ["lessons", lessonRows, "id"],
    ["vocab_sources", vocabSourceRows, "id"],
    ["vocab_words", vocabWordRows, null], // identity pk, no natural conflict key -> plain insert
    ["dictation_items", dictationRows, null],
    ["idioms", idiomRows, null],
    ["reading_items", readingRows, null],
    ["grammar_taxonomy", [{ id: 1, data: { tax: GRAM.tax, cmp: GRAM.cmp } }], "id"],
    ["grammar_nodes", grammarNodeRows, "id"],
    ["exam_tasks", examRows, null],
  ];

  for (const [table, rows, conflictKey] of tables) {
    if (!rows.length) continue;
    if (!conflictKey) {
      // No natural unique key in the source data (identity bigint pk only):
      // clear the table first so re-running this script stays idempotent
      // instead of duplicating rows on every run.
      const { error: delErr } = await supabase.from(table).delete().gt("id", 0);
      if (delErr) {
        console.error(`\nFailed clearing ${table} before reseed:`, delErr.message);
        process.exit(1);
      }
    }
    // Chunk to stay well under request size limits.
    const chunkSize = 500;
    for (let i = 0; i < rows.length; i += chunkSize) {
      const chunk = rows.slice(i, i + chunkSize);
      const q = conflictKey
        ? supabase.from(table).upsert(chunk, { onConflict: conflictKey })
        : supabase.from(table).insert(chunk);
      const { error } = await q;
      if (error) {
        console.error(`\nFailed pushing to ${table} (rows ${i}-${i + chunk.length}):`, error.message);
        process.exit(1);
      }
    }
    console.log(`pushed ${rows.length} rows -> ${table}`);
  }
  console.log("\nPush complete. Next: node scripts/upload-audio.mjs --push");
}
