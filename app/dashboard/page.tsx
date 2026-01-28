import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import DashboardStats from "@/components/DashboardStats"
import CashFlowChart from "@/components/CashFlowChart"
import RecentTransactions from "@/components/RecentTransactions"
import PendingItems from "@/components/PendingItems"
import CfoCockpit from "@/components/CfoCockpit"
import EducationPanel, { type LessonCard } from "@/components/EducationPanel"
import KpiEngine, { type KpiInsight } from "@/components/KpiEngine"

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    redirect("/login")
  }

  const userId = session.user.id

  // Buscar dados consolidados
  const accounts = await prisma.account.findMany({
    where: { userId },
  })

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0)

  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const [monthlyIncome, monthlyExpense] = await Promise.all([
    prisma.transaction.aggregate({
      where: {
        userId,
        type: "income",
        date: { gte: startOfMonth, lte: endOfMonth },
      },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: {
        userId,
        type: "expense",
        date: { gte: startOfMonth, lte: endOfMonth },
      },
      _sum: { amount: true },
    }),
  ])

  const income = monthlyIncome._sum.amount || 0
  const expense = monthlyExpense._sum.amount || 0
  const result = income - expense

  // Transações recentes
  const recentTransactions = await prisma.transaction.findMany({
    where: { userId },
    take: 10,
    orderBy: { date: "desc" },
    include: {
      account: true,
      category: true,
    },
  })

  // Pendências
  const pendingPayables = await prisma.payable.count({
    where: {
      userId,
      status: "pending",
      dueDate: { gte: now },
    },
  })

  const overduePayables = await prisma.payable.count({
    where: {
      userId,
      status: "overdue",
    },
  })

  const pendingReceivables = await prisma.receivable.count({
    where: {
      userId,
      status: "pending",
      dueDate: { gte: now },
    },
  })

  const overdueReceivables = await prisma.receivable.count({
    where: {
      userId,
      status: "overdue",
    },
  })

  const unreconciled = await prisma.transaction.count({
    where: {
      userId,
      reconciled: false,
    },
  })

  const monthlyBurn = Math.max(expense - income, 0)
  const runwayMonths =
    monthlyBurn === 0 ? Infinity : totalBalance / (monthlyBurn || 1)
  const margin = income === 0 ? 0 : (income - expense) / income

  const historyStart = new Date(now.getFullYear(), now.getMonth() - 5, 1)
  const monthlyHistory = await prisma.$queryRaw<
    { month: string; income: number | null; expense: number | null }[]
  >`
    SELECT to_char(month, 'YYYY-MM') as month,
      SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) as income,
      SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) as expense
    FROM (
      SELECT date_trunc('month', "date") as month, type, amount
      FROM "Transaction"
      WHERE "userId" = ${userId} AND "date" >= ${historyStart}
    ) t
    GROUP BY month
    ORDER BY month DESC
    LIMIT 4
  `
  const historyNormalized = monthlyHistory.map((row) => ({
    month: row.month,
    income: Number(row.income ?? 0),
    expense: Math.abs(Number(row.expense ?? 0)),
  }))

  const backendUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"
  const [educationLessons, kpiInsight] = await Promise.all([
    fetch(`${backendUrl}/education/lessons`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : []))
      .catch(() => []),
    fetch(`${backendUrl}/kpi/insights`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .catch(() => null),
  ]) as [LessonCard[], KpiInsight | null]

  return (
    <div className="p-8 space-y-10">
      <CfoCockpit
        metrics={{
          totalBalance,
          monthlyIncome: income,
          monthlyExpense: expense,
          monthlyResult: result,
          runwayMonths: Number.isFinite(runwayMonths) ? runwayMonths : 999,
          margin,
          pendingPayables,
          overduePayables,
          pendingReceivables,
          overdueReceivables,
          unreconciled,
        }}
      />

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-neutral-900">Dashboard</h1>
        <p className="mt-2 text-sm text-neutral-600">
          Visão geral da sua situação financeira
        </p>
      </div>

      <DashboardStats
        totalBalance={totalBalance}
        monthlyIncome={income}
        monthlyExpense={expense}
        monthlyResult={result}
      />

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <CashFlowChart userId={userId} />
        <PendingItems
          pendingPayables={pendingPayables}
          overduePayables={overduePayables}
          pendingReceivables={pendingReceivables}
          unreconciled={unreconciled}
        />
      </div>

      <EducationPanel lessons={educationLessons} />

      <KpiEngine
        metrics={{
          liquidityRatio: totalBalance / Math.max(expense, 1),
          flow: result,
          burn: expense,
          runway: Number.isFinite(runwayMonths) ? runwayMonths : 999,
          margin,
        }}
        history={historyNormalized}
        kpiInsight={kpiInsight ?? undefined}
      />

      <div className="mt-8">
        <RecentTransactions transactions={recentTransactions} />
      </div>
    </div>
  )
}
