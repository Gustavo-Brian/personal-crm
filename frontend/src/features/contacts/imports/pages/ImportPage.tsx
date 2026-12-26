import { useMemo, useRef, useState } from 'react'
import clsx from 'clsx'
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileUp,
  Loader2,
  Mail,
  Phone,
  RefreshCw,
  Save,
  Search,
  Upload,
} from 'lucide-react'
import { Button, EmptyState, Input, Spinner } from '../../../../core/components/ui'
import { contactsApi } from '../../api'
import type { ContactRequest } from '../../types'
import type { ExtractedContact, ImportSource, ImportStatus } from '../types'
import { parseContactsFile } from '../parsers/file'
import { Link } from 'react-router-dom'

type EditableTextField = 'firstName' | 'lastName' | 'company' | 'profession' | 'instagram' | 'linkedin'
const SOURCE_LABEL: Record<ImportSource, string> = { csv: 'CSV', vcf: 'vCard' }

function contactDisplayName(contact: ExtractedContact) {
  return [contact.firstName, contact.lastName].filter(Boolean).join(' ')
}

function contactIdentity(contact: ExtractedContact) {
  return contact.emails[0]?.email ?? contact.phones[0]?.phone ?? contact.instagram ?? contact.linkedin ?? 'Sem contato direto'
}

function toContactRequest(contact: ExtractedContact): ContactRequest {
  return {
    firstName: contact.firstName,
    lastName: contact.lastName,
    birthdate: contact.birthdate,
    profession: contact.profession,
    company: contact.company,
    instagram: contact.instagram,
    linkedin: contact.linkedin,
    phones: contact.phones,
    emails: contact.emails,
  }
}

function DropZone({
  status,
  onFile,
}: {
  status: ImportStatus
  onFile: (file: File) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)

  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={event => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          inputRef.current?.click()
        }
      }}
      onClick={() => inputRef.current?.click()}
      onDragOver={(event) => { event.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        const file = event.dataTransfer.files[0]
        if (file) onFile(file)
      }}
      className={clsx(
        'border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-colors',
        dragging
          ? 'border-primary-500 bg-primary-500/10'
          : 'border-light-border dark:border-dark-border hover:border-primary-500/50',
      )}
    >
      <div className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center bg-primary-500/10 text-primary-500 mb-4">
        {status === 'parsing' ? <Loader2 size={26} className="animate-spin" /> : <FileUp size={26} />}
      </div>
      <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
        {status === 'parsing' ? 'Lendo arquivo' : 'Selecionar arquivo'}
      </p>
      <p className="text-xs text-gray-400 mt-1">CSV ou vCard (.vcf)</p>
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.vcf"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) onFile(file)
          event.target.value = ''
        }}
      />
    </div>
  )
}

function ContactCard({
  contact,
  saved,
  onToggle,
  onChange,
}: {
  contact: ExtractedContact
  saved: boolean
  onToggle: () => void
  onChange: (field: EditableTextField, value: string) => void
}) {
  const [expanded, setExpanded] = useState(false)

  return (
    <article className={clsx('card overflow-hidden', saved && 'opacity-60')}>
      <div className="p-4 flex gap-3">
        <button
          type="button"
          onClick={onToggle}
          disabled={saved}
          className={clsx(
            'w-6 h-6 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors',
            contact.selected || saved
              ? 'bg-primary-500 border-primary-500 text-white'
              : 'border-light-border dark:border-dark-border text-transparent',
          )}
          title={contact.selected ? 'Remover da seleção' : 'Adicionar à seleção'}
        >
          <Check size={13} strokeWidth={3} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 min-w-0 break-words">{contactDisplayName(contact)}</h3>
            <span className="badge border-gray-200 dark:border-dark-border text-gray-500 dark:text-gray-400">
              {SOURCE_LABEL[contact.source]}
            </span>
            {saved && <span className="text-xs text-green-500 flex items-center gap-1"><CheckCircle2 size={13} /> Salvo</span>}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-gray-400">
            {contact.birthdate && <span>Nascimento · {contact.birthdate}</span>}
            {contact.phones[0] && <span className="flex items-center gap-1"><Phone size={11} />{contact.phones[0].phone}</span>}
            {contact.emails[0] && <span className="flex items-center gap-1"><Mail size={11} />{contact.emails[0].email}</span>}
            {!contact.phones[0] && !contact.emails[0] && <span>{contactIdentity(contact)}</span>}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-400 hover:text-primary-500 hover:bg-primary-500/10"
          title={expanded ? 'Ocultar detalhes' : 'Editar detalhes'}
        >
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>
      </div>

      {expanded && !saved && (
        <div className="border-t border-light-border dark:border-dark-border p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input label="Nome" value={contact.firstName} onChange={(event) => onChange('firstName', event.target.value)} />
          <Input label="Sobrenome" value={contact.lastName ?? ''} onChange={(event) => onChange('lastName', event.target.value)} />
          <Input label="Empresa" value={contact.company ?? ''} onChange={(event) => onChange('company', event.target.value)} />
          <Input label="Profissão" value={contact.profession ?? ''} onChange={(event) => onChange('profession', event.target.value)} />
          <Input label="Instagram" value={contact.instagram ?? ''} onChange={(event) => onChange('instagram', event.target.value)} />
          <Input label="LinkedIn" value={contact.linkedin ?? ''} onChange={(event) => onChange('linkedin', event.target.value)} />
        </div>
      )}
    </article>
  )
}

export default function ImportPage() {
  const [status, setStatus] = useState<ImportStatus>('idle')
  const [contacts, setContacts] = useState<ExtractedContact[]>([])
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [fileName, setFileName] = useState('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [query, setQuery] = useState('')

  const visibleContacts = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return contacts
    return contacts.filter((contact) =>
      [
        contactDisplayName(contact),
        contactIdentity(contact),
        contact.company,
        contact.profession,
      ]
        .filter(Boolean)
        .some((value) => value!.toLowerCase().includes(normalized)),
    )
  }, [contacts, query])

  const selectedCount = contacts.filter((contact) => contact.selected && !savedIds.has(contact.id)).length
  const allSelectableSelected = contacts.filter((contact) => !savedIds.has(contact.id)).every((contact) => contact.selected)

  function reset() {
    setStatus('idle')
    setContacts([])
    setSavedIds(new Set())
    setFileName('')
    setError('')
    setQuery('')
  }

  async function processFile(file: File) {
    setStatus('parsing')
    setError('')
    setFileName(file.name)
    setContacts([])
    setSavedIds(new Set())

    try {
      const text = await file.text()
      const parsed = parseContactsFile(file.name, text)
      if (parsed.length === 0) throw new Error('Nenhum contato foi encontrado no arquivo.')
      setContacts(parsed)
      setStatus('preview')
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : 'Erro ao processar arquivo.')
      setStatus('error')
    }
  }

  function toggleContact(id: string) {
    setContacts((current) =>
      current.map((contact) =>
        contact.id === id ? { ...contact, selected: !contact.selected } : contact,
      ),
    )
  }

  function updateContact(id: string, field: EditableTextField, value: string) {
    setContacts((current) =>
      current.map((contact) =>
        contact.id === id ? { ...contact, [field]: value } : contact,
      ),
    )
  }

  function toggleAll() {
    setContacts((current) =>
      current.map((contact) =>
        savedIds.has(contact.id) ? contact : { ...contact, selected: !allSelectableSelected },
      ),
    )
  }

  async function saveSelected() {
    const selected = contacts.filter((contact) => contact.selected && !savedIds.has(contact.id))
    if (selected.length === 0) return
    setError('')
    setSaving(true)
    try {
      for (const contact of selected) {
        await contactsApi.create(toContactRequest(contact))
        setSavedIds((current) => new Set([...current, contact.id]))
      }
      setStatus('done')
    } catch {
      setStatus('preview')
      setError('Envio interrompido. Confira os contatos já cadastrados antes de tentar novamente.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link className="text-sm text-primary-500" to="/contacts">← Contatos</Link>
          <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">Importar contatos</h1>
          <p className="text-xs text-gray-400 mt-0.5">Escolha uma agenda e confira as pessoas selecionadas antes de salvar.</p>
        </div>
        {(contacts.length > 0 || status !== 'idle') && (
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={reset}>
            Limpar
          </Button>
        )}
      </div>

      <DropZone status={status} onFile={processFile} />

      {status === 'error' && (
        <EmptyState
          icon={<AlertCircle size={36} />}
          title="Importação interrompida"
          description={error}
          action={<Button variant="secondary" onClick={reset}>Tentar novamente</Button>}
        />
      )}

      {status === 'parsing' && (
        <div className="card p-8 flex items-center justify-center gap-3 text-sm text-gray-500 dark:text-gray-400">
          <Spinner size="md" />
          <span>{fileName}</span>
        </div>
      )}

      {contacts.length > 0 && (
        <div className="space-y-3">
          <div className="card p-4 space-y-3">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                {fileName && <span className="font-semibold text-gray-700 dark:text-gray-200">{fileName}</span>}
                <span>{contacts.length} contato{contacts.length === 1 ? '' : 's'}</span>
                <span>{selectedCount} selecionado{selectedCount === 1 ? '' : 's'}</span>
                {savedIds.size > 0 && <span className="text-green-500">{savedIds.size} salvo{savedIds.size === 1 ? '' : 's'}</span>}
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <Button variant="secondary" size="sm" onClick={toggleAll}>
                  {allSelectableSelected ? 'Desmarcar todos' : 'Selecionar todos'}
                </Button>
                <Button icon={saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} size="sm" onClick={saveSelected} disabled={selectedCount === 0 || saving}>
                  Salvar selecionados
                </Button>
              </div>
            </div>
            <Input
              icon={<Search size={15} />}
              placeholder="Buscar na prévia"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>

          {error && <p role="alert" className="text-sm text-danger-500">{error}</p>}
          {status === 'done' && selectedCount === 0 && (
            <div className="card p-4 flex items-center gap-3 text-sm text-green-500">
              <CheckCircle2 size={18} />
              <span>Seleção salva.</span>
            </div>
          )}

          {visibleContacts.length === 0 ? (
            <EmptyState
              icon={<Search size={36} />}
              title="Nenhum contato na prévia"
              description="A busca atual não encontrou resultados."
            />
          ) : (
            <div className="space-y-2">
              {visibleContacts.map((contact) => (
                <ContactCard
                  key={contact.id}
                  contact={contact}
                  saved={savedIds.has(contact.id)}
                  onToggle={() => toggleContact(contact.id)}
                  onChange={(field, value) => updateContact(contact.id, field, value)}
                />
              ))}
            </div>
          )}

          {contacts.length > 5 && (
            <Button
              icon={saving ? <Loader2 size={15} className="animate-spin" /> : <Upload size={15} />}
              onClick={saveSelected}
              disabled={selectedCount === 0 || saving}
              className="w-full justify-center"
            >
              Salvar selecionados
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
