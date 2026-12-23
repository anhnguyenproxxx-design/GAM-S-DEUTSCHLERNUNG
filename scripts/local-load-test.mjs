#!/usr/bin/env node
// NOT part of the deliverable app — a one-off sanity check used while
// developing, since this sandbox has no Docker to run the real Supabase
// stack (PostgREST/GoTrue/Storage) locally. It loads the generated seed
// files straight into a plain local Postgres via node-postgres (bypassing
// PostgREST/RLS entirely) to verify the schema + extracted data are
// consistent (FKs resolve, counts match, representative queries work)
// before the user ever points this at a real Supabase project.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SEED = path.join(ROOT, "supabase", "seed");

const client = new pg.Client({ host: "localhost", user: "postgres", database: "glh_test" });
await client.connect();

const load = (name) => JSON.parse(fs.readFileSync(path.join(SEED, `${name}.generated.json`), "utf8"));

async function insertMany(table, rows, columns) {
  if (!rows.length) return;
  const chunkSize = 500;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    const values = [];
    const tuples = chunk.map((row, ri) => {
      const placeholders = columns.map((c, ci) => {
        values.push(row[c] === undefined ? null : row[c]);
        return `$${ri * columns.length + ci + 1}`;
      });
      return `(${placeholders.join(",")})`;
    });
    const colList = columns.map((c) => (typeof chunk[0][c] === "object" && chunk[0][c] !== null ? `${c}` : c));
    const sql = `insert into ${table} (${colList.join(",")}) values ${tuples.join(",")}`;
    // JSONB columns need explicit cast; stringify objects/arrays before binding.
    const bound = values.map((v) => (v !== null && typeof v === "object" ? JSON.stringify(v) : v));
    await client.query(sql, bound);
  }
}

// Order matters for FKs: lesson_audio before lessons, lessons before reading_items.
await insertMany("lesson_audio", load("lesson_audio"), ["id", "storage_path", "duration_sec", "bytes"]);
await insertMany("lessons", load("lessons"), [
  "id",
  "title",
  "topics",
  "level",
  "category",
  "mp3_id",
  "note",
  "dlg_end",
  "data",
]);
await insertMany("vocab_sources", load("vocab_sources"), ["id", "title", "level", "category", "word_count"]);
await insertMany("vocab_words", load("vocab_words"), [
  "source_id",
  "word_de",
  "ipa",
  "pos",
  "extra_form",
  "meaning_vi",
  "example_de",
  "topic_group",
]);
await insertMany("dictation_items", load("dictation_items"), ["level", "position", "data"]);
await insertMany("idioms", load("idioms"), ["phrase", "category", "data"]);
await insertMany("reading_items", load("reading_items"), ["title", "cefr", "genre", "fully_lesson", "data"]);
await insertMany("grammar_taxonomy", load("grammar_taxonomy"), ["id", "data"]);
await insertMany("grammar_nodes", load("grammar_nodes"), ["id", "level", "group_key", "title", "data"]);
await insertMany("exam_tasks", load("exam_tasks"), ["level", "skill", "position", "data"]);

console.log("\n--- counts ---");
for (const t of [
  "lessons",
  "lesson_audio",
  "vocab_sources",
  "vocab_words",
  "dictation_items",
  "idioms",
  "reading_items",
  "grammar_nodes",
  "exam_tasks",
]) {
  const { rows } = await client.query(`select count(*)::int as n from ${t}`);
  console.log(t.padEnd(16), rows[0].n);
}

console.log("\n--- FK integrity checks ---");
const orphanAudio = await client.query(
  "select count(*)::int as n from lessons l where l.mp3_id is not null and not exists (select 1 from lesson_audio a where a.id = l.mp3_id)"
);
console.log("lessons with dangling mp3_id:", orphanAudio.rows[0].n);
const orphanReading = await client.query(
  "select count(*)::int as n from reading_items r where r.fully_lesson is not null and not exists (select 1 from lessons l where l.id = r.fully_lesson)"
);
console.log("reading_items with dangling fully_lesson:", orphanReading.rows[0].n);

console.log("\n--- representative queries (mirroring src/lib/queries.ts) ---");
const litLessons = await client.query("select count(*)::int as n from lessons where category = 'lit'");
console.log("lessons category=lit:", litLessons.rows[0].n);
const hasAudio = await client.query("select count(*)::int as n from lessons where has_audio = true");
console.log("lessons has_audio=true:", hasAudio.rows[0].n);
const search = await client.query(
  "select word_de, meaning_vi from vocab_words where word_de ilike '%Prüfung%' or meaning_vi ilike '%Prüfung%' limit 5"
);
console.log("search 'Prüfung' ->", search.rows);
const litDetail = await client.query(
  "select id, title, jsonb_extract_path_text(data,'lit','literaryAnalysis','mainMessage') as main_message from lessons where data ? 'lit' limit 1"
);
console.log("sample lit lesson:", litDetail.rows[0]);
const grammarGroups = await client.query("select group_key, count(*)::int as n from grammar_nodes group by group_key order by n desc");
console.log("grammar nodes by group:", grammarGroups.rows);

await client.end();
console.log("\nAll checks completed.");
