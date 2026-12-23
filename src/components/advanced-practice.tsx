"use client";
import { useState } from "react";
import Flashcards, { type FlashcardEntry } from "@/components/flashcards";
import TypingDrill from "@/components/typing-drill";
import SpeechPractice from "@/components/speech-practice";
import AudioSync from "@/components/audio-sync";
import type { LessonData } from "@/types/content";

export default function AdvancedPractice({
  lessonId,
  data,
  audioUrl,
}: {
  lessonId: string;
  data: LessonData;
  audioUrl: string | null;
}) {
  const tabs = [
    ["flash", "🃏 Flashcard"],
    ["type", "⌨️ Gõ chính tả 4 hướng"],
    ["speak", "🎤 Luyện nói"],
    ...(audioUrl ? [["sync", "⏱ Đồng bộ audio"]] : []),
  ] as [string, string][];
  const [tab, setTab] = useState(tabs[0][0]);

  const flashEntries: FlashcardEntry[] = data.v.map((entry, i) => ({
    key: `${lessonId}:v:${i}`,
    front: entry[0],
    pos: entry[1],
    back: entry[2],
    example: entry[4],
  }));

  const words = data.v.map((v) => ({ de: v[0], vi: v[2], en: v[3] }));
  const sentencesForDrill = data.s.map((s) => ({ de: s[1], en: s[2], vi: s[3] }));
  const speakItems = (data.d.length ? data.d.flatMap((b) => b.l.map((l) => ({ label: b.n, text: l[1] }))) : data.s.map((s) => ({ label: "", text: s[1] }))).slice(0, 40);

  return (
    <section className="mb-8">
      <h2 className="font-semibold mb-3">🎯 Luyện tập nâng cao</h2>
      <div className="flex flex-wrap gap-2 mb-4 text-sm">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={`px-3 py-1 rounded-full border ${tab === key ? "bg-neutral-900 text-white border-neutral-900" : "bg-white hover:bg-neutral-100"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "flash" && <Flashcards entries={flashEntries} />}
      {tab === "type" && <TypingDrill words={words} sentences={sentencesForDrill} />}
      {tab === "speak" && <SpeechPractice items={speakItems} />}
      {tab === "sync" && audioUrl && <AudioSync lessonId={lessonId} audioUrl={audioUrl} sentences={data.s} />}
    </section>
  );
}
