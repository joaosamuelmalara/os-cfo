"use client"

import Link from "next/link"
import { formatCurrency } from "@/lib/utils"

interface CockpitMetrics {
  totalBalance: number
  monthlyIncome: number
  monthlyExpense: number
  monthlyResult: number
  runwayMonths: number
  margin: number
  pendingPayables: number
  overduePayables: number
  pendingReceivables: number
  overdueReceivables: number
  unreconciled: number
}

function formatPercentage(value: number) {
  return `${(value * 100).toFixed(1)}%`
}

export default function CfoCockpit({ metrics }: { metrics: CockpitMetrics }) {
  const {
    totalBalance,
    monthlyIncome,
    monthlyExpense,
    monthlyResult,
    runwayMonths,
    margin,
    pendingPayables,
    overduePayables,
    pendingReceivables,
    overdueReceivables,
    unreconciled,
  } = metrics

  const healthStatus =
    runwayMonths >= 6 && margin >= 0.15 && overdueReceivables === 0
      ? "Ótimo"
      : runwayMonths >= 3 && margin >= 0
      ? "Estável"
      : "Atenção"

  const healthColor =
    healthStatus === "Ótimo" ? "text-success-600" : healthStatus === "Estável" ? "text-warning-600" : "text-error-600"

  const pendencies = pendingPayables + pendingReceivables + unreconciled
  const actionableInsights = [
    {
      label: "Importar extrato",
      description: "Atualize o caixa em 2 cliques.",
      href: "/importar",
    },
    {
      label: "Conciliar pendências",
      description: "Finalize lançamentos não reconciliados.",
      href: "/conciliacao",
    },
    {
      label: "Revisar AP/AR",
      description: "Verifique vencimentos e inadimplência.",
      href: "/ap-ar?tab=payables",
    },
  ]

  const scoreBase =
    [runwayMonths / 12, margin, dailyScore(overdueReceivables, overduePayables, unreconciled)].reduce(
      (acc, value) => acc + Math.min(Math.max(value, 0), 1),
      0
    )
  const cfoScore = Math.min(Math.round((scoreBase / 3) * 100), 100)

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 shadow-sm">
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-neutral-500 uppercase">Cockpit do CFO</p>
            <h2 className="text-2xl font-bold text-neutral-900">Sua linha do tempo financeira</h2>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center">
              <p className={`text-lg font-semibold ${healthColor}`}>{healthStatus}</p>
              <p className="text-xs text-neutral-500">
                run: {runwayMonths >= 999 ? "∞" : runwayMonths.toFixed(1)} meses
              </p>
            </div>
            <div className="text-center">
              <p className="text-lg font-semibold text-primary-600">{cfoScore}</p>
              <p className="text-xs text-neutral-500">CFO Score</p>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card
            title="Caixa disponível"
            value={formatCurrency(totalBalance)}
            subtitle="Indicador de liquidez imediata"
          />
          <Card
            title="Runway"
            value={runwayMonths >= 999 ? "∞" : `${runwayMonths.toFixed(1)} meses`}
            subtitle="Tempo antes do caixa zerar"
          />
          <Card
            title="Margem de Contribuição"
            value={formatPercentage(margin)}
            subtitle="Entradas menos saídas / Entradas"
          />
          <Card
            title="Resultado do mês"
            value={formatCurrency(monthlyResult)}
            subtitle="Entradas - Saídas"
          />
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <SmallCard
            label="Pendências"
            value={pendencies}
            accent="bg-warning-50 text-warning-800 border-warning-100"
            helper={`Pagamentos: ${pendingPayables} / Recebimentos: ${pendingReceivables} / Não conciliados: ${unreconciled}`}
          />
          <SmallCard
            label="Inadimplência"
            value={overdueReceivables}
            accent="bg-error-50 text-error-800 border-error-100"
            helper={`Contas a receber vencidas`}
          />
          <SmallCard
            label="Alertas de conciliação"
            value={overduePayables}
            accent="bg-error-50 text-error-800 border-error-100"
            helper="Contas a pagar atrasadas"
          />
        </div>

        <div className="mt-6 space-y-2">
          <p className="text-sm font-semibold text-neutral-600">O que fazer agora?</p>
          <div className="grid gap-3 md:grid-cols-3">
            {actionableInsights.map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 text-left transition hover:border-primary-500 hover:bg-primary-50"
              >
                <p className="text-sm font-semibold text-neutral-900">{action.label}</p>
                <p className="text-xs text-neutral-500">{action.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function Card({ title, value, subtitle }: { title: string; value: string; subtitle: string }) {
  return (
    <div className="rounded-xl border border-neutral-100 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase text-neutral-500">{title}</p>
      <p className="text-2xl font-bold text-neutral-900">{value}</p>
      <p className="text-xs text-neutral-500">{subtitle}</p>
    </div>
  )
}

function SmallCard({
  label,
  value,
  accent,
  helper,
}: {
  label: string
  value: number
  accent: string
  helper: string
}) {
  return (
    <div className={`rounded-xl border px-4 py-3 text-sm ${accent} transition`}>
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-700">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-neutral-600">{helper}</p>
    </div>
  )
}

function dailyScore(overdueReceivables: number, overduePayables: number, unreconciled: number) {
  const risk = overdueReceivables + overduePayables + unreconciled
  return Math.max(0, 1 - Math.min(risk / 10, 1))
}
