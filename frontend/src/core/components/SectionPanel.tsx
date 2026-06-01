import type { ReactNode } from 'react';

type SectionPanelProps = {
  title: string;
  children: ReactNode;
};

export function SectionPanel({ title, children }: SectionPanelProps) {
  return (
    <section className="rounded-md border border-zinc-200 bg-white">
      <div className="border-b border-zinc-200 px-5 py-4">
        <h2 className="text-sm font-semibold text-zinc-950">{title}</h2>
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}
