import { useEffect, type ReactNode } from 'react'
import { Icon } from './ui'

/** Spodný panel (na mobile) / dialóg (na väčšej obrazovke). */
export function Sheet({ title, onClose, children }: { title: ReactNode; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className="anim-rise relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-3xl dark:bg-stone-900">
        <div className="mb-3 flex items-start justify-between gap-3">
          <h2 className="text-xl font-bold text-stone-900 dark:text-white">{title}</h2>
          <button
            onClick={onClose}
            aria-label="Zavrieť"
            className="-mt-1 -mr-2 inline-flex size-10 items-center justify-center rounded-full text-stone-400 hover:bg-stone-100 dark:hover:bg-white/10"
          >
            {Icon.x}
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
