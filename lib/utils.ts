export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value)
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(d)
}

export function formatDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d)
}

export function parseBrazilianDate(dateStr: string): Date | null {
  // Tenta vários formatos comuns de data brasileira
  const formats = [
    /^(\d{2})\/(\d{2})\/(\d{4})$/, // DD/MM/YYYY
    /^(\d{2})-(\d{2})-(\d{4})$/, // DD-MM-YYYY
    /^(\d{4})-(\d{2})-(\d{2})$/, // YYYY-MM-DD
  ]

  for (const format of formats) {
    const match = dateStr.match(format)
    if (match) {
      if (format === formats[2]) {
        // YYYY-MM-DD
        return new Date(
          parseInt(match[1]),
          parseInt(match[2]) - 1,
          parseInt(match[3])
        )
      } else {
        // DD/MM/YYYY ou DD-MM-YYYY
        return new Date(
          parseInt(match[3]),
          parseInt(match[2]) - 1,
          parseInt(match[1])
        )
      }
    }
  }

  // Tenta parse direto
  const parsed = new Date(dateStr)
  if (!isNaN(parsed.getTime())) {
    return parsed
  }

  return null
}

export function parseBrazilianCurrency(valueStr: string): number {
  // Remove espaços e caracteres não numéricos exceto vírgula e ponto
  let cleaned = valueStr
    .replace(/\s/g, "")
    .replace(/[^\d,.-]/g, "")
    .trim()

  // Se termina com sinal negativo
  const isNegative = cleaned.includes("(") || cleaned.startsWith("-")
  cleaned = cleaned.replace(/[()-]/g, "")

  // Detecta se usa vírgula ou ponto como decimal
  const hasComma = cleaned.includes(",")
  const hasDot = cleaned.includes(".")

  if (hasComma && hasDot) {
    // Formato: 1.234,56 ou 1,234.56
    if (cleaned.lastIndexOf(",") > cleaned.lastIndexOf(".")) {
      // Vírgula é decimal: 1.234,56
      cleaned = cleaned.replace(/\./g, "").replace(",", ".")
    } else {
      // Ponto é decimal: 1,234.56
      cleaned = cleaned.replace(/,/g, "")
    }
  } else if (hasComma) {
    // Apenas vírgula: pode ser 1234,56 ou 1.234,56
    if (cleaned.split(",")[0].length > 3) {
      // Provavelmente tem separador de milhar
      cleaned = cleaned.replace(/\./g, "").replace(",", ".")
    } else {
      cleaned = cleaned.replace(",", ".")
    }
  } else if (hasDot && cleaned.split(".").length > 2) {
    // Múltiplos pontos: separador de milhar
    cleaned = cleaned.replace(/\./g, "")
  }

  const value = parseFloat(cleaned) || 0
  return isNegative ? -value : value
}
