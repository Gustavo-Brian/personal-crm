import { PageHeader } from '../../core/components/PageHeader';
import { SectionPanel } from '../../core/components/SectionPanel';

const summaryItems = [
  { label: 'Contacts', value: '0', className: 'border-emerald-200 bg-emerald-50 text-emerald-950' },
  { label: 'Groups', value: '0', className: 'border-indigo-200 bg-indigo-50 text-indigo-950' },
  { label: 'Upcoming events', value: '0', className: 'border-amber-200 bg-amber-50 text-amber-950' },
];

export function DashboardPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Overview" title="Dashboard" />

      <section className="grid gap-4 md:grid-cols-3">
        {summaryItems.map((item) => (
          <article key={item.label} className={`rounded-md border p-5 ${item.className}`}>
            <p className="text-sm font-medium uppercase">{item.label}</p>
            <p className="mt-6 text-4xl font-semibold">{item.value}</p>
          </article>
        ))}
      </section>

      <SectionPanel title="Upcoming events">
        <div className="rounded-md border border-dashed border-zinc-300 px-4 py-12 text-sm text-zinc-500">
          No events yet.
        </div>
      </SectionPanel>
    </div>
  );
}

