import { Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from '../core/layout/AppLayout';
import { AppointmentsPage } from '../features/appointments/AppointmentsPage';
import { ContactsPage } from '../features/contacts/ContactsPage';
import { DashboardPage } from '../features/dashboard/DashboardPage';
import { DatesPage } from '../features/dates/DatesPage';
import { GroupsPage } from '../features/groups/GroupsPage';
import { NotFoundPage } from '../features/not-found/NotFoundPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="contacts" element={<ContactsPage />} />
        <Route path="groups" element={<GroupsPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="dates" element={<DatesPage />} />
        <Route path="not-found" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/not-found" replace />} />
      </Route>
    </Routes>
  );
}
