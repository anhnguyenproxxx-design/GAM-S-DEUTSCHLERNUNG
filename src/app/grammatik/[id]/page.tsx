import { notFound } from "next/navigation";
import { getGrammarNode } from "@/lib/queries";
import { PageHeader, Pill } from "@/components/ui";

export const dynamic = "force-dynamic";

type Block =
  | string
  | { t: "p"; x: string }
  | { t: "formula"; x: string }
  | { t: "ex"; items: string[] }
  | { t: "table"; title?: string; head: string[]; rows: string[][] }
  | Record<string, unknown>;

export default async function GrammarNodePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const node = await getGrammarNode(id);
  if (!node) notFound();

  const data = node.data as {
    de?: string;
    vi?: string;
    secs?: Record<string, Block[]>;
  };

  const SEC_LABEL: Record<string, string> = {
    essenz: "Tóm tắt",
    formel: "Công thức",
    regeln: "Quy tắc",
    beispiele: "Ví dụ",
  };

  return (
    <div>
      <PageHeader title={data.de ?? node.title} subtitle={data.vi} />
      <div className="flex gap-2 mb-6">
        {node.level && <Pill>{node.level}</Pill>}
        {node.group_key && <Pill>{node.group_key}</Pill>}
      </div>

      {Object.entries(data.secs ?? {}).map(([key, blocks]) => (
        <section key={key} className="mb-6">
          <h2 className="font-semibold mb-2">{SEC_LABEL[key] ?? key}</h2>
          <div className="space-y-3">
            {blocks.map((block, i) => (
              <BlockView key={i} block={block} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  if (typeof block === "string") return <p className="text-sm">{block}</p>;
  const t = (block as { t?: string }).t;
  if (t === "p") return <p className="text-sm">{(block as { x: string }).x}</p>;
  if (t === "formula")
    return (
      <pre className="text-sm bg-neutral-900 text-neutral-50 rounded-lg p-3 whitespace-pre-wrap">
        {(block as { x: string }).x}
      </pre>
    );
  if (t === "ex")
    return (
      <ul className="list-disc pl-5 text-sm space-y-1">
        {(block as { items: string[] }).items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    );
  if (t === "table") {
    const tbl = block as { title?: string; head: string[]; rows: string[][] };
    return (
      <div className="rounded-xl border bg-white overflow-x-auto">
        {tbl.title && <div className="px-3 pt-2 text-sm font-medium">{tbl.title}</div>}
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              {tbl.head.map((h, i) => (
                <th key={i} className="text-left p-2 text-neutral-500 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tbl.rows.map((row, i) => (
              <tr key={i} className="border-b last:border-0">
                {row.map((cell, j) => (
                  <td key={j} className="p-2">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return <pre className="text-xs text-neutral-400 bg-neutral-50 rounded p-2">{JSON.stringify(block)}</pre>;
}
