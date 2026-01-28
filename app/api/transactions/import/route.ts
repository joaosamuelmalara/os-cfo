import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const { transactions } = await request.json()

    if (!Array.isArray(transactions) || transactions.length === 0) {
      return NextResponse.json(
        { error: "Nenhuma transação fornecida" },
        { status: 400 }
      )
    }

    // Criar transações
    const created = await prisma.$transaction(
      transactions.map((t: any) =>
        prisma.transaction.create({
          data: {
            description: t.description,
            amount: Math.abs(t.amount),
            date: new Date(t.date),
            type: t.type,
            accountId: t.accountId,
            categoryId: t.categoryId || null,
            userId: session.user.id,
          },
        })
      )
    )

    // Atualizar saldos das contas
    const accountUpdates: { [key: string]: number } = {}
    transactions.forEach((t: any) => {
      if (!accountUpdates[t.accountId]) {
        accountUpdates[t.accountId] = 0
      }
      if (t.type === "income") {
        accountUpdates[t.accountId] += Math.abs(t.amount)
      } else {
        accountUpdates[t.accountId] -= Math.abs(t.amount)
      }
    })

    // Aplicar atualizações
    await Promise.all(
      Object.entries(accountUpdates).map(([accountId, change]) =>
        prisma.account.update({
          where: { id: accountId },
          data: {
            balance: {
              increment: change,
            },
          },
        })
      )
    )

    return NextResponse.json({
      message: `${created.length} transação(ões) importada(s) com sucesso`,
      count: created.length,
    })
  } catch (error) {
    console.error("Erro ao importar transações:", error)
    return NextResponse.json(
      { error: "Erro ao importar transações" },
      { status: 500 }
    )
  }
}
