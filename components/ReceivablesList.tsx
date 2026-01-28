"use client"

import { formatCurrency, formatDate } from "@/lib/utils"
import { useState } from "react"

interface Receivable {
  id: string
  description: string
  amount: number
  dueDate: Date
  receivedDate: Date | null
  status: string
  category: { name: string; color: string } | null
}

interface ReceivablesListProps {
  receivables: Receivable[]
  onUpdate: () => void
}

export default function ReceivablesList({ receivables, onUpdate }: ReceivablesListProps) {
  const [filterStatus, setFilterStatus] = useState("")

  const filtered = filterStatus
    ? receivables.filter((r) => r.status === filterStatus)
    : receivables

  const handleMarkReceived = async (id: string) => {
    try {
      const response = await fetch(`/api/receivables/${id}/receive`, {
        method: "PUT",
      })

      if (response.ok) {
        onUpdate()
      }
    } catch (error) {
      alert("Erro ao marcar como recebido")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta conta a receber?")) return

    try {
      const response = await fetch(`/api/receivables/${id}`, {
        method: "DELETE",
      })

      if (response.ok) {
        onUpdate()
      }
    } catch (error) {
      alert("Erro ao excluir")
    }
  }

  const now = new Date()
  const isOverdue = (dueDate: Date) => new Date(dueDate) < now

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
      <div className="mb-6">
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 border border-neutral-300 rounded-md text-sm"
        >
          <option value="">Todos os status</option>
          <option value="pending">Pendente</option>
          <option value="received">Recebido</option>
          <option value="overdue">Vencido</option>
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-neutral-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Descrição</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Categoria</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-neutral-500 uppercase">Vencimento</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-neutral-500 uppercase">Valor</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-neutral-500 uppercase">Status</th>
              <th className="px-6 py-3 text-center text-xs font-medium text-neutral-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-neutral-500">
                  Nenhuma conta a receber encontrada
                </td>
              </tr>
            ) : (
              filtered.map((receivable) => (
                <tr key={receivable.id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4 text-sm font-medium text-neutral-900">
                    {receivable.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {receivable.category ? (
                      <span
                        className="px-2 py-1 text-xs font-medium rounded-full"
                        style={{
                          backgroundColor: `${receivable.category.color}20`,
                          color: receivable.category.color,
                        }}
                      >
                        {receivable.category.name}
                      </span>
                    ) : (
                      <span className="text-sm text-neutral-400">-</span>
                    )}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm ${
                    !receivable.receivedDate && isOverdue(receivable.dueDate)
                      ? "text-error-600 font-semibold"
                      : "text-neutral-900"
                  }`}>
                    {formatDate(receivable.dueDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-success-600">
                    {formatCurrency(receivable.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    {receivable.status === "received" ? (
                      <span className="px-2 py-1 text-xs font-medium text-success-800 bg-success-100 rounded-full">
                        Recebido
                      </span>
                    ) : isOverdue(receivable.dueDate) ? (
                      <span className="px-2 py-1 text-xs font-medium text-error-800 bg-error-100 rounded-full">
                        Vencido
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-medium text-warning-800 bg-warning-100 rounded-full">
                        Pendente
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                    {receivable.status !== "received" && (
                      <button
                        onClick={() => handleMarkReceived(receivable.id)}
                        className="text-success-600 hover:text-success-900 mr-4"
                      >
                        Marcar Recebido
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(receivable.id)}
                      className="text-error-600 hover:text-error-900"
                    >
                      Excluir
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
