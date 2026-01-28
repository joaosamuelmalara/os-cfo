import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const transactions = await prisma.transaction.findMany({
      where: { userId: session.user.id },
      select: {
        id: true,
        description: true,
        amount: true,
        date: true,
        type: true,
      },
    })

    return NextResponse.json(transactions)
  } catch (error) {
    console.error("Erro ao listar transações:", error)
    return NextResponse.json(
      { error: "Erro ao listar transações" },
      { status: 500 }
    )
  }
}
