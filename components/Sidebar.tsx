"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import {
  HomeIcon,
  BanknotesIcon,
  ArrowDownTrayIcon,
  CheckCircleIcon,
  ChartBarIcon,
  CreditCardIcon,
  ArrowRightOnRectangleIcon,
} from "@heroicons/react/24/outline"

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: HomeIcon },
  { name: "Contas", href: "/contas", icon: BanknotesIcon },
  { name: "Transações", href: "/transacoes", icon: ChartBarIcon },
  { name: "Importar", href: "/importar", icon: ArrowDownTrayIcon },
  { name: "Conciliação", href: "/conciliacao", icon: CheckCircleIcon },
  { name: "AP/AR", href: "/ap-ar", icon: CreditCardIcon },
]

export default function Sidebar() {
  const pathname = usePathname()

  return (
    <div className="flex flex-col w-64 bg-white border-r border-neutral-200 min-h-screen">
      <div className="flex items-center justify-center h-16 border-b border-neutral-200">
        <h1 className="text-xl font-bold text-neutral-900">OS CFO</h1>
      </div>
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + "/")
          return (
            <Link
              key={item.name}
              href={item.href}
              className={isActive ? "sidebar-item-active" : "sidebar-item-inactive"}
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>
      <div className="p-4 border-t border-neutral-200">
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="sidebar-item-inactive w-full"
        >
          <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5" />
          Sair
        </button>
      </div>
    </div>
  )
}
