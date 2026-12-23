"use client";
import { useState } from "react";
import type { QuizItem } from "@/types/content";

export default function LessonQuiz({ items }: { items: QuizItem[] }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});

  return (
    <section className="mb-8">
      <h2 className="font-semibold mb-3">❓ Kiểm tra hiểu bài ({items.length} câu)</h2>
      <div className="space-y-4">
        {items.map((item, i) => {
          const picked = answers[i];
          const answered = picked !== undefined;
          return (
            <div key={i} className="rounded-xl border bg-white p-4">
              <div className="font-medium mb-2 text-sm">
                {i + 1}. {item.q}
              </div>
              <div className="space-y-1.5">
                {item.o.map((opt, j) => {
                  const isCorrect = j === item.a;
                  const isPicked = picked === j;
                  let cls = "border-neutral-200 hover:bg-neutral-50";
                  if (answered && isCorrect) cls = "border-green-500 bg-green-50";
                  else if (answered && isPicked) cls = "border-red-400 bg-red-50";
                  return (
                    <button
                      key={j}
                      disabled={answered}
                      onClick={() => setAnswers((a) => ({ ...a, [i]: j }))}
                      className={`w-full text-left text-sm rounded-lg border px-3 py-2 ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {answered && item.ex && <p className="text-xs text-neutral-500 mt-2">{item.ex}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}
