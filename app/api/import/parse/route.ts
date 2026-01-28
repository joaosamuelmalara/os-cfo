import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { parsePDF, parseCSV } from "@/lib/import-parser"

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("file") as File
    const fileType = formData.get("fileType") as string

    if (!file || !fileType) {
      return NextResponse.json(
        { error: "Arquivo não fornecido" },
        { status: 400 }
      )
    }

    let transactions = []

    if (fileType === "pdf") {
      const arrayBuffer = await file.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      transactions = await parsePDF(buffer)
    } else if (fileType === "csv") {
      const text = await file.text()
      transactions = parseCSV(text)
    } else {
      return NextResponse.json(
        { error: "Tipo de arquivo não suportado" },
        { status: 400 }
      )
    }

    return NextResponse.json({ transactions })
  } catch (error: any) {
    console.error("Erro ao processar arquivo:", error)
    return NextResponse.json(
      { error: error.message || "Erro ao processar arquivo" },
      { status: 500 }
    )
  }
}
