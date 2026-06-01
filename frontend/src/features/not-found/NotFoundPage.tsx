import { Link } from 'react-router-dom';
import { PageHeader } from '../../core/components/PageHeader';

export function NotFoundPage() {
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="404" title="Page not found" />
      <Link
        className="inline-flex rounded-md bg-zinc-950 px-4 py-2 text-sm font-medium text-white"
        to="/"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
