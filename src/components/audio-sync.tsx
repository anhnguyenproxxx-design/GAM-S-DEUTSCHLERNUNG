"use client";
import { useEffect, useRef, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { getDeviceId } from "@/lib/device-id";

type Sentence = [index: number, de: string, en: string, vi: string];

export default function AudioSync({
  lessonId,
  audioUrl,
  sentences,
}: {
  lessonId: string;
  audioUrl: string;
  sentences: Sentence[];
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [marks, setMarks] = useState<Record<number, number>>({});
  const [active, setActive] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const supabase = supabaseBrowser();
      const deviceId = getDeviceId();
      const { data } = await supabase
        .from("lesson_sync_marks")
        .select("sentence_idx, time_sec")
        .eq("device_id", deviceId)
        .eq("lesson_id", lessonId);
      const m: Record<number, number> = {};
      for (const row of data ?? []) m[row.sentence_idx] = Number(row.time_sec);
      setMarks(m);
      setLoaded(true);
    })();
  }, [lessonId]);

  // Highlight the sentence whose mark is closest to (but not after) current time.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => {
      const t = audio.currentTime;
      let best: number | null = null;
      let bestTime = -Infinity;
      for (const [idxStr, time] of Object.entries(marks)) {
        if (time <= t && time > bestTime) {
          bestTime = time;
          best = Number(idxStr);
        }
      }
      setActive(best);
    };
    audio.addEventListener("timeupdate", onTime);
    return () => audio.removeEventListener("timeupdate", onTime);
  }, [marks]);

  function seek(delta: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(audio.duration || audio.currentTime + delta, audio.currentTime + delta));
  }

  async function markHere(idx: number) {
    const audio = audioRef.current;
    if (!audio) return;
    const time = audio.currentTime;
    setMarks((m) => ({ ...m, [idx]: time }));
    const supabase = supabaseBrowser();
    const deviceId = getDeviceId();
    await supabase
      .from("lesson_sync_marks")
      .upsert(
        { device_id: deviceId, lesson_id: lessonId, sentence_idx: idx, time_sec: time },
        { onConflict: "device_id,lesson_id,sentence_idx" }
      );
  }

  function jumpTo(idx: number) {
    const audio = audioRef.current;
    const t = marks[idx];
    if (!audio || t === undefined) return;
    audio.currentTime = t;
    audio.play().catch(() => {});
  }

  return (
    <div>
      <div className="sticky top-14 z-[5] bg-white rounded-xl border p-3 mb-4 flex items-center gap-2">
        <audio ref={audioRef} controls src={audioUrl} className="flex-1" />
        <button onClick={() => seek(-3)} className="rounded-lg border px-3 py-1.5 text-sm shrink-0">
          ⏪ 3s
        </button>
        <button onClick={() => seek(3)} className="rounded-lg border px-3 py-1.5 text-sm shrink-0">
          ⏩ 3s
        </button>
      </div>

      <p className="text-xs text-neutral-400 mb-3">
        Bấm &ldquo;📍 Đánh dấu&rdquo; khi audio đang phát đúng câu đó, để lưu mốc thời gian. Sau đó bấm vào câu bất kỳ để
        tua audio tới đúng chỗ. Câu đang phát sẽ được tô sáng.
      </p>

      <div className="space-y-1.5">
        {sentences.map((s) => {
          const idx = s[0];
          const hasMark = marks[idx] !== undefined;
          return (
            <div
              key={idx}
              className={`rounded-lg border p-2.5 flex items-center justify-between gap-3 text-sm ${
                active === idx ? "bg-amber-50 border-amber-300" : "bg-white"
              }`}
            >
              <button onClick={() => hasMark && jumpTo(idx)} className="text-left flex-1" disabled={!hasMark}>
                <div>{s[1]}</div>
                <div className="text-neutral-400 text-xs">{s[3]}</div>
              </button>
              <div className="flex items-center gap-2 shrink-0">
                {hasMark && <span className="text-xs text-neutral-400">{marks[idx].toFixed(1)}s</span>}
                <button
                  onClick={() => markHere(idx)}
                  disabled={!loaded}
                  className="text-xs rounded-md bg-neutral-100 hover:bg-neutral-200 px-2 py-1"
                >
                  📍 Đánh dấu
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
