"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { getDeviceId } from "@/lib/device-id";
import { PageHeader, Section } from "@/components/ui";

type ProgressRow = { item_type: string; item_id: string; status: string; updated_at: string };

export default function ProgressPage() {
  const [rows, setRows] = useState<ProgressRow[] | null>(null);

  useEffect(() => {
    (async () => {
      const supabase = supabaseBrowser();
      const deviceId = getDeviceId();
      const { data } = await supabase
        .from("learner_progress")
        .select("item_type, item_id, status, updated_at")
        .eq("device_id", deviceId)
        .order("updated_at", { ascending: false });
      setRows(data ?? []);
    })();
  }, []);

  if (rows === null) return <p className="text-sm text-neutral-400">Đang tải…</p>;

  const known = rows.filter((r) => r.item_type === "word" && r.status === "known");
  const hard = rows.filter((r) => r.item_type === "word" && r.status === "hard");
  const lessonsDone = rows.filter((r) => r.item_type === "lesson" && r.status === "done");

  return (
    <div>
      <PageHeader title="📊 Tiến độ của tôi" subtitle="Lưu theo trình duyệt này (chưa có đăng nhập) — mở app ở máy khác sẽ không thấy số liệu này" />

      <div className="grid grid-cols-3 gap-3 mb-8">
        <Stat label="Từ đã thuộc" value={known.length} />
        <Stat label="Từ khó" value={hard.length} />
        <Stat label="Bài đã học" value={lessonsDone.length} />
      </div>

      {hard.length > 0 && (
        <Section title="★ Từ khó của tôi">
          <ul className="text-sm space-y-1">
            {hard.map((r) => (
              <li key={r.item_id} className="text-neutral-600">
                {r.item_id}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {rows.length === 0 && (
        <p className="text-sm text-neutral-400">
          Chưa có dữ liệu tiến độ. Hãy đánh dấu từ ✓/★ trong các bài học hoặc trang Wortschatz.
        </p>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-white p-4 text-center">
      <div className="text-2xl font-semibold">{value}</div>
      <div className="text-xs text-neutral-500 mt-1">{label}</div>
    </div>
  );
}
