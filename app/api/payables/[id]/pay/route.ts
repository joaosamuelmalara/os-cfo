import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const payable = await prisma.payable.findUnique({
      where: { id: params.id },
    })

    if (!payable || payable.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Conta a pagar não encontrada" },
        { status: 404 }
      )
    }

    const updated = await prisma.payable.update({
      where: { id: params.id },
      data: {
        status: "paid",
        paidDate: new Date(),
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error("Erro ao marcar como pago:", error)
    return NextResponse.json(
      { error: "Erro ao marcar como pago" },
      { status: 500 }
    )
  }
}
