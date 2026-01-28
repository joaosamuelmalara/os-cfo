import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { prisma } from "@/lib/prisma"
import AccountsList from "@/components/AccountsList"
import AppShell from "@/components/AppShell"

export default async function AccountsPage() {
  const session = await getServerSession(authOptions)
  
  if (!session?.user?.id) {
    redirect("/login")
  }

  const accounts = await prisma.account.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  })

  const categories = await prisma.category.findMany({
    where: { userId: session.user.id },
    orderBy: { name: "asc" },
  })

  return (
    <AppShell>
      <div className="p-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-neutral-900">Contas e Categorias</h1>
            <p className="mt-2 text-sm text-neutral-600">
              Gerencie suas contas bancárias e categorias
            </p>
          </div>
        </div>

        <AccountsList accounts={accounts} categories={categories} />
      </div>
    </AppShell>
  )
}
