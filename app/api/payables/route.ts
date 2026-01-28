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

    const payables = await prisma.payable.findMany({
      where: { userId: session.user.id },
      include: { category: true },
      orderBy: { dueDate: "asc" },
    })

    // Atualizar status de vencidos
    const now = new Date()
    for (const payable of payables) {
      if (payable.status === "pending" && new Date(payable.dueDate) < now) {
        await prisma.payable.update({
          where: { id: payable.id },
          data: { status: "overdue" },
        })
      }
    }

    const updated = await prisma.payable.findMany({
      where: { userId: session.user.id },
      include: { category: true },
      orderBy: { dueDate: "asc" },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error("Erro ao buscar contas a pagar:", error)
    return NextResponse.json(
      { error: "Erro ao buscar contas a pagar" },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const { description, amount, dueDate, categoryId } = await request.json()

    if (!description || !amount || !dueDate) {
      return NextResponse.json(
        { error: "Descrição, valor e data de vencimento são obrigatórios" },
        { status: 400 }
      )
    }

    const payable = await prisma.payable.create({
      data: {
        description,
        amount: parseFloat(amount),
        dueDate: new Date(dueDate),
        categoryId: categoryId || null,
        userId: session.user.id,
      },
    })

    return NextResponse.json(payable, { status: 201 })
  } catch (error) {
    console.error("Erro ao criar conta a pagar:", error)
    return NextResponse.json(
      { error: "Erro ao criar conta a pagar" },
      { status: 500 }
    )
  }
}
