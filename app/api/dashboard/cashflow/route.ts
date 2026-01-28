import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const userId = session.user.id
    const searchParams = request.nextUrl.searchParams
    const userIdParam = searchParams.get("userId")

    // Verificar se o userId da query é o mesmo da sessão (segurança)
    if (userIdParam !== userId) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const now = new Date()
    const thirtyDaysAgo = new Date(now)
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    // Buscar todas as transações dos últimos 30 dias
    const transactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: { gte: thirtyDaysAgo },
      },
      orderBy: { date: "asc" },
    })

    // Buscar saldo inicial (soma dos saldos iniciais das contas)
    const accounts = await prisma.account.findMany({
      where: { userId },
    })

    const initialBalance = accounts.reduce(
      (sum, acc) => sum + acc.initialBalance,
      0
    )

    // Agrupar por dia e calcular saldo acumulado
    const dailyBalances: { [key: string]: number } = {}
    let runningBalance = initialBalance

    // Primeiro, processar todas as transações até 30 dias atrás para ter o saldo inicial correto
    const allTransactions = await prisma.transaction.findMany({
      where: {
        userId,
        date: { lt: thirtyDaysAgo },
      },
      orderBy: { date: "asc" },
    })

    allTransactions.forEach((t) => {
      if (t.type === "income") {
        runningBalance += t.amount
      } else if (t.type === "expense") {
        runningBalance -= t.amount
      }
    })

    // Agora processar as transações dos últimos 30 dias
    transactions.forEach((t) => {
      const dateKey = t.date.toISOString().split("T")[0]
      if (!dailyBalances[dateKey]) {
        dailyBalances[dateKey] = runningBalance
      }

      if (t.type === "income") {
        runningBalance += t.amount
      } else if (t.type === "expense") {
        runningBalance -= t.amount
      }

      dailyBalances[dateKey] = runningBalance
    })

    // Preencher dias sem transações
    const data = []
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now)
      date.setDate(date.getDate() - i)
      const dateKey = date.toISOString().split("T")[0]

      if (dailyBalances[dateKey] !== undefined) {
        data.push({
          date: date.toISOString().split("T")[0],
          balance: dailyBalances[dateKey],
        })
      } else {
        // Usar o último saldo conhecido
        const lastBalance =
          data.length > 0 ? data[data.length - 1].balance : runningBalance
        data.push({
          date: dateKey,
          balance: lastBalance,
        })
      }
    }

    return NextResponse.json({ data })
  } catch (error) {
    console.error("Erro ao buscar fluxo de caixa:", error)
    return NextResponse.json(
      { error: "Erro ao buscar dados" },
      { status: 500 }
    )
  }
}
