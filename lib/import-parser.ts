import { parseBrazilianDate, parseBrazilianCurrency } from "./utils"

export interface ParsedTransaction {
  description: string
  amount: number
  date: Date
  type: "income" | "expense"
}

// Parser simples de PDF
export async function parsePDF(buffer: ArrayBuffer | Buffer): Promise<ParsedTransaction[]> {
  const transactions: ParsedTransaction[] = []
  
  // Tentar usar pdf-parse se disponível, senão usar fallback
  let text = ""
  try {
    const pdfParse = require("pdf-parse")
    // Converter ArrayBuffer para Buffer se necessário
    const bufferData = buffer instanceof Buffer ? buffer : Buffer.from(buffer)
    const data = await pdfParse(bufferData)
    text = data.text
  } catch (error) {
    // Fallback: tentar extrair texto básico
    const bufferData = buffer instanceof Buffer ? buffer : Buffer.from(buffer)
    text = bufferData.toString("utf-8")
  }
  
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 0)

  // Padrões comuns em extratos brasileiros
  const datePattern = /(\d{2}\/\d{2}\/\d{4})/
  const amountPattern = /([\d.,]+)/g

  let currentDate: Date | null = null
  let lineBuffer: string[] = []

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]

    // Tenta encontrar uma data
    const dateMatch = line.match(datePattern)
    if (dateMatch) {
      const parsedDate = parseBrazilianDate(dateMatch[1])
      if (parsedDate) {
        currentDate = parsedDate
        lineBuffer = []
      }
    }

    // Procura por valores monetários
    const amounts = line.match(amountPattern)
    if (amounts && currentDate) {
      // Tenta identificar se é entrada ou saída
      const lowerLine = line.toLowerCase()
      const isExpense =
        lowerLine.includes("débito") ||
        lowerLine.includes("saque") ||
        lowerLine.includes("pagamento") ||
        lowerLine.includes("transferência") ||
        lowerLine.includes("tarifa") ||
        lowerLine.includes("juros") ||
        lowerLine.includes("iof")

      const isIncome =
        lowerLine.includes("crédito") ||
        lowerLine.includes("depósito") ||
        lowerLine.includes("transferência recebida") ||
        lowerLine.includes("rendimento")

      // Pega o maior valor monetário da linha (geralmente é o valor da transação)
      let maxAmount = 0
      for (const amountStr of amounts) {
        const amount = parseBrazilianCurrency(amountStr)
        if (Math.abs(amount) > Math.abs(maxAmount)) {
          maxAmount = amount
        }
      }

      if (maxAmount !== 0) {
        const description = line
          .replace(datePattern, "")
          .replace(amountPattern, "")
          .trim()
          .substring(0, 100) || "Transação sem descrição"

        transactions.push({
          description,
          amount: Math.abs(maxAmount),
          date: new Date(currentDate),
          type: isIncome ? "income" : isExpense ? "expense" : maxAmount > 0 ? "income" : "expense",
        })
      }
    }
  }

  // Se não encontrou nada, tenta um padrão mais genérico
  if (transactions.length === 0) {
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i]
      const dateMatch = line.match(datePattern)
      const amounts = line.match(amountPattern)

      if (dateMatch && amounts && amounts.length > 0) {
        const date = parseBrazilianDate(dateMatch[1])
        if (date) {
          const amount = parseBrazilianCurrency(amounts[amounts.length - 1])
          if (amount !== 0) {
            transactions.push({
              description: line.substring(0, 100),
              amount: Math.abs(amount),
              date,
              type: amount > 0 ? "income" : "expense",
            })
          }
        }
      }
    }
  }

  return transactions
}

// Parser de CSV
export function parseCSV(text: string): ParsedTransaction[] {
  const transactions: ParsedTransaction[] = []
  const lines = text.split("\n").map((l) => l.trim()).filter((l) => l.length > 0)

  if (lines.length < 2) return transactions

  // Tenta detectar o cabeçalho
  const header = lines[0].toLowerCase()
  const hasHeader = header.includes("data") || header.includes("valor") || header.includes("descrição")

  const startIndex = hasHeader ? 1 : 0

  // Padrões comuns de CSV brasileiro
  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i]
    const parts = line.split(/[,;]/).map((p) => p.trim().replace(/^"|"$/g, ""))

    if (parts.length < 2) continue

    // Tenta encontrar data e valor
    let date: Date | null = null
    let amount: number = 0
    let description = ""

    for (const part of parts) {
      // Tenta data
      if (!date) {
        const parsedDate = parseBrazilianDate(part)
        if (parsedDate) {
          date = parsedDate
          continue
        }
      }

      // Tenta valor
      if (amount === 0) {
        const parsedAmount = parseBrazilianCurrency(part)
        if (parsedAmount !== 0) {
          amount = parsedAmount
          continue
        }
      }

      // Resto é descrição
      if (part.length > 3 && !description) {
        description = part
      }
    }

    if (date && amount !== 0) {
      transactions.push({
        description: description || "Transação sem descrição",
        amount: Math.abs(amount),
        date,
        type: amount > 0 ? "income" : "expense",
      })
    }
  }

  return transactions
}
