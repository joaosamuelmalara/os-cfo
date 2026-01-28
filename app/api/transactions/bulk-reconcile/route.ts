import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const { ids, reconciled } = await request.json()

    if (!Array.isArray(ids) || ids.length === 0) {
      return NextResponse.json(
        { error: "IDs inválidos" },
        { status: 400 }
      )
    }

    // Verificar se todas as transações pertencem ao usuário
    const transactions = await prisma.transaction.findMany({
      where: {
        id: { in: ids },
        userId: session.user.id,
      },
    })

    if (transactions.length !== ids.length) {
      return NextResponse.json(
        { error: "Algumas transações não foram encontradas" },
        { status: 404 }
      )
    }

    await prisma.transaction.updateMany({
      where: {
        id: { in: ids },
        userId: session.user.id,
      },
      data: {
        reconciled,
        reconciledAt: reconciled ? new Date() : null,
      },
    })

    return NextResponse.json({
      message: `${ids.length} transação(ões) atualizada(s)`,
      count: ids.length,
    })
  } catch (error) {
    console.error("Erro ao atualizar conciliação em lote:", error)
    return NextResponse.json(
      { error: "Erro ao atualizar conciliação" },
      { status: 500 }
    )
  }
}
