import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import TransactionsList from "@/components/TransactionsList"
import AppShell from "@/components/AppShell"

export default async function TransactionsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    redirect("/login")
  }

  const transactions = await prisma.transaction.findMany({
    where: { userId: session.user.id },
    include: {
      account: true,
      category: true,
    },
    orderBy: { date: "desc" },
    take: 100,
  })

  const accounts = await prisma.account.findMany({
    where: { userId: session.user.id },
  })

  const categories = await prisma.category.findMany({
    where: { userId: session.user.id },
  })

  return (
    <AppShell>
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Transações</h1>
            <p className="mt-2 text-sm text-neutral-600">
              Gerencie suas transações financeiras
            </p>
          </div>
          <a
            href="/api/transactions/export"
            className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 text-sm font-medium"
          >
            Exportar CSV
          </a>
        </div>

        <TransactionsList
          transactions={transactions}
          accounts={accounts}
          categories={categories}
        />
      </div>
    </AppShell>
  )
}
