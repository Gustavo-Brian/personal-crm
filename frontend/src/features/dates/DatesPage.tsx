import { PageHeader } from '../../core/components/PageHeader';
import { SectionPanel } from '../../core/components/SectionPanel';

const dateSections = ['Important dates', 'Special dates'];

export function DatesPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Calendar" title="Dates" />
      <div className="grid gap-6 xl:grid-cols-2">
        {dateSections.map((section) => (
          <SectionPanel key={section} title={section}>
            <div className="rounded-md border border-dashed border-zinc-300 px-4 py-12 text-sm text-zinc-500">
              No records yet.
            </div>
          </SectionPanel>
        ))}
      </div>
    </div>
  );
}
