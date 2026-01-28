"use client"

import { formatCurrency } from "@/lib/utils"

interface MonthlyHistoryRow {
  month: string
  income: number
  expense: number
}

export type KpiInsight = {
  headline: string
  actions: string[]
}

interface KpiEngineProps {
  metrics: {
    liquidityRatio: number
    flow: number
    burn: number
    runway: number
    margin: number
  }
  history: MonthlyHistoryRow[]
  kpiInsight?: KpiInsight
}

type Definition = {
  name: string
  value: number
  unit: "R$" | "meses" | "%" | "x"
  formula: string
  targetValue: number
  compare: "gte" | "lte"
  history: { month: string; value: number }[]
  renderValue: (value: number) => string
  targetLabel: string
}

export default function KpiEngine({ metrics, history, kpiInsight }: KpiEngineProps) {
  const insightData = kpiInsight ?? null
  const definitions: Definition[] = [
    {
      name: "Liquidez",
      value: metrics.liquidityRatio,
      unit: "x",
      formula: "Caixa disponível ÷ Despesas mensais",
      targetValue: 1.5,
      compare: "gte",
      targetLabel: ">= 1.5x",
      history: history.map((item) => ({
        month: item.month,
        value: item.expense === 0 ? item.income : item.income / item.expense,
      })),
      renderValue: (value) => value.toFixed(2),
    },
    {
      name: "Fluxo",
      value: metrics.flow,
      unit: "R$",
      formula: "Entradas − Saídas",
      targetValue: 0,
      compare: "gte",
      targetLabel: ">= 0",
      history: history.map((item) => ({
        month: item.month,
        value: item.income - item.expense,
      })),
      renderValue: (value) => formatCurrency(value),
    },
    {
      name: "Burn",
      value: metrics.burn,
      unit: "R$",
      formula: "Despesas mensais",
      targetValue: 0,
      compare: "lte",
      targetLabel: "≤ metas privadas",
      history: history.map((item) => ({
        month: item.month,
        value: item.expense,
      })),
      renderValue: (value) => formatCurrency(value),
    },
    {
      name: "Runway",
      value: metrics.runway,
      unit: "meses",
      formula: "Caixa ÷ Burn mensal",
      targetValue: 6,
      compare: "gte",
      targetLabel: ">= 6 meses",
      history: history.map((item) => ({
        month: item.month,
        value: item.expense === 0 ? 999 : metrics.runway,
      })),
      renderValue: (value) =>
        value === Infinity || value > 999 ? "∞" : value.toFixed(1),
    },
    {
      name: "Margem",
      value: metrics.margin,
      unit: "%",
      formula: "(Entradas − Saídas) ÷ Entradas",
      targetValue: 0.15,
      compare: "gte",
      targetLabel: ">= 15%",
      history: history.map((item) => ({
        month: item.month,
        value: item.income === 0 ? 0 : (item.income - item.expense) / item.income,
      })),
      renderValue: (value) => `${(value * 100).toFixed(1)}%`,
    },
  ]

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">KPI Engine</p>
        <h3 className="text-xl font-bold text-neutral-900">Indicadores com fórmula, meta e histórico</h3>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {definitions.map((definition) => {
        const meetsTarget =
          definition.compare === "gte"
            ? definition.value >= definition.targetValue
            : definition.value <= definition.targetValue
        const statusColor = meetsTarget ? "text-success-600" : "text-error-600"

          return (
            <div
              key={definition.name}
              className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">{definition.name}</p>
                  <p className={`text-2xl font-bold text-neutral-900 ${statusColor}`}>
                    {definition.renderValue(definition.value)}
                  </p>
                </div>
                <span className="text-xs font-semibold text-neutral-500">{definition.targetLabel}</span>
              </div>
              <p className="text-xs text-neutral-500">Fórmula: {definition.formula}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-[0.65rem] text-neutral-600">
                {definition.history.map((entry) => (
                  <div key={`${definition.name}-${entry.month}`} className="rounded-md border border-neutral-100 px-2 py-1">
                    <strong>{entry.month}</strong>:{" "}
                    {definition.name === "Margem"
                      ? `${(entry.value * 100).toFixed(1)}%`
                      : definition.unit === "x"
                      ? entry.value.toFixed(2)
                      : formatCurrency(entry.value)}
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
      {insightData && (
        <div className="rounded-2xl border border-primary-200 bg-primary-50 p-4 text-sm text-primary-800 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-primary-600">Inteligência embarcada</p>
          <p className="text-base font-semibold">{insightData.headline}</p>
          <ul className="mt-2 list-disc pl-4 space-y-1">
            {insightData.actions.map((action) => (
              <li key={action}>{action}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function camelCase(name: string) {
  return name.toLowerCase().replace(/\s+/g, "")
}
