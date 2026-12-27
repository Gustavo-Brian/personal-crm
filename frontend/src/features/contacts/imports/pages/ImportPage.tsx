import { useMemo, useRef, useState } from 'react'
import clsx from 'clsx'
import {
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileUp,
  Mail,
  Phone,
  Save,
  Search,
} from 'lucide-react'
import { Button, Input, Spinner } from '../../../../core/components/ui'
import axios from 'axios'
import api from '../../../../core/api/client'
import { toBackendContactPayload } from '../../api'
import type { ContactRequest } from '../../types'
import type { ExtractedContact, ImportSource, ImportStatus } from '../types'
import { readImport } from '../parsers/file'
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

function DropZone({ onFile, resuming }: { onFile: (file: File) => void; resuming: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  const [dragging, setDragging] = useState(false)
  return (
    <div>
      <button type="button" className={clsx('card border-dashed w-full flex flex-wrap gap-3 items-center justify-center p-5 hover:border-primary-500',
        dragging && 'tint')} onClick={() => input.current?.click()}
        onDragOver={event => { event.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={event => {
          event.preventDefault()
          setDragging(false)
          const file = event.dataTransfer.files[0]
          if (file) onFile(file)
        }}>
        <FileUp className="accent" size={22} />
        <span className="font-semibold accent">{resuming ? 'Reabrir arquivo' : 'Selecionar arquivo'}</span>
        <span className="muted text-sm">CSV ou vCard (.vcf)</span>
      </button>
      <input ref={input} type="file" className="hidden" accept=".csv,.vcf" aria-label="Agenda de contatos"
        onChange={e => {
          const file = e.target.files?.[0]
          if (file) onFile(file)
          e.target.value = ''
        }} />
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
    <article>
      <div className="p-4 flex gap-3">
        <button
          type="button"
          onClick={onToggle}
          aria-label={'Selecionar registro ' + contact.id + ', ' + contactDisplayName(contact)}
          aria-pressed={saved || (!contact.rejection && contact.selected)}
          disabled={saved || !!contact.rejection}
          className={clsx(
            'w-8 h-8 rounded-lg border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors',
            (contact.selected && !contact.rejection) || saved
              ? 'bg-primary-500 border-primary-500 text-white'
              : 'border-slate-500 dark:border-slate-400 text-transparent',
          )}
          title={contact.selected ? 'Remover da seleção' : 'Adicionar à seleção'}
        >
          <Check size={13} strokeWidth={3} />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 min-w-0 break-words">{contactDisplayName(contact)}</h3>
            <span className="badge border-gray-200 dark:border-dark-border text-gray-500 dark:text-gray-400">
              {SOURCE_LABEL[contact.source]} · {contact.id}
            </span>
            {contact.rejection && <span className="text-xs text-danger-500">Rejeitado · {contact.rejection}</span>}
            {saved && <span className="text-xs text-green-500 flex items-center gap-1"><CheckCircle2 size={13} /> Importação confirmada</span>}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-gray-400">
            {contact.birthdate && <span>Nascimento · {contact.birthdate}</span>}
            {contact.phones[0] && <span className="flex items-center gap-1"><Phone size={11} />{contact.phones[0].phone}</span>}
            {contact.emails[0] && <span className="flex items-center gap-1"><Mail size={11} />{contact.emails[0].email}</span>}
            {!contact.phones[0] && !contact.emails[0] && <span>{contactIdentity(contact)}</span>}
          </div>
        </div>

        {!saved && !contact.rejection && <button
          type="button" aria-expanded={expanded} aria-label={'Editar detalhes de ' + contactDisplayName(contact)}
          onClick={() => setExpanded((current) => !current)}
          className="w-8 h-8 rounded-xl flex items-center justify-center text-gray-400 hover:text-primary-500 hover:bg-primary-500/10"
          title={expanded ? 'Ocultar detalhes' : 'Editar detalhes'}
        >
          {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>}
      </div>

      {expanded && !saved && !contact.rejection && (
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
  const preview = useRef<HTMLDivElement>(null)

  const [status, setStatus] = useState<ImportStatus>('idle')
  const [contacts, setContacts] = useState<ExtractedContact[]>([])
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set())
  const [interrupted, setInterrupted] = useState(false)
  const [fileKey, setFileKey] = useState('')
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

  const rejected = contacts.filter(c => c.rejection).length
  const pending = contacts.length - rejected - savedIds.size
  const completed = rejected + savedIds.size
  const selectedCount = contacts.filter((contact) => contact.selected && !contact.rejection && !savedIds.has(contact.id)).length
  const allSelectableSelected = contacts.filter((contact) => !contact.rejection && !savedIds.has(contact.id)).every((contact) => contact.selected)

  function reset() {
    setInterrupted(false)
    setStatus('idle')
    setContacts([])
    setSavedIds(new Set())
    setFileName('')
    setError('')
    setQuery('')
  }

  async function processFile(file: File) {
    setInterrupted(false)
    setQuery('')
    setStatus('parsing')
    setError('')
    setFileName(file.name)
    setContacts([])
    setSavedIds(new Set())

    try {
      const { key, contacts: parsed } = await readImport(file)
      const { data } = await api.get<number[]>('/contact-imports/' + key)
      setFileKey(key)
      if (!Array.isArray(data) || data.some(n => !Number.isInteger(n) || n < 1 || n > parsed.length)) {
        throw new Error('Resposta de importação inválida. Tente novamente.')
      }
      setSavedIds(new Set(data.map(String)))
      setContacts(parsed.map(c => ({ ...c, selected: !c.rejection && !data.length })))
      setStatus('preview')
    } catch (currentError) {
      setError(axios.isAxiosError(currentError) ? 'Não foi possível verificar os registros salvos. Selecione o arquivo novamente.'
        : currentError instanceof Error ? currentError.message : 'Erro ao processar arquivo.')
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
        savedIds.has(contact.id) || contact.rejection ? contact : { ...contact, selected: !allSelectableSelected },
      ),
    )
  }

  async function saveSelected() {
    const selected = contacts.filter((contact) => contact.selected && !contact.rejection && !savedIds.has(contact.id))
    if (selected.length === 0) return
    setError('')
    setStatus('preview')
    const path = window.location.pathname
    setSaving(true)
    try {
      for (const contact of selected) {
        // The router can change the URL before React unmounts the preview.
        if (!preview.current || window.location.pathname !== path) return
        try {
          const result = await api.put('/contact-imports/' + fileKey + '/' + contact.id, toBackendContactPayload(toContactRequest(contact)))
          if (result.status !== 204) throw new Error('Missing confirmation')
          setSavedIds((current) => new Set([...current, contact.id]))
        } catch (e) {
          if (!axios.isAxiosError(e) || e.response?.status !== 400) throw e
          setContacts(rows => rows.map(row => row.id === contact.id
            ? { ...row, selected: false, rejection: 'Dados inválidos. Revise os campos e limites.' } : row))
        }
      }
      setStatus('done')
    } catch {
      setStatus('preview')
      setInterrupted(true)
      setError('Envio interrompido. Reabra o mesmo arquivo para conferir as confirmações antes de editar ou repetir.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div ref={preview} className="space-y-5">
      <header className="page-heading">
        <div>
          <Link className="accent font-medium inline-flex items-center min-h-7" to="/contacts">← Contatos</Link>
          <h1 className="mt-2">Importar contatos</h1>
        </div>
        {contacts.length > 0 && !saving && <Button variant="secondary" onClick={reset}>Trocar arquivo</Button>}
      </header>
      {error && <div className="notice" role="alert">{error}</div>}
      {status === 'parsing' ? <p className="flex items-center gap-2" role="status"><Spinner />Conferindo {fileName}</p>
        : (!contacts.length || interrupted) && (
          <div className="space-y-3">
            <DropZone resuming={interrupted} onFile={processFile} />
            <p className="muted">Use UTF-8, até 1 MiB e 500 registros. Para retomar, escolha o mesmo arquivo, sem alterações.</p>
            <p className="muted">Um arquivo alterado inicia outra importação e pode repetir contatos. Edições e seleções pendentes se perdem ao sair.</p>
          </div>
        )}
      {!!contacts.length && <>
        <section className="space-y-3">
          <h2>{fileName} · {contacts.length} {contacts.length === 1 ? 'registro' : 'registros'}</h2>
          <div role="status" aria-atomic="true" className="flex flex-wrap gap-x-3 gap-y-1">
            <span className="text-green-500">{savedIds.size} {savedIds.size === 1 ? 'salvo' : 'salvos'}</span>
            <span>{rejected} {rejected === 1 ? 'rejeitado' : 'rejeitados'} · {pending} {pending === 1 ? 'pendente' : 'pendentes'}</span>
          </div>
          <progress className="block w-full h-2 rounded-full overflow-hidden" aria-label="Registros com resultado" max={contacts.length} value={completed} />
          {saving && <p className="muted">Se sair, o envio para após o registro em andamento. Reabra o mesmo arquivo para retomar.</p>}
          {interrupted && <p className="muted">Os totais acima refletem a última resposta recebida. Uma gravação ainda pode estar sem confirmação.</p>}
          {status === 'done' && !interrupted && <p role="status" className="notice">
            {savedIds.size > 0 ? 'Envio concluído.' : 'Nenhum contato salvo.'} {pending > 0 && 'Ainda há registros fora da seleção.'}
          </p>}
          {!!pending && !interrupted && <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" disabled={saving} onClick={toggleAll}>
              {allSelectableSelected ? 'Desmarcar todos' : 'Selecionar todos'}
            </Button>
            <Button icon={<Save size={15} />} loading={saving} onClick={saveSelected} disabled={!selectedCount || saving}>
              {saving ? 'Enviando…' : 'Salvar selecionados (' + selectedCount + ')'}
            </Button>
          </div>}
        </section>
        <Input type="search" icon={<Search size={16} />} placeholder="Buscar na prévia" value={query} onChange={e => setQuery(e.target.value)} />
        {visibleContacts.length === 0 ? <p role="status">Nenhum contato encontrado na prévia.</p> : (
          <fieldset aria-label="Prévia da importação" disabled={saving || interrupted} className="card row-list">
            {visibleContacts.map(contact => (
              <ContactCard key={contact.id} contact={contact} saved={savedIds.has(contact.id)}
                onToggle={() => toggleContact(contact.id)}
                onChange={(field, value) => updateContact(contact.id, field, value)} />
            ))}
          </fieldset>
        )}
      </>}
    </div>
  )
}
