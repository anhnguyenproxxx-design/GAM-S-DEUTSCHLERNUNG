"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { getDeviceId } from "@/lib/device-id";

/**
 * Small "known / hard" toggle for a vocabulary item, writing to
 * learner_progress (item_type='word'). `wordKey` must be stable and unique
 * across the whole app (e.g. "<lessonId>:v:<index>" or "vocab_words.id").
 */
export default function WordMarkButton({ wordKey }: { wordKey: string }) {
  const [status, setStatus] = useState<"seen" | "known" | "hard" | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const supabase = supabaseBrowser();
      const deviceId = getDeviceId();
      const { data } = await supabase
        .from("learner_progress")
        .select("status")
        .eq("device_id", deviceId)
        .eq("item_type", "word")
        .eq("item_id", wordKey)
        .maybeSingle();
      if (!cancelled) {
        setStatus((data?.status as "known" | "hard") ?? null);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [wordKey]);

  async function setMark(next: "known" | "hard") {
    const nextStatus = status === next ? null : next;
    setStatus(nextStatus);
    const supabase = supabaseBrowser();
    const deviceId = getDeviceId();
    if (nextStatus === null) {
      await supabase
        .from("learner_progress")
        .delete()
        .eq("device_id", deviceId)
        .eq("item_type", "word")
        .eq("item_id", wordKey);
    } else {
      await supabase
        .from("learner_progress")
        .upsert(
          { device_id: deviceId, item_type: "word", item_id: wordKey, status: nextStatus },
          { onConflict: "device_id,item_type,item_id" }
        );
    }
  }

  if (loading) return <span className="text-xs text-neutral-300">…</span>;

  return (
    <div className="inline-flex gap-1">
      <button
        title="Đã thuộc"
        onClick={() => setMark("known")}
        className={`text-xs px-1.5 py-0.5 rounded ${status === "known" ? "bg-green-500 text-white" : "bg-neutral-100 hover:bg-neutral-200"}`}
      >
        ✓
      </button>
      <button
        title="Từ khó"
        onClick={() => setMark("hard")}
        className={`text-xs px-1.5 py-0.5 rounded ${status === "hard" ? "bg-amber-500 text-white" : "bg-neutral-100 hover:bg-neutral-200"}`}
      >
        ★
      </button>
    </div>
  );
}
