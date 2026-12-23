-- Audio-sync timestamps for the "transcript ⇄ audio" sync feature.
-- One row per (device, lesson, sentence index) the learner has marked while
-- listening; not pre-seeded from any source data (created at runtime).
create table if not exists lesson_sync_marks (
  id            bigint generated always as identity primary key,
  device_id     text not null,
  lesson_id     text not null references lessons(id) on delete cascade,
  sentence_idx  integer not null,
  time_sec      numeric not null,
  updated_at    timestamptz not null default now(),
  unique (device_id, lesson_id, sentence_idx)
);
create index if not exists lesson_sync_marks_lookup on lesson_sync_marks(device_id, lesson_id);

alter table lesson_sync_marks enable row level security;
create policy "anon manage own sync marks" on lesson_sync_marks for all
  using (true) with check (true);
