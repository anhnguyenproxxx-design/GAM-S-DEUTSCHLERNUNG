import { supabaseServer } from "@/lib/supabase/server";
import { PageHeader, Section, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = supabaseServer();
  const [{ count: lessonCount }, { count: wordCount }, { count: readingCount }, { count: idiomCount }] =
    await Promise.all([
      supabase.from("lessons").select("*", { count: "exact", head: true }),
      supabase.from("vocab_words").select("*", { count: "exact", head: true }),
      supabase.from("reading_items").select("*", { count: "exact", head: true }),
      supabase.from("idioms").select("*", { count: "exact", head: true }),
    ]);

  return (
    <div>
      <PageHeader
        title="👋 Bắt đầu từ đây"
        subtitle="Trung tâm học tiếng Đức cá nhân — tổ chức theo 6 kỹ năng, theo ngữ cảnh sử dụng, và phần luyện tập/kiểm tra riêng."
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
        <Stat label="Bài học" value={lessonCount ?? 0} />
        <Stat label="Từ vựng" value={wordCount ?? 0} />
        <Stat label="Bài đọc" value={readingCount ?? 0} />
        <Stat label="Thành ngữ" value={idiomCount ?? 0} />
      </div>

      <Section title="🎯 6 Kỹ năng tiếng Đức (Language Skills)">
        <CardGrid>
          <LinkCard href="/hoeren" title="🎧 Hören – Nghe" subtitle="Bài nghe MP3, Hörverstehen & Diktat 6 cấp độ" />
          <LinkCard href="/lesen" title="📖 Lesen – Đọc" subtitle="Thư viện đọc, truyện Grimm, báo chí" />
          <LinkCard href="/sprechen" title="🗣 Sprechen – Nói" subtitle="Hội thoại theo chủ đề, đóng vai" />
          <LinkCard href="/schreiben" title="✍️ Schreiben – Viết" subtitle="Luyện viết theo cấu trúc đề Goethe" />
          <LinkCard href="/wortschatz" title="📚 Wortschatz – Từ vựng" subtitle={`${wordCount ?? 0} từ theo trình độ, chủ đề`} />
          <LinkCard href="/grammatik" title="📐 Grammatik – Ngữ pháp" subtitle="Thư viện ngữ pháp A1–C1" />
        </CardGrid>
      </Section>

      <Section title="🌍 Tiếng Đức theo ngữ cảnh">
        <CardGrid>
          <LinkCard href="/context" title="Khám phá theo ngữ cảnh" subtitle="Đời sống · Công sở · Văn học · Thành ngữ" />
        </CardGrid>
      </Section>

      <Section title="📝 Luyện tập & Kiểm tra / 📊 Tiến độ">
        <CardGrid>
          <LinkCard href="/practice" title="📝 Luyện tập & Kiểm tra" subtitle="Đề Goethe, Hörverstehen & Diktat" />
          <LinkCard href="/library" title="🗂 Learning Library" subtitle="Thư viện đọc, thành ngữ, tất cả bài học" />
          <LinkCard href="/progress" title="📊 Tiến độ của tôi" subtitle="Từ đã thuộc, từ khó, bài đã học" />
        </CardGrid>
      </Section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border bg-white p-4 text-center">
      <div className="text-2xl font-semibold">{value.toLocaleString("vi-VN")}</div>
      <div className="text-xs text-neutral-500 mt-1">{label}</div>
    </div>
  );
}
