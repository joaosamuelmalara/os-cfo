"use client"

import { formatCurrency, formatDate } from "@/lib/utils"
import { useState } from "react"

interface Payable {
  id: string
  description: string
  amount: number
  dueDate: Date
  paidDate: Date | null
  status: string
  category: { name: string; color: string } | null
}

interface PayablesListProps {
  payables: Payable[]
  onUpdate: () => void
}

export default function PayablesList({ payables, onUpdate }: PayablesListProps) {
  const [filterStatus, setFilterStatus] = useState("")

  const filtered = filterStatus
    ? payables.filter((p) => p.status === filterStatus)
    : payables

  const handleMarkPaid = async (id: string) => {
    try {
      const response = await fetch(`/api/payables/${id}/pay`, {
        method: "PUT",
      })

      if (response.ok) {
        onUpdate()
      }
    } catch (error) {
      alert("Erro ao marcar como pago")
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir esta conta a pagar?")) return

    try {
      const response = await fetch(`/api/payables/${id}`, {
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
          <option value="paid">Pago</option>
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
                  Nenhuma conta a pagar encontrada
                </td>
              </tr>
            ) : (
              filtered.map((payable) => (
                <tr key={payable.id} className="hover:bg-neutral-50">
                  <td className="px-6 py-4 text-sm font-medium text-neutral-900">
                    {payable.description}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {payable.category ? (
                      <span
                        className="px-2 py-1 text-xs font-medium rounded-full"
                        style={{
                          backgroundColor: `${payable.category.color}20`,
                          color: payable.category.color,
                        }}
                      >
                        {payable.category.name}
                      </span>
                    ) : (
                      <span className="text-sm text-neutral-400">-</span>
                    )}
                  </td>
                  <td className={`px-6 py-4 whitespace-nowrap text-sm ${
                    !payable.paidDate && isOverdue(payable.dueDate)
                      ? "text-error-600 font-semibold"
                      : "text-neutral-900"
                  }`}>
                    {formatDate(payable.dueDate)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-medium text-error-600">
                    {formatCurrency(payable.amount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    {payable.status === "paid" ? (
                      <span className="px-2 py-1 text-xs font-medium text-success-800 bg-success-100 rounded-full">
                        Pago
                      </span>
                    ) : isOverdue(payable.dueDate) ? (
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
                    {payable.status !== "paid" && (
                      <button
                        onClick={() => handleMarkPaid(payable.id)}
                        className="text-success-600 hover:text-success-900 mr-4"
                      >
                        Marcar Pago
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(payable.id)}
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
