"use client"

import { useState, useEffect } from "react"
import { useSearchParams } from "next/navigation"
import PayablesList from "@/components/PayablesList"
import ReceivablesList from "@/components/ReceivablesList"
import PayableForm from "@/components/PayableForm"
import ReceivableForm from "@/components/ReceivableForm"
import AppShell from "@/components/AppShell"

export default function APARPage() {
  const searchParams = useSearchParams()
  const [activeTab, setActiveTab] = useState<"payables" | "receivables">(
    (searchParams.get("tab") as "payables" | "receivables") || "payables"
  )
  const [showPayableForm, setShowPayableForm] = useState(false)
  const [showReceivableForm, setShowReceivableForm] = useState(false)
  const [payables, setPayables] = useState<any[]>([])
  const [receivables, setReceivables] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function loadData() {
      try {
        const [payablesRes, receivablesRes, categoriesRes] = await Promise.all([
          fetch("/api/payables"),
          fetch("/api/receivables"),
          fetch("/api/categories"),
        ])

        const payablesData = await payablesRes.json()
        const receivablesData = await receivablesRes.json()
        const categoriesData = await categoriesRes.json()

        setPayables(payablesData)
        setReceivables(receivablesData)
        setCategories(categoriesData)
      } catch (error) {
        console.error("Erro ao carregar dados:", error)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const handleRefresh = () => {
    window.location.reload()
  }

  if (loading) {
    return (
      <AppShell>
        <div className="p-8">
          <p className="text-center text-neutral-500">Carregando...</p>
        </div>
      </AppShell>
    )
  }

  return (
    <AppShell>
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Contas a Pagar e Receber</h1>
            <p className="mt-2 text-sm text-neutral-600">
              Gerencie suas obrigações e recebimentos
            </p>
          </div>
        </div>

        <div className="mb-6 border-b border-neutral-200">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab("payables")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "payables"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300"
              }`}
            >
              Contas a Pagar
            </button>
            <button
              onClick={() => setActiveTab("receivables")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "receivables"
                  ? "border-primary-500 text-primary-600"
                  : "border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300"
              }`}
            >
              Contas a Receber
            </button>
          </nav>
        </div>

        {activeTab === "payables" ? (
          <>
            <div className="mb-4 flex justify-end">
              <button
                onClick={() => setShowPayableForm(true)}
                className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 text-sm font-medium"
              >
                + Nova Conta a Pagar
              </button>
            </div>
            <PayablesList payables={payables} onUpdate={handleRefresh} />
          </>
        ) : (
          <>
            <div className="mb-4 flex justify-end">
              <button
                onClick={() => setShowReceivableForm(true)}
                className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 text-sm font-medium"
              >
                + Nova Conta a Receber
              </button>
            </div>
            <ReceivablesList receivables={receivables} onUpdate={handleRefresh} />
          </>
        )}

        {showPayableForm && (
          <PayableForm
            categories={categories}
            onClose={() => setShowPayableForm(false)}
            onSaved={handleRefresh}
          />
        )}

        {showReceivableForm && (
          <ReceivableForm
            categories={categories}
            onClose={() => setShowReceivableForm(false)}
            onSaved={handleRefresh}
          />
        )}
      </div>
    </AppShell>
  )
}
