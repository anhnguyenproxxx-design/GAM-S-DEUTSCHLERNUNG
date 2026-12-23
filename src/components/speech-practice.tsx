"use client";
import { useEffect, useRef, useState } from "react";

type TargetItem = { label: string; text: string };

// Minimal ambient types for the (non-standard, Chrome/Edge/Safari-only) Web
// Speech API — not in lib.dom.d.ts.
interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: { transcript: string };
}
interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResultLike>;
}
interface SpeechRecognitionLike extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: Event) => void) | null;
  onend: (() => void) | null;
}

function getSpeechRecognition(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null) as (new () => SpeechRecognitionLike) | null;
}

function similarity(a: string, b: string) {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[.,!?;:"']/g, "")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  const wordsA = norm(a);
  const wordsB = norm(b);
  if (!wordsA.length) return 0;
  const setB = new Set(wordsB);
  const hit = wordsA.filter((w) => setB.has(w)).length;
  return Math.round((hit / wordsA.length) * 100);
}

export default function SpeechPractice({ items }: { items: TargetItem[] }) {
  const [i, setI] = useState(0);
  const [heard, setHeard] = useState("");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    // Feature detection depends on `window`, so it can only run after mount;
    // `supported` starts null (meaning "not checked yet") to avoid a
    // server/client render mismatch, then resolves to true/false here.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time client-only feature detection, not a render loop
    setSupported(!!getSpeechRecognition());
  }, []);

  const item = items[i];
  const score = heard ? similarity(item.text, heard) : null;

  function toggleListen() {
    const Ctor = getSpeechRecognition();
    if (!Ctor) return;
    if (listening) {
      recRef.current?.stop();
      setListening(false);
      return;
    }
    setError(null);
    const rec = new Ctor();
    rec.lang = "de-DE";
    rec.continuous = false;
    rec.interimResults = true;
    let finalText = "";
    rec.onresult = (e) => {
      let interim = "";
      for (let k = e.resultIndex; k < e.results.length; k++) {
        const r = e.results[k];
        if (r.isFinal) finalText += r[0].transcript + " ";
        else interim += r[0].transcript;
      }
      setHeard((finalText + interim).trim());
    };
    rec.onerror = () => {
      setError("Không truy cập được micro, hoặc trình duyệt từ chối quyền ghi âm. Hãy cho phép quyền micro cho trang này và thử lại.");
      setListening(false);
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  if (supported === null) return null;

  if (!supported) {
    return (
      <div className="rounded-xl border bg-amber-50 border-amber-200 p-4 text-sm">
        Trình duyệt này không hỗ trợ nhận dạng giọng nói (Web Speech API). Tính năng này hoạt động tốt nhất trên{" "}
        <b>Chrome</b> hoặc <b>Edge</b> (desktop/Android) — Safari và Firefox hỗ trợ hạn chế hoặc không hỗ trợ.
      </div>
    );
  }

  return (
    <div>
      <div className="text-xs text-neutral-400 mb-2">
        Câu {i + 1}/{items.length} {item.label && `· ${item.label}`}
      </div>
      <div className="rounded-xl border bg-white p-5 mb-3">
        <div className="text-lg font-medium mb-4">{item.text}</div>
        <button
          onClick={toggleListen}
          className={`rounded-lg px-4 py-2 text-sm text-white ${listening ? "bg-red-600" : "bg-neutral-900"}`}
        >
          {listening ? "■ Dừng ghi âm" : "🎤 Bắt đầu nói"}
        </button>
        {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
        {heard && (
          <div className="mt-3 text-sm">
            <div className="text-neutral-500">Trình duyệt nghe được:</div>
            <div className="italic">&ldquo;{heard}&rdquo;</div>
            {score !== null && (
              <div className={`mt-1 font-medium ${score >= 70 ? "text-green-600" : "text-amber-600"}`}>
                Độ khớp: {score}% {score >= 70 ? "— tốt!" : "— thử lại xem sao"}
              </div>
            )}
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => {
            setI((n) => (n + 1) % items.length);
            setHeard("");
          }}
          className="rounded-lg border px-4 py-2 text-sm"
        >
          Câu tiếp →
        </button>
      </div>
      <p className="text-xs text-neutral-400 mt-3">
        Cần cho phép quyền micro khi trình duyệt hỏi. Độ chính xác nhận dạng tiếng Đức phụ thuộc vào trình duyệt/thiết bị,
        kết quả chỉ mang tính tham khảo.
      </p>
    </div>
  );
}
