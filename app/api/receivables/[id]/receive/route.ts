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

    const receivable = await prisma.receivable.findUnique({
      where: { id: params.id },
    })

    if (!receivable || receivable.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Conta a receber não encontrada" },
        { status: 404 }
      )
    }

    const updated = await prisma.receivable.update({
      where: { id: params.id },
      data: {
        status: "received",
        receivedDate: new Date(),
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error("Erro ao marcar como recebido:", error)
    return NextResponse.json(
      { error: "Erro ao marcar como recebido" },
      { status: 500 }
    )
  }
}
