import { PageHeader } from '../../core/components/PageHeader';
import { SectionPanel } from '../../core/components/SectionPanel';

export function GroupsPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Organization" title="Groups" />
      <SectionPanel title="Registered groups">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <div className="rounded-md border border-dashed border-zinc-300 px-4 py-12 text-sm text-zinc-500">
            No groups yet.
          </div>
        </div>
      </SectionPanel>
    </div>
  );
}
