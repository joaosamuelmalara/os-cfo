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

    const payable = await prisma.payable.findUnique({
      where: { id: params.id },
    })

    if (!payable || payable.userId !== session.user.id) {
      return NextResponse.json(
        { error: "Conta a pagar não encontrada" },
        { status: 404 }
      )
    }

    await prisma.payable.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: "Conta a pagar excluída" })
  } catch (error) {
    console.error("Erro ao excluir conta a pagar:", error)
    return NextResponse.json(
      { error: "Erro ao excluir conta a pagar" },
      { status: 500 }
    )
  }
}
