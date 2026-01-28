"use client"

export default function AlertBanner({
  title,
  children,
  intent = "warning",
}: {
  title: string
  children: React.ReactNode
  intent?: "warning" | "info"
}) {
  const base = intent === "warning" ? "border-error-200 bg-error-50 text-error-800" : "border-primary-200 bg-primary-50 text-primary-800"
  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm ${base}`}>
      <p className="text-xs font-semibold text-current">{title}</p>
      <p className="text-sm">{children}</p>
    </div>
  )
}
