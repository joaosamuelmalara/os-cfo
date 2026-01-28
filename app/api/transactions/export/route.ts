import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { formatDate } from "@/lib/utils"

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const transactions = await prisma.transaction.findMany({
      where: { userId: session.user.id },
      include: {
        account: true,
        category: true,
      },
      orderBy: { date: "desc" },
    })

    // Criar CSV
    const headers = ["Data", "Descrição", "Tipo", "Valor", "Conta", "Categoria", "Conciliado"]
    const rows = transactions.map((t) => [
      formatDate(t.date),
      t.description,
      t.type,
      t.amount.toString(),
      t.account.name,
      t.category?.name || "",
      t.reconciled ? "Sim" : "Não",
    ])

    const csv = [
      headers.join(","),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n")

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": `attachment; filename="transacoes-${new Date().toISOString().split("T")[0]}.csv"`,
      },
    })
  } catch (error) {
    console.error("Erro ao exportar transações:", error)
    return NextResponse.json(
      { error: "Erro ao exportar transações" },
      { status: 500 }
    )
  }
}
