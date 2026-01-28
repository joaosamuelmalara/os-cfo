"use client"

import Link from "next/link"

interface PendingItemsProps {
  pendingPayables: number
  overduePayables: number
  pendingReceivables: number
  unreconciled: number
}

export default function PendingItems({
  pendingPayables,
  overduePayables,
  pendingReceivables,
  unreconciled,
}: PendingItemsProps) {
  const items = [
    {
      name: "Contas a Pagar",
      count: pendingPayables,
      overdue: overduePayables,
      href: "/ap-ar?tab=payables",
      color: "text-error-600",
      bgColor: "bg-error-50",
    },
    {
      name: "Contas a Receber",
      count: pendingReceivables,
      overdue: 0,
      href: "/ap-ar?tab=receivables",
      color: "text-success-600",
      bgColor: "bg-success-50",
    },
    {
      name: "Não Conciliados",
      count: unreconciled,
      overdue: 0,
      href: "/conciliacao",
      color: "text-warning-600",
      bgColor: "bg-warning-50",
    },
  ]

  return (
    <div className="card p-6">
      <h3 className="text-lg font-semibold text-neutral-900 mb-4">Pendências</h3>
      <div className="space-y-4">
        {items.map((item) => (
          <Link
            key={item.name}
            href={item.href}
            className="block p-4 rounded-lg border border-neutral-200 hover:border-primary-300 hover:shadow-sm transition"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-neutral-900">{item.name}</p>
                <p className="mt-1 text-xs text-neutral-500">
                  {item.count} pendente{item.count !== 1 ? "s" : ""}
                  {item.overdue > 0 && (
                    <span className="ml-2 text-error-600 font-semibold">
                      ({item.overdue} vencido{item.overdue !== 1 ? "s" : ""})
                    </span>
                  )}
                </p>
              </div>
              <div className={`${item.bgColor} px-3 py-2 rounded-lg`}>
                <span className={`text-2xl font-bold ${item.color}`}>
                  {item.count}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
