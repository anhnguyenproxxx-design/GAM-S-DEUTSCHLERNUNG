"use client";
import { useState } from "react";

type DikItem = [string, string, string] | [[string, string][], string, string];

function speakParts(parts: [string, string][]) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  parts.forEach((p, i) => setTimeout(() => window.speechSynthesis.speak(new SpeechSynthesisUtterance(p[1])), i * 40));
}

export default function DictationPractice({ items }: { items: DikItem[] }) {
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-3">
      {items.map((raw, i) => {
        const isDialogue = Array.isArray(raw[0]);
        const parts: [string, string][] = isDialogue
          ? (raw[0] as [string, string][]).map((l) => [l[0], l[1]] as [string, string])
          : [["A", raw[0] as string]];
        const label = isDialogue ? (raw[1] as string) : (raw[1] as string); // vi meaning or dialogue title
        const source = raw[2] as string;

        return (
          <div key={i} className="rounded-xl border bg-white p-4">
            <div className="flex items-center justify-between mb-2">
              <button
                onClick={() => speakParts(parts)}
                className="text-sm rounded-lg bg-neutral-900 text-white px-3 py-1.5"
              >
                ▶ Nghe
              </button>
              <span className="text-xs text-neutral-400">{source}</span>
            </div>
            {revealed[i] ? (
              <div className="text-sm space-y-1">
                {parts.map(([spk, txt], j) => (
                  <div key={j}>
                    {isDialogue && <b>{spk}: </b>}
                    {txt}
                  </div>
                ))}
                {!isDialogue && label && <div className="text-neutral-400 text-xs mt-1">{label}</div>}
              </div>
            ) : (
              <button onClick={() => setRevealed((r) => ({ ...r, [i]: true }))} className="text-sm underline text-neutral-500">
                Hiện văn bản / đáp án
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
