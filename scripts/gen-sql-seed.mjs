#!/usr/bin/env node
// Turns supabase/seed/*.generated.json into plain INSERT-statement .sql files
// (supabase/seed_sql/NN_table_partM.sql), chunked to stay well under the
// Supabase MCP execute_sql ~2MB-per-call limit. This is an alternative to
// scripts/migrate-content.mjs --push for environments where only the
// Supabase *management* connector (execute_sql) is available and no
// service-role key can be obtained (the MCP connector deliberately never
// exposes secret keys).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SEED = path.join(ROOT, "supabase", "seed");
const OUT = path.join(ROOT, "supabase", "seed_sql");
fs.mkdirSync(OUT, { recursive: true });
for (const f of fs.readdirSync(OUT)) fs.unlinkSync(path.join(OUT, f));

const MAX_CHARS = 180_000;

function sqlText(v) {
  if (v === null || v === undefined) return "NULL";
  return `'${String(v).replace(/'/g, "''")}'`;
}
function sqlNum(v) {
  if (v === null || v === undefined) return "NULL";
  return String(v);
}
function sqlJsonb(v) {
  if (v === null || v === undefined) return "NULL";
  const json = JSON.stringify(v);
  let tag = "j";
  while (json.includes(`$${tag}$`)) tag += "x";
  return `$${tag}$${json}$${tag}$::jsonb`;
}

function writeTable(fileBase, table, columns, rows, colTypes, maxRowsPerChunk = Infinity) {
  if (!rows.length) return;
  let chunkIdx = 0;
  let buf = "";
  let count = 0;

  const flush = () => {
    if (!buf) return;
    const file = path.join(OUT, `${fileBase}_part${String(chunkIdx).padStart(2, "0")}.sql`);
    fs.writeFileSync(file, buf);
    console.log(`wrote ${String(count).padStart(5)} rows -> ${path.relative(ROOT, file)}`);
    chunkIdx++;
    buf = "";
    count = 0;
  };

  let stmt = `insert into ${table} (${columns.join(",")}) values\n`;
  buf = stmt;
  let first = true;
  for (const row of rows) {
    const vals = columns.map((c, i) => {
      const v = row[c];
      const t = colTypes[i];
      if (t === "jsonb") return sqlJsonb(v);
      if (t === "num") return sqlNum(v);
      if (t === "bool") return v === null || v === undefined ? "NULL" : v ? "true" : "false";
      return sqlText(v);
    });
    const tuple = `(${vals.join(",")})`;
    const addition = (first ? "" : ",\n") + tuple;
    if ((buf.length + addition.length > MAX_CHARS || count >= maxRowsPerChunk) && !first) {
      buf = buf.replace(/,\n$/, "") + ";\n";
      flush();
      buf = stmt;
      first = true;
    }
    buf += (first ? "" : ",\n") + tuple;
    first = false;
    count++;
  }
  buf += ";\n";
  flush();
}

const load = (name) => JSON.parse(fs.readFileSync(path.join(SEED, `${name}.generated.json`), "utf8"));

writeTable("01_lesson_audio", "lesson_audio", ["id", "storage_path", "duration_sec", "bytes"], load("lesson_audio"), [
  "text",
  "text",
  "num",
  "num",
]);
writeTable(
  "02_lessons",
  "lessons",
  ["id", "title", "topics", "level", "category", "mp3_id", "note", "dlg_end", "data"],
  load("lessons"),
  ["text", "text", "text", "text", "text", "text", "text", "num", "jsonb"],
  1 // one lesson per file: a single row's JSON can be ~130KB, too big to batch safely
);
writeTable(
  "03_vocab_sources",
  "vocab_sources",
  ["id", "title", "level", "category", "word_count"],
  load("vocab_sources"),
  ["text", "text", "text", "text", "num"]
);
writeTable(
  "04_vocab_words",
  "vocab_words",
  ["source_id", "word_de", "ipa", "pos", "extra_form", "meaning_vi", "example_de", "topic_group"],
  load("vocab_words"),
  ["text", "text", "text", "text", "text", "text", "text", "text"]
);
writeTable("05_dictation_items", "dictation_items", ["level", "position", "data"], load("dictation_items"), [
  "text",
  "num",
  "jsonb",
]);
writeTable("06_idioms", "idioms", ["phrase", "category", "data"], load("idioms"), ["text", "text", "jsonb"]);
writeTable(
  "07_reading_items",
  "reading_items",
  ["title", "cefr", "genre", "fully_lesson", "data"],
  load("reading_items"),
  ["text", "text", "text", "text", "jsonb"]
);
writeTable("08_grammar_taxonomy", "grammar_taxonomy", ["id", "data"], load("grammar_taxonomy"), ["num", "jsonb"]);
writeTable(
  "09_grammar_nodes",
  "grammar_nodes",
  ["id", "level", "group_key", "title", "data"],
  load("grammar_nodes"),
  ["text", "text", "text", "text", "jsonb"]
);
writeTable("10_exam_tasks", "exam_tasks", ["level", "skill", "position", "data"], load("exam_tasks"), [
  "text",
  "text",
  "num",
  "jsonb",
]);

console.log("\nDone. Run each file in supabase/seed_sql/ (in filename order) via the Supabase execute_sql tool.");
