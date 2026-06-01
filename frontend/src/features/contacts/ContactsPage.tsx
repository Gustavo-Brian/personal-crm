import { PageHeader } from '../../core/components/PageHeader';
import { SectionPanel } from '../../core/components/SectionPanel';

export function ContactsPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Personal network" title="Contacts" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,380px)_1fr]">
        <SectionPanel title="Contact list">
          <div className="rounded-md border border-dashed border-zinc-300 px-4 py-12 text-sm text-zinc-500">
            No contacts yet.
          </div>
        </SectionPanel>
        <SectionPanel title="Contact detail">
          <div className="rounded-md border border-dashed border-zinc-300 px-4 py-12 text-sm text-zinc-500">
            No contact selected.
          </div>
        </SectionPanel>
      </div>
    </div>
  );
}
