#!/usr/bin/env node
// Uploads the 11 real lesson mp3 files (content-source/audio/) to a Supabase
// Storage bucket named "lesson-audio", and updates lesson_audio.bytes with
// the actual uploaded size. Run this once after `node scripts/migrate-content.mjs --push`.
//
// Usage:
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/upload-audio.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const AUDIO_DIR = path.join(ROOT, "content-source", "audio");
const BUCKET = "lesson-audio";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY first.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

if (!fs.existsSync(AUDIO_DIR)) {
  console.error(`No audio directory at ${AUDIO_DIR} — nothing to upload.`);
  process.exit(1);
}

const { error: bucketErr } = await supabase.storage.createBucket(BUCKET, { public: true });
if (bucketErr && !/already exists/i.test(bucketErr.message)) {
  console.error("Could not create/confirm bucket:", bucketErr.message);
  process.exit(1);
}

const files = fs.readdirSync(AUDIO_DIR).filter((f) => f.toLowerCase().endsWith(".mp3"));
console.log(`Uploading ${files.length} file(s) to bucket "${BUCKET}"...`);

for (const file of files) {
  const fullPath = path.join(AUDIO_DIR, file);
  const bytes = fs.readFileSync(fullPath);
  const { error: upErr } = await supabase.storage
    .from(BUCKET)
    .upload(file, bytes, { contentType: "audio/mpeg", upsert: true });
  if (upErr) {
    console.error(`  FAILED ${file}:`, upErr.message);
    continue;
  }
  const id = file.replace(/\.mp3$/i, "");
  const { error: updErr } = await supabase
    .from("lesson_audio")
    .update({ storage_path: file, bytes: bytes.length })
    .eq("id", id);
  if (updErr) {
    console.error(`  uploaded ${file} but failed to update lesson_audio row:`, updErr.message);
  } else {
    console.log(`  ok  ${file}  (${(bytes.length / 1024 / 1024).toFixed(1)} MB)`);
  }
}
console.log("Done.");
