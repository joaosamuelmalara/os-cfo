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

    const { name, bank, accountNumber, initialBalance, type } = await request.json()

    const account = await prisma.account.findUnique({
      where: { id: params.id },
    })

    if (!account || account.userId !== session.user.id) {
      return NextResponse.json({ error: "Conta não encontrada" }, { status: 404 })
    }

    const updated = await prisma.account.update({
      where: { id: params.id },
      data: {
        name,
        bank: bank || null,
        accountNumber: accountNumber || null,
        initialBalance: parseFloat(initialBalance) || 0,
        type: type || "checking",
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error("Erro ao atualizar conta:", error)
    return NextResponse.json(
      { error: "Erro ao atualizar conta" },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const account = await prisma.account.findUnique({
      where: { id: params.id },
    })

    if (!account || account.userId !== session.user.id) {
      return NextResponse.json({ error: "Conta não encontrada" }, { status: 404 })
    }

    await prisma.account.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ message: "Conta excluída" })
  } catch (error) {
    console.error("Erro ao excluir conta:", error)
    return NextResponse.json(
      { error: "Erro ao excluir conta" },
      { status: 500 }
    )
  }
}
