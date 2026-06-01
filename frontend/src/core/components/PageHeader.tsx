import type { ReactNode } from 'react';

type PageHeaderProps = {
  eyebrow: string;
  title: string;
  children?: ReactNode;
};

export function PageHeader({ eyebrow, title, children }: PageHeaderProps) {
  return (
    <header className="flex flex-col gap-4 border-b border-zinc-200 pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p className="text-xs font-semibold uppercase text-emerald-700">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold leading-tight text-zinc-950">{title}</h1>
      </div>
      {children}
    </header>
  );
}
