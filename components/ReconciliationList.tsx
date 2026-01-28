"use client"

import { useState } from "react"
import { formatCurrency, formatDate } from "@/lib/utils"

interface Transaction {
  id: string
  description: string
  amount: number
  date: Date
  type: string
  account: { name: string }
  category: { name: string; color: string } | null
  reconciled: boolean
}

interface ReconciliationListProps {
  transactions: Transaction[]
  accounts: any[]
}

export default function ReconciliationList({
  transactions: initialTransactions,
  accounts,
}: ReconciliationListProps) {
  const [transactions, setTransactions] = useState(initialTransactions)
  const [selectedAccount, setSelectedAccount] = useState("")
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const filtered = selectedAccount
    ? transactions.filter((t) => t.account.id === selectedAccount)
    : transactions

  const toggleSelect = (id: string) => {
    const newSelected = new Set(selectedIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedIds(newSelected)
  }

  const handleBulkReconcile = async (reconciled: boolean) => {
    if (selectedIds.size === 0) return

    try {
      const response = await fetch("/api/transactions/bulk-reconcile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ids: Array.from(selectedIds),
          reconciled,
        }),
      })

      if (response.ok) {
        setTransactions(
          transactions.map((t) =>
            selectedIds.has(t.id) ? { ...t, reconciled } : t
          )
        )
        setSelectedIds(new Set())
        alert(`${selectedIds.size} transação(ões) ${reconciled ? "conciliada(s)" : "desmarcada(s)"}`)
      }
    } catch (error) {
      alert("Erro ao atualizar conciliação")
    }
  }

  const handleReconcile = async (id: string, reconciled: boolean) => {
    try {
      const response = await fetch(`/api/transactions/${id}/reconcile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reconciled }),
      })

      if (response.ok) {
        setTransactions(
          transactions.map((t) =>
            t.id === id ? { ...t, reconciled } : t
          )
        )
      }
    } catch (error) {
      alert("Erro ao atualizar conciliação")
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              className="px-3 py-2 border border-neutral-300 rounded-md text-sm"
            >
              <option value="">Todas as contas</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
            {selectedIds.size > 0 && (
              <div className="flex space-x-2">
                <button
                  onClick={() => handleBulkReconcile(true)}
                  className="px-4 py-2 bg-success-600 text-white rounded-md hover:bg-success-700 text-sm font-medium"
                >
                  Marcar {selectedIds.size} como conciliado
                </button>
                <button
                  onClick={() => setSelectedIds(new Set())}
                  className="px-4 py-2 border border-neutral-300 rounded-md text-sm font-medium text-neutral-700 hover:bg-neutral-50"
                >
                  Limpar seleção
                </button>
              </div>
            )}
          </div>
          <p className="text-sm text-neutral-600">
            {filtered.length} transação(ões) não conciliada(s)
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-neutral-50">
              <tr>
                <th className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.size === filtered.length}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedIds(new Set(filtered.map((t) => t.id)))
                      } else {
                        setSelectedIds(new Set())
                      }
                    }}
                    className="rounded border-neutral-300"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Data</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Descrição</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Conta</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase">Valor</th>
                <th className="px-6 py-3 text-center text-xs font-medium text-neutral-500 uppercase">Ação</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-neutral-500">
                    Todas as transações estão conciliadas
                  </td>
                </tr>
              ) : (
                filtered.map((transaction) => (
                  <tr key={transaction.id} className="hover:bg-neutral-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(transaction.id)}
                        onChange={() => toggleSelect(transaction.id)}
                        className="rounded border-neutral-300"
                      />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900">
                      {formatDate(transaction.date)}
                    </td>
                    <td className="px-6 py-4 text-sm text-neutral-900">
                      {transaction.description}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                      {transaction.account.name}
                    </td>
                    <td
                      className={`px-6 py-4 whitespace-nowrap text-sm text-right font-medium ${
                        transaction.type === "income"
                          ? "text-success-600"
                          : "text-error-600"
                      }`}
                    >
                      {transaction.type === "income" ? "+" : "-"}
                      {formatCurrency(Math.abs(transaction.amount))}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => handleReconcile(transaction.id, true)}
                        className="px-3 py-1 bg-primary-600 text-white rounded-md hover:bg-primary-700 text-xs font-medium"
                      >
                        Conciliar
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
