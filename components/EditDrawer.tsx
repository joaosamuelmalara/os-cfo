"use client"

export default function EditDrawer({
  open,
  onClose,
  children,
}: {
  open: boolean
  onClose: () => void
  children: React.ReactNode
}) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1" onClick={onClose} />
      <div className="w-full max-w-xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-neutral-900">Editar lançamento</h3>
          <button onClick={onClose} className="text-sm text-neutral-500 hover:text-neutral-900">Fechar</button>
        </div>
        {children}
      </div>
    </div>
  )
}
