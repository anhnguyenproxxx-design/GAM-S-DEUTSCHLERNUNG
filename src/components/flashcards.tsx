"use client";
import { useMemo, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { getDeviceId } from "@/lib/device-id";

export type FlashcardEntry = {
  key: string; // stable id for progress tracking, e.g. "lesson:v:3" or "vocab_word:123"
  front: string;
  pos?: string;
  back: string;
  example?: string;
};

export default function Flashcards({ entries }: { entries: FlashcardEntry[] }) {
  const [order, setOrder] = useState<number[]>(() => entries.map((_, i) => i));
  const [pos, setPos] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const current = entries[order[pos]];

  function shuffle() {
    const next = [...order];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setOrder(next);
    setPos(0);
    setFlipped(false);
  }

  function go(delta: number) {
    setPos((p) => (p + delta + order.length) % order.length);
    setFlipped(false);
  }

  async function mark(status: "known" | "hard") {
    const supabase = supabaseBrowser();
    const deviceId = getDeviceId();
    await supabase
      .from("learner_progress")
      .upsert(
        { device_id: deviceId, item_type: "word", item_id: current.key, status },
        { onConflict: "device_id,item_type,item_id" }
      );
    go(1);
  }

  if (!entries.length) return <p className="text-sm text-neutral-400">Không có thẻ nào.</p>;

  return (
    <div>
      <div className="flex items-center justify-between mb-3 text-sm text-neutral-500">
        <span>
          Thẻ {pos + 1}/{order.length}
        </span>
        <button onClick={shuffle} className="underline">
          🔀 Xáo thẻ
        </button>
      </div>

      <button
        onClick={() => setFlipped((f) => !f)}
        className="w-full rounded-2xl border bg-white p-10 text-center min-h-48 flex flex-col items-center justify-center gap-2 mb-4 hover:border-neutral-400"
      >
        {!flipped ? (
          <>
            <div className="text-2xl font-semibold">{current.front}</div>
            {current.pos && <div className="text-neutral-400 text-sm">{current.pos}</div>}
            <div className="text-xs text-neutral-400 mt-3">(bấm để lật thẻ)</div>
          </>
        ) : (
          <>
            <div className="text-xl font-medium">{current.back}</div>
            {current.example && <div className="text-sm text-neutral-500 mt-2 italic">{current.example}</div>}
          </>
        )}
      </button>

      <div className="flex items-center justify-between gap-2">
        <button onClick={() => go(-1)} className="rounded-lg border px-4 py-2 text-sm">
          ← Trước
        </button>
        <div className="flex gap-2">
          <button onClick={() => mark("hard")} className="rounded-lg bg-amber-100 text-amber-800 px-4 py-2 text-sm">
            ★ Khó
          </button>
          <button onClick={() => mark("known")} className="rounded-lg bg-green-100 text-green-800 px-4 py-2 text-sm">
            ✓ Đã thuộc
          </button>
        </div>
        <button onClick={() => go(1)} className="rounded-lg border px-4 py-2 text-sm">
          Sau →
        </button>
      </div>
    </div>
  );
}

export function useLessonVocabFlashcards(
  lessonId: string,
  v: [string, string, string, string, string, string][]
) {
  return useMemo<FlashcardEntry[]>(
    () =>
      v.map((entry, i) => ({
        key: `${lessonId}:v:${i}`,
        front: entry[0],
        pos: entry[1],
        back: entry[2],
        example: entry[4],
      })),
    [lessonId, v]
  );
}
