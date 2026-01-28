"use client"

interface Column<T> {
  label: string
  render: (row: T) => React.ReactNode
}

interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
}

export default function DataTable<T>({ columns, data }: DataTableProps<T>) {
  return (
    <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-neutral-200">
          <thead className="bg-neutral-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.label}
                  className="sticky top-0 px-4 py-3 text-left text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-neutral-500"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {data.map((row, index) => (
              <tr
                key={index}
                className={`transition hover:bg-neutral-50 ${index % 2 === 0 ? "bg-white" : "bg-neutral-50"}`}
              >
                {columns.map((column) => (
                  <td key={`${column.label}-${index}`} className="px-4 py-3 align-top text-sm text-neutral-900">
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
