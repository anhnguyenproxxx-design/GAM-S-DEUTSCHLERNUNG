"use client";
import { useMemo, useState } from "react";

type Item = { de: string; vi: string; en: string };
type Direction = "de-vi" | "vi-de" | "de-en" | "en-de";

const DIR_LABEL: Record<Direction, string> = {
  "de-vi": "Đức → Việt",
  "vi-de": "Việt → Đức",
  "de-en": "Đức → Anh",
  "en-de": "Anh → Đức",
};

function normalize(s: string) {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[.,!?;:"'()]/g, "")
    .replace(/\s+/g, " ");
}

export default function TypingDrill({
  words,
  sentences,
}: {
  words: Item[];
  sentences: Item[];
}) {
  const [unit, setUnit] = useState<"word" | "sentence">("word");
  const [dir, setDir] = useState<Direction>("de-vi");
  const [i, setI] = useState(0);
  const [input, setInput] = useState("");
  const [checked, setChecked] = useState<null | boolean>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });

  const pool = unit === "word" ? words : sentences;
  const item = pool[i % Math.max(pool.length, 1)];
  const [fromKey, toKey] = dir.split("-") as [keyof Item, keyof Item];

  const prompt = item?.[fromKey] ?? "";
  const answer = item?.[toKey] ?? "";

  function check() {
    if (!item) return;
    const ok = normalize(input) === normalize(answer);
    setChecked(ok);
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
  }

  function next() {
    setI((n) => n + 1);
    setInput("");
    setChecked(null);
  }

  const dirOptions = useMemo(() => Object.entries(DIR_LABEL) as [Direction, string][], []);

  if (!pool.length) return <p className="text-sm text-neutral-400">Bài này không có dữ liệu phù hợp.</p>;

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-4 text-sm">
        <Toggle active={unit === "word"} onClick={() => { setUnit("word"); setI(0); setChecked(null); setInput(""); }}>
          Từ vựng
        </Toggle>
        <Toggle active={unit === "sentence"} onClick={() => { setUnit("sentence"); setI(0); setChecked(null); setInput(""); }}>
          Câu
        </Toggle>
        <span className="w-px bg-neutral-200 mx-1" />
        {dirOptions.map(([key, label]) => (
          <Toggle key={key} active={dir === key} onClick={() => { setDir(key); setChecked(null); setInput(""); }}>
            {label}
          </Toggle>
        ))}
      </div>

      <div className="text-xs text-neutral-400 mb-2">
        Câu {Math.min(i, pool.length - 1) + 1}/{pool.length} · Điểm {score.ok}/{score.total}
      </div>

      <div className="rounded-xl border bg-white p-5 mb-3">
        <div className="text-lg font-medium mb-3">{prompt}</div>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && (checked === null ? check() : next())}
          placeholder="Gõ câu trả lời…"
          className="w-full rounded-lg border px-3 py-2 text-sm"
          disabled={checked !== null}
        />
        {checked !== null && (
          <div className={`mt-2 text-sm ${checked ? "text-green-600" : "text-red-600"}`}>
            {checked ? "✓ Chính xác!" : `✗ Đáp án đúng: ${answer}`}
          </div>
        )}
      </div>

      <div className="flex gap-2">
        {checked === null ? (
          <button onClick={check} className="rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm">
            Kiểm tra
          </button>
        ) : (
          <button onClick={next} className="rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm">
            Câu tiếp →
          </button>
        )}
      </div>
    </div>
  );
}

function Toggle({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-full border ${active ? "bg-neutral-900 text-white border-neutral-900" : "bg-white hover:bg-neutral-100"}`}
    >
      {children}
    </button>
  );
}
