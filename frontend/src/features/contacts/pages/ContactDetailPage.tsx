import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  ArrowLeft, Edit, Trash2, Phone, Mail, MapPin, Calendar,
  FileText, Plus, X, Tag, Copy, Check,
  Instagram, MessageCircle, Briefcase, Building2, Share2,
  CalendarHeart, Heart, ChevronRight, GraduationCap, Twitter, Linkedin
} from 'lucide-react'
import { format, parseISO, isValid, differenceInDays, differenceInYears, startOfDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { contactsApi } from '../api'
import { groupsApi } from '../../groups/api'
import type { Contact, ImportantDate, Note, AcademicFormation, ContactOccupation } from '../types'
import { ACADEMIC_LEVELS, ACADEMIC_STATUS } from '../types'
import type { Group } from '../../groups/types'
import { SPECIAL_DATE_CATALOG } from '../../special-dates/types'
import { Avatar, Badge, Button, Modal, Input, Select, Textarea, Spinner } from '../../../core/components/ui'

const DATE_TYPES = [
  { value: 'ANIVERSARIO', label: 'Aniversário' },
  { value: 'CASAMENTO',   label: 'Casamento'   },
  { value: 'FORMATURA',   label: 'Formatura'   },
  { value: 'OUTRO',       label: 'Outro'       },
]

const CONTACT_TYPE_LABEL: Record<string, string> = { PERSONAL: 'Pessoal', WORK: 'Trabalho', OTHER: 'Outro' }
const GENDER_LABEL: Record<string, string> = {
  MASCULINO: 'Masculino',
  FEMININO: 'Feminino',
  NAO_BINARIO: 'Não binário',
  HOMEM_TRANS: 'Homem trans',
  MULHER_TRANS: 'Mulher trans',
  GENERO_FLUIDO: 'Gênero fluido',
  AGENERO: 'Agênero',
  INTERSEXO: 'Intersexo',
  OUTRO: 'Outro',
  PREFERE_NAO_INFORMAR: 'Prefere não informar',
  NA: 'N/A',
}
const SEXUALITY_LABEL: Record<string, string> = {
  HETEROSSEXUAL: 'Heterossexual',
  HOMOSSEXUAL: 'Homossexual',
  BISSEXUAL: 'Bissexual',
  PANSEXUAL: 'Pansexual',
  ASSEXUAL: 'Assexual',
  DEMISEXUAL: 'Demissexual',
  QUEER: 'Queer',
  QUESTIONANDO: 'Questionando',
  OUTRO: 'Outro',
  PREFERE_NAO_INFORMAR: 'Prefere não informar',
}

function safeDate(val: unknown): Date | null {
  if (!val) return null
  // Java LocalDate can arrive as [year, month, day] in some serialized responses.
  if (Array.isArray(val)) {
    const [y, m, d] = val as number[]
    return new Date(y, m - 1, d)
  }
  if (typeof val === 'string') {
    // Keep YYYY-MM-DD as a local date to avoid timezone shifts.
    const parts = val.split('T')[0].split('-')
    if (parts.length === 3) {
      const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
      return isValid(dt) ? dt : null
    }
    try { const dt = new Date(val); return isValid(dt) ? dt : null } catch { return null }
  }
  return null
}
function fmt(val: unknown, f: string): string {
  const d = safeDate(val); return d ? format(d, f, { locale: ptBR }) : '—'
}

function CopyBtn({ value }: { value: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button onClick={() => { navigator.clipboard.writeText(value); setOk(true); setTimeout(() => setOk(false), 1500) }}
      className="p-1 text-gray-300 dark:text-gray-600 hover:text-primary-500 transition-colors rounded">
      {ok ? <Check size={12} className="text-green-500" /> : <Copy size={12} />}
    </button>
  )
}

function InfoRow({ icon, label, value, mono }: { icon: React.ReactNode; label: string; value: string; href?: string; mono?: boolean }) {
  if (!value || value === '—') return null
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-light-hover dark:bg-dark-hover flex items-center justify-center shrink-0 mt-0.5">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">{label}</p>
        <p className={`text-sm text-gray-800 dark:text-gray-100 break-all ${mono ? 'font-mono' : 'font-medium'}`}>{value}</p>
      </div>
    </div>
  )
}

function SocialRow({ icon, label, value, href, btnColor, btnIcon, btnTitle }: {
  icon: React.ReactNode; label: string; value: string;
  href?: string; btnColor: string; btnIcon: React.ReactNode; btnTitle: string
}) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard.writeText(value).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500) })
  }
  return (
    <div className="flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-light-hover dark:bg-dark-hover flex items-center justify-center shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[10px] text-gray-400 uppercase tracking-wider font-medium">{label}</p>
        <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{value}</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button onClick={copy}
          className="w-8 h-8 rounded-xl bg-light-hover dark:bg-dark-hover flex items-center justify-center text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition-colors"
          title="Copiar">
          {copied ? <Check size={13} className="text-green-500" /> : <Copy size={13} />}
        </button>
        {href ? (
          <a href={href} target="_blank" rel="noreferrer"
            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${btnColor}`}
            title={btnTitle}>
            {btnIcon}
          </a>
        ) : (
          <button onClick={copy}
            className={`w-8 h-8 rounded-xl flex items-center justify-center transition-colors ${btnColor}`}
            title={btnTitle}>
            {btnIcon}
          </button>
        )}
      </div>
    </div>
  )
}

function nextBirthday(birthdate: unknown): { label: string; days: number } | null {
  const bd = safeDate(birthdate)
  if (!bd) return null
  const todayStart = startOfDay(new Date())
  const next = new Date(todayStart.getFullYear(), bd.getMonth(), bd.getDate())
  if (next < todayStart) next.setFullYear(todayStart.getFullYear() + 1)
  const days = differenceInDays(next, todayStart)
  if (days === 0) return { label: 'Hoje! 🎂', days: 0 }
  if (days === 1) return { label: 'Amanhã', days: 1 }
  return { label: `Em ${days} dias`, days }
}

export default function ContactDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const cid = Number(id)

  const [contact, setContact]   = useState<Contact | null>(null)
  const [dates, setDates]       = useState<ImportantDate[]>([])
  const [notes, setNotes]       = useState<Note[]>([])
  const [groups, setGroups]     = useState<Group[]>([])
  const [loading, setLoading]   = useState(true)

  const [dateModal,   setDateModal]   = useState(false)
  const [noteModal,   setNoteModal]   = useState(false)
  const [groupModal,  setGroupModal]  = useState(false)
  const [deleteModal, setDeleteModal] = useState(false)
  const [occupations, setOccupations] = useState<ContactOccupation[]>([])
  const [academicFormations, setAcademicFormations] = useState<AcademicFormation[]>([])
  const [academicModal, setAcademicModal] = useState(false)
  const [editingAcademic, setEditingAcademic] = useState<AcademicFormation | null>(null)
  const [academicForm, setAcademicForm] = useState({ level:'BACHARELADO', course:'', institution:'', startYear:'', endYear:'', status:'CONCLUIDO', description:'' })

  const [newDate, setNewDate] = useState({ date: '', type: 'ANIVERSARIO', description: '', recurring: true })
  const [dateWarning, setDateWarning] = useState('')
  const [newNote, setNewNote] = useState('')
  const [saving, setSaving]   = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function load() {
    try {
      const [c, d, n, af, oc] = await Promise.all([
        contactsApi.get(cid),
        contactsApi.listDates(cid),
        contactsApi.listNotes(cid),
        contactsApi.listAcademic(cid),
        contactsApi.listOccupations(cid),
      ])
      setContact(c); setDates(d); setNotes(n); setAcademicFormations(af); setOccupations(oc)
    } finally { setLoading(false) }
  }

  useEffect(() => { load(); groupsApi.list().then(setGroups) }, [cid])

  async function handleDelete() {
    setDeleting(true)
    try { await contactsApi.delete(cid); navigate('/contacts', { replace: true }) }
    finally { setDeleting(false) }
  }

  async function saveDate() {
    if (!newDate.date) return
    setSaving(true)
    try { await contactsApi.createDate(cid, newDate); setDateModal(false); setNewDate({ date: '', type: 'ANIVERSARIO', description: '', recurring: true }); setDateWarning(''); await load() }
    finally { setSaving(false) }
  }

  async function openEditAcademic(f: AcademicFormation) {
    setEditingAcademic(f)
    setAcademicForm({ level: f.level, course: f.course||'', institution: f.institution||'', startYear: f.startYear?.toString()||'', endYear: f.endYear?.toString()||'', status: f.status||'CONCLUIDO', description: f.description||'' })
    setAcademicModal(true)
  }

  async function saveAcademic() {
    if (!academicForm.level) return
    setSaving(true)
    const payload = {
      ...academicForm,
      startYear: academicForm.startYear ? parseInt(academicForm.startYear) : undefined,
      endYear: academicForm.endYear ? parseInt(academicForm.endYear) : undefined,
    }
    try {
      if (editingAcademic) { await contactsApi.updateAcademic(editingAcademic.id, payload) }
      else { await contactsApi.addAcademic(cid, payload) }
      setAcademicModal(false); setEditingAcademic(null)
      setAcademicForm({ level:'BACHARELADO', course:'', institution:'', startYear:'', endYear:'', status:'CONCLUIDO', description:'' })
      setAcademicFormations(await contactsApi.listAcademic(cid))
    } finally { setSaving(false) }
  }

  async function saveNote() {
    if (!newNote.trim()) return
    setSaving(true)
    try { await contactsApi.createNote(cid, newNote); setNoteModal(false); setNewNote(''); await load() }
    finally { setSaving(false) }
  }

  async function toggleGroup(g: Group) {
    const inGroup = contact!.groups.some(cg => cg.id === g.id)
    if (inGroup) await groupsApi.removeContact(g.id, cid)
    else await groupsApi.addContact(g.id, cid)
    const updated = await contactsApi.get(cid)
    setContact(updated)
  }

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>
  if (!contact) return null

  const bdNext   = nextBirthday(contact.birthdate)
  const celebKeys = contact.celebrations ?? []
  const celebMeta = SPECIAL_DATE_CATALOG.filter(d => celebKeys.includes(d.key))

  return (
    <div className="max-w-3xl mx-auto space-y-4 animate-fade-in pb-6">

      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={() => navigate('/contacts')} className="btn-ghost p-2 -ml-2"><ArrowLeft size={16} /></button>
        <nav className="flex items-center gap-1.5 text-xs min-w-0 flex-1">
          <span className="text-gray-400 cursor-pointer hover:text-gray-600" onClick={() => navigate('/contacts')}>Contatos</span>
          <span className="text-gray-300">/</span>
          <span className="font-medium text-gray-700 dark:text-gray-300 truncate">{contact.fullName}</span>
        </nav>
        <Link to={`/contacts/${cid}/edit`}>
          <Button variant="secondary" size="sm" icon={<Edit size={13} />}>Editar</Button>
        </Link>
        <Button variant="danger" size="sm" icon={<Trash2 size={13} />} onClick={() => setDeleteModal(true)}>Excluir</Button>
      </div>

      <div className="card overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-primary-500/20 via-primary-400/10 to-purple-500/10 relative">
          <div className="absolute bottom-0 left-6 translate-y-1/2">
            <Avatar name={contact.fullName} size="xl" className="ring-4 ring-light-card dark:ring-dark-card shadow-lg" />
          </div>
        </div>

        <div className="pt-12 pb-5 px-6">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-baseline gap-2 flex-wrap">
                <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">{contact.fullName}</h1>
                {contact.birthdate && (() => {
                  const age = differenceInYears(new Date(), safeDate(contact.birthdate)!)
                  return age >= 0 && age <= 120
                    ? <span className="text-base font-semibold text-gray-400">{age} anos</span>
                    : null
                })()}
              </div>
              {contact.nickname && <p className="text-sm text-gray-400 italic mt-0.5">"{contact.nickname}"</p>}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-3">
            {contact.gender && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-light-hover dark:bg-dark-hover text-gray-500 dark:text-gray-400 font-medium">
                {GENDER_LABEL[contact.gender] ?? contact.gender}
              </span>
            )}
            {contact.sexuality && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-light-hover dark:bg-dark-hover text-gray-500 dark:text-gray-400 font-medium">
                {SEXUALITY_LABEL[contact.sexuality] ?? contact.sexuality}
              </span>
            )}
            {contact.relationship && (
              <span className="text-xs px-2.5 py-1 rounded-full bg-light-hover dark:bg-dark-hover text-gray-500 dark:text-gray-400 font-medium">
                {contact.relationship.replace(/_/g, ' ').toLowerCase()}
              </span>
            )}
            {contact.birthdate && (
              <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                bdNext?.days === 0 ? 'bg-green-500/15 text-green-600 dark:text-green-400' :
                bdNext && bdNext.days <= 7 ? 'bg-orange-500/15 text-orange-600 dark:text-orange-400' :
                'bg-light-hover dark:bg-dark-hover text-gray-500 dark:text-gray-400'
              }`}>
                🎂 {fmt(contact.birthdate, "d 'de' MMMM")}
                {bdNext && ` · ${bdNext.label}`}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 mt-4 items-center">
            {contact.groups.map(g => <Badge key={g.id} color={g.color}>{g.name}</Badge>)}
            <button onClick={() => setGroupModal(true)}
              className="badge border border-dashed border-light-muted dark:border-dark-muted text-gray-400 hover:border-primary-500 hover:text-primary-500 transition-all">
              <Tag size={10} /> {contact.groups.length > 0 ? 'Gerenciar agrupamentos' : 'Adicionar a agrupamento'}
            </button>
          </div>
        </div>
      </div>

      {(contact.phones.length > 0 || contact.emails.length > 0) && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
            <Phone size={14} className="text-primary-500" /> Formas de contato
          </h2>
          <div className="space-y-3">
            {contact.phones.map(p => (
              <div key={p.id} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center shrink-0">
                  <Phone size={15} className="text-primary-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{p.phone}</p>
                  <p className="text-xs text-gray-400">{CONTACT_TYPE_LABEL[p.type] ?? p.type}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <CopyBtn value={p.phone} />
                  <a href={`tel:${p.phone}`}
                    className="w-8 h-8 rounded-xl bg-primary-500/10 flex items-center justify-center text-primary-500 hover:bg-primary-500/20 transition-colors"
                    title="Ligar">
                    <Phone size={14} />
                  </a>
                  <a href={`https://wa.me/${p.phone.replace(/\D/g, '')}`} target="_blank" rel="noreferrer"
                    className="w-8 h-8 rounded-xl bg-green-500/10 flex items-center justify-center text-green-500 hover:bg-green-500/20 transition-colors"
                    title="WhatsApp">
                    <MessageCircle size={14} />
                  </a>
                </div>
              </div>
            ))}
            {contact.emails.map(e => (
              <div key={e.id} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 flex items-center justify-center shrink-0">
                  <Mail size={15} className="text-purple-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-100 truncate">{e.email}</p>
                  <p className="text-xs text-gray-400">{CONTACT_TYPE_LABEL[e.type] ?? e.type}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <CopyBtn value={e.email} />
                  <a href={`https://mail.google.com/mail/?view=cm&to=${encodeURIComponent(e.email)}`}
                    target="_blank" rel="noreferrer"
                    className="w-8 h-8 rounded-xl bg-red-500/10 flex items-center justify-center text-red-500 hover:bg-red-500/20 transition-colors"
                    title="Abrir no Gmail">
                    <Mail size={14} />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(occupations.length > 0 || contact.profession || contact.company || contact.areaOfWork || contact.howWeMet) && (
        <div className="card p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <Briefcase size={14} className="text-primary-500" /> Trabalho e contexto
            </h2>
            <Link to={`/contacts/${cid}/edit`} className="text-xs font-semibold text-primary-500 hover:underline">Editar</Link>
          </div>
          <div className="space-y-3">
            {occupations.length > 0 ? occupations.map(occupation => (
              <div key={occupation.id} className="rounded-xl bg-light-hover dark:bg-dark-hover px-4 py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-gray-800 dark:text-gray-100">{occupation.title}</p>
                    {occupation.organization && <p className="text-xs text-gray-400">{occupation.organization}</p>}
                    {occupation.area && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{occupation.area}</p>}
                  </div>
                  {occupation.currentRole && (
                    <span className="text-[10px] font-semibold rounded-full bg-green-500/10 text-green-500 px-2 py-0.5 shrink-0">
                      Atual
                    </span>
                  )}
                </div>
                {(occupation.startYear || occupation.endYear || occupation.description) && (
                  <div className="mt-2 text-xs text-gray-400 space-y-1">
                    {(occupation.startYear || occupation.endYear) && (
                      <p>
                        {occupation.startYear ?? 'Início não informado'} - {occupation.currentRole ? 'atual' : occupation.endYear ?? 'fim não informado'}
                      </p>
                    )}
                    {occupation.description && <p>{occupation.description}</p>}
                  </div>
                )}
              </div>
            )) : (
              <>
                {contact.profession && (
                  <InfoRow icon={<Briefcase size={13} className="text-orange-400" />} label="Profissão" value={contact.profession} />
                )}
                {contact.company && (
                  <InfoRow icon={<Building2 size={13} className="text-blue-400" />} label="Empresa" value={contact.company} />
                )}
                {contact.areaOfWork && (
                  <InfoRow icon={<Briefcase size={13} className="text-teal-500" />} label="Área de atuação" value={contact.areaOfWork} />
                )}
              </>
            )}
            {contact.howWeMet && (
              <InfoRow icon={<Heart size={13} className="text-red-400" />} label="Como se conheceram" value={contact.howWeMet} />
            )}
          </div>
        </div>
      )}

      {academicFormations.length === 0 && (contact.academicStatus || contact.academicCourse || contact.academicInstitution || contact.academicTitle || contact.graduationYear) && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
            <GraduationCap size={14} className="text-primary-500" /> Formação acadêmica
          </h2>
          <div className="space-y-3">
            {contact.academicStatus && (
              <InfoRow icon={<GraduationCap size={13} className="text-indigo-400" />} label="Situação" value={contact.academicStatus} />
            )}
            {contact.academicCourse && (
              <InfoRow icon={<GraduationCap size={13} className="text-violet-400" />} label="Curso" value={contact.academicCourse} />
            )}
            {contact.academicInstitution && (
              <InfoRow icon={<Building2 size={13} className="text-cyan-500" />} label="Instituição" value={contact.academicInstitution} />
            )}
            {contact.academicTitle && (
              <InfoRow icon={<GraduationCap size={13} className="text-amber-500" />} label="Título / Grau" value={contact.academicTitle} />
            )}
            {contact.graduationYear && (
              <InfoRow icon={<Calendar size={13} className="text-gray-400" />} label="Ano de conclusão" value={String(contact.graduationYear)} />
            )}
          </div>
        </div>
      )}

      {(contact.instagram || contact.whatsapp || contact.twitter || contact.discord || contact.linkedin || contact.telegram || contact.tiktok) && (
        <div className="card p-5">
          <div className="flex items-center justify-between gap-3 mb-4">
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
              <Share2 size={14} className="text-primary-500" /> Redes sociais
            </h2>
            <Link to={`/contacts/${cid}/edit`} className="text-xs font-semibold text-primary-500 hover:underline">Editar</Link>
          </div>
          <div className="space-y-3">
            {contact.whatsapp && (
              <SocialRow
                icon={<MessageCircle size={14} className="text-green-500" />}
                label="WhatsApp"
                value={contact.whatsapp}
                href={`https://wa.me/${contact.whatsapp.replace(/\D/g,'')}`}
                btnColor="bg-green-500/10 text-green-500 hover:bg-green-500/20"
                btnIcon={<MessageCircle size={14} />}
                btnTitle="Abrir WhatsApp"
              />
            )}
            {contact.instagram && (
              <SocialRow
                icon={<Instagram size={14} className="text-pink-500" />}
                label="Instagram"
                value={contact.instagram}
                href={`https://instagram.com/${contact.instagram.replace('@','')}`}
                btnColor="bg-pink-500/10 text-pink-500 hover:bg-pink-500/20"
                btnIcon={<Instagram size={14} />}
                btnTitle="Abrir Instagram"
              />
            )}
            {contact.twitter && (
              <SocialRow
                icon={<Twitter size={14} className="text-sky-500" />}
                label="Twitter / X"
                value={contact.twitter}
                href={`https://twitter.com/${contact.twitter.replace('@','')}`}
                btnColor="bg-sky-500/10 text-sky-500 hover:bg-sky-500/20"
                btnIcon={<Twitter size={14} />}
                btnTitle="Abrir Twitter"
              />
            )}
            {contact.discord && (
              <SocialRow
                icon={<MessageCircle size={14} className="text-indigo-500" />}
                label="Discord"
                value={contact.discord}
                href={undefined}
                btnColor="bg-indigo-500/10 text-indigo-500 hover:bg-indigo-500/20"
                btnIcon={<Copy size={14} />}
                btnTitle="Copiar Discord"
              />
            )}
            {contact.telegram && (
              <SocialRow
                icon={<MessageCircle size={14} className="text-cyan-500" />}
                label="Telegram"
                value={contact.telegram}
                href={`https://t.me/${contact.telegram.replace('@','')}`}
                btnColor="bg-cyan-500/10 text-cyan-500 hover:bg-cyan-500/20"
                btnIcon={<MessageCircle size={14} />}
                btnTitle="Abrir Telegram"
              />
            )}
            {contact.tiktok && (
              <SocialRow
                icon={<Share2 size={14} className="text-gray-700 dark:text-gray-200" />}
                label="TikTok"
                value={contact.tiktok}
                href={`https://www.tiktok.com/@${contact.tiktok.replace('@','')}`}
                btnColor="bg-gray-900/10 text-gray-700 hover:bg-gray-900/20 dark:text-gray-200"
                btnIcon={<Share2 size={14} />}
                btnTitle="Abrir TikTok"
              />
            )}
            {contact.linkedin && (
              <SocialRow
                icon={<Linkedin size={14} className="text-blue-600" />}
                label="LinkedIn"
                value={contact.linkedin}
                href={`https://linkedin.com/in/${contact.linkedin.replace(/.*linkedin\.com\/in\//,'')}`}
                btnColor="bg-blue-600/10 text-blue-600 hover:bg-blue-600/20"
                btnIcon={<Linkedin size={14} />}
                btnTitle="Abrir LinkedIn"
              />
            )}
          </div>
        </div>
      )}

      {contact.address && Object.values(contact.address).some(v => v && typeof v === 'string') && (() => {
        const a = contact.address!
        const parts = [
          a.street && a.number ? `${a.street}, ${a.number}` : a.street,
          a.neighborhood,
          a.city,
          a.state,
          a.zip,
          a.country !== 'Brasil' ? a.country : undefined
        ].filter(Boolean)
        const mapsQuery = encodeURIComponent(parts.join(', '))
        const mapsUrl   = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`
        return (
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                <MapPin size={14} className="text-primary-500" /> Endereço
              </h2>
              <a href={mapsUrl} target="_blank" rel="noreferrer"
                className="flex items-center gap-1.5 text-xs font-medium text-blue-500 hover:text-blue-600 transition-colors bg-blue-500/10 px-3 py-1.5 rounded-xl hover:bg-blue-500/20"
                title="Abrir no Google Maps">
                <MapPin size={12} /> Ver no Maps
              </a>
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400 space-y-1">
              {a.street && (
                <p className="font-semibold text-gray-800 dark:text-gray-200">
                  {a.street}{a.number ? `, ${a.number}` : ''}
                </p>
              )}
              {a.neighborhood && <p>{a.neighborhood}</p>}
              {a.city && <p>{a.city}{a.state ? ` — ${a.state}` : ''}</p>}
              {a.zip && <p className="text-xs font-mono">CEP {a.zip}</p>}
              {a.country && a.country !== 'Brasil' && <p className="text-xs">{a.country}</p>}
            </div>
          </div>
        )
      })()}

      {celebMeta.length > 0 && (
        <div className="card p-5">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-4 flex items-center gap-2">
            <CalendarHeart size={14} className="text-primary-500" /> Celebrações
          </h2>
          <div className="flex flex-wrap gap-2">
            {celebMeta.map(sd => (
              <span key={sd.key}
                className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-primary-500/25 bg-primary-500/5 text-primary-600 dark:text-primary-400 font-medium">
                {sd.emoji} {sd.name}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <Calendar size={14} className="text-primary-500" /> Datas importantes
            {dates.length > 0 && <span className="text-xs font-normal bg-light-hover dark:bg-dark-hover text-gray-400 px-1.5 py-0.5 rounded-full">{dates.length}</span>}
          </h2>
          <Button variant="ghost" size="sm" icon={<Plus size={13} />} onClick={() => setDateModal(true)}>Adicionar</Button>
        </div>
        {dates.length === 0 ? (
          <p className="text-xs text-gray-400">Nenhuma data cadastrada.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {dates.map(d => (
              <div key={d.id}
                className="flex items-center gap-3 p-3 bg-light-hover dark:bg-dark-hover rounded-xl group relative">
                <div className="w-11 h-11 rounded-xl bg-white dark:bg-dark-card border border-light-border dark:border-dark-border flex flex-col items-center justify-center shrink-0">
                  <span className="text-sm font-bold text-primary-600 dark:text-primary-400 leading-none">{fmt(d.date, 'd')}</span>
                  <span className="text-[10px] text-gray-400 uppercase leading-none mt-0.5">{fmt(d.date, 'MMM')}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">{d.description || DATE_TYPES.find(t => t.value === d.type)?.label || d.type}</p>
                  <p className="text-xs text-gray-400">{d.recurring ? 'Recorrente' : 'Uma vez'}</p>
                </div>
                <button onClick={() => contactsApi.deleteDate(d.id).then(() => setDates(x => x.filter(i => i.id !== d.id)))}
                  className="opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-danger-500 transition-all rounded-lg hover:bg-danger-500/10 shrink-0">
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <GraduationCap size={14} className="text-primary-500" /> Formação Acadêmica
            {academicFormations.length > 0 && <span className="text-xs font-normal bg-light-hover dark:bg-dark-hover text-gray-400 px-1.5 py-0.5 rounded-full">{academicFormations.length}</span>}
          </h2>
          <Button variant="ghost" size="sm" icon={<Plus size={13} />} onClick={() => { setEditingAcademic(null); setAcademicForm({ level:'BACHARELADO', course:'', institution:'', startYear:'', endYear:'', status:'CONCLUIDO', description:'' }); setAcademicModal(true) }}>Adicionar</Button>
        </div>
        {academicFormations.length === 0 ? (
          <p className="text-xs text-gray-400">Nenhuma formação cadastrada.</p>
        ) : (
          <div className="space-y-2">
            {academicFormations.map(f => {
              const levelLabel = ACADEMIC_LEVELS.find(l => l.value === f.level)?.label || f.level
              const statusLabel = ACADEMIC_STATUS.find(s => s.value === f.status)?.label || f.status
              const statusColor = f.status === 'CONCLUIDO' ? 'text-green-500 bg-green-500/10' : f.status === 'CURSANDO' ? 'text-blue-500 bg-blue-500/10' : 'text-gray-400 bg-gray-400/10'
              return (
                <div key={f.id} className="p-3 bg-light-hover dark:bg-dark-hover rounded-xl relative group border border-transparent hover:border-light-border dark:hover:border-dark-border transition-all">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-gray-800 dark:text-gray-200">{levelLabel}</span>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${statusColor}`}>{statusLabel}</span>
                      </div>
                      {f.course && <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-0.5">{f.course}</p>}
                      {f.institution && <p className="text-xs text-gray-400">{f.institution}</p>}
                      {(f.startYear || f.endYear) && (
                        <p className="text-xs text-gray-400 mt-0.5">
                          {f.startYear && f.endYear ? `${f.startYear} – ${f.endYear}` : f.startYear ? `Desde ${f.startYear}` : `Até ${f.endYear}`}
                        </p>
                      )}
                      {f.description && <p className="text-xs text-gray-500 mt-1 italic">{f.description}</p>}
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all shrink-0">
                      <button onClick={() => openEditAcademic(f)} className="p-1.5 text-gray-400 hover:text-primary-500 rounded-lg hover:bg-primary-500/10 transition-all"><Edit size={12} /></button>
                      <button onClick={() => contactsApi.deleteAcademic(f.id).then(() => setAcademicFormations(x => x.filter(i => i.id !== f.id)))} className="p-1.5 text-gray-400 hover:text-danger-500 rounded-lg hover:bg-danger-500/10 transition-all"><X size={12} /></button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
            <FileText size={14} className="text-primary-500" /> Notas
            {notes.length > 0 && <span className="text-xs font-normal bg-light-hover dark:bg-dark-hover text-gray-400 px-1.5 py-0.5 rounded-full">{notes.length}</span>}
          </h2>
          <Button variant="ghost" size="sm" icon={<Plus size={13} />} onClick={() => setNoteModal(true)}>Adicionar</Button>
        </div>
        {notes.length === 0 ? (
          <p className="text-xs text-gray-400">Nenhuma nota cadastrada.</p>
        ) : (
          <div className="space-y-2">
            {notes.map(n => (
              <div key={n.id}
                className="p-4 bg-light-hover dark:bg-dark-hover rounded-xl relative group border border-transparent hover:border-light-border dark:hover:border-dark-border transition-all">
                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap leading-relaxed pr-6">{n.content}</p>
                <p className="text-xs text-gray-400 mt-2">{fmt(n.createdAt, "d MMM yyyy")}</p>
                <button onClick={() => contactsApi.deleteNote(n.id).then(() => setNotes(x => x.filter(i => i.id !== n.id)))}
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 p-1.5 text-gray-400 hover:text-danger-500 transition-all rounded-lg hover:bg-danger-500/10">
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <Modal open={dateModal} onClose={() => setDateModal(false)} title="Adicionar data importante" size="sm">
        <div className="space-y-4">
          <Input label="Data" type="date" value={newDate.date} onChange={e => setNewDate(d => ({ ...d, date: e.target.value }))} />
          <Select label="Tipo" options={DATE_TYPES} value={newDate.type} onChange={e => setNewDate(d => ({ ...d, type: e.target.value }))} />
          <Input label="Descrição" placeholder="Ex: 30 anos..." value={newDate.description} onChange={e => setNewDate(d => ({ ...d, description: e.target.value }))} />
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input type="checkbox" checked={newDate.recurring} onChange={e => { setNewDate(d => ({ ...d, recurring: e.target.checked })); setDateWarning('') }} className="w-4 h-4 accent-primary-500 rounded" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Recorrente (todo ano)</span>
          </label>
          {dateWarning && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2.5 text-xs text-amber-600 dark:text-amber-400">
              ⚠️ {dateWarning}
            </div>
          )}
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => { setDateModal(false); setDateWarning('') }}>Cancelar</Button>
            {dateWarning ? (
              <Button onClick={saveDate} loading={saving}>Salvar assim mesmo</Button>
            ) : (
              <Button onClick={saveDate} loading={saving} disabled={!newDate.date}>Salvar</Button>
            )}
          </div>
        </div>
      </Modal>

      <Modal open={academicModal} onClose={() => { setAcademicModal(false); setEditingAcademic(null) }} title={editingAcademic ? 'Editar formação' : 'Adicionar formação'} size="sm">
        <div className="space-y-3">
          <Select label="Nível" options={ACADEMIC_LEVELS} value={academicForm.level} onChange={e => setAcademicForm(f => ({ ...f, level: e.target.value }))} />
          <Input label="Curso / Área" placeholder="Ex: Ciência da Computação" value={academicForm.course} onChange={e => setAcademicForm(f => ({ ...f, course: e.target.value }))} />
          <Input label="Instituição" placeholder="Ex: UFMG" value={academicForm.institution} onChange={e => setAcademicForm(f => ({ ...f, institution: e.target.value }))} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Ano início" placeholder="2018" value={academicForm.startYear} onChange={e => setAcademicForm(f => ({ ...f, startYear: e.target.value }))} />
            <Input label="Ano conclusão" placeholder="2022" value={academicForm.endYear} onChange={e => setAcademicForm(f => ({ ...f, endYear: e.target.value }))} />
          </div>
          <Select label="Status" options={ACADEMIC_STATUS} value={academicForm.status} onChange={e => setAcademicForm(f => ({ ...f, status: e.target.value }))} />
          <Input label="Observação" placeholder="Opcional" value={academicForm.description} onChange={e => setAcademicForm(f => ({ ...f, description: e.target.value }))} />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => { setAcademicModal(false); setEditingAcademic(null) }}>Cancelar</Button>
            <Button onClick={saveAcademic} loading={saving} disabled={!academicForm.level}>Salvar</Button>
          </div>
        </div>
      </Modal>

      <Modal open={noteModal} onClose={() => setNoteModal(false)} title="Adicionar nota" size="sm">
        <div className="space-y-4">
          <Textarea label="Nota" placeholder="Escreva sua observação..." rows={5} value={newNote} onChange={e => setNewNote(e.target.value)} autoFocus />
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setNoteModal(false)}>Cancelar</Button>
            <Button onClick={saveNote} loading={saving} disabled={!newNote.trim()}>Salvar</Button>
          </div>
        </div>
      </Modal>

      <Modal open={groupModal} onClose={() => setGroupModal(false)} title="Gerenciar agrupamentos" size="sm">
        <div className="space-y-2">
          {groups.length === 0 ? (
            <div className="text-center py-6">
              <p className="text-sm text-gray-400 mb-3">Nenhum agrupamento criado ainda.</p>
              <Link to="/groups"><Button variant="secondary" size="sm">Criar agrupamentos</Button></Link>
            </div>
          ) : groups.map(g => {
            const inGroup = contact.groups.some(cg => cg.id === g.id)
            return (
              <button key={g.id} onClick={() => toggleGroup(g)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left ${
                  inGroup ? '' : 'border-light-border dark:border-dark-border hover:border-gray-400'
                }`}
                style={inGroup ? { backgroundColor: g.color + '12', borderColor: g.color + '50' } : {}}>
                <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: g.color }} />
                <span className="text-sm text-gray-700 dark:text-gray-200 flex-1">{g.name}</span>
                {inGroup && <Check size={14} style={{ color: g.color }} />}
              </button>
            )
          })}
          <Button variant="secondary" onClick={() => setGroupModal(false)} className="w-full justify-center mt-1">Fechar</Button>
        </div>
      </Modal>

      <Modal open={deleteModal} onClose={() => setDeleteModal(false)} title="Excluir contato" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Tem certeza que deseja excluir <span className="font-semibold text-gray-900 dark:text-gray-100">"{contact.fullName}"</span>? Esta ação não pode ser desfeita.
          </p>
          <div className="flex gap-2 justify-end">
            <Button variant="secondary" onClick={() => setDeleteModal(false)}>Cancelar</Button>
            <Button variant="danger" onClick={handleDelete} loading={deleting} icon={<Trash2 size={13} />}>Excluir</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
