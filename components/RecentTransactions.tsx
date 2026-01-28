"use client"

import { formatCurrency, formatDate } from "@/lib/utils"
import Link from "next/link"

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

interface RecentTransactionsProps {
  transactions: Transaction[]
}

export default function RecentTransactions({ transactions }: RecentTransactionsProps) {
  if (transactions.length === 0) {
    return (
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-neutral-900 mb-4">Transações Recentes</h3>
        <p className="text-neutral-500 text-center py-8">Nenhuma transação encontrada</p>
      </div>
    )
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-neutral-900">Transações Recentes</h3>
        <Link
          href="/transacoes"
          className="text-sm text-primary-600 hover:text-primary-700"
        >
          Ver todas
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Descrição</th>
              <th>Categoria</th>
              <th>Conta</th>
              <th className="text-right">Valor</th>
              <th className="text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr key={transaction.id}>
                <td>{formatDate(transaction.date)}</td>
                <td>{transaction.description}</td>
                <td>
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
                <td className="text-neutral-500">{transaction.account.name}</td>
                <td
                  className={`text-right font-medium ${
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
                <td className="text-center">
                  {transaction.reconciled ? (
                    <span className="badge-success">Conciliado</span>
                  ) : (
                    <span className="badge-warning">Pendente</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
