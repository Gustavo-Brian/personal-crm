import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Users, Cake, CalendarHeart, ChevronRight,
  Phone, Mail, BarChart2, UserX,
  Heart, Globe2, Tag, Smile, MapPin, Star, Sparkles,
  FolderOpen, CalendarCheck, CheckCircle2, Clock, TrendingUp, ShieldCheck,
  Briefcase
} from 'lucide-react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import { dashboardApi } from '../api'
import { specialDatesApi } from '../../special-dates/api'
import type { DashboardData } from '../types'
import type { SpecialDate } from '../../special-dates/types'
import { Avatar, Spinner, Button } from '../../../core/components/ui'
import { format, parseISO, isValid, differenceInDays, startOfDay } from 'date-fns'
import { ptBR } from 'date-fns/locale'

function safeDate(val: unknown): Date | null {
  if (!val) return null
  if (Array.isArray(val)) {
    const [y, m, d] = val as number[]
    return new Date(y, m - 1, d)
  }
  if (typeof val === 'string') {
    const parts = val.split('T')[0].split('-')
    if (parts.length === 3) {
      const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
      return isValid(dt) ? dt : null
    }
  }
  return null
}
function fmt(val: unknown, f = "d 'de' MMM") {
  const d = safeDate(val); return d ? format(d, f, { locale: ptBR }) : '—'
}

const CHART_COLORS = ['#3B82F6','#8B5CF6','#10B981','#F59E0B','#EF4444','#06B6D4','#EC4899','#84CC16']
const STATE_COLORS  = ['#3B82F6','#8B5CF6','#10B981','#F59E0B','#EF4444','#06B6D4','#6B7280']
const AGE_RANGE_ORDER = ['Menor de 18', '18-24', '25-34', '35-44', '45-54', 'Maior de 54']

const GENDER_LABEL: Record<string, string> = {
  MASCULINO: 'Masculino', FEMININO: 'Feminino',
  NAO_BINARIO: 'Não binário',
  HOMEM_TRANS: 'Homem trans',
  MULHER_TRANS: 'Mulher trans',
  GENERO_FLUIDO: 'Gênero fluido',
  AGENERO: 'Agênero',
  INTERSEXO: 'Intersexo',
  OUTRO: 'Outro',
  PREFERE_NAO_INFORMAR: 'Prefere não informar',
  NA: 'N/A'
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
const GENDER_COLORS    = ['#3B82F6','#EC4899','#8B5CF6','#6B7280','#10B981']
const SEXUALITY_COLORS = ['#F97316','#EC4899','#8B5CF6','#06B6D4','#10B981','#F59E0B','#6B7280','#94A3B8']

function UrgencyBadge({ days }: { days: number }) {
  if (days === 0) return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-500/15 text-green-500">Hoje</span>
  if (days === 1) return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/15 text-orange-500">Amanhã</span>
  if (days <= 7)  return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary-500/15 text-primary-500">{days}d</span>
  return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-gray-100 dark:bg-dark-hover text-gray-500">{days}d</span>
}

function pct(part: number, total: number) {
  return total ? Math.round((part / total) * 100) : 0
}

function decimal(value: number, digits = 1) {
  return value.toFixed(digits).replace('.', ',')
}

function plural(value: number, singular: string, pluralText = `${singular}s`) {
  return `${value} ${value === 1 ? singular : pluralText}`
}

function labeledDistribution(entries: [string, number][], total: number, labels: Record<string, string>) {
  const informed = entries.reduce((sum, [, count]) => sum + Number(count), 0)
  const mapped = entries
    .sort(([, a], [, b]) => Number(b) - Number(a))
    .map(([key, value]) => ({ name: labels[key] ?? key, value: Number(value) }))
  const missing = Math.max(0, total - informed)
  return missing > 0 ? [...mapped, { name: 'Não informado', value: missing }] : mapped
}

function StatCard({ icon, label, value, sub, color, bg }:
  { icon: React.ReactNode; label: string; value: string | number; sub: string; color: string; bg: string }) {
  return (
    <div className="bg-light-hover dark:bg-dark-hover rounded-xl p-3 flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{label}</span>
        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ backgroundColor: bg }}>
          <span style={{ color }}>{icon}</span>
        </div>
      </div>
      <p className="text-2xl font-bold leading-none" style={{ color }}>{value}</p>
      <p className="text-[10px] text-gray-400 leading-snug">{sub}</p>
    </div>
  )
}

function DistributionBlock({ title, icon, entries, colors, note, maxEntries = 6, otherLabel = 'Outros' }: {
  title: string; icon: React.ReactNode;
  entries: { name: string; value: number }[];
  colors: string[]; note?: string; maxEntries?: number; otherLabel?: string
}) {
  const totalVal = entries.reduce((s, e) => s + e.value, 0)
  const topEntries = entries.slice(0, maxEntries)
  const otherCnt = entries.slice(maxEntries).reduce((s, e) => s + e.value, 0)
  const pieData  = [...topEntries, ...(otherCnt > 0 ? [{ name: otherLabel, value: otherCnt }] : [])]
  return (
    <div className="pt-3 border-t border-light-border dark:border-dark-border">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-primary-500">{icon}</span>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">{title}</p>
        {note && <span className="text-[10px] text-gray-400 ml-auto">{note}</span>}
      </div>
      <div className="flex items-center gap-4">
        <ResponsiveContainer width="45%" height={130}>
          <PieChart>
            <Pie data={pieData} dataKey="value" innerRadius={32} outerRadius={58} paddingAngle={2} strokeWidth={0}>
              {pieData.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
            </Pie>
            <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }}
              formatter={(v: number, _: string, e: any) => [`${v} (${pct(v, totalVal)}%)`, e.payload.name]} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 space-y-1.5 min-w-0">
          {pieData.map((s, i) => (
            <div key={s.name} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: colors[i % colors.length] }} />
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 w-16 shrink-0 truncate">{s.name}</span>
              <div className="flex-1 h-1.5 bg-light-hover dark:bg-dark-hover rounded-full overflow-hidden">
                <div className="h-full rounded-full"
                  style={{ width: `${pct(s.value, totalVal)}%`, backgroundColor: colors[i % colors.length] }} />
              </div>
              <span className="text-xs font-bold text-gray-800 dark:text-gray-200 tabular-nums shrink-0 w-6 text-right">{s.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const [data, setData]            = useState<DashboardData | null>(null)
  const [specialDates, setSpecial] = useState<SpecialDate[]>([])
  const [loading, setLoading]      = useState(true)
  const [error, setError]          = useState(false)
  const [showAllBirthdays, setShowAllBirthdays] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    Promise.all([
      dashboardApi.summary(30).catch(() => null),
      specialDatesApi.upcoming(30).catch(() => []),
    ]).then(([dash, special]) => {
      if (!dash) { setError(true) } else { setData(dash) }
      const arr = Array.isArray(special) ? special : []
      setSpecial(arr.map((d: any) => ({
        ...d, isToday: d.isToday ?? d.today ?? d.daysUntil === 0, contacts: d.contacts ?? [],
      })))
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>
  if (error || !data) return (
    <div className="flex flex-col items-center justify-center h-64 gap-3">
      <p className="text-gray-400 text-sm">Não foi possível carregar o dashboard.</p>
      <Button size="sm" onClick={() => window.location.reload()}>Tentar novamente</Button>
    </div>
  )

  const todayStart = startOfDay(new Date())
  const stats  = data.stats
  const total  = data.totalContacts ?? 0

  // Aniversários — usar nextDate, calcular com startOfDay para evitar off-by-one
  const upcomingBirthdays = (data.upcomingDates ?? [])
    .filter(d => d.type?.toLowerCase().includes('aniversario') || d.type?.toLowerCase().includes('birthday'))
    .map(d => {
      const dt = safeDate(d.nextDate ?? d.date)
      const days = dt ? Math.max(0, differenceInDays(startOfDay(dt), todayStart)) : 999
      return { ...d, days }
    })
    .filter(d => d.days <= 30)
    .sort((a, b) => a.days - b.days)

  const todayBdays = upcomingBirthdays.filter(d => d.days === 0)
  const nextBdays  = upcomingBirthdays.filter(d => d.days > 0)

  // Outros eventos (não-aniversário) nos próximos 30 dias
  const upcomingEvents = (data.upcomingDates ?? [])
    .filter(d => {
      const type = d.type?.toLowerCase() ?? ''
      return !type.includes('aniversario') && !type.includes('birthday') && !type.includes('special_date')
    })
    .map(d => {
      const dt   = safeDate(d.nextDate ?? d.date)
      const days = dt ? Math.max(0, differenceInDays(startOfDay(dt), todayStart)) : 999
      return { ...d, days }
    })
    .filter(d => d.days <= 30)
    .sort((a, b) => a.days - b.days)

  const todayEvents = upcomingEvents.filter(d => d.days === 0)
  const nextEvents  = upcomingEvents.filter(d => d.days > 0)

  const todaySpecial   = specialDates.filter(d => d.isToday || d.daysUntil === 0)
  const nextSpecial    = specialDates.filter(d => !d.isToday && d.daysUntil > 0 && d.daysUntil <= 14 && d.contacts.length > 0)
  const specialEventsCount = specialDates.length
  const groupDist      = (data.groupDistribution ?? []).filter(g => g.contactCount > 0)
  const genderEntries  = labeledDistribution(Object.entries(stats?.genderDistribution ?? {}), total, GENDER_LABEL)
  const sexualityEntries = labeledDistribution(Object.entries(stats?.sexualityDistribution ?? {}), total, SEXUALITY_LABEL)
  const stateEntries = labeledDistribution(Object.entries(stats?.stateDistribution ?? {}), total, {})
  return (
    <div className="space-y-4 animate-fade-in">

      {/* ── HEADER ────────────────── */}
      <div>
        <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          📊 Dashboard
        </h1>
        <p className="text-xs text-gray-400 mt-0.5 capitalize">
          {format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR })}
        </p>
      </div>

      {/* ── ALERTAS ESPECIAIS HOJE ── */}
      {todaySpecial.map(sd => (
        <div key={sd.key} className="card p-4 border-primary-500/40 bg-primary-500/5 ring-1 ring-primary-500/20">
          <div className="flex items-center justify-between mb-3 gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-2xl shrink-0">{sd.emoji}</span>
              <div className="min-w-0">
                <p className="text-sm font-bold text-primary-600 dark:text-primary-400 truncate">{sd.name} — Hoje!</p>
                <p className="text-xs text-gray-400">{sd.description}</p>
              </div>
            </div>
            <Link to="/special-dates" className="text-xs text-primary-500 hover:underline shrink-0">Ver →</Link>
          </div>
          {sd.contacts.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {sd.contacts.map(c => (
                <Link key={c.id} to={`/contacts/${c.id}`}>
                  <div className="flex items-center gap-2 bg-white dark:bg-dark-card border border-primary-500/25 rounded-xl px-3 py-2 hover:border-primary-500/60 transition-all">
                    <Avatar name={c.fullName} size="sm" />
                    <p className="text-xs font-semibold text-gray-800 dark:text-gray-100">{c.firstName}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      ))}

      {/* Cards rápidos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Link to="/contacts" className="card p-3 hover:border-primary-500/40 hover:shadow-sm transition-all group">
          <div className="flex items-start justify-between gap-1">
            <div><p className="text-[10px] text-gray-400 font-medium">Contatos</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-50 mt-1 leading-none">{total}</p>
              <p className="text-[10px] text-gray-400 mt-1">cadastrados</p></div>
            <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center shrink-0 group-hover:bg-primary-500/20 transition-colors">
              <Users size={14} className="text-primary-500" /></div>
          </div>
        </Link>

        <Link to="/groups" className="card p-3 hover:border-purple-500/40 hover:shadow-sm transition-all group">
          <div className="flex items-start justify-between gap-1">
            <div><p className="text-[10px] text-gray-400 font-medium">Agrupamentos</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-50 mt-1 leading-none">{data.totalGroups ?? 0}</p>
              <p className="text-[10px] text-gray-400 mt-1">criados</p></div>
            <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center shrink-0 group-hover:bg-purple-500/20 transition-colors">
              <FolderOpen size={14} className="text-purple-500" /></div>
          </div>
        </Link>

        <Link to="/special-dates" className="card p-3 hover:border-emerald-500/40 hover:shadow-sm transition-all group">
          <div className="flex items-start justify-between gap-1">
            <div><p className="text-[10px] text-gray-400 font-medium">Celebrações</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-50 mt-1 leading-none">{specialEventsCount}</p>
              <p className="text-[10px] text-gray-400 mt-1">próximos 30d</p></div>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center shrink-0 group-hover:bg-emerald-500/20 transition-colors">
              <CalendarHeart size={14} className="text-emerald-500" /></div>
          </div>
        </Link>

        {(() => {
          const allAppts   = data.upcomingAppointments ?? []
          const today      = startOfDay(new Date())
          const overdueCount = allAppts.filter(a => {
            const d = safeDate(a.startsAt)
            return d && startOfDay(d) < today
          }).length
          const upcomingCount = allAppts.length - overdueCount
          const total     = data.totalAppointments ?? 0
          const from30 = new Date(today); from30.setDate(today.getDate() - 30)
          const to30   = new Date(today); to30.setDate(today.getDate() + 30)
          const rangeLabel = `${format(from30, "d 'de' MMM", { locale: ptBR })} – ${format(to30, "d 'de' MMM", { locale: ptBR })}`

          if (total === 0) return (
            <Link to="/appointments" className="card p-3 hover:border-amber-500/40 hover:shadow-sm transition-all group">
              <div className="flex items-start justify-between gap-1">
                <div>
                  <p className="text-[10px] text-gray-400 font-medium">Compromissos</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-50 mt-1 leading-none">0</p>
                  <p className="text-[10px] text-gray-400 mt-1">{rangeLabel}</p>
                </div>
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0 group-hover:bg-amber-500/20 transition-colors">
                  <CalendarCheck size={14} className="text-amber-500" /></div>
              </div>
            </Link>
          )
          return (
            <Link to="/appointments" className="card p-3 hover:border-amber-500/40 hover:shadow-sm transition-all group">
              <div className="flex items-start justify-between gap-1">
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-gray-400 font-medium mb-0.5">Compromissos</p>
                  <p className="text-[9px] text-gray-400 mb-1.5">{rangeLabel}</p>
                  <div className="flex items-end gap-2">
                    <div>
                      <p className="text-2xl font-bold text-amber-500 leading-none">{upcomingCount}</p>
                      <p className="text-[9px] text-gray-400 mt-0.5">futuros</p>
                    </div>
                    {overdueCount > 0 && (
                      <>
                        <div className="w-px h-6 bg-light-border dark:bg-dark-border mb-3" />
                        <div>
                          <p className="text-2xl font-bold text-danger-500 leading-none">{overdueCount}</p>
                          <p className="text-[9px] text-gray-400 mt-0.5">vencidos</p>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center shrink-0 group-hover:bg-amber-500/20 transition-colors">
                  <CalendarCheck size={14} className="text-amber-500" /></div>
              </div>
            </Link>
          )
        })()}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
      {/* ── ANIVERSÁRIOS ──────────── */}
          <div className="card overflow-hidden order-2">
            <div className="flex items-center justify-between px-4 py-3 border-b border-light-border dark:border-dark-border">
              <div className="flex items-center gap-2">
                <Cake size={14} className="text-purple-500" />
                <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Aniversários</h2>
                {todayBdays.length > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-500/15 text-green-600">
                    {todayBdays.length} hoje
                  </span>
                )}
              </div>
              <span className="text-xs text-gray-400 bg-light-hover dark:bg-dark-hover px-2 py-0.5 rounded-full">Próximos 30 dias</span>
            </div>

            {todayBdays.length === 0 && nextBdays.length === 0 && (
              <div className="px-4 py-8 text-center">
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-purple-500/10">
                  <Cake size={18} className="text-purple-500" />
                </div>
                <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Nenhum aniversário nos próximos 30 dias</p>
                <p className="mt-1 text-xs text-gray-400">
                  Quando um contato tiver aniversário próximo, ele aparece aqui.
                </p>
              </div>
            )}

            {todayBdays.length > 0 && (
              <div className="px-4 py-3 bg-green-500/5 border-b border-green-500/15">
                <p className="text-[10px] font-bold uppercase tracking-wider text-green-600 dark:text-green-400 mb-2">🎂 Hoje</p>
                <div className="flex flex-wrap gap-2">
                  {todayBdays.map(d => (
                    <div key={d.id} onClick={() => navigate(`/contacts/${d.contactId}`)}
                      className="flex items-center gap-2 bg-white dark:bg-dark-card border border-green-400/30 rounded-xl px-3 py-2 hover:border-green-400/60 transition-all cursor-pointer">
                      <Avatar name={d.contactName} size="sm" />
                      <p className="text-xs font-semibold text-gray-800 dark:text-gray-100">{d.contactName}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {nextBdays.length > 0 && (
              <div className="px-4 py-3 bg-purple-500/5 border-b border-purple-500/15">
                <p className="text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-400 mb-2">Em breve</p>
                <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
                  {nextBdays.slice(0, 3).map(d => (
                    <div key={d.id} onClick={() => navigate(`/contacts/${d.contactId}`)}
                      className="flex items-center gap-2 rounded-xl border border-purple-500/20 bg-white dark:bg-dark-card px-3 py-2 hover:border-purple-500/50 transition-all cursor-pointer">
                      <Avatar name={d.contactName} size="sm" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-gray-800 dark:text-gray-100 truncate">{d.contactName}</p>
                        <p className="text-[10px] text-gray-400">{fmt(d.nextDate ?? d.date, "d 'de' MMM")}</p>
                      </div>
                      <UrgencyBadge days={d.days} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {nextBdays.length > 3 && (
              <div className="divide-y divide-light-border dark:divide-dark-border">
                {(showAllBirthdays ? nextBdays.slice(3) : nextBdays.slice(3, 6)).map(d => (
                  <div key={d.id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-light-hover dark:hover:bg-dark-hover transition-colors cursor-pointer group"
                    onClick={() => navigate(`/contacts/${d.contactId}`)}>
                    <Avatar name={d.contactName} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">{d.contactName}</p>
                      <p className="text-xs text-gray-400">{fmt(d.nextDate ?? d.date, "d 'de' MMMM")}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <UrgencyBadge days={d.days} />
                      <ChevronRight size={13} className="text-gray-300 group-hover:text-gray-400 transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            )}
            {nextBdays.length > 6 && (
              <div className="px-4 py-2 border-t border-light-border dark:border-dark-border text-center">
                <button type="button" onClick={() => setShowAllBirthdays(prev => !prev)}
                  className="text-xs font-semibold text-primary-500 hover:underline">
                  {showAllBirthdays ? 'Mostrar menos' : `Ver todos os ${nextBdays.length} aniversários`}
                </button>
              </div>
            )}
          </div>


            {/* ── OUTROS EVENTOS PRÓXIMOS ─ */}
      {(todayEvents.length > 0 || nextEvents.length > 0 || nextSpecial.length > 0) && (
        <div className="card overflow-hidden order-1">
          <div className="flex items-center justify-between px-4 py-3 border-b border-light-border dark:border-dark-border">
            <div className="flex items-center gap-2">
              <CalendarHeart size={14} className="text-pink-500" />
              <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Datas importantes</h2>
              {todayEvents.length > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-green-500/15 text-green-600">
                  {todayEvents.length} hoje
                </span>
              )}
            </div>
            <span className="text-xs text-gray-400 bg-light-hover dark:bg-dark-hover px-2 py-0.5 rounded-full">Próximos 30 dias</span>
          </div>

          {nextSpecial.length > 0 && (
            <div className="px-4 py-3 bg-amber-500/5 border-b border-amber-500/15">
              <div className="flex items-center justify-between gap-2 mb-2">
                <div className="flex items-center gap-1.5">
                  <Star size={12} className="text-amber-500" />
                  <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Em breve</p>
                </div>
                <Link to="/special-dates" className="text-[10px] font-semibold text-primary-500 hover:underline shrink-0">Ver todas →</Link>
              </div>
              <div className="grid gap-2 sm:grid-cols-3 xl:grid-cols-1 2xl:grid-cols-3">
                {nextSpecial.slice(0, 3).map(sd => (
                  <div key={sd.key}
                    className="rounded-xl border border-amber-500/20 bg-white dark:bg-dark-card px-3 py-2 hover:border-amber-500/50 transition-all">
                    <div className="flex items-start gap-2">
                      <span className="text-lg shrink-0">{sd.emoji}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-gray-800 dark:text-gray-100 truncate">{sd.name}</p>
                        <p className="text-[10px] text-gray-400">{fmt(sd.date, "d 'de' MMM")}</p>
                      </div>
                      <UrgencyBadge days={sd.daysUntil} />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {sd.contacts.slice(0, 3).map(c => (
                        <Link key={c.id} to={`/contacts/${c.id}`} title={c.fullName}
                          className="inline-flex min-w-0 items-center gap-1.5 rounded-lg border border-amber-500/15 bg-amber-500/5 px-2 py-1 hover:border-amber-500/40 transition-colors">
                          <Avatar name={c.fullName} size="sm" />
                          <span className="truncate text-[10px] font-semibold text-gray-700 dark:text-gray-200">{c.firstName}</span>
                        </Link>
                      ))}
                      {sd.contacts.length > 3 && (
                        <span className="inline-flex items-center rounded-lg bg-light-hover dark:bg-dark-hover px-2 py-1 text-[10px] font-semibold text-gray-400">
                          +{sd.contacts.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {todayEvents.length > 0 && (
            <div className="px-4 py-3 bg-green-500/5 border-b border-green-500/15">
              <p className="text-[10px] font-bold uppercase tracking-wider text-green-600 dark:text-green-400 mb-2">Hoje</p>
              <div className="flex flex-wrap gap-2">
                {todayEvents.map(d => (
                  <div key={d.id} onClick={() => navigate(`/contacts/${d.contactId}`)}
                    className="flex items-center gap-2 bg-white dark:bg-dark-card border border-green-400/30 rounded-xl px-3 py-2 hover:border-green-400/60 transition-all cursor-pointer">
                    <Avatar name={d.contactName} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-gray-800 dark:text-gray-100 truncate">{d.contactName}</p>
                      <p className="text-[10px] text-gray-400">{d.description || d.type}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="divide-y divide-light-border dark:divide-dark-border">
            {nextEvents.map(d => (
              <div key={d.id}
                className="flex items-center gap-3 px-4 py-3 hover:bg-light-hover dark:hover:bg-dark-hover transition-colors cursor-pointer group"
                onClick={() => navigate(`/contacts/${d.contactId}`)}>
                <Avatar name={d.contactName} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200 truncate">{d.contactName}</p>
                  <p className="text-xs text-gray-400">
                    {d.description || d.type} · {fmt(d.nextDate ?? d.date, "d 'de' MMMM")}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <UrgencyBadge days={d.days} />
                  <ChevronRight size={13} className="text-gray-300 group-hover:text-gray-400 transition-colors" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      </div>

      {/* ── ESTATÍSTICAS ─────────── */}
      {stats && total > 0 && (
        <div className="card p-4 space-y-4">
          <div className="flex items-center gap-2">
            <BarChart2 size={14} className="text-primary-500" />
            <h2 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Estatísticas</h2>
          </div>

          <div className="rounded-xl border border-primary-500/15 bg-primary-500/5 p-3 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-primary-500/15 flex items-center justify-center shrink-0">
                  <CheckCircle2 size={15} className="text-primary-500" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">Contatos com completude básica</p>
                  <p className="text-xs text-gray-400">nome + idade + telefone/e-mail + gênero</p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl font-bold text-primary-500 leading-none">{pct(stats.basicComplete, total)}%</p>
                <p className="text-[10px] text-gray-400 mt-1">{stats.basicComplete}/{total}</p>
              </div>
            </div>
            <div className="h-2 rounded-full bg-white dark:bg-dark-card overflow-hidden">
              <div className="h-full rounded-full bg-primary-500 transition-all" style={{ width: `${pct(stats.basicComplete, total)}%` }} />
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="rounded-full bg-white dark:bg-dark-card px-3 py-1">
                {stats.basicComplete} com nome, idade, contato e gênero
              </span>
              {stats.basicIncomplete > 0 && (
                <span className="rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 px-3 py-1">
                  {stats.basicIncomplete} precisam completar o básico
                </span>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-light-border dark:border-dark-border space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Leituras calculadas</p>
              <span className="text-[10px] text-gray-400">qualidade, risco e ação</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              <StatCard icon={<Smile size={13} />} label="Média de idade"
                value={stats.averageAge != null ? Math.round(stats.averageAge) : '—'}
                sub={stats.youngestAge != null && stats.oldestAge != null
                  ? `faixa ${stats.youngestAge}-${stats.oldestAge} anos`
                  : `${stats.withBirthdate} datas de nascimento`}
                color="#3B82F6" bg="#3B82F615" />
              <StatCard icon={<ShieldCheck size={13} />} label="Score médio"
                value={`${Math.round(stats.averageCompletenessScore)}%`}
                sub="campos relevantes preenchidos"
                color="#10B981" bg="#10B98115" />
              <StatCard icon={<UserX size={13} />} label="Perfis incompletos"
                value={`${Math.round(stats.incompleteProfileRate)}%`}
                sub={stats.basicIncomplete === 1
                  ? '1 precisa de dados básicos'
                  : `${stats.basicIncomplete} precisam de dados básicos`}
                color="#EF4444" bg="#EF444415" />
              <StatCard icon={<Phone size={13} />} label="Contato completo"
                value={`${pct(stats.withContactMethodComplete, total)}%`}
                sub={`${stats.withContactMethodComplete} com telefone e e-mail`}
                color="#8B5CF6" bg="#8B5CF615" />
              <StatCard icon={<Mail size={13} />} label="Média de canais"
                value={decimal(stats.averagePhonesPerContact + stats.averageEmailsPerContact)}
                sub={`${decimal(stats.averagePhonesPerContact)} tel / ${decimal(stats.averageEmailsPerContact)} e-mail`}
                color="#06B6D4" bg="#06B6D415" />
              <StatCard icon={<MapPin size={13} />} label="Sem endereço"
                value={`${pct(stats.withoutAddress, total)}%`}
                sub={`${stats.withoutAddress} sem cidade, estado ou país`}
                color="#F59E0B" bg="#F59E0B15" />
              <StatCard icon={<Clock size={13} />} label="Sem atualização"
                value={stats.staleContacts}
                sub="há mais de 1 ano"
                color="#F97316" bg="#F9731615" />
              <StatCard icon={<TrendingUp size={13} />} label="Atualizados 30d"
                value={`${Math.round(stats.recentUpdateRate)}%`}
                sub={stats.averageDaysSinceUpdated != null
                  ? `média de ${plural(Math.round(stats.averageDaysSinceUpdated), 'dia')}`
                  : 'sem histórico suficiente'}
                color="#84CC16" bg="#84CC1615" />
              <StatCard icon={<FolderOpen size={13} />} label="Grupos"
                value={decimal(stats.averageGroupSize)}
                sub={stats.largestGroupName
                  ? `maior: ${stats.largestGroupName} (${stats.largestGroupSize})`
                  : `${stats.inNoGroup} sem agrupamento`}
                color="#EC4899" bg="#EC489915" />
            </div>
          </div>

          <div className="pt-2 border-t border-light-border dark:border-dark-border space-y-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-400">Gráficos e distribuições</p>
              <span className="text-[10px] text-gray-400">padrões da base</span>
            </div>

            {stats.ageRangeDistribution && Object.keys(stats.ageRangeDistribution).length > 0 && (() => {
              const entries = AGE_RANGE_ORDER.map((name) => ({
                name,
                value: stats.ageRangeDistribution?.[name] ?? 0,
              }))
              return <DistributionBlock title="Faixa etária" icon={<Smile size={13} />}
                entries={entries} colors={CHART_COLORS} note={`${stats.withBirthdate} com data`} maxEntries={6} />
            })()}

            {groupDist.length > 0 && (() => {
              const entries = [...groupDist].sort((a,b) => b.contactCount - a.contactCount)
                .map(g => ({ name: g.name, value: g.contactCount }))
              return <DistributionBlock title="Contatos por agrupamento" icon={<FolderOpen size={13} />}
                entries={entries} colors={CHART_COLORS} />
            })()}

            {stateEntries.length > 0 && (
              <DistributionBlock title="Distribuição por estado" icon={<Globe2 size={13} />}
                entries={stateEntries} colors={STATE_COLORS} maxEntries={28} otherLabel="Demais estados"
                note={stats.geographicConcentrationLabel
                  ? `${stats.geographicConcentrationLabel}: ${Math.round(stats.geographicConcentrationPercent)}%`
                  : 'estado não informado'} />
            )}

            {stats.jobTitleDistribution && Object.keys(stats.jobTitleDistribution).length > 0 && (() => {
              const entries = Object.entries(stats.jobTitleDistribution).sort(([,a],[,b]) => b-a)
                .map(([name, value]) => ({ name, value }))
              return <DistributionBlock title="Cargos" icon={<Briefcase size={13} />}
                entries={entries} colors={STATE_COLORS} />
            })()}

            {genderEntries.length > 0 && (
              <DistributionBlock title="Gênero" icon={<Heart size={13} />}
                entries={genderEntries} colors={GENDER_COLORS} note={`${total} contatos`} />
            )}

            {sexualityEntries.length > 0 && (
              <DistributionBlock title="Sexualidade" icon={<Sparkles size={13} />}
                entries={sexualityEntries} colors={SEXUALITY_COLORS} note={`${total} contatos`} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
