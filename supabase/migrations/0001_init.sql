-- German Learning Hub — initial schema
-- Design note: content objects from the original app (lessons, vocab, idioms,
-- reading items, grammar nodes, exam tasks) have rich, irregular nested shapes
-- (literary analysis, dialogue turns, per-direction drills, exam question
-- variants…). Rather than force every nested shape into its own join table
-- (high risk of silently dropping fields while migrating ~94 lessons and
-- 2,200+ words), each table stores the full original object as JSONB in a
-- `data` column, plus a handful of flattened columns used for filtering,
-- search and foreign keys. This preserves 100% fidelity and is still fully
-- queryable (Postgres JSONB + GIN indexes). Relational tables are used where
-- the source data was already flat (vocab words, dictation items).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- LESSONS  (from conv.js -> CONV.lessons, 94 rows at migration time)
-- ---------------------------------------------------------------------------
create table if not exists lessons (
  id           text primary key,          -- original lesson id, e.g. 'nita'
  title        text not null,
  topics       text,                      -- free-text topic list, as in source
  level        text,                      -- e.g. 'A2-B1'
  category     text not null default 'podcast', -- podcast | biz | exam | lit | news
  mp3_id       text,                      -- key into lesson_audio.id, null if no real recording
  has_audio    boolean generated always as (mp3_id is not null and mp3_id <> '') stored,
  note         text,
  dlg_end      integer,
  data         jsonb not null,            -- full original lesson object (s,p,v,ph,q,g,d,norm,orig,coll,idioms,lit,sw,...)
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists lessons_category_idx on lessons(category);
create index if not exists lessons_level_idx on lessons(level);
create index if not exists lessons_data_gin on lessons using gin(data jsonb_path_ops);

-- Audio files that exist for a subset of lessons (originally local mp3 files,
-- migrated to Supabase Storage bucket "lesson-audio").
create table if not exists lesson_audio (
  id            text primary key,   -- matches lessons.mp3_id, e.g. 'vlog_ausflug'
  storage_path  text not null,      -- path inside the "lesson-audio" bucket
  duration_sec  numeric,
  bytes         bigint,
  created_at    timestamptz not null default now()
);
alter table lessons
  add constraint lessons_mp3_fk foreign key (mp3_id) references lesson_audio(id) on delete set null;

-- ---------------------------------------------------------------------------
-- VOCABULARY  (from all6.json -> {meta:[...], data:{sourceId:[...]}})
-- ---------------------------------------------------------------------------
create table if not exists vocab_sources (
  id           text primary key,   -- e.g. 'a1', matches original DB.meta[].id
  title        text not null,      -- t
  level        text,               -- l
  category     text not null,      -- k: exam | list | media | lit | news
  word_count   integer not null default 0, -- n (denormalized, kept for fidelity w/ source; also derivable)
  created_at   timestamptz not null default now()
);
create index if not exists vocab_sources_category_idx on vocab_sources(category);

create table if not exists vocab_words (
  id            bigint generated always as identity primary key,
  source_id     text not null references vocab_sources(id) on delete cascade,
  word_de       text not null,     -- w
  ipa           text,              -- i
  pos           text,              -- p (word class / grammatical tag, e.g. 'N')
  extra_form    text,              -- f (e.g. plural form)
  meaning_vi    text,              -- v
  example_de    text,              -- e
  topic_group   text,              -- g
  created_at    timestamptz not null default now()
);
create index if not exists vocab_words_source_idx on vocab_words(source_id);
create index if not exists vocab_words_word_idx on vocab_words using gin (to_tsvector('simple', word_de));
create index if not exists vocab_words_meaning_idx on vocab_words using gin (to_tsvector('simple', coalesce(meaning_vi,'')));

-- ---------------------------------------------------------------------------
-- DICTATION / HÖRVERSTEHEN ITEMS  (from dik2.json -> {l1..l6:[...]})
-- ---------------------------------------------------------------------------
create table if not exists dictation_items (
  id           bigint generated always as identity primary key,
  level        text not null,     -- l1..l6
  position     integer not null,  -- original array index, keeps ordering
  data         jsonb not null,    -- original item array/object verbatim
  created_at   timestamptz not null default now()
);
create index if not exists dictation_items_level_idx on dictation_items(level, position);

-- ---------------------------------------------------------------------------
-- IDIOMS & PROVERBS  (from idioms.json -> {items:[...]})
-- ---------------------------------------------------------------------------
create table if not exists idioms (
  id           bigint generated always as identity primary key,
  phrase       text not null,
  category     text,              -- cat
  data         jsonb not null,    -- full item (literal, figurative, culture, register, example...)
  created_at   timestamptz not null default now()
);
create index if not exists idioms_category_idx on idioms(category);

-- ---------------------------------------------------------------------------
-- READING LIBRARY  (from readinglib.json -> {items:[...]})
-- ---------------------------------------------------------------------------
create table if not exists reading_items (
  id             bigint generated always as identity primary key,
  title          text not null,
  cefr           text,
  genre          text,
  fully_lesson   text references lessons(id) on delete set null, -- links to a full interactive lesson, if one exists
  data           jsonb not null,  -- full source item (author, source, url, topic, len_words, status, ...)
  created_at     timestamptz not null default now()
);
create index if not exists reading_items_cefr_idx on reading_items(cefr);

-- ---------------------------------------------------------------------------
-- GRAMMAR  (from grammar.js -> GRAM object: taxonomy + nodes)
-- ---------------------------------------------------------------------------
create table if not exists grammar_nodes (
  id           text primary key,  -- original node id/slug
  level        text,
  group_key    text,              -- e.g. 'morph' | 'syntax' | ...
  title        text,
  data         jsonb not null,    -- full node content
  created_at   timestamptz not null default now()
);
create index if not exists grammar_nodes_level_idx on grammar_nodes(level);
create index if not exists grammar_nodes_group_idx on grammar_nodes(group_key);

-- taxonomy itself (levels list, group list) — single-row config table
create table if not exists grammar_taxonomy (
  id    integer primary key default 1 check (id = 1),
  data  jsonb not null
);

-- ---------------------------------------------------------------------------
-- EXAM PRACTICE  (from exam.js -> EXAM[level][skill][...])
-- ---------------------------------------------------------------------------
create table if not exists exam_tasks (
  id           bigint generated always as identity primary key,
  level        text not null,     -- A1..C1
  skill        text not null,     -- lesen | hoeren | schreiben | sprechen
  position     integer not null,  -- original array index
  data         jsonb not null,    -- full task object
  created_at   timestamptz not null default now()
);
create index if not exists exam_tasks_level_skill_idx on exam_tasks(level, skill, position);

-- ---------------------------------------------------------------------------
-- PROGRESS TRACKING — anonymous by default (no auth in v1).
-- A random device_id is generated client-side and stored in localStorage;
-- all progress rows are scoped by it. If/when Supabase Auth is added later,
-- user_id can be populated instead and device_id kept for pre-login history.
-- ---------------------------------------------------------------------------
create table if not exists learner_progress (
  id            bigint generated always as identity primary key,
  device_id     text not null,
  user_id       uuid references auth.users(id) on delete cascade, -- null until auth is added
  item_type     text not null,     -- 'lesson' | 'word' | 'exam_task' | 'grammar_node'
  item_id       text not null,     -- lessons.id / vocab_words.id::text / exam_tasks.id::text / grammar_nodes.id
  status        text not null default 'seen', -- seen | known | hard | done
  score         numeric,           -- e.g. exam task %, quiz %
  updated_at    timestamptz not null default now(),
  unique (device_id, item_type, item_id)
);
create index if not exists learner_progress_device_idx on learner_progress(device_id);

create table if not exists learner_bookmarks (
  id           bigint generated always as identity primary key,
  device_id    text not null,
  user_id      uuid references auth.users(id) on delete cascade,
  item_type    text not null,      -- 'lesson' | 'reading_item' | 'idiom' | ...
  item_id      text not null,
  created_at   timestamptz not null default now(),
  unique (device_id, item_type, item_id)
);
create index if not exists learner_bookmarks_device_idx on learner_bookmarks(device_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- v1 has no login, so every table of *content* is public read-only (the app
-- itself is for one learner's personal use, content has no secrets in it).
-- Writes to content tables are only ever done by the migration script using
-- the service-role key (which bypasses RLS), never from the browser.
-- Progress/bookmarks are scoped per device_id and open for anon read/write,
-- since there is no auth yet to check against — acceptable for a personal,
-- unlisted deployment; tighten this (require auth, drop anon policies) before
-- making the project multi-user.
-- ---------------------------------------------------------------------------
alter table lessons enable row level security;
alter table lesson_audio enable row level security;
alter table vocab_sources enable row level security;
alter table vocab_words enable row level security;
alter table dictation_items enable row level security;
alter table idioms enable row level security;
alter table reading_items enable row level security;
alter table grammar_nodes enable row level security;
alter table grammar_taxonomy enable row level security;
alter table exam_tasks enable row level security;
alter table learner_progress enable row level security;
alter table learner_bookmarks enable row level security;

create policy "public read lessons" on lessons for select using (true);
create policy "public read lesson_audio" on lesson_audio for select using (true);
create policy "public read vocab_sources" on vocab_sources for select using (true);
create policy "public read vocab_words" on vocab_words for select using (true);
create policy "public read dictation_items" on dictation_items for select using (true);
create policy "public read idioms" on idioms for select using (true);
create policy "public read reading_items" on reading_items for select using (true);
create policy "public read grammar_nodes" on grammar_nodes for select using (true);
create policy "public read grammar_taxonomy" on grammar_taxonomy for select using (true);
create policy "public read exam_tasks" on exam_tasks for select using (true);

create policy "anon manage own progress" on learner_progress for all
  using (true) with check (true);
create policy "anon manage own bookmarks" on learner_bookmarks for all
  using (true) with check (true);
