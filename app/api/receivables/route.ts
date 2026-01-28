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

    const receivables = await prisma.receivable.findMany({
      where: { userId: session.user.id },
      include: { category: true },
      orderBy: { dueDate: "asc" },
    })

    // Atualizar status de vencidos
    const now = new Date()
    for (const receivable of receivables) {
      if (receivable.status === "pending" && new Date(receivable.dueDate) < now) {
        await prisma.receivable.update({
          where: { id: receivable.id },
          data: { status: "overdue" },
        })
      }
    }

    const updated = await prisma.receivable.findMany({
      where: { userId: session.user.id },
      include: { category: true },
      orderBy: { dueDate: "asc" },
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error("Erro ao buscar contas a receber:", error)
    return NextResponse.json(
      { error: "Erro ao buscar contas a receber" },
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

    const receivable = await prisma.receivable.create({
      data: {
        description,
        amount: parseFloat(amount),
        dueDate: new Date(dueDate),
        categoryId: categoryId || null,
        userId: session.user.id,
      },
    })

    return NextResponse.json(receivable, { status: 201 })
  } catch (error) {
    console.error("Erro ao criar conta a receber:", error)
    return NextResponse.json(
      { error: "Erro ao criar conta a receber" },
      { status: 500 }
    )
  }
}
