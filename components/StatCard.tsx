"use client"

export default function StatCard({
  label,
  value,
  helper,
  accent,
}: {
  label: string
  value: string
  helper?: string
  accent?: string
}) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-neutral-500">{label}</p>
      <p className={`text-2xl font-bold text-neutral-900 ${accent ?? ""}`}>{value}</p>
      {helper && <p className="text-xs text-neutral-500">{helper}</p>}
    </div>
  )
}
