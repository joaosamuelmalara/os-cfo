"use client"

import type { ReactNode } from "react"
import Sidebar from "./Sidebar"
import Topbar from "./Topbar"

export default function AppShell({
  children,
}: {
  children: ReactNode
}) {
  return (
    <div className="flex min-h-screen bg-neutral-50">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
