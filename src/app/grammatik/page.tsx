import { listGrammarNodes, getGrammarTaxonomy } from "@/lib/queries";
import { PageHeader, Section, CardGrid, LinkCard } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function GrammatikPage() {
  const [nodes, taxonomy] = await Promise.all([listGrammarNodes(), getGrammarTaxonomy()]);
  const groupLabel = new Map((taxonomy?.data.tax.grp ?? []).map((g) => [g[0], g[1]]));

  const byGroup = new Map<string, typeof nodes>();
  for (const n of nodes) {
    const key = n.group_key ?? "khac";
    if (!byGroup.has(key)) byGroup.set(key, []);
    byGroup.get(key)!.push(n);
  }

  return (
    <div>
      <PageHeader title="📐 Grammatik – Ngữ pháp" subtitle={`Thư viện ngữ pháp A1–C1 · ${nodes.length} bài`} />
      {[...byGroup.entries()].map(([key, list]) => (
        <Section key={key} title={groupLabel.get(key) ?? key}>
          <CardGrid>
            {list.map((n) => (
              <LinkCard key={n.id} href={`/grammatik/${n.id}`} title={n.title} subtitle={n.level ?? undefined} />
            ))}
          </CardGrid>
        </Section>
      ))}
    </div>
  );
}
