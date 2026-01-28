"use client"

import { useState } from "react"
import ImportForm from "@/components/ImportForm"
import ImportPreview from "@/components/ImportPreview"
import AppShell from "@/components/AppShell"

interface ParsedTransaction {
  description: string
  amount: number
  date: Date
  type: "income" | "expense"
}

export default function ImportPage() {
  const [parsedTransactions, setParsedTransactions] = useState<ParsedTransaction[]>([])
  const [showPreview, setShowPreview] = useState(false)

  const handleParsed = (transactions: ParsedTransaction[]) => {
    setParsedTransactions(transactions)
    setShowPreview(true)
  }

  const handleImportComplete = () => {
    setParsedTransactions([])
    setShowPreview(false)
  }

  return (
    <AppShell>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">Importar Extrato</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Importe extratos bancários em PDF ou CSV
          </p>
        </div>

        {!showPreview ? (
          <ImportForm onParsed={handleParsed} />
        ) : (
          <ImportPreview
            transactions={parsedTransactions}
            onBack={() => setShowPreview(false)}
            onComplete={handleImportComplete}
          />
        )}
      </div>
    </AppShell>
  )
}
