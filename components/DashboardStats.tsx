"use client"

import { formatCurrency } from "@/lib/utils"
import { InformationCircleIcon } from "@heroicons/react/24/outline"

interface DashboardStatsProps {
  totalBalance: number
  monthlyIncome: number
  monthlyExpense: number
  monthlyResult: number
}

interface StatTooltip {
  what: string
  why: string
  when: string
}

interface StatCard {
  name: string
  value: string
  description: string
  color: string
  tooltip: StatTooltip
}

export default function DashboardStats({
  totalBalance,
  monthlyIncome,
  monthlyExpense,
  monthlyResult,
}: DashboardStatsProps) {
  const monthLabel = new Intl.DateTimeFormat("pt-BR", {
    month: "long",
    year: "numeric",
  }).format(new Date())

  const stats: StatCard[] = [
    {
      name: "Saldo Total",
      value: formatCurrency(totalBalance),
      description: "Soma de todas as contas",
      color: "bg-primary-500",
      tooltip: {
        what: "Total disponível em todas as contas cadastradas.",
        why: "Mostra a liquidez que pode ser liberada para pagamentos ou investimentos.",
        when: "Reveja sempre no início do dia e antes de comprometer caixa.",
      },
    },
    {
      name: "Entradas do Mês",
      value: formatCurrency(monthlyIncome),
      description: `Receitas em ${monthLabel}`,
      color: "bg-success-500",
      tooltip: {
        what: "Receitas lançadas no mês corrente.",
        why: "Avalia a capacidade de geração de caixa.",
        when: "Monitorar após cada fechamento de vendas ou recebimento.",
      },
    },
    {
      name: "Saídas do Mês",
      value: formatCurrency(monthlyExpense),
      description: `Despesas em ${monthLabel}`,
      color: "bg-error-500",
      tooltip: {
        what: "Despesas confirmadas ao longo do mês.",
        why: "Mostra quanto do caixa já foi comprometido.",
        when: "Acompanhar sempre que novos pagamentos saírem.",
      },
    },
    {
      name: "Resultado Mensal",
      value: formatCurrency(monthlyResult),
      description: "Entradas - Saídas",
      color: monthlyResult >= 0 ? "bg-success-500" : "bg-error-500",
      tooltip: {
        what: "Diferença entre entradas e saídas do mês.",
        why: "Indica se o caixa cresceu ou entrou em stress.",
        when: "Acionar equipe financeira imediatamente se for negativo.",
      },
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {stats.map((stat) => {
        const tooltipId =
          `${stat.name.toLowerCase().replace(/\s+/g, "-")}-tooltip`

        return (
          <div key={stat.name} className="card p-6">
            <div className="flex items-start justify-between">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-neutral-600">{stat.name}</p>
                  <div className="relative inline-flex group">
                    <button
                      type="button"
                      aria-describedby={tooltipId}
                      className="rounded-full p-1 text-neutral-400 transition hover:text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
                    >
                      <InformationCircleIcon className="h-4 w-4" />
                    </button>
                    <div
                      id={tooltipId}
                      role="tooltip"
                      className="pointer-events-none invisible absolute right-0 top-6 z-10 w-64 rounded-lg border border-neutral-200 bg-white p-3 text-[0.7rem] text-neutral-800 shadow-lg transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100 opacity-0"
                    >
                      <div className="space-y-1">
                        <p className="text-[0.6rem] font-semibold uppercase tracking-wider text-neutral-500">
                          O que é
                        </p>
                        <p>{stat.tooltip.what}</p>
                        <p className="text-[0.6rem] font-semibold uppercase tracking-wider text-neutral-500">
                          Por que importa
                        </p>
                        <p>{stat.tooltip.why}</p>
                        <p className="text-[0.6rem] font-semibold uppercase tracking-wider text-neutral-500">
                          Quando agir
                        </p>
                        <p>{stat.tooltip.when}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-2xl font-bold text-neutral-900">{stat.value}</p>
                <p className="text-xs text-neutral-500">{stat.description}</p>
              </div>
              <div className={`${stat.color} w-12 h-12 rounded-lg flex items-center justify-center`}>
                <div className="w-5 h-5 bg-white rounded opacity-20"></div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
