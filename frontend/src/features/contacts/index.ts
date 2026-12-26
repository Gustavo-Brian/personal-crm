import ImportPage from './imports/pages/ImportPage'
import { Users } from 'lucide-react'
import type { FeatureConfig } from '../../core/registry/types'
import ContactsPage    from './pages/ContactsPage'
import ContactFormPage from './pages/ContactFormPage'
import ContactDetailPage from './pages/ContactDetailPage'

export const contactsFeature: FeatureConfig = {
  id:    'contacts',
  label: 'Contatos',
  icon:  Users,
  path:  '/contacts',
  order: 2,
  routes: [
    { path: '/contacts/import', element: ImportPage },
    { path: '/contacts',         element: ContactsPage      },
    { path: '/contacts/new',     element: ContactFormPage   },
    { path: '/contacts/:id',     element: ContactDetailPage },
    { path: '/contacts/:id/edit',element: ContactFormPage   },
  ],
}

export { contactsApi } from './api'
export { useContacts } from './hooks'
export type { Contact, ContactRequest, ImportantDate, Note } from './types'
