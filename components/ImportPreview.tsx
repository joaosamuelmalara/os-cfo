"use client"

import { useState, useEffect, useRef, useMemo } from "react"
import { useRouter } from "next/navigation"
import { formatCurrency } from "@/lib/utils"
import PageHeader from "./PageHeader"
import StatCard from "./StatCard"
import AlertBanner from "./AlertBanner"
import DataTable from "./DataTable"
import EditDrawer from "./EditDrawer"

interface ParsedTransaction {
  description: string
  amount: number
  date: Date
  type: "income" | "expense"
}

interface ImportPreviewProps {
  transactions: ParsedTransaction[]
  onBack: () => void
  onComplete: () => void
}

interface EditableTransaction extends ParsedTransaction {
  accountId: string
  categoryId: string
  duplicate: boolean
  duplicateReason?: string
}

interface ExistingTransactionData {
  description: string
  amount: number
  date: string
  type: string
}

function normalizeDescription(description: string) {
  return description
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/[^a-z0-9 ]/g, "")
    .trim()
    .slice(0, 40)
}

function createTransactionKey({
  date,
  amount,
  type,
  description,
}: {
  date: Date | string
  amount: number
  type: string
  description?: string
}) {
  const normalizedDate = new Date(date).toISOString().split("T")[0]
  const normalizedAmount = Math.abs(amount).toFixed(2)
  const normalizedDescription = normalizeDescription(description || "")
  return `${normalizedDate}-${normalizedAmount}-${type}-${normalizedDescription}`
}

function annotateWithDuplicates(
  transactions: EditableTransaction[],
  existingKeys: Set<string>
) {
  const frequency = new Map<string, number>()
  transactions.forEach((transaction) => {
    const key = createTransactionKey(transaction)
    frequency.set(key, (frequency.get(key) || 0) + 1)
  })

  return transactions.map((transaction) => {
    const key = createTransactionKey(transaction)
    const isExisting = existingKeys.has(key)
    const isRedundant = (frequency.get(key) || 0) > 1

    return {
      ...transaction,
      duplicate: isExisting || isRedundant,
      duplicateReason: isExisting
        ? "Já registrado no histórico"
        : isRedundant
        ? "Duplicata detectada no arquivo"
        : undefined,
    }
  })
}

export default function ImportPreview({ transactions, onBack, onComplete }: ImportPreviewProps) {
  const router = useRouter()
  const [editableTransactions, setEditableTransactions] = useState<EditableTransaction[]>([])
  const [accounts, setAccounts] = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [includeDuplicates, setIncludeDuplicates] = useState(false)
  const [search, setSearch] = useState("")
  const [dateFilter, setDateFilter] = useState("")
  const [drawerTransaction, setDrawerTransaction] = useState<EditableTransaction | null>(null)
  const existingKeysRef = useRef<Set<string>>(new Set())

  useEffect(() => {
    let active = true

    async function loadData() {
      try {
        const [accountsRes, categoriesRes, existingRes] = await Promise.all([
          fetch("/api/accounts"),
          fetch("/api/categories"),
          fetch("/api/transactions/list"),
        ])

        const accountsData = await accountsRes.json()
        const categoriesData = await categoriesRes.json()
        const existingData: ExistingTransactionData[] = existingRes.ok
          ? await existingRes.json()
          : []

        const existingKeys = new Set<string>(
          existingData.map((tx) =>
            createTransactionKey({
              date: tx.date,
              amount: tx.amount,
              type: tx.type,
              description: tx.description,
            })
          )
        )

        existingKeysRef.current = existingKeys

        if (!active) return

        setAccounts(accountsData)
        setCategories(categoriesData)

        const defaultAccount = accountsData[0]?.id || ""

        const editable = transactions.map((transaction) => ({
          ...transaction,
          accountId: defaultAccount,
          categoryId: "",
          duplicate: false,
        }))

        setEditableTransactions(annotateWithDuplicates(editable, existingKeysRef.current))
        setIncludeDuplicates(false)
        setError("")
      } catch (err) {
        if (active) {
          setError("Erro ao carregar dados")
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadData()

    return () => {
      active = false
    }
  }, [transactions])

  const updateTransaction = (index: number, field: keyof EditableTransaction, value: any) => {
    const updated = [...editableTransactions]
    updated[index] = { ...updated[index], [field]: value }
    setEditableTransactions(annotateWithDuplicates(updated, existingKeysRef.current))
  }

  const handleSave = async () => {
    const transactionsToImport = includeDuplicates
      ? editableTransactions
      : editableTransactions.filter((tx) => !tx.duplicate)

    if (transactionsToImport.length === 0) {
      setError("Nenhuma transação válida para importar. Reveja as duplicatas.")
      return
    }

    setSaving(true)
    setError("")

    try {
      const response = await fetch("/api/transactions/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactions: transactionsToImport.map((transaction) => ({
            description: transaction.description,
            amount: transaction.type === "expense" ? -transaction.amount : transaction.amount,
            date: transaction.date,
            type: transaction.type,
            accountId: transaction.accountId,
            categoryId: transaction.categoryId || null,
          })),
        }),
      })

      if (!response.ok) {
        const data = await response.json()
        setError(data.error || "Erro ao importar transações")
      } else {
        router.push("/transacoes")
        onComplete()
      }
    } catch (err) {
      setError("Erro ao importar transações")
    } finally {
      setSaving(false)
    }
  }

  const duplicateCount = editableTransactions.filter((transaction) => transaction.duplicate).length
  const categorized = editableTransactions.filter((tx) => tx.categoryId).length
  const filteredTransactions = useMemo(() => {
    return editableTransactions.filter((tx) => {
      const matchesSearch = search
        ? tx.description.toLowerCase().includes(search.toLowerCase())
        : true
      const matchesDate = dateFilter
        ? new Date(tx.date).toISOString().split("T")[0] === dateFilter
        : true
      return matchesSearch && matchesDate
    })
  }, [editableTransactions, search, dateFilter])

  const total = editableTransactions.length
  const resolvedPercent = total ? ((total - duplicateCount) / total) * 100 : 0
  const categorizedPercent = total ? (categorized / total) * 100 : 0

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
        <p className="text-center text-neutral-500">Carregando...</p>
      </div>
    )
  }

  if (!loading && accounts.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
        <p className="text-sm text-neutral-700">Cadastre ao menos uma conta antes de importar.</p>
        <a
          href="/contas"
          className="mt-3 inline-flex items-center rounded-md border border-primary-600 px-4 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50"
        >
          Ir para Contas
        </a>
      </div>
    )
  }

  const columns = [
    {
      label: "Data",
      render: (row: EditableTransaction) => new Date(row.date).toLocaleDateString("pt-BR"),
    },
    {
      label: "Descrição",
      render: (row: EditableTransaction) => (
        <div className="flex items-center gap-2">
          <span>{row.description}</span>
          {row.duplicate && (
            <span className="rounded-full bg-warning-100 px-2 py-0.5 text-[0.65rem] font-semibold text-warning-800">
              Duplicata
            </span>
          )}
        </div>
      ),
    },
    {
      label: "Tipo",
      render: (row: EditableTransaction) => row.type,
    },
    {
      label: "Valor",
      render: (row: EditableTransaction) => (
        <span className={row.type === "income" ? "text-success-600" : "text-error-600"}>
          {row.type === "income" ? "+" : "-"}
          {formatCurrency(Math.abs(row.amount))}
        </span>
      ),
    },
    {
      label: "Conta",
      render: (row: EditableTransaction) => (
        <select
          value={row.accountId}
          onChange={(event) =>
            updateTransaction(editableTransactions.findIndex((tx) => tx === row), "accountId", event.target.value)
          }
          className="text-sm border border-neutral-300 rounded px-2 py-1"
        >
          <option value="">Selecione</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name}
            </option>
          ))}
        </select>
      ),
    },
    {
      label: "Categoria",
      render: (row: EditableTransaction) => (
        <select
          value={row.categoryId}
          onChange={(event) =>
            updateTransaction(editableTransactions.findIndex((tx) => tx === row), "categoryId", event.target.value)
          }
          className="text-sm border border-neutral-300 rounded px-2 py-1"
        >
          <option value="">Sem categoria</option>
          {categories
            .filter((category) => category.type === row.type)
            .map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
        </select>
      ),
    },
    {
      label: "Ações",
      render: (row: EditableTransaction) => (
        <button
          onClick={() => setDrawerTransaction(row)}
          className="text-sm font-semibold text-primary-600 hover:underline"
        >
          Editar
        </button>
      ),
    },
  ]

  const handleRemoveDuplicates = () => {
    const filtered = editableTransactions.filter((transaction) => !transaction.duplicate)
    setEditableTransactions(annotateWithDuplicates(filtered, existingKeysRef.current))
    setIncludeDuplicates(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Prévia de Importação"
        description="Revise as transações antes de confirmar."
        actions={
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="rounded-2xl border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 hover:border-neutral-400"
            >
              Voltar
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600 disabled:opacity-60"
            >
              {saving ? "Importando..." : "Confirmar importação"}
            </button>
          </div>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <StatCard label="Transações encontradas" value={`${total}`} helper={`Duplicatas: ${duplicateCount}`} />
        <StatCard
          label="Duplicatas detectadas"
          value={`${duplicateCount}`}
          helper={`${resolvedPercent.toFixed(1)}% resolvidas`}
        />
        <StatCard
          label="Categorias atribuídas"
          value={`${categorized}`}
          helper={`${categorizedPercent.toFixed(1)}% categorizado`}
        />
      </div>

      <div className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-500">Filtros</p>
            <p className="text-sm text-neutral-600">Busque descrições, datas e foque em duplicatas.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <input
              type="text"
              placeholder="Buscar descrição"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-48 rounded-md border border-neutral-200 px-3 py-2 text-sm"
            />
            <input
              type="date"
              value={dateFilter}
              onChange={(event) => setDateFilter(event.target.value)}
              className="rounded-md border border-neutral-200 px-3 py-2 text-sm"
            />
            <label className="flex items-center gap-2 text-sm text-neutral-600">
              <input
                type="checkbox"
                checked={includeDuplicates}
                onChange={(event) => setIncludeDuplicates(event.target.checked)}
                className="h-4 w-4 rounded border-neutral-300"
              />
              Incluir duplicatas
            </label>
          </div>
        </div>
        {duplicateCount > 0 && (
          <AlertBanner title="Duplicatas detectadas" intent="warning">
            {duplicateCount} transação(ões) com potencial duplicidade. Use o botão abaixo para descartar as duplicadas
            antes de confirmar.
            <div className="mt-3 flex flex-wrap gap-3">
              <button
                onClick={handleRemoveDuplicates}
                className="rounded-2xl border border-warning-300 bg-warning-100 px-4 py-2 text-sm font-semibold text-warning-800 hover:bg-warning-200"
              >
                Remover todas duplicatas
              </button>
            </div>
          </AlertBanner>
        )}
      </div>

      <DataTable columns={columns} data={filteredTransactions} />

      <EditDrawer open={!!drawerTransaction} onClose={() => setDrawerTransaction(null)}>
        {drawerTransaction && (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Data</p>
              <input
                type="date"
                defaultValue={new Date(drawerTransaction.date).toISOString().split("T")[0]}
                className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Descrição</p>
              <textarea
                defaultValue={drawerTransaction.description}
                className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
                rows={3}
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Valor</p>
                <input
                  type="number"
                  step="0.01"
                  defaultValue={drawerTransaction.amount}
                  className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">Tipo</p>
                <select
                  defaultValue={drawerTransaction.type}
                  className="mt-1 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm"
                >
                  <option value="income">Receita</option>
                  <option value="expense">Despesa</option>
                </select>
              </div>
            </div>
            <button
              onClick={() => setDrawerTransaction(null)}
              className="w-full rounded-2xl bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary-600"
            >
              Salvar alterações (mock)
            </button>
          </div>
        )}
      </EditDrawer>
    </div>
  )
}
