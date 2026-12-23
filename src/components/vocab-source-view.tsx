"use client";
import { useState } from "react";
import WordMarkButton from "@/components/word-mark-button";
import Flashcards, { type FlashcardEntry } from "@/components/flashcards";
import type { VocabWordRow } from "@/types/content";

export default function VocabSourceView({ words }: { words: VocabWordRow[] }) {
  const [mode, setMode] = useState<"list" | "flash">("list");
  const entries: FlashcardEntry[] = words.map((w) => ({
    key: `vocab_word:${w.id}`,
    front: w.word_de,
    pos: w.pos ?? undefined,
    back: w.meaning_vi ?? "",
    example: w.example_de ?? undefined,
  }));

  return (
    <div>
      <div className="flex gap-2 mb-4 text-sm">
        <button
          onClick={() => setMode("list")}
          className={`px-3 py-1 rounded-full border ${mode === "list" ? "bg-neutral-900 text-white border-neutral-900" : "bg-white hover:bg-neutral-100"}`}
        >
          📋 Danh sách
        </button>
        <button
          onClick={() => setMode("flash")}
          className={`px-3 py-1 rounded-full border ${mode === "flash" ? "bg-neutral-900 text-white border-neutral-900" : "bg-white hover:bg-neutral-100"}`}
        >
          🃏 Flashcard
        </button>
      </div>

      {mode === "list" ? (
        <div className="rounded-xl border bg-white overflow-hidden">
          <table className="w-full text-sm">
            <tbody>
              {words.map((w) => (
                <tr key={w.id} className="border-b last:border-0 align-top">
                  <td className="p-2 font-medium whitespace-nowrap">{w.word_de}</td>
                  <td className="p-2 text-neutral-400 whitespace-nowrap">{w.pos}</td>
                  <td className="p-2">
                    {w.meaning_vi}
                    {w.example_de && <div className="text-xs text-neutral-400 mt-0.5">{w.example_de}</div>}
                  </td>
                  <td className="p-2 text-right">
                    <WordMarkButton wordKey={`vocab_word:${w.id}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <Flashcards entries={entries} />
      )}
    </div>
  );
}
