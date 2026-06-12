import { useState } from 'react'
import { Trash2, AlertTriangle, X } from 'lucide-react'

interface Props {
  entityName: string        // ex: "contatos", "agrupamentos", "compromissos"
  totalCount: number
  onConfirm: () => Promise<void>
  onClose: () => void
}

export function ConfirmDeleteAllModal({ entityName, totalCount, onConfirm, onClose }: Props) {
  const [typed,   setTyped]   = useState('')
  const [loading, setLoading] = useState(false)
  const keyword = 'DELETAR'
  const valid   = typed === keyword

  async function handleConfirm() {
    if (!valid) return
    setLoading(true)
    try { await onConfirm() } finally { setLoading(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-light-surface dark:bg-dark-card rounded-2xl shadow-2xl w-full max-w-md animate-scale-in">

        {/* Header */}
        <div className="flex items-start justify-between p-5 border-b border-light-border dark:border-dark-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-danger-500/10 flex items-center justify-center">
              <AlertTriangle size={20} className="text-danger-500" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-gray-900 dark:text-gray-100">Excluir todos os {entityName}</h2>
              <p className="text-xs text-gray-400 mt-0.5">Esta ação é permanente e irreversível</p>
            </div>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-1">
            <X size={16} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          <div className="bg-danger-500/8 border border-danger-500/20 rounded-xl p-3 text-sm text-danger-600 dark:text-danger-400">
            Você está prestes a excluir <strong>{totalCount} {entityName}</strong> permanentemente.
            Os dados não poderão ser recuperados.
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1.5">
              Digite <span className="text-danger-500 font-bold">{keyword}</span> para confirmar
            </label>
            <input
              className="input font-mono"
              placeholder={keyword}
              value={typed}
              onChange={e => setTyped(e.target.value.toUpperCase())}
              autoFocus
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-3 p-5 pt-0">
          <button onClick={onClose} className="btn-secondary flex-1">
            Cancelar
          </button>
          <button
            onClick={handleConfirm}
            disabled={!valid || loading}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
              valid
                ? 'bg-danger-500 hover:bg-danger-600 text-white'
                : 'bg-danger-500/20 text-danger-500/40 cursor-not-allowed'
            }`}>
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <><Trash2 size={14} /> Excluir todos</>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
