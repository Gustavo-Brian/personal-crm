import type { ExtractedContact } from '../types'
import { createContact, dedupeContacts } from './shared'

type TelegramMessage = {
  from?: string
  text?: string | Array<string | { text?: string }>
  date?: string
}

type TelegramChat = {
  name?: string
  type?: string
  messages?: TelegramMessage[]
}

function flattenText(text: TelegramMessage['text']) {
  if (!Array.isArray(text)) return typeof text === 'string' ? text : ''
  return text.map((item) => typeof item === 'string' ? item : item.text ?? '').join('')
}

export function parseTelegram(text: string): ExtractedContact[] {
  const parsed = JSON.parse(text) as { chats?: { list?: TelegramChat[] } }
  const chats = parsed.chats?.list ?? []
  const contacts = chats
    .filter((chat) => chat.name && chat.type !== 'saved_messages')
    .map((chat) => {
      const messages = chat.messages ?? []
      const notes = messages
        .map((message) => flattenText(message.text).trim())
        .filter(Boolean)
        .slice(0, 3)
      const dates = messages.map((message) => message.date).filter((date): date is string => Boolean(date)).slice(0, 3)

      return createContact({
        source: 'telegram',
        fullName: chat.name,
        telegram: chat.name?.startsWith('@') ? chat.name : undefined,
        howWeMet: 'Importado de exportação do Telegram.',
        notes,
        interactionDates: dates,
        confidence: 'medium',
      })
    })

  return dedupeContacts(contacts)
}
