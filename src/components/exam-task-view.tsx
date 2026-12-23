"use client";
import { useMemo, useState } from "react";

type LesenTask = { t: string; typ?: string; text: string; q: [string, string[], number][] };
type HoerenTask = { t: string; parts: [string, string][]; q: [string, string[], number][] };
type SchreibenTask = {
  t: string;
  aufgabe: string;
  punkte: string[];
  min: number;
  max: number;
  kw: string[][];
  red: string[];
  muster: string;
};
type SprechenTask = { t: string; aufgabe: string; karten: string[]; red: string[]; muster: string };

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "de-DE";
  window.speechSynthesis.speak(u);
}

export default function ExamTaskView({ skill, data }: { skill: string; data: Record<string, unknown> }) {
  if (skill === "lesen") return <LesenView task={data as unknown as LesenTask} />;
  if (skill === "hoeren") return <HoerenView task={data as unknown as HoerenTask} />;
  if (skill === "schreiben") return <SchreibenView task={data as unknown as SchreibenTask} />;
  return <SprechenView task={data as unknown as SprechenTask} />;
}

function McQuiz({ q }: { q: [string, string[], number][] }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  return (
    <div className="space-y-3">
      {q.map(([question, options, correct], i) => {
        const picked = answers[i];
        const answered = picked !== undefined;
        return (
          <div key={i} className="rounded-lg border p-3">
            <div className="text-sm font-medium mb-2">
              {i + 1}. {question}
            </div>
            <div className="space-y-1">
              {options.map((opt, j) => {
                let cls = "border-neutral-200 hover:bg-neutral-50";
                if (answered && j === correct) cls = "border-green-500 bg-green-50";
                else if (answered && picked === j) cls = "border-red-400 bg-red-50";
                return (
                  <button
                    key={j}
                    disabled={answered}
                    onClick={() => setAnswers((a) => ({ ...a, [i]: j }))}
                    className={`w-full text-left text-sm rounded-md border px-2.5 py-1.5 ${cls}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LesenView({ task }: { task: LesenTask }) {
  return (
    <div>
      <h2 className="font-semibold mb-2">{task.t}</h2>
      <div className="rounded-xl border bg-white p-4 whitespace-pre-line text-sm mb-4">{task.text}</div>
      <McQuiz q={task.q} />
    </div>
  );
}

function HoerenView({ task }: { task: HoerenTask }) {
  const [shown, setShown] = useState(false);
  return (
    <div>
      <h2 className="font-semibold mb-2">{task.t}</h2>
      <button
        onClick={() => task.parts.forEach((p, i) => setTimeout(() => speak(p[1]), i * 50))}
        className="mb-4 rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm"
      >
        ▶ Nghe (giọng máy)
      </button>
      <McQuiz q={task.q} />
      <button onClick={() => setShown((s) => !s)} className="mt-3 text-sm underline">
        {shown ? "Ẩn văn bản" : "Hiện văn bản bài nghe"}
      </button>
      {shown && (
        <div className="mt-2 rounded-xl border bg-white p-4 text-sm space-y-1">
          {task.parts.map((p, i) => (
            <div key={i}>
              <b>{p[0]}:</b> {p[1]}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SchreibenView({ task }: { task: SchreibenTask }) {
  const [text, setText] = useState("");
  const [showMuster, setShowMuster] = useState(false);
  const wordCount = useMemo(() => text.trim().split(/\s+/).filter(Boolean).length, [text]);
  const [result, setResult] = useState<{ ok: boolean; label: string }[] | null>(null);

  function check() {
    const t = text.toLowerCase();
    setResult(task.kw.map((group, i) => ({ ok: group.some((w) => t.includes(w)), label: task.punkte[i] })));
  }

  return (
    <div>
      <h2 className="font-semibold mb-2">{task.t}</h2>
      <p className="mb-2 text-sm">{task.aufgabe}</p>
      <ul className="list-disc pl-5 text-sm mb-3">
        {task.punkte.map((p, i) => (
          <li key={i}>{p}</li>
        ))}
      </ul>
      <div className="text-xs text-neutral-500 mb-2">Độ dài: khoảng {task.min === task.max ? task.min : `${task.min}–${task.max}`} từ</div>
      <div className="flex flex-wrap gap-1 mb-2">
        {task.red.map((r, i) => (
          <button
            key={i}
            onClick={() => setText((t) => t + (t ? " " : "") + r)}
            className="text-xs bg-neutral-100 hover:bg-neutral-200 rounded-full px-2 py-1"
          >
            {r}
          </button>
        ))}
      </div>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={8}
        placeholder="Viết bài của bạn ở đây…"
        className="w-full rounded-lg border p-3 text-sm mb-1"
      />
      <div className="text-xs text-neutral-400 mb-3">{wordCount} từ</div>
      <div className="flex gap-2 mb-3">
        <button onClick={check} className="rounded-lg bg-neutral-900 text-white px-4 py-2 text-sm">
          Kiểm tra bài viết
        </button>
        <button onClick={() => setShowMuster((s) => !s)} className="rounded-lg border px-4 py-2 text-sm">
          Xem bài mẫu
        </button>
      </div>
      {result && (
        <div className="rounded-xl border bg-white p-4 text-sm space-y-1 mb-3">
          {result.map((r, i) => (
            <div key={i} className={r.ok ? "text-green-700" : "text-red-600"}>
              {r.ok ? "✓" : "✗"} {r.label}
            </div>
          ))}
          <p className="text-xs text-neutral-500 pt-1">
            Chỉ kiểm tra có đủ ý (qua từ khóa), không chấm ngữ pháp — hãy so với bài mẫu.
          </p>
        </div>
      )}
      {showMuster && <div className="rounded-xl border bg-white p-4 text-sm whitespace-pre-line">{task.muster}</div>}
    </div>
  );
}

function SprechenView({ task }: { task: SprechenTask }) {
  const [showMuster, setShowMuster] = useState(false);
  return (
    <div>
      <h2 className="font-semibold mb-2">{task.t}</h2>
      <p className="mb-2 text-sm">{task.aufgabe}</p>
      <div className="flex flex-wrap gap-1 mb-3">
        {task.karten.map((k, i) => (
          <span key={i} className="text-xs bg-neutral-100 rounded-full px-2 py-1">
            {k}
          </span>
        ))}
      </div>
      <div className="text-xs text-neutral-500 mb-1">Redemittel (bấm để nghe):</div>
      <div className="flex flex-wrap gap-1 mb-4">
        {task.red.map((r, i) => (
          <button key={i} onClick={() => speak(r)} className="text-xs bg-neutral-100 hover:bg-neutral-200 rounded-full px-2 py-1">
            {r}
          </button>
        ))}
      </div>
      <button onClick={() => setShowMuster((s) => !s)} className="rounded-lg border px-4 py-2 text-sm mb-3">
        {showMuster ? "Ẩn bài mẫu" : "Xem & nghe bài mẫu"}
      </button>
      {showMuster && (
        <div className="rounded-xl border bg-white p-4 text-sm">
          <button onClick={() => speak(task.muster)} className="text-xs mb-2 underline">
            🔊 Nghe
          </button>
          <div className="whitespace-pre-line">{task.muster}</div>
        </div>
      )}
    </div>
  );
}
