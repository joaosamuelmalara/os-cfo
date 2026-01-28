import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import ReconciliationList from "@/components/ReconciliationList"
import AppShell from "@/components/AppShell"

export default async function ReconciliationPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    redirect("/login")
  }

  const unreconciled = await prisma.transaction.findMany({
    where: {
      userId: session.user.id,
      reconciled: false,
    },
    include: {
      account: true,
      category: true,
    },
    orderBy: { date: "desc" },
  })

  const accounts = await prisma.account.findMany({
    where: { userId: session.user.id },
  })

  return (
    <AppShell>
      <div className="p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-900">Conciliação</h1>
          <p className="mt-2 text-sm text-neutral-600">
            Concilie suas transações com o extrato bancário
          </p>
        </div>

        <ReconciliationList transactions={unreconciled} accounts={accounts} />
      </div>
    </AppShell>
  )
}
