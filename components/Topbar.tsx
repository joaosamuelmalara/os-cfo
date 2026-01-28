"use client"

import { BellIcon, Bars3Icon } from "@heroicons/react/24/outline"

export default function Topbar() {
  return (
    <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-6 bg-white shadow-sm">
      <div className="flex items-center gap-4">
        <button className="rounded-full border border-neutral-200 bg-white p-2 text-neutral-500 hover:border-neutral-300 hover:text-neutral-700">
          <Bars3Icon className="h-5 w-5" />
        </button>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Dashboard CFO</p>
          <p className="text-base font-semibold text-neutral-900">Sistema Operacional Financeiro</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-sm text-neutral-500">Olá, CFO</div>
        <button className="rounded-full bg-primary-50 p-2 text-primary-600 hover:bg-primary-100">
          <BellIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}
