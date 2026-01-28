import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function DELETE(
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

    await prisma.receivable.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: "Conta a receber excluída" })
  } catch (error) {
    console.error("Erro ao excluir conta a receber:", error)
    return NextResponse.json(
      { error: "Erro ao excluir conta a receber" },
      { status: 500 }
    )
  }
}
