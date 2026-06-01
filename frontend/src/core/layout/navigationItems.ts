import {
  CalendarDays,
  ContactRound,
  Gauge,
  LayoutGrid,
  UsersRound,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

type NavigationItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
};

export const navigationItems: NavigationItem[] = [
  {
    label: 'Dashboard',
    to: '/',
    icon: Gauge,
    end: true,
  },
  {
    label: 'Contacts',
    to: '/contacts',
    icon: ContactRound,
  },
  {
    label: 'Groups',
    to: '/groups',
    icon: UsersRound,
  },
  {
    label: 'Appointments',
    to: '/appointments',
    icon: CalendarDays,
  },
  {
    label: 'Dates',
    to: '/dates',
    icon: LayoutGrid,
  },
];
