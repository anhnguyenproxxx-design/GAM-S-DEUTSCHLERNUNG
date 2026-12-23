import { PageHeader, Section, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default function ContextPage() {
  return (
    <div>
      <PageHeader title="🌍 Tiếng Đức theo ngữ cảnh" subtitle="Chọn ngữ cảnh sử dụng để xem bài học, từ vựng và thành ngữ liên quan" />

      <Section title="Đời sống hằng ngày">
        <CardGrid>
          <LinkCard href="/lessons?cat=podcast" title="💬 Hội thoại & podcast hằng ngày" />
          <LinkCard href="/wortschatz" title="📚 Từ vựng theo chủ đề" />
        </CardGrid>
      </Section>

      <Section title="Công sở (Business)">
        <CardGrid>
          <LinkCard href="/lessons?cat=biz" title="💼 Bài học tiếng Đức công sở" />
        </CardGrid>
      </Section>

      <Section title="Văn học & lịch sử">
        <CardGrid>
          <LinkCard href="/lessons?cat=lit" title="📖 Truyện cổ Grimm — có phân tích văn học" />
          <LinkCard href="/lesen" title="📚 Thư viện đọc" />
        </CardGrid>
      </Section>

      <Section title="Báo chí & xã hội">
        <CardGrid>
          <LinkCard href="/lessons?cat=news" title="📰 Bài học từ báo chí Đức" />
        </CardGrid>
      </Section>

      <Section title="Thành ngữ & tục ngữ">
        <CardGrid>
          <LinkCard href="/library#idioms" title="📜 Sprichwörter & Redewendungen" />
        </CardGrid>
      </Section>
    </div>
  );
}
