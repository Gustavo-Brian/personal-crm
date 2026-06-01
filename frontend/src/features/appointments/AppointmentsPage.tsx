import { PageHeader } from '../../core/components/PageHeader';
import { SectionPanel } from '../../core/components/SectionPanel';

export function AppointmentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Schedule" title="Appointments" />
      <SectionPanel title="Upcoming appointments">
        <div className="overflow-hidden rounded-md border border-zinc-200">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-zinc-100 text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Title</th>
                <th className="px-4 py-3 font-semibold">Contact</th>
                <th className="px-4 py-3 font-semibold">Starts</th>
                <th className="px-4 py-3 font-semibold">Location</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="px-4 py-5 text-zinc-500" colSpan={4}>
                  No appointments yet.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </SectionPanel>
    </div>
  );
}
