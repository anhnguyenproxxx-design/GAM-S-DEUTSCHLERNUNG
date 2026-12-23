import { listLessons } from "@/lib/queries";
import { PageHeader, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

const CAT_LABEL: Record<string, string> = {
  podcast: "🎙 Podcast",
  biz: "💼 Kinh doanh",
  exam: "📝 Luyện thi Goethe",
  lit: "📖 Văn học Đức",
  news: "📰 Báo chí Đức",
};

export default async function LessonsPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; audio?: string }>;
}) {
  const { cat, audio } = await searchParams;
  const lessons = await listLessons({
    category: cat,
    hasAudio: audio === "1" ? true : undefined,
  });

  return (
    <div>
      <PageHeader
        title="📺 Bài học"
        subtitle={`${lessons.length} bài${cat ? ` · ${CAT_LABEL[cat] ?? cat}` : ""}${audio === "1" ? " · có audio" : ""}`}
      />
      <div className="flex flex-wrap gap-2 mb-5 text-sm">
        <FilterLink href="/lessons" active={!cat}>
          Tất cả
        </FilterLink>
        {Object.entries(CAT_LABEL).map(([k, label]) => (
          <FilterLink key={k} href={`/lessons?cat=${k}`} active={cat === k}>
            {label}
          </FilterLink>
        ))}
      </div>
      <CardGrid>
        {lessons.map((l) => (
          <LinkCard
            key={l.id}
            href={`/lessons/${l.id}`}
            title={l.title}
            subtitle={
              <>
                {l.level ?? "—"} {l.has_audio ? "· 🎧 có audio" : "· 🔈 TTS"}
              </>
            }
          />
        ))}
      </CardGrid>
    </div>
  );
}

function FilterLink({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <a
      href={href}
      className={`px-3 py-1 rounded-full border ${active ? "bg-neutral-900 text-white border-neutral-900" : "bg-white hover:bg-neutral-100"}`}
    >
      {children}
    </a>
  );
}
