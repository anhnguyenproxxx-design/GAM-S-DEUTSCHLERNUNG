import { notFound } from "next/navigation";
import { getLesson, getLessonAudioUrl } from "@/lib/queries";
import { PageHeader, Pill } from "@/components/ui";
import LessonQuiz from "@/components/lesson-quiz";
import WordMarkButton from "@/components/word-mark-button";
import AdvancedPractice from "@/components/advanced-practice";

export const dynamic = "force-dynamic";

export default async function LessonDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lesson = await getLesson(id);
  if (!lesson) notFound();

  const audioUrl = await getLessonAudioUrl(lesson.mp3_id);
  const { data } = lesson;
  const lit = data.lit;

  return (
    <div>
      <PageHeader title={lesson.title} subtitle={lesson.topics ?? undefined} />
      <div className="flex gap-2 mb-6">
        <Pill>{lesson.level ?? "—"}</Pill>
        <Pill>{lesson.category}</Pill>
        {lesson.has_audio ? <Pill>🎧 có audio</Pill> : <Pill>🔈 đọc bằng TTS</Pill>}
      </div>

      {audioUrl && (
        <div className="mb-6">
          <audio controls className="w-full" src={audioUrl} />
        </div>
      )}

      {lit && (
        <section className="mb-8 rounded-xl border bg-amber-50 border-amber-200 p-4">
          <h2 className="font-semibold mb-2">📖 Văn học & bối cảnh</h2>
          <dl className="text-sm grid sm:grid-cols-2 gap-x-6 gap-y-1 mb-3">
            {lit.author && <Field label="Tác giả" value={lit.author} />}
            {lit.work && <Field label="Tác phẩm" value={lit.work} />}
            {lit.firstPublished && <Field label="Xuất bản lần đầu" value={lit.firstPublished} />}
            {lit.genre && <Field label="Thể loại" value={lit.genre} />}
          </dl>
          {lit.sourceNote && <p className="text-xs text-amber-800 mb-3">{lit.sourceNote}</p>}
          {lit.literaryAnalysis && (
            <div className="grid sm:grid-cols-2 gap-4 text-sm mb-3">
              {Object.entries(lit.literaryAnalysis).map(([k, v]) =>
                v ? (
                  <div key={k}>
                    <div className="font-medium text-amber-900">{ANALYSIS_LABEL[k] ?? k}</div>
                    <p className="text-neutral-700">{v}</p>
                  </div>
                ) : null
              )}
            </div>
          )}
          {lit.discussionQuestions && lit.discussionQuestions.length > 0 && (
            <div className="text-sm">
              <div className="font-medium text-amber-900 mb-1">Câu hỏi thảo luận</div>
              <ul className="list-disc pl-5 space-y-1">
                {lit.discussionQuestions.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}

      <section className="mb-8">
        <h2 className="font-semibold mb-3">📚 Từ vựng ({data.v.length})</h2>
        <div className="rounded-xl border bg-white overflow-hidden">
          <table className="w-full text-sm">
            <tbody>
              {data.v.map((entry, i) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="p-2 font-medium whitespace-nowrap">{entry[0]}</td>
                  <td className="p-2 text-neutral-400 whitespace-nowrap">{entry[1]}</td>
                  <td className="p-2">{entry[2]}</td>
                  <td className="p-2 text-right">
                    <WordMarkButton wordKey={`${lesson.id}:v:${i}`} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {data.d && data.d.length > 0 && (
        <section className="mb-8">
          <h2 className="font-semibold mb-3">💬 Hội thoại</h2>
          <div className="space-y-4">
            {data.d.map((block, i) => (
              <div key={i} className="rounded-xl border bg-white p-4">
                <div className="text-sm font-medium mb-2">{block.n}</div>
                <div className="space-y-1.5 text-sm">
                  {block.l.map((line, j) => (
                    <div key={j} className="flex gap-2">
                      <span className="font-mono text-neutral-400 w-5 shrink-0">{line[0]}</span>
                      <div>
                        <div>{line[1]}</div>
                        <div className="text-neutral-400 text-xs">{line[3]}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {data.q && data.q.length > 0 && <LessonQuiz items={data.q} />}

      <AdvancedPractice lessonId={lesson.id} data={data} audioUrl={audioUrl} />

      <section className="mb-8">
        <h2 className="font-semibold mb-3">📝 Transcript</h2>
        <div className="rounded-xl border bg-white p-4 text-sm leading-relaxed whitespace-pre-line text-neutral-700">
          {data.orig}
        </div>
      </section>
    </div>
  );
}

const ANALYSIS_LABEL: Record<string, string> = {
  mainMessage: "Thông điệp chính",
  symbolism: "Biểu tượng",
  characterMotivation: "Động cơ nhân vật",
  historicalContext: "Bối cảnh lịch sử",
  ethicalQuestions: "Câu hỏi đạo đức",
  alternativeInterpretations: "Cách diễn giải khác",
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-neutral-400 text-xs">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
