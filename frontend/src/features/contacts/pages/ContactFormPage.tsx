import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm, useFieldArray, useWatch } from 'react-hook-form'
import {
  Plus, Trash2, ArrowLeft, Save, Phone, Mail, MapPin, User,
  CalendarHeart, Briefcase, GraduationCap, Share2
} from 'lucide-react'
import { contactsApi } from '../api'
import type { AcademicFormationRequest, ContactOccupationRequest, ContactRequest } from '../types'
import { ACADEMIC_LEVELS, ACADEMIC_STATUS } from '../types'
import { SPECIAL_DATE_CATALOG } from '../../special-dates/types'
import { Button, Input, Select, Spinner } from '../../../core/components/ui'

const PHONE_TYPES  = [{ value: 'PERSONAL', label: 'Pessoal' }, { value: 'WORK', label: 'Trabalho' }, { value: 'OTHER', label: 'Outro' }]
const EMAIL_TYPES  = [{ value: 'PERSONAL', label: 'Pessoal' }, { value: 'WORK', label: 'Trabalho' }, { value: 'OTHER', label: 'Outro' }]
const GENDER_OPTIONS = [
  { value: '', label: 'Não informado' },
  { value: 'MASCULINO', label: 'Masculino' },
  { value: 'FEMININO', label: 'Feminino' },
  { value: 'NAO_BINARIO', label: 'Não binário' },
  { value: 'HOMEM_TRANS', label: 'Homem trans' },
  { value: 'MULHER_TRANS', label: 'Mulher trans' },
  { value: 'GENERO_FLUIDO', label: 'Gênero fluido' },
  { value: 'AGENERO', label: 'Agênero' },
  { value: 'INTERSEXO', label: 'Intersexo' },
  { value: 'OUTRO', label: 'Outro' },
  { value: 'PREFERE_NAO_INFORMAR', label: 'Prefere não informar' },
  { value: 'NA', label: 'N/A' },
]
const SEXUALITY_OPTIONS = [
  { value: '', label: 'Não informado' },
  { value: 'HETEROSSEXUAL', label: 'Heterossexual' },
  { value: 'HOMOSSEXUAL', label: 'Homossexual' },
  { value: 'BISSEXUAL', label: 'Bissexual' },
  { value: 'PANSEXUAL', label: 'Pansexual' },
  { value: 'ASSEXUAL', label: 'Assexual' },
  { value: 'DEMISEXUAL', label: 'Demissexual' },
  { value: 'QUEER', label: 'Queer' },
  { value: 'QUESTIONANDO', label: 'Questionando' },
  { value: 'OUTRO', label: 'Outro' },
  { value: 'PREFERE_NAO_INFORMAR', label: 'Prefere não informar' },
]
const RELATIONSHIP_OPTIONS = [
  { value: '', label: 'Não informado' },
  { value: 'FAMILIA', label: 'Família' },
  { value: 'PAI_MAE', label: 'Pai / mãe' },
  { value: 'FILHO_FILHA', label: 'Filho(a)' },
  { value: 'IRMAO_IRMA', label: 'Irmão(ã)' },
  { value: 'CONJUGE', label: 'Cônjuge' },
  { value: 'NAMORO', label: 'Namoro' },
  { value: 'AMIGO', label: 'Amigo(a)' },
  { value: 'MELHOR_AMIGO', label: 'Melhor amigo(a)' },
  { value: 'COLEGA', label: 'Colega de trabalho' },
  { value: 'CLIENTE', label: 'Cliente' },
  { value: 'FORNECEDOR', label: 'Fornecedor' },
  { value: 'MENTOR', label: 'Mentor(a)' },
  { value: 'ALUNO', label: 'Aluno(a)' },
  { value: 'VIZINHO', label: 'Vizinho(a)' },
  { value: 'PARCEIRO_PROFISSIONAL', label: 'Parceiro profissional' },
  { value: 'CONHECIDO', label: 'Conhecido(a)' },
  { value: 'OUTRO', label: 'Outro' },
  { value: 'NA', label: 'N/A' },
]

const BLANK_OCCUPATION = {
  title: '', organization: '', area: '', startYear: '', endYear: '', currentRole: false, description: '',
}

const BLANK_FORMATION = {
  level: '', course: '', institution: '', status: '', startYear: '', endYear: '', description: '',
}

function emptyToUndefined(value?: string) {
  const trimmed = value?.trim()
  return trimmed ? trimmed : undefined
}

function yearToNumber(value?: string) {
  if (!value) return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

function Section({ icon, title, children }: {
  icon: React.ReactNode; title: string; children: React.ReactNode
}) {
  return (
    <div className="card p-5">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-light-border dark:border-dark-border">
        <span className="text-primary-500">{icon}</span>
        <h2 className="text-sm font-semibold text-gray-700 dark:text-gray-300">{title}</h2>
      </div>
      {children}
    </div>
  )
}

type FormData = {
  firstName: string; lastName: string; nickname: string; birthdate: string
  gender: string; sexuality: string; relationship: string; howWeMet: string
  phones: { phone: string; type: string }[]
  emails: { email: string; type: string }[]
  address: { street: string; number: string; neighborhood: string; city: string; state: string; zip: string; country: string }
  profession: string; company: string; areaOfWork: string; academicStatus: string
  academicCourse: string; academicInstitution: string; academicTitle: string; graduationYear: string
  occupations: {
    title: string; organization: string; area: string; startYear: string; endYear: string; currentRole: boolean; description: string
  }[]
  academicFormations: {
    level: string; course: string; institution: string; status: string; startYear: string; endYear: string; description: string
  }[]
  instagram: string; whatsapp: string; twitter: string; discord: string; linkedin: string; telegram: string; tiktok: string
}

export default function ContactFormPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const [loading, setLoading]             = useState(isEdit)
  const [saving, setSaving]               = useState(false)
  const [celebrations, setCelebrations]   = useState<Set<string>>(new Set())
  const [phoneSynced, setPhoneSynced]     = useState(true)

  const { register, control, handleSubmit, reset, setValue, getValues } = useForm<FormData>({
    defaultValues: {
      firstName: '', lastName: '', nickname: '', birthdate: '', gender: '', sexuality: '', relationship: '', howWeMet: '',
      phones: [{ phone: '', type: 'PERSONAL' }], emails: [],
      address: { street: '', number: '', neighborhood: '', city: '', state: '', zip: '', country: 'Brasil' },
      profession: '', company: '', areaOfWork: '', academicStatus: '',
      academicCourse: '', academicInstitution: '', academicTitle: '', graduationYear: '',
      occupations: [{ ...BLANK_OCCUPATION }],
      academicFormations: [{ ...BLANK_FORMATION }],
      instagram: '', whatsapp: '', twitter: '', discord: '', linkedin: '', telegram: '', tiktok: '',
    }
  })

  const phonesField = useFieldArray({ control, name: 'phones' })
  const emailsField = useFieldArray({ control, name: 'emails' })
  const occupationsField = useFieldArray({ control, name: 'occupations' })
  const academicField = useFieldArray({ control, name: 'academicFormations' })

  const firstPhone = useWatch({ control, name: 'phones.0.phone' })

  useEffect(() => {
    if (!phoneSynced) return
    const wpp = getValues('whatsapp')
    if (!wpp || wpp === '') {
      setValue('whatsapp', firstPhone ?? '')
    }
  }, [firstPhone, phoneSynced])

  useEffect(() => {
    if (!isEdit) return
    contactsApi.get(Number(id)).then(c => {
      const wa = c.whatsapp ?? ''
      const ph0 = c.phones[0]?.phone ?? ''
      const occupations = c.occupations?.length
        ? c.occupations.map(o => ({
            title: o.title ?? '',
            organization: o.organization ?? '',
            area: o.area ?? '',
            startYear: o.startYear ? String(o.startYear) : '',
            endYear: o.endYear ? String(o.endYear) : '',
            currentRole: Boolean(o.currentRole),
            description: o.description ?? '',
          }))
        : (c.profession || c.company || c.areaOfWork)
          ? [{
              ...BLANK_OCCUPATION,
              title: c.profession ?? '',
              organization: c.company ?? '',
              area: c.areaOfWork ?? '',
            }]
          : [{ ...BLANK_OCCUPATION }]
      const academicFormations = c.academicFormations?.length
        ? c.academicFormations.map(f => ({
            level: f.level ?? '',
            course: f.course ?? '',
            institution: f.institution ?? '',
            status: f.status ?? '',
            startYear: f.startYear ? String(f.startYear) : '',
            endYear: f.endYear ? String(f.endYear) : '',
            description: f.description ?? '',
          }))
        : (c.academicCourse || c.academicInstitution || c.academicTitle)
          ? [{
              ...BLANK_FORMATION,
              level: c.academicTitle ?? '',
              course: c.academicCourse ?? '',
              institution: c.academicInstitution ?? '',
              status: c.academicStatus ?? '',
              endYear: c.graduationYear ? String(c.graduationYear) : '',
            }]
          : [{ ...BLANK_FORMATION }]
      setPhoneSynced(wa === ph0 || wa === '')
      reset({
        firstName: c.firstName ?? '', lastName: c.lastName ?? '', nickname: c.nickname ?? '',
        birthdate: c.birthdate ?? '', gender: c.gender ?? '', sexuality: c.sexuality ?? '', relationship: c.relationship ?? '',
        howWeMet: c.howWeMet ?? '',
        phones: c.phones.length > 0 ? c.phones.map(p => ({ phone: p.phone, type: p.type })) : [{ phone: '', type: 'PERSONAL' }],
        emails: c.emails.map(e => ({ email: e.email, type: e.type })),
        address: c.address ? {
          street: c.address.street ?? '', number: c.address.number ?? '',
          neighborhood: c.address.neighborhood ?? '', city: c.address.city ?? '',
          state: c.address.state ?? '', zip: c.address.zip ?? '', country: c.address.country ?? 'Brasil'
        } : { street: '', number: '', neighborhood: '', city: '', state: '', zip: '', country: 'Brasil' },
        profession: c.profession ?? '', company: c.company ?? '',
        areaOfWork: c.areaOfWork ?? '', academicStatus: c.academicStatus ?? '',
        academicCourse: c.academicCourse ?? '', academicInstitution: c.academicInstitution ?? '',
        academicTitle: c.academicTitle ?? '', graduationYear: c.graduationYear ? String(c.graduationYear) : '',
        occupations,
        academicFormations,
        instagram: c.instagram ?? '', whatsapp: wa,
        twitter: c.twitter ?? '', discord: c.discord ?? '',
        linkedin: c.linkedin ?? '',
        telegram: c.telegram ?? '',
        tiktok: c.tiktok ?? '',
      })
      setCelebrations(new Set(c.celebrations ?? []))
      setLoading(false)
    })
  }, [id, isEdit, reset])

  function toggleCelebration(key: string) {
    setCelebrations(prev => {
      const next = new Set(prev)
      next.has(key) ? next.delete(key) : next.add(key)
      return next
    })
  }

  function normalizeOccupations(data: FormData): ContactOccupationRequest[] {
    return data.occupations
      .filter(o => emptyToUndefined(o.title) || emptyToUndefined(o.organization) || emptyToUndefined(o.area))
      .map(o => ({
        title: emptyToUndefined(o.title),
        organization: emptyToUndefined(o.organization),
        area: emptyToUndefined(o.area),
        startYear: yearToNumber(o.startYear),
        endYear: o.currentRole ? undefined : yearToNumber(o.endYear),
        currentRole: Boolean(o.currentRole),
        description: emptyToUndefined(o.description),
      }))
      .filter(o => o.title)
  }

  function normalizeAcademicFormations(data: FormData): AcademicFormationRequest[] {
    return data.academicFormations
      .filter(f => emptyToUndefined(f.level) || emptyToUndefined(f.course) || emptyToUndefined(f.institution))
      .map(f => ({
        level: emptyToUndefined(f.level),
        course: emptyToUndefined(f.course),
        institution: emptyToUndefined(f.institution),
        status: emptyToUndefined(f.status),
        startYear: yearToNumber(f.startYear),
        endYear: yearToNumber(f.endYear),
        description: emptyToUndefined(f.description),
      }))
      .filter(f => f.institution || f.course)
  }

  async function syncOccupations(contactId: number, occupations: ContactOccupationRequest[]) {
    const existing = await contactsApi.listOccupations(contactId).catch(() => [])
    await Promise.all(existing.map(o => contactsApi.deleteOccupation(o.id)))
    await Promise.all(occupations.map(o => contactsApi.addOccupation(contactId, o)))
  }

  async function syncAcademicFormations(contactId: number, formations: AcademicFormationRequest[]) {
    const existing = await contactsApi.listAcademic(contactId).catch(() => [])
    await Promise.all(existing.map(f => contactsApi.deleteAcademic(f.id)))
    await Promise.all(formations.map(f => contactsApi.addAcademic(contactId, f)))
  }

  async function onSubmit(data: FormData) {
    setSaving(true)
    try {
      let whatsapp = data.whatsapp
      if (phoneSynced && data.phones[0]?.phone) {
        whatsapp = data.phones[0].phone
      }
      const occupations = normalizeOccupations(data)
      const academicFormations = normalizeAcademicFormations(data)
      const primaryOccupation = occupations[0]
      const primaryFormation = academicFormations[0]
      const payload: ContactRequest = {
        firstName: data.firstName || undefined,
        lastName:  data.lastName  || undefined,
        nickname:  data.nickname  || undefined,
        birthdate: data.birthdate || undefined,
        gender:    data.gender    || undefined,
        sexuality: data.sexuality || undefined,
        relationship: data.relationship || undefined,
        howWeMet:  data.howWeMet  || undefined,
        profession:    primaryOccupation?.title || data.profession || undefined,
        company:       primaryOccupation?.organization || data.company || undefined,
        areaOfWork:    primaryOccupation?.area || data.areaOfWork || undefined,
        academicStatus:primaryFormation?.status || data.academicStatus || undefined,
        academicCourse:      primaryFormation?.course || data.academicCourse || undefined,
        academicInstitution: primaryFormation?.institution || data.academicInstitution || undefined,
        academicTitle:       primaryFormation?.level || data.academicTitle || undefined,
        graduationYear:      primaryFormation?.endYear || (data.graduationYear ? Number(data.graduationYear) : undefined),
        occupations,
        academicFormations,
        instagram:  data.instagram  || undefined,
        whatsapp:   whatsapp        || undefined,
        twitter:    data.twitter    || undefined,
        discord:    data.discord    || undefined,
        linkedin:   data.linkedin   || undefined,
        telegram:   data.telegram   || undefined,
        tiktok:     data.tiktok     || undefined,
        celebrations: Array.from(celebrations),
        phones: data.phones.filter(p => p.phone.trim()).map(p => ({ phone: p.phone, type: p.type })),
        emails: data.emails.filter(e => e.email.trim()).map(e => ({ email: e.email, type: e.type })),
        address: Object.values(data.address).some(v => v && v !== 'Brasil') ? data.address : undefined,
      }
      if (isEdit) {
        await contactsApi.update(Number(id), payload)
        await syncOccupations(Number(id), occupations)
        await syncAcademicFormations(Number(id), academicFormations)
        navigate(`/contacts/${id}`)
      } else {
        const created = await contactsApi.create(payload)
        await syncOccupations(created.id, occupations)
        await syncAcademicFormations(created.id, academicFormations)
        navigate(`/contacts/${created.id}`, { replace: true })
      }
    } finally { setSaving(false) }
  }

  if (loading) return <div className="flex justify-center py-16"><Spinner size="lg" /></div>

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate(-1)} className="btn-ghost p-2 -ml-2"><ArrowLeft size={16} /></button>
        <div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
            {isEdit ? 'Editar Contato' : 'Novo Contato'}
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">Todos os campos são opcionais</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

        <Section icon={<User size={14} />} title="Dados pessoais">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Nome" placeholder="Nome" {...register('firstName')} />
              <Input label="Sobrenome" placeholder="Sobrenome (opcional)" {...register('lastName')} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Apelido / Nome social" placeholder="Como você chama?" {...register('nickname')} />
              <Input label="Data de nascimento" type="date" {...register('birthdate')} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select label="Gênero" options={GENDER_OPTIONS} {...register('gender')} />
              <Select label="Sexualidade" options={SEXUALITY_OPTIONS} {...register('sexuality')} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Select label="Relacionamento" options={RELATIONSHIP_OPTIONS} {...register('relationship')} />
              <Input label="Como se conheceram" placeholder="Ex: curso de inglês, amigos em comum..." {...register('howWeMet')} />
            </div>
          </div>
        </Section>

        <Section icon={<Phone size={14} />} title="Telefones">
          <div className="space-y-2">
            {phonesField.fields.map((field, i) => (
              <div key={field.id} className="flex gap-2 items-center">
                <Input className="flex-1" placeholder="(11) 99999-0000" {...register(`phones.${i}.phone`)} />
                <select className="input w-32 shrink-0" {...register(`phones.${i}.type`)}>
                  {PHONE_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <button type="button" onClick={() => phonesField.remove(i)}
                  className="p-2 text-gray-400 hover:text-danger-500 transition-colors rounded-lg hover:bg-danger-500/10 shrink-0">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-3 flex-wrap">
              <Button type="button" variant="ghost" size="sm" icon={<Plus size={13} />}
                onClick={() => phonesField.append({ phone: '', type: 'PERSONAL' })}>
                Adicionar telefone
              </Button>
              <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-500 dark:text-gray-400">
                <input type="checkbox" checked={phoneSynced} onChange={e => setPhoneSynced(e.target.checked)}
                  className="w-3.5 h-3.5 accent-primary-500 rounded" />
                Sincronizar com WhatsApp
              </label>
            </div>
          </div>
        </Section>

        <Section icon={<Mail size={14} />} title="Emails">
          <div className="space-y-2">
            {emailsField.fields.length === 0 && (
              <p className="text-xs text-gray-400 mb-2">Nenhum email adicionado.</p>
            )}
            {emailsField.fields.map((field, i) => (
              <div key={field.id} className="flex gap-2 items-center">
                <Input className="flex-1" type="email" placeholder="email@exemplo.com" {...register(`emails.${i}.email`)} />
                <select className="input w-32 shrink-0" {...register(`emails.${i}.type`)}>
                  {EMAIL_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
                <button type="button" onClick={() => emailsField.remove(i)}
                  className="p-2 text-gray-400 hover:text-danger-500 transition-colors rounded-lg hover:bg-danger-500/10 shrink-0">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
            <Button type="button" variant="ghost" size="sm" icon={<Plus size={13} />}
              onClick={() => emailsField.append({ email: '', type: 'PERSONAL' })}>
              Adicionar email
            </Button>
          </div>
        </Section>

        <Section icon={<MapPin size={14} />} title="Endereço">
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2">
                <Input label="Logradouro" placeholder="Rua, Av, Alameda..." {...register('address.street')} />
              </div>
              <Input label="Número" placeholder="123 / N/A" {...register('address.number')} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Bairro" placeholder="Bairro" {...register('address.neighborhood')} />
              <Input label="Cidade" placeholder="Cidade" {...register('address.city')} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Input label="Estado" placeholder="SP" {...register('address.state')} />
              <Input label="CEP" placeholder="00000-000" {...register('address.zip')} />
              <Input label="País" placeholder="Brasil" {...register('address.country')} />
            </div>
          </div>
        </Section>

        <Section icon={<Briefcase size={14} />} title="Profissão e trabalho">
          <div className="space-y-4">
            {occupationsField.fields.map((field, i) => (
              <div key={field.id} className="rounded-xl border border-light-border dark:border-dark-border p-4 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Vínculo profissional {i + 1}</p>
                  {occupationsField.fields.length > 1 && (
                    <button type="button" onClick={() => occupationsField.remove(i)}
                      className="p-2 text-gray-400 hover:text-danger-500 transition-colors rounded-lg hover:bg-danger-500/10">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Profissão / cargo" placeholder="Ex: Desenvolvedor frontend" {...register(`occupations.${i}.title`)} />
                  <Input label="Empresa / organização" placeholder="Onde trabalha ou trabalhou?" {...register(`occupations.${i}.organization`)} />
                </div>
                <Input label="Área de atuação" placeholder="Ex: Tecnologia, Saúde, Direito..." {...register(`occupations.${i}.area`)} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Ano de início" type="number" placeholder="2023" {...register(`occupations.${i}.startYear`)} />
                  <Input label="Ano de término" type="number" placeholder="Em branco se atual" {...register(`occupations.${i}.endYear`)} />
                </div>
                <label className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <input type="checkbox" className="w-3.5 h-3.5 accent-primary-500 rounded" {...register(`occupations.${i}.currentRole`)} />
                  Trabalho atual
                </label>
                <Input label="Observação" placeholder="Ex: projeto, área, responsabilidade principal..." {...register(`occupations.${i}.description`)} />
              </div>
            ))}
            <Button type="button" variant="ghost" size="sm" icon={<Plus size={13} />}
              onClick={() => occupationsField.append({ ...BLANK_OCCUPATION })}>
              Adicionar vínculo profissional
            </Button>
          </div>
        </Section>

        <Section icon={<GraduationCap size={14} />} title="Formação acadêmica">
          <div className="space-y-4">
            {academicField.fields.map((field, i) => (
              <div key={field.id} className="rounded-xl border border-light-border dark:border-dark-border p-4 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">Formação {i + 1}</p>
                  {academicField.fields.length > 1 && (
                    <button type="button" onClick={() => academicField.remove(i)}
                      className="p-2 text-gray-400 hover:text-danger-500 transition-colors rounded-lg hover:bg-danger-500/10">
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Select label="Nível / grau" options={[{ value: '', label: 'Não informado' }, ...ACADEMIC_LEVELS]} {...register(`academicFormations.${i}.level`)} />
                  <Select label="Situação" options={[{ value: '', label: 'Não informado' }, ...ACADEMIC_STATUS]} {...register(`academicFormations.${i}.status`)} />
                </div>
                <Input label="Curso" placeholder="Ex: Ciência da Computação, Direito, Medicina..."
                  {...register(`academicFormations.${i}.course`)} />
                <Input label="Instituição" placeholder="Universidade, faculdade ou escola"
                  {...register(`academicFormations.${i}.institution`)} />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Input label="Ano de início" type="number" placeholder="2020" {...register(`academicFormations.${i}.startYear`)} />
                  <Input label="Ano de conclusão / previsão" type="number"
                    placeholder={String(new Date().getFullYear())}
                    {...register(`academicFormations.${i}.endYear`)} />
                </div>
                <Input label="Observação" placeholder="Ex: ênfase, bolsa, projeto, certificado..." {...register(`academicFormations.${i}.description`)} />
              </div>
            ))}
            <Button type="button" variant="ghost" size="sm" icon={<Plus size={13} />}
              onClick={() => academicField.append({ ...BLANK_FORMATION })}>
              Adicionar formação
            </Button>
          </div>
        </Section>

        <Section icon={<Share2 size={14} />} title="Redes sociais">
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Input label="WhatsApp" placeholder="+55 11 99999-0000"
                  {...register('whatsapp')}
                  onChange={e => { setValue('whatsapp', e.target.value); setPhoneSynced(false) }} />
              </div>
              <Input label="Instagram" placeholder="@usuario" {...register('instagram')} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Twitter / X" placeholder="@usuario" {...register('twitter')} />
              <Input label="Discord" placeholder="usuario#0000 ou @usuario" {...register('discord')} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Telegram" placeholder="@usuario" {...register('telegram')} />
              <Input label="TikTok" placeholder="@usuario" {...register('tiktok')} />
            </div>
            <Input label="LinkedIn" placeholder="linkedin.com/in/usuario" {...register('linkedin')} />
            <p className="text-xs text-gray-400">
              💡 WhatsApp é sincronizado automaticamente com o primeiro telefone. Desmarque a opção na seção de telefones para editar manualmente.
            </p>
          </div>
        </Section>

        <Section icon={<CalendarHeart size={14} />} title="Celebrações">
          <p className="text-xs text-gray-400 dark:text-gray-500 mb-4 -mt-1">
            Selecione as datas que você quer lembrar para este contato.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {SPECIAL_DATE_CATALOG.map(sd => {
              const active = celebrations.has(sd.key)
              return (
                <button key={sd.key} type="button" onClick={() => toggleCelebration(sd.key)}
                  className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${
                    active
                      ? 'border-primary-500/50 bg-primary-500/8 dark:bg-primary-500/10'
                      : 'border-light-border dark:border-dark-border hover:border-gray-400 dark:hover:border-gray-500'
                  }`}>
                  <span className="text-xl shrink-0">{sd.emoji}</span>
                  <p className={`text-sm font-medium flex-1 ${active ? 'text-primary-600 dark:text-primary-400' : 'text-gray-700 dark:text-gray-300'}`}>
                    {sd.name}
                  </p>
                  <div className={`w-4 h-4 rounded-full border-2 shrink-0 transition-all ${
                    active ? 'bg-primary-500 border-primary-500' : 'border-gray-300 dark:border-gray-600'
                  }`} />
                </button>
              )
            })}
          </div>
        </Section>

        <div className="flex gap-3 justify-end pb-4">
          <Button type="button" variant="secondary" onClick={() => navigate(-1)}>Cancelar</Button>
          <Button type="submit" loading={saving} icon={<Save size={14} />}>
            {isEdit ? 'Salvar alterações' : 'Criar contato'}
          </Button>
        </div>
      </form>
    </div>
  )
}
