"use client"

import { useState } from "react"
import { formatCurrency, formatDate } from "@/lib/utils"

interface Transaction {
  id: string
  description: string
  amount: number
  date: Date
  type: string
  account: { id: string; name: string }
  category: { name: string; color: string } | null
  reconciled: boolean
}

interface TransactionsListProps {
  transactions: Transaction[]
  accounts: any[]
  categories: any[]
}

export default function TransactionsList({
  transactions: initialTransactions,
  accounts,
  categories,
}: TransactionsListProps) {
  const [transactions, setTransactions] = useState(initialTransactions)
  const [filterAccount, setFilterAccount] = useState("")
  const [filterType, setFilterType] = useState("")

  const filtered = transactions.filter((t) => {
    if (filterAccount && t.account.id !== filterAccount) return false
    if (filterType && t.type !== filterType) return false
    return true
  })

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
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
      <div className="mb-6 flex space-x-4">
        <select
          value={filterAccount}
          onChange={(e) => setFilterAccount(e.target.value)}
          className="px-3 py-2 border border-neutral-300 rounded-md text-sm"
        >
          <option value="">Todas as contas</option>
          {accounts.map((acc) => (
            <option key={acc.id} value={acc.id}>
              {acc.name}
            </option>
          ))}
        </select>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="px-3 py-2 border border-neutral-300 rounded-md text-sm"
        >
          <option value="">Todos os tipos</option>
          <option value="income">Receita</option>
          <option value="expense">Despesa</option>
          <option value="transfer">Transferência</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-neutral-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Data</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Descrição</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Categoria</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Conta</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase">Valor</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-neutral-500 uppercase">Conciliação</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-neutral-500">
                  Nenhuma transação encontrada
                </td>
              </tr>
            ) : (
              filtered.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-900">
                    {formatDate(transaction.date)}
                  </td>
                  <td className="px-6 py-4 text-sm text-neutral-900">
                    {transaction.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {transaction.category ? (
                      <span
                        className="px-2 py-1 text-xs font-medium rounded-full"
                        style={{
                          backgroundColor: `${transaction.category.color}20`,
                          color: transaction.category.color,
                        }}
                      >
                        {transaction.category.name}
                      </span>
                    ) : (
                      <span className="text-sm text-neutral-400">-</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-neutral-500">
                    {transaction.account.name}
                  </td>
                  <td
                    className={`px-6 py-4 whitespace-nowrap text-sm text-right font-medium ${
                      transaction.type === "income"
                        ? "text-success-600"
                        : transaction.type === "expense"
                        ? "text-error-600"
                        : "text-neutral-600"
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "-"}
                    {formatCurrency(Math.abs(transaction.amount))}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <button
                      onClick={() => handleReconcile(transaction.id, !transaction.reconciled)}
                      className={`px-3 py-1 text-xs font-medium rounded-full ${
                        transaction.reconciled
                          ? "bg-success-100 text-success-800"
                          : "bg-warning-100 text-warning-800"
                      } hover:opacity-80`}
                    >
                      {transaction.reconciled ? "Conciliado" : "Pendente"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
