"use client"

import { useState } from "react"

interface ParsedTransaction {
  description: string
  amount: number
  date: Date
  type: "income" | "expense"
}

interface ImportFormProps {
  onParsed: (transactions: ParsedTransaction[]) => void
}

export default function ImportForm({ onParsed }: ImportFormProps) {
  const [file, setFile] = useState<File | null>(null)
  const [fileType, setFileType] = useState<"pdf" | "csv" | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      setFile(selectedFile)
      if (selectedFile.name.toLowerCase().endsWith(".pdf")) {
        setFileType("pdf")
      } else if (selectedFile.name.toLowerCase().endsWith(".csv")) {
        setFileType("csv")
      } else {
        setError("Formato não suportado. Use PDF ou CSV")
        setFile(null)
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || !fileType) return

    setError("")
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("fileType", fileType)

      const response = await fetch("/api/import/parse", {
        method: "POST",
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        setError(data.error || "Erro ao processar arquivo")
      } else if (data.transactions.length === 0) {
        setError("Nenhuma transação encontrada no arquivo")
      } else {
        onParsed(data.transactions)
      }
    } catch (err: any) {
      setError(err.message || "Erro ao processar arquivo")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-neutral-200 p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            Selecione o arquivo (PDF ou CSV)
          </label>
          <input
            type="file"
            accept=".pdf,.csv"
            onChange={handleFileChange}
            className="block w-full text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
          />
          {file && (
            <p className="mt-2 text-sm text-neutral-600">
              Arquivo selecionado: {file.name}
            </p>
          )}
        </div>

        {error && (
          <div className="bg-error-50 border border-red-200 text-error-700 px-4 py-3 rounded">
            {error}
          </div>
        )}

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Dica:</strong> O sistema tentará extrair automaticamente as transações do arquivo.
            Você poderá revisar e editar antes de confirmar a importação.
          </p>
        </div>

        <button
          type="submit"
          disabled={!file || loading}
          className="w-full px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? "Processando..." : "Processar Arquivo"}
        </button>
      </form>
    </div>
  )
}
